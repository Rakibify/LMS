import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  name: string;
  name_bn: string | null;
  slug: string;
  description: string | null;
  price: number;
  original_price: number | null;
  category: string;
  image_url: string | null;
  images: string[];
  features: string[];
  is_active: boolean;
  is_featured: boolean;
  stock: number;
  download_url: string | null;
  delivery_type: string;
  badge: string | null;
  rating: number;
  reviews: number;
  sold: number;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  name_bn: string | null;
  slug: string;
  icon: string | null;
  image_url: string | null;
  badge: string | null;
  sort_order: number;
  is_active: boolean;
}

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      setProducts((data as any as Product[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  return { products, loading };
};

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      setCategories((data as any as Category[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  return { categories, loading };
};
