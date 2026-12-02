import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { DEFAULT_PRODUCTS, type ProductCatalogItem } from '@/lib/product-catalog';

export function useProductCatalog() {
  const { user } = useAuth();
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('business_products')
        .select('*')
        .order('name');
      if (error) throw error;

      if (!data.length) {
        const { data: seeded, error: seedError } = await supabase
          .from('business_products')
          .insert(DEFAULT_PRODUCTS.map((product) => ({ ...product, user_id: user.id })))
          .select('*')
          .order('name');
        if (seedError) throw seedError;
        setProducts(seeded || []);
      } else {
        setProducts(data);
      }
    } catch (error) {
      console.error('Could not load product catalog:', error);
      toast.error('Could not load products. Apply the latest database migration and try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { void refresh(); }, [refresh]);

  return { products, loading, refresh };
}
