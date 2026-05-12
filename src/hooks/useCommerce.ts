import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Commerce } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function useCommerce() {
  const [commerce, setCommerce] = useState<Commerce | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchCommerce = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
      // Para admin, não buscar comércio específico
      if (user.role === 'admin') {
        setCommerce(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('commerces')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching commerce:', error);
        setError(error.message);
        setCommerce(null);
      } else {
        setCommerce(data);
      }
    } catch (error) {
      console.error('Error fetching commerce:', error);
      setError('Erro inesperado ao buscar comércio');
      setCommerce(null);
    } finally {
      setLoading(false);
    }
  };

  const createCommerce = async (commerceData: Omit<Commerce, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) throw new Error('Usuário não autenticado');

    try {
      const { data, error } = await supabase
        .from('commerces')
        .insert([{
          ...commerceData,
          user_id: user.id
        }])
        .select()
        .single();

      if (error) throw error;

      setCommerce(data);
      return data;
    } catch (error) {
      console.error('Error creating commerce:', error);
      throw error;
    }
  };

  const updateCommerce = async (updates: Partial<Commerce>) => {
    if (!commerce) throw new Error('Nenhum comércio para atualizar');

    try {
      const { data, error } = await supabase
        .from('commerces')
        .update(updates)
        .eq('id', commerce.id)
        .select()
        .single();

      if (error) throw error;

      setCommerce(data);
      return data;
    } catch (error) {
      console.error('Error updating commerce:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchCommerce();
  }, [user]);

  return { 
    commerce, 
    loading, 
    error,
    refetch: fetchCommerce,
    createCommerce,
    updateCommerce
  };
}