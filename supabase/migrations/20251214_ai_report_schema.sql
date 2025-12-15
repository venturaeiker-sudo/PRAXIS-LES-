-- Create AI Reports Table
CREATE TABLE IF NOT EXISTS public.ai_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  firm_id UUID NOT NULL, -- Logical reference to the firm
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  status TEXT CHECK (status IN ('generating', 'completed', 'failed')) DEFAULT 'generating',
  overview_health TEXT CHECK (overview_health IN ('Red', 'Yellow', 'Green')),
  executive_summary TEXT,
  kpis JSONB,          -- Stores the aggregated numerics
  risk_analysis JSONB, -- Stores the list of risky cases and analysis
  improvement_plan JSONB, -- Stores the suggested actions
  pdf_url TEXT,
  generated_by UUID    -- Logical reference to the user who triggered it
);

-- Index for faster filtering by firm
CREATE INDEX IF NOT EXISTS idx_ai_reports_firm_id ON public.ai_reports(firm_id);
CREATE INDEX IF NOT EXISTS idx_ai_reports_created_at ON public.ai_reports(created_at DESC);

-- RLS Policies
ALTER TABLE public.ai_reports ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see reports for their firm
-- Note: 'firm_id' in auth.users metadata or public.profiles is assumed.
-- Adjust this policy based on your actual user profiles table.
-- CREATE POLICY "Users can view own firm reports" ON public.ai_reports
-- FOR SELECT USING (
--   firm_id = (SELECT firm_id FROM public.users WHERE id = auth.uid()) 
-- );

-- Function to help fetching metrics (Example Implementation)
-- You should deploy this via the Supabase SQL Editor
CREATE OR REPLACE FUNCTION get_firm_kpis(target_firm_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_cases INT;
  active_cases INT;
  overdue_tasks INT;
  result JSONB;
BEGIN
  -- Example queries - Replace table names with your actual tables
  -- SELECT count(*) INTO total_cases FROM public.cases WHERE firm_id = target_firm_id;
  -- SELECT count(*) INTO active_cases FROM public.cases WHERE firm_id = target_firm_id AND status != 'Closed';
  
  -- Mock return for now until you link real tables
  result := jsonb_build_object(
    'activeCases', 25, 
    'casesAtRisk', 5,
    'openTasks', 12,
    'upcomingHearings', 3,
    'billedThisMonth', 150000,
    'productivityScore', 82, 
    'casesDelayed', 4
  );
  
  RETURN result;
END;
$$;
