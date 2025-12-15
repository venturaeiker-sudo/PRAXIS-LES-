-- Add two_factor_enabled column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS two_factor_enabled boolean DEFAULT false;

-- Update existing records to have false by default (redundant with default but safe)
UPDATE public.profiles 
SET two_factor_enabled = false 
WHERE two_factor_enabled IS NULL;
