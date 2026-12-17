import uuid
from langchain_community.document_loaders import WebBaseLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from .embedding import index

urls = [
    "https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
    "https://www.nami.org/About-Mental-Illness/Mental-Health-Conditions",
    "https://www.helpguide.org/articles/anxiety/therapy-for-anxiety-disorders.htm",
    "https://www.mayoclinic.org/diseases-conditions/mental-illness/symptoms-causes/syc-20374968",
    "https://www.nimh.nih.gov/health/topics/anxiety-disorders",
]


def ingest_knowledge():
    if index is None:
        raise RuntimeError("Pinecone index is not initialized.")

    docs = []
    print("Loading documents from web sources...")
    for url in urls:
        try:
            loader = WebBaseLoader(url)
            docs.extend(loader.load())
            print(f"✓ Loaded: {url}")
        except Exception as e:
            print(f"✗ Failed to load {url}: {e}")

    if not docs:
        print("❌ No documents loaded. Exiting.")
        return

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1500,
        chunk_overlap=200,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = text_splitter.split_documents(docs)
    print(f"Created {len(chunks)} chunks. Upserting into Pinecone...")

    batch = []
    for i, chunk in enumerate(chunks):
        batch.append(
            {
                "_id": f"knowledge_{uuid.uuid4()}",
                "chunk_text": chunk.page_content,
                "title": chunk.metadata.get("title") or chunk.metadata.get("source", "mental_wellness"),
            }
        )
        if len(batch) >= 50:
            index.documents.upsert(namespace="mental_wellness_knowledge", documents=batch)
            batch = []
            print(f"Upserted batch ending at chunk {i + 1}")

    if batch:
        index.documents.upsert(namespace="mental_wellness_knowledge", documents=batch)

    print(f"✅ Successfully ingested {len(chunks)} chunks into Pinecone.")


if __name__ == "__main__":
    ingest_knowledge()
