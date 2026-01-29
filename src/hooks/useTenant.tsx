import React, { createContext, useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';

type Tenant = Database['public']['Tables']['tenants']['Row'];

interface TenantContextType {
  tenant: Tenant | null;
  loading: boolean;
  error: string | null;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const { slug } = useParams<{ slug: string }>();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTenant() {
      if (!slug) return;
      
      setLoading(true);
      try {
        const { data, error: fetchError } = await supabase
          .from('tenants')
          .select('*')
          .eq('slug', slug)
          .single();

        if (fetchError) throw fetchError;
        setTenant(data);
      } catch (err: any) {
        console.error('Error fetching tenant:', err);
        setError(err.message || 'Loja não encontrada');
      } finally {
        setLoading(false);
      }
    }

    fetchTenant();
  }, [slug]);

  return (
    <TenantContext.Provider value={{ tenant, loading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}
