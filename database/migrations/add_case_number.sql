
-- Add case_number column to cases table
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS case_number text;

-- Optional: Add unique constraint if desired
-- ALTER TABLE public.cases ADD CONSTRAINT cases_case_number_key UNIQUE (case_number);
