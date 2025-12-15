-- Add currency column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN currency text DEFAULT 'USD';

-- Add a comment for documentation
COMMENT ON COLUMN public.profiles.currency IS 'User preferred currency code (e.g., USD, EUR, GBP)';