-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. App Modules Catalog (Global)
CREATE TABLE IF NOT EXISTS public.app_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT UNIQUE NOT NULL, -- crm, billing, hr_employees, etc.
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'general', -- 'Core', 'Finance', 'hr', etc.
    is_core BOOLEAN DEFAULT false,
    route_base TEXT, -- /crm, /recursos-humanos
    icon TEXT,
    min_plan TEXT DEFAULT 'free', -- free, pro, enterprise
    min_role TEXT DEFAULT 'user', -- user, admin
    dependencies JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'active', -- active, deprecated, beta
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Firm Modules (What each firm has enabled)
CREATE TABLE IF NOT EXISTS public.firm_modules (
    firm_id UUID NOT NULL, -- References your existing firms table
    module_id UUID REFERENCES public.app_modules(id) ON DELETE CASCADE,
    enabled BOOLEAN DEFAULT false,
    enabled_at TIMESTAMP WITH TIME ZONE,
    source TEXT DEFAULT 'manual', -- plan, manual, admin
    settings JSONB DEFAULT '{}'::jsonb,
    PRIMARY KEY (firm_id, module_id)
);

-- 3. Audit Log for Modules
CREATE TABLE IF NOT EXISTS public.firm_modules_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    module_id UUID NOT NULL,
    action TEXT NOT NULL, -- enable|disable|update_settings
    actor_user_id UUID,
    payload JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CRM Tables
CREATE TABLE IF NOT EXISTS public.crm_stages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    name TEXT NOT NULL,
    color TEXT,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.crm_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    source TEXT,
    status TEXT DEFAULT 'New',
    client_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.crm_deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firm_id UUID NOT NULL,
    lead_id UUID REFERENCES public.crm_leads(id) ON DELETE CASCADE,
    stage_id UUID REFERENCES public.crm_stages(id),
    title TEXT NOT NULL,
    amount DECIMAL(12,2),
    probability INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. Website Builder Tables
CREATE TABLE IF NOT EXISTS public.firm_websites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  subdomain TEXT UNIQUE,
  custom_domain TEXT,
  theme JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.firm_website_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id UUID NOT NULL REFERENCES public.firm_websites(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  page_type TEXT NOT NULL DEFAULT 'custom',
  blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (website_id, slug)
);

CREATE TABLE IF NOT EXISTS public.firm_website_deploys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  website_id UUID NOT NULL REFERENCES public.firm_websites(id) ON DELETE CASCADE,
  version INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  output JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Virtual Secretary (Notification System) Tables

-- Event Bus
CREATE TABLE IF NOT EXISTS public.notification_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  event_type TEXT NOT NULL,                 -- hearing.scheduled, case.updated...
  entity_type TEXT NOT NULL,                -- case, hearing, document, task
  entity_id UUID NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb, -- Structured event data
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Rules
CREATE TABLE IF NOT EXISTS public.notification_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  event_type TEXT NOT NULL,
  conditions JSONB NOT NULL DEFAULT '{}'::jsonb,  -- {"role_in":["abogado"],"case_assigned":true}
  recipients JSONB NOT NULL DEFAULT '{}'::jsonb,  -- {"clients":true,"staff_roles":["abogado","paralegal"]}
  channels JSONB NOT NULL DEFAULT '["email"]'::jsonb, -- ["email","whatsapp"]
  schedule JSONB NOT NULL DEFAULT '{}'::jsonb,    -- quiet hours, delays, reminders
  priority TEXT NOT NULL DEFAULT 'normal',        -- low|normal|high|urgent
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Contacts and Preferences
CREATE TABLE IF NOT EXISTS public.notification_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  person_type TEXT NOT NULL,               -- client|staff
  person_id UUID NOT NULL,                 -- id del cliente o empleado/abogado
  email TEXT,
  whatsapp TEXT,
  preferred_channel TEXT NOT NULL DEFAULT 'email',
  whatsapp_opt_in BOOLEAN NOT NULL DEFAULT false,
  do_not_disturb JSONB NOT NULL DEFAULT '{}'::jsonb, -- {"from":"20:00","to":"09:00"}
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Templates
CREATE TABLE IF NOT EXISTS public.notification_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  channel TEXT NOT NULL,                   -- email|whatsapp
  subject TEXT,                            -- email only
  body TEXT NOT NULL,                      -- with variables {{case_name}}
  tone TEXT NOT NULL DEFAULT 'formal',     -- formal|cercano|premium
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (firm_id, event_type, channel)
);

-- Outbox
CREATE TABLE IF NOT EXISTS public.notification_outbox (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firm_id UUID NOT NULL,
  event_id UUID REFERENCES public.notification_events(id) ON DELETE SET NULL,
  recipient_type TEXT NOT NULL,            -- client|staff
  recipient_id UUID NOT NULL,
  channel TEXT NOT NULL,                   -- email|whatsapp
  to_address TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',   -- queued|sent|failed|blocked
  attempts INT NOT NULL DEFAULT 0,
  last_error TEXT,
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- RLS Policies (All Tables update)
ALTER TABLE public.app_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.firm_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.firm_modules_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_leads ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.firm_websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.firm_website_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.firm_website_deploys ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;


-- General RLS Policies for new tables (Standard "firm_id" check)
CREATE POLICY "Users manage own notifications" ON public.notification_events FOR ALL USING (firm_id IN (SELECT firm_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users manage own rules" ON public.notification_rules FOR ALL USING (firm_id IN (SELECT firm_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users manage own contacts" ON public.notification_contacts FOR ALL USING (firm_id IN (SELECT firm_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users manage own templates" ON public.notification_templates FOR ALL USING (firm_id IN (SELECT firm_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users manage own outbox" ON public.notification_outbox FOR ALL USING (firm_id IN (SELECT firm_id FROM public.profiles WHERE id = auth.uid()));


-- Seed: App Modules Update
INSERT INTO public.app_modules (key, name, description, category, is_core, route_base, min_plan, min_role, dependencies, icon)
VALUES
-- CRM
('crm', 'CRM Jurídico', 'Gestión de prospectos y pipeline de ventas.', 'Growth', false, '/crm', 'free', 'user', '[]', 'Users'),
('billing', 'Facturación', 'Facturas y control de gastos.', 'Finance', false, '/billing', 'pro', 'admin', '[]', 'CreditCard'),
('jurisprudence', 'Jurisprudencia IA', 'Buscador inteligente de sentencias.', 'Legal', false, '/jurisprudence', 'pro', 'user', '[]', 'Scale'),

-- Website Builder
('legal_website_builder','Web IA del Bufete','Crea y publica la web del bufete con IA, SEO y páginas legales.','legal',false,'/website-builder','pro','admin','[]', 'Globe'),

-- Virtual Secretary (NEW)
('virtual_secretary','Secretaria Virtual IA','Notificaciones omnicanal a clientes y equipo; reglas, plantillas y agente IA.','ops',false,'/virtual-secretary','pro','admin','[]', 'Bot'),

-- RRHH Core
('hr_employees','Empleados','Gestión de empleados, roles, salarios base y estatus.','hr',true,'/hr/app-center?tab=empleados','free','user','[]', 'Users'),
('hr_vacations','Vacaciones','Solicitudes, balances y pasivo de vacaciones.','hr',true,'/hr/app-center?tab=vacaciones','free','user','[]', 'Sun'),
('hr_payroll','Nóminas','Generación, aprobación y pago de nómina.','hr',true,'/hr/app-center?tab=nominas','pro','admin','[]', 'DollarSign'),
('hr_contracts','Contratos','Contratos, versiones, vencimientos y renovaciones.','hr',true,'/hr/app-center?tab=contratos','free','admin','[]', 'FileText'),
('hr_incidents','Incidencias','Amonestaciones, ausencias y prestaciones.','hr',true,'/hr/app-center?tab=incidencias','free','admin','[]', 'AlertTriangle'),
('hr_overtime','Horas Extras','Registro y validación de horas extra.','hr',true,'/hr/app-center?tab=horas-extras','free','user','[]', 'Clock'),
('hr_employee_finance','Finanzas Empleados','Préstamos, consumos a crédito y deudas.','hr',true,'/hr/app-center?tab=finanzas','pro','admin','[]', 'Wallet'),

-- RRHH Legal-Ready
('legal_timesheets','Horas Facturables','Timesheets por cliente/caso; productividad legal.','hr',false,'/hr/legal/timesheets','pro','user','[]', 'Timer'),
('legal_case_staffing','Asignación a Casos','Carga laboral y staffing por caso.','hr',false,'/hr/legal/staffing','pro','admin','[]', 'Briefcase'),
('legal_compliance','Cumplimiento & Licencias','Alertas de licencias, cursos y certificaciones.','hr',false,'/hr/legal/compliance','pro','admin','[]', 'Award'),
('legal_access','Confidencialidad & Accesos','Permisos por caso/cliente y perfil del empleado.','hr',false,'/hr/legal/access','enterprise','admin','[]', 'Lock')

ON CONFLICT (key) DO UPDATE SET 
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    route_base = EXCLUDED.route_base,
    min_plan = EXCLUDED.min_plan,
    min_role = EXCLUDED.min_role,
    icon = EXCLUDED.icon;
