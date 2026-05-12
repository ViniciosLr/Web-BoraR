// pages/CommerceConfig.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { CommerceConfigPage } from '../components/commerce/CommerceConfigPage';
import { Loader2, AlertCircle } from 'lucide-react';

export function CommerceConfig() {
  const { user } = useAuth();
  const [commerceId, setCommerceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCommerce = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error: commerceError } = await supabase
          .from('commerces')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (commerceError) throw commerceError;
        
        if (!data) {
          setError('Nenhum estabelecimento encontrado para este usuário.');
        } else {
          setCommerceId(data.id);
        }
      } catch (err) {
        console.error('Erro ao buscar commerce:', err);
        setError('Erro ao carregar configurações do estabelecimento.');
      } finally {
        setLoading(false);
      }
    };

    fetchCommerce();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !commerceId) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Erro ao carregar configurações
          </h3>
          <p className="text-gray-600">{error || 'Estabelecimento não encontrado'}</p>
        </div>
      </div>
    );
  }

  return <CommerceConfigPage commerceId={commerceId} />;
}