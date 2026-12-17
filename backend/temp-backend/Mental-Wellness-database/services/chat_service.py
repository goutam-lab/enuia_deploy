# backend/services/chat_service.py
import os
import uuid
import traceback
import json
from datetime import datetime, timezone
import httpx
import certifi
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from pinecone.models.documents.score_by import EmbedQuery
from models.chat import Chat
from models.conversation import Conversation
from utils.db import get_db
from .embedding import index

load_dotenv()

PRIMARY_MODEL = (os.getenv("OPENROUTER_MODEL") or "openrouter/free").strip()
FALLBACK_MODELS = [
    PRIMARY_MODEL,
    "openrouter/free",
    "z-ai/glm-5.3:free",
    "google/gemma-4-26b-a4b-it:free",
    "google/gemma-4-31b-it:free",
]
# Deduplicate while preserving order
MODEL_CANDIDATES = list(dict.fromkeys(m for m in FALLBACK_MODELS if m))

_http_client = httpx.Client(verify=certifi.where())


def build_chat_model(model_name: str = PRIMARY_MODEL) -> ChatOpenAI:
    return ChatOpenAI(
        model=model_name,
        openai_api_key=os.getenv("OPENROUTER_API_KEY") or "",
        base_url="https://openrouter.ai/api/v1",
        temperature=0.7,
        default_headers={
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Mental Wellness App",
        },
        http_client=_http_client,
    )


chat_model = build_chat_model(PRIMARY_MODEL)


def invoke_with_fallback(prompt: ChatPromptTemplate, variables: dict) -> str:
    last_error: Exception | None = None
    for model_name in MODEL_CANDIDATES:
        try:
            chain = prompt | build_chat_model(model_name)
            response = chain.invoke(variables)
            content = (response.content or "").strip()
            if content:
                return content
        except Exception as exc:
            last_error = exc
            print(f"Model {model_name} invoke failed ({exc}); trying next...")
    if last_error:
        raise last_error
    raise RuntimeError("No OpenRouter model returned content.")


def stream_with_fallback(prompt: ChatPromptTemplate, variables: dict):
    last_error: Exception | None = None
    for model_name in MODEL_CANDIDATES:
        emitted_any = False
        try:
            chain = prompt | build_chat_model(model_name)
            for chunk in chain.stream(variables):
                content = chunk.content
                if content:
                    emitted_any = True
                    yield content
            if emitted_any:
                return
        except Exception as exc:
            last_error = exc
            print(f"Model {model_name} stream failed ({exc}); trying next...")
            if emitted_any:
                raise
    if last_error:
        raise last_error


def generate_title_for_conversation(first_message: str) -> str:
    """Generates a short, relevant title for a conversation."""
    try:
        template = "Summarize the following user query in 3-5 words to be used as a title for a chat conversation. Be concise. Do not use quotes. User Query: '{message}'"
        prompt = ChatPromptTemplate.from_template(template)
        return invoke_with_fallback(prompt, {"message": first_message}).strip('"')
    except Exception as e:
        print(f"Error generating title: {e}")
        return "New Chat"


def get_chat_response_stream(user_id: str, user_message: str, conversation_id: str):
    """Generates a response using RAG and streams it to the client via SSE."""
    user_id_str = str(user_id)
    db = get_db()
    user_res = db.table("users").select("*").eq("id", user_id_str).limit(1).execute()
    if not user_res.data:
        yield f"data: {json.dumps({'error': 'User not found'})}\n\n"
        return

    user = user_res.data[0]
    convo_res = (
        db.table("conversations")
        .select("id")
        .eq("conversation_id", conversation_id)
        .eq("user_id", user_id_str)
        .limit(1)
        .execute()
    )
    is_new_conversation = len(convo_res.data) == 0

    # --- RAG CONTEXT GATHERING ---
    personality_type = user.get("personality_type") or "Unknown"
    knowledge_context = get_relevant_knowledge(user_message)
    conversation_history = get_conversation_history(user_id_str, user_message)
    recent_context = get_recent_conversation_context(user_id_str, conversation_id)

    knowledge_section = (
        "PROFESSIONAL MENTAL HEALTH KNOWLEDGE:\n"
        + "\n".join([f"- {c['content'][:300]}..." for c in knowledge_context])
        + "\n"
        if knowledge_context
        else ""
    )
    similar_conversations = (
        "SIMILAR PAST DISCUSSIONS:\n"
        + "\n".join([f"- {item}" for item in conversation_history])
        + "\n"
        if conversation_history
        else ""
    )
    recent_conversation = (
        "RECENT CONVERSATION CONTEXT:\n"
        + "\n".join([f"- {item}" for item in recent_context])
        + "\n"
        if recent_context
        else ""
    )

    template = """You are an empathetic mental wellness chatbot. Your goal is to be warm, supportive, and encouraging.
    User Profile:
    - Personality Type: {personality_type}
    {knowledge_section}
    {similar_conversations}
    {recent_conversation}
    Current User Message: {user_message}
    Response:"""

    try:
        prompt = ChatPromptTemplate.from_template(template)
        full_response = ""

        for content in stream_with_fallback(
            prompt,
            {
                "user_message": user_message,
                "personality_type": personality_type,
                "knowledge_section": knowledge_section,
                "similar_conversations": similar_conversations,
                "recent_conversation": recent_conversation,
            },
        ):
            full_response += content
            yield f"data: {json.dumps({'content': content})}\n\n"

        save_conversation(user_id_str, user_message, full_response, conversation_id)

        now_iso = datetime.now(timezone.utc).isoformat()
        if is_new_conversation:
            title = generate_title_for_conversation(user_message)
            new_convo_meta = Conversation(
                conversation_id=conversation_id,
                user_id=user_id_str,
                title=title,
            )
            db.table("conversations").insert(new_convo_meta.to_db_dict()).execute()
        else:
            db.table("conversations").update({"updated_at": now_iso}).eq(
                "conversation_id", conversation_id
            ).execute()

        yield f"data: {json.dumps({'end': True, 'conversation_id': conversation_id})}\n\n"

    except Exception as e:
        print(f"Error in response stream: {e}")
        traceback.print_exc()
        yield f"data: {json.dumps({'error': 'I am sorry, I am having trouble generating a response. Please try again.'})}\n\n"


def save_conversation(user_id: str, user_message: str, response: str, conversation_id: str):
    try:
        user_id_str = str(user_id)
        db = get_db()
        chat_entry = Chat(user_id_str, user_message, response, conversation_id)
        insert_res = db.table("chats").insert(chat_entry.to_dict()).execute()
        inserted_id = insert_res.data[0]["id"] if insert_res.data else None

        if index is None:
            return

        pinecone_id = str(uuid.uuid4())
        index.documents.upsert(
            namespace=user_id_str,
            documents=[
                {
                    "_id": pinecone_id,
                    "chunk_text": f"User: {user_message}\nMindfulAI: {response}",
                    "title": f"conversation:{conversation_id}",
                }
            ],
        )

        if inserted_id:
            db.table("chats").update({"pinecone_id": pinecone_id}).eq(
                "id", inserted_id
            ).execute()
    except Exception as e:
        print(f"Error saving conversation: {e}")
        traceback.print_exc()


def get_relevant_knowledge(user_message: str, top_k: int = 3):
    try:
        if index is None or not user_message.strip():
            return []
        res = index.documents.search(
            namespace="mental_wellness_knowledge",
            score_by=[EmbedQuery(field="chunk_text", query=user_message)],
            top_k=top_k,
            include_fields=["chunk_text", "title"],
        )
        results = []
        for doc in getattr(res, "matches", []) or []:
            doc_dict = doc.to_dict() if hasattr(doc, "to_dict") else dict(doc)
            content = doc_dict.get("chunk_text") or getattr(doc, "chunk_text", "")
            title = doc_dict.get("title") or getattr(doc, "title", "")
            if content:
                results.append({"content": content, "source": title})
        return results
    except Exception as e:
        print(f"Error searching knowledge base: {e}")
        return []


def get_conversation_history(user_id: str, user_message: str, top_k: int = 3):
    try:
        if index is None or not user_message.strip():
            return []
        res = index.documents.search(
            namespace=str(user_id),
            score_by=[EmbedQuery(field="chunk_text", query=user_message)],
            top_k=top_k,
            include_fields=["chunk_text", "title"],
        )
        history = []
        for doc in getattr(res, "matches", []) or []:
            doc_dict = doc.to_dict() if hasattr(doc, "to_dict") else dict(doc)
            content = doc_dict.get("chunk_text") or getattr(doc, "chunk_text", "")
            if content:
                history.append(content[:240])
        return history
    except Exception as e:
        print(f"Error searching conversation history: {e}")
        return []


def get_recent_conversation_context(user_id: str, conversation_id: str, limit: int = 3):
    try:
        db = get_db()
        res = (
            db.table("chats")
            .select("user_message, bot_response")
            .eq("user_id", str(user_id))
            .eq("conversation_id", conversation_id)
            .order("timestamp", desc=True)
            .limit(limit)
            .execute()
        )
        recent_chats = res.data or []
        recent_context = []
        for chat in reversed(recent_chats):
            user_msg = chat.get("user_message", "")
            bot_msg = chat.get("bot_response", "")
            recent_context.append(
                f"Recent: '{user_msg[:80]}...' -> '{bot_msg[:80]}...'"
            )
        return recent_context
    except Exception as e:
        print(f"Error getting recent context: {e}")
        return []
