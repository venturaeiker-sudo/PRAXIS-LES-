-- Client Portal Migration
-- Handles the schema for the Client Access functionality

-- 1. Client Portal Users (Link Auth -> Client Record)
CREATE TABLE IF NOT EXISTS public.client_portal_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- The login user
    firm_id UUID NOT NULL, -- The firm context
    client_id UUID NOT NULL, -- The CRM client record (we assume a 'clients' table exists, if not we mock it below)
    status TEXT DEFAULT 'active', -- active, invited, disabled
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, firm_id) -- One user-profile per firm (usually)
);

-- Ensure core tables exist (If not already created by other migrations)
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    client_id UUID REFERENCES public.clients(id),
    title TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES public.cases(id),
    title TEXT NOT NULL,
    url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    client_id UUID REFERENCES public.clients(id),
    title TEXT NOT NULL,
    amount DECIMAL(12,2),
    status TEXT, -- Paid, Pending
    pdf_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);


-- 2. Client Case Access (The "Lens" for the client)
CREATE TABLE IF NOT EXISTS public.client_case_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
    firm_id UUID NOT NULL,
    is_visible BOOLEAN DEFAULT false,
    client_friendly_name TEXT, -- Optional override for title
    client_friendly_status TEXT, -- "Waiting for Judge" instead of "Proc. Phase 2"
    progress_percentage INT DEFAULT 0,
    next_step_desc TEXT,
    responsible_lawyer_id UUID, -- internal ref
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(case_id)
);

-- 3. Client Documents Access
CREATE TABLE IF NOT EXISTS public.client_documents_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
    is_shared BOOLEAN DEFAULT false,
    shared_at TIMESTAMPTZ,
    client_notes TEXT,
    UNIQUE(document_id)
);

-- 4. Client Messages (Secure Inbox)
CREATE TABLE IF NOT EXISTS public.client_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    case_id UUID REFERENCES public.cases(id), -- Optional context
    sender_type TEXT NOT NULL, -- 'CLIENT' or 'FIRM'
    sender_id UUID NOT NULL, -- auth.uid
    content TEXT NOT NULL,
    attachments JSONB DEFAULT '[]'::jsonb,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. AI Reports for Clients
CREATE TABLE IF NOT EXISTS public.client_ai_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id),
    firm_id UUID NOT NULL,
    generated_at TIMESTAMPTZ DEFAULT now(),
    report_period TEXT, -- 'October 2025'
    summary_text TEXT,
    progress_notes TEXT,
    tasks_for_client JSONB DEFAULT '[]'::jsonb,
    risk_assessment TEXT,
    tone_score INT -- Internal metric
);

-- Enable RLS
ALTER TABLE public.client_portal_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_case_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_documents_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_ai_reports ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES (Simplified for Logic)

-- Policy: Clients can only see their OWN portal user record
CREATE POLICY "Clients view own profile" ON public.client_portal_users
    FOR SELECT USING (auth.uid() = user_id);

-- Policy: Clients can see CASE ACCESS info if they own the related client record
-- Note: This requires a JOIN or exists check. For performance, we might store client_id on case_access, or rely on case -> client link.
-- To make this strictly secure:
-- 1. Auth user -> client_portal_users (get client_id)
-- 2. Check if case.client_id == user.client_id
-- This is complex in pure SQL RLS without helper functions, but standard in Supabase.

-- Helper function to get current client_id
CREATE OR REPLACE FUNCTION get_auth_client_id() RETURNS UUID AS $$
    SELECT client_id FROM public.client_portal_users WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Case Access Policy
CREATE POLICY "Clients view accessible cases" ON public.client_case_access
    FOR SELECT USING (
        is_visible = true 
        AND case_id IN (
            SELECT id FROM public.cases WHERE client_id = get_auth_client_id()
        )
    );

-- Messages Policy
CREATE POLICY "Clients view own messages" ON public.client_messages
    FOR SELECT USING (
        client_id = get_auth_client_id()
    );

CREATE POLICY "Clients send messages" ON public.client_messages
    FOR INSERT WITH CHECK (
        client_id = get_auth_client_id() AND sender_type = 'CLIENT'
    );

-- Documents Policy
CREATE POLICY "Clients view shared docs" ON public.client_documents_access
    FOR SELECT USING (
        is_shared = true
        AND document_id IN (
            SELECT d.id FROM public.documents d
            JOIN public.cases c ON d.case_id = c.id
            WHERE c.client_id = get_auth_client_id()
        )
    );

-- AI Reports
CREATE POLICY "Clients view own reports" ON public.client_ai_reports
    FOR SELECT USING (client_id = get_auth_client_id());

