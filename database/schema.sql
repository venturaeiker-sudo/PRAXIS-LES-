-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES (Users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  full_name text,
  role text default 'ABOGADO',
  avatar_url text,
  biometrics_enabled boolean default false,
  onboarding_completed boolean default false,
  firm_id uuid,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- CLIENTS
create table public.clients (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  type text check (type in ('Persona Física', 'Empresa')),
  email text,
  secondary_email text,
  phone text,
  identification text, -- RNC or Cedula
  nationality text,
  address text,
  status text default 'Active',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- CASES
create table public.cases (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  client_id uuid references public.clients(id),
  type text,
  matter text,
  status text default 'Abierto',
  stage text,
  responsible text,
  court text,
  description text,
  next_hearing timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- EVENTS
create table public.events (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  date timestamp with time zone not null,
  type text,
  case_id uuid references public.cases(id),
  description text,
  virtual_link text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- DOCUMENTS
create table public.documents (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  type text,
  case_id uuid references public.cases(id),
  date timestamp with time zone default timezone('utc'::text, now()),
  status text default 'Draft',
  content text,
  storage_path text, -- For file storage reference
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- INVOICES
create table public.invoices (
  id uuid default uuid_generate_v4() primary key,
  number text,
  client_id uuid references public.clients(id),
  amount numeric,
  date timestamp with time zone,
  status text default 'Pending',
  items jsonb, -- Storing items as JSON for simplicity
  download_url text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- TEAM
create table public.team_members (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  role text,
  email text,
  phone text,
  status text default 'Activo',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- JURISPRUDENCE
create table public.jurisprudence (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  court text,
  date timestamp with time zone,
  summary text,
  tags text[],
  is_favorite boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- FINANCIAL ENTRIES
create table public.financial_entries (
  id uuid default uuid_generate_v4() primary key,
  date timestamp with time zone default timezone('utc'::text, now()),
  description text,
  amount numeric,
  type text check (type in ('Income', 'Expense')),
  category text,
  client_id uuid references public.clients(id),
  case_id uuid references public.cases(id),
  status text default 'Pending',
  method text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS (Row Level Security) - Optional but recommended
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.cases enable row level security;
alter table public.documents enable row level security;

-- Simple Policies (Allow all for anon/authenticated for now, for development)
create policy "Allow all access to authenticated users" on public.profiles for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.clients for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.cases for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.documents for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.events for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.invoices for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.team_members for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.jurisprudence for all using (auth.role() = 'authenticated');
create policy "Allow all access to authenticated users" on public.financial_entries for all using (auth.role() = 'authenticated');

-- Also allow Anon for development/testing if needed (remove in production)
create policy "Allow all access to anon users" on public.clients for all using (true);
create policy "Allow all access to anon users" on public.cases for all using (true);
create policy "Allow all access to anon users" on public.documents for all using (true);
create policy "Allow all access to anon users" on public.events for all using (true);
create policy "Allow all access to anon users" on public.profiles for all using (true);
