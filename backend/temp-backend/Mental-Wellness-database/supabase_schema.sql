-- Run this SQL in your Supabase SQL Editor to create all required tables.

create extension if not exists "pgcrypto";

create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    username text not null,
    email text not null unique,
    password_hash text not null,
    full_name text default '',
    avatar text default '/placeholder-user.jpg',
    age integer,
    gender text,
    personality_id text,
    personality_type text default 'Unknown',
    friends jsonb not null default '[]'::jsonb,
    sent_friend_requests jsonb not null default '[]'::jsonb,
    received_friend_requests jsonb not null default '[]'::jsonb,
    onboarding_status jsonb not null default '{}'::jsonb,
    streak integer not null default 0,
    last_task_completion_date timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.personalities (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null unique references public.users(id) on delete cascade,
    personality_type text not null,
    introversion_score integer not null default 0,
    extraversion_score integer not null default 0,
    intuition_score integer not null default 0,
    sensing_score integer not null default 0,
    thinking_score integer not null default 0,
    feeling_score integer not null default 0,
    judging_score integer not null default 0,
    perceiving_score integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    title text not null,
    description text,
    category text,
    status text not null default 'pending',
    created_at timestamptz not null default now(),
    due_date timestamptz
);

create table if not exists public.conversations (
    id uuid primary key default gen_random_uuid(),
    conversation_id text not null unique,
    user_id uuid not null references public.users(id) on delete cascade,
    title text not null default 'New Chat',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.chats (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    conversation_id text not null,
    user_message text not null,
    bot_response text not null,
    pinecone_id text,
    timestamp timestamptz not null default now()
);

create table if not exists public.posts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    content text not null,
    image_url text,
    likes jsonb not null default '[]'::jsonb,
    comments jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

create table if not exists public.risk_events (
    id uuid primary key default gen_random_uuid(),
    user_id text not null,
    risk_level text not null,
    message text not null,
    timestamp timestamptz not null default now()
);

create table if not exists public.questions (
    id integer primary key,
    question text not null,
    dimension jsonb not null
);

create index if not exists idx_tasks_user_id on public.tasks(user_id);
create index if not exists idx_conversations_user_id on public.conversations(user_id);
create index if not exists idx_chats_conversation_id on public.chats(conversation_id);
create index if not exists idx_chats_user_id on public.chats(user_id);
create index if not exists idx_posts_created_at on public.posts(created_at desc);
