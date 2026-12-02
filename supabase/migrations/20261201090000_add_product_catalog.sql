CREATE TABLE public.business_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  variants TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT business_products_user_name_key UNIQUE (user_id, name)
);

ALTER TABLE public.business_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own products" ON public.business_products
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can add their own products" ON public.business_products
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own products" ON public.business_products
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own products" ON public.business_products
  FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_business_products_updated_at
  BEFORE UPDATE ON public.business_products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.invoice_items
  ADD COLUMN selected_variants TEXT[] NOT NULL DEFAULT '{}';
