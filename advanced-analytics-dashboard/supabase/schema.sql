-- =========================
-- PROFILES TABLE
-- =========================

create table profiles (
    id uuid primary key,
    email text,
    full_name text,
    avatar_url text,
    role text default 'user',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- =========================
-- ANALYTICS TABLE
-- =========================

create table analytics (
    id uuid primary key default gen_random_uuid(),
    month text,
    users integer default 0,
    revenue numeric default 0,
    events integer default 0,
    growth numeric default 0,
    created_at timestamptz default now()
);

-- =========================
-- REPORTS TABLE
-- =========================

create table reports (
    id uuid primary key default gen_random_uuid(),
    title text,
    date date,
    created_at timestamptz default now()
);

-- =========================
-- TEAM MEMBERS TABLE
-- =========================

create table team_members (
    id uuid primary key default gen_random_uuid(),
    full_name text,
    email text,
    role text default 'user',
    created_at timestamptz default now()
);
