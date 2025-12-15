-- Add unique constraint for budget upsert to work correctly (replace instead of add)
ALTER TABLE public.budgets 
ADD CONSTRAINT budgets_user_category_month_year_unique 
UNIQUE (user_id, category_id, month, year);