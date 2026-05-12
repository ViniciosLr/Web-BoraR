// src/components/guards/CommerceGuard.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface CommerceGuardProps {
  children: React.ReactNode;
}

type CommerceStatus = 'pending' | 'approved' | 'rejected' | 'banned';

export function CommerceGuard({ children }: CommerceGuardProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    checkCommerceApproval();
  }, []);

  const checkCommerceApproval = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      // Buscar status do comércio
      const { data: commerce, error } = await supabase
        .from('commerces')
        .select('approval_status')
        .eq('user_id', session.user.id)
        .single();

      if (error || !commerce) {
        // Se não tem comércio, redireciona para cadastro
        navigate('/cadastro');
        return;
      }

      // Verificar status
      switch (commerce.approval_status) {
        case 'approved':
          setIsApproved(true);
          break;
        case 'pending':
          navigate('/commerce-status');
          break;
        case 'rejected':
        case 'banned':
          navigate('/commerce-status');
          break;
        default:
          navigate('/commerce-status');
      }
    } catch (error) {
      console.error('Erro ao verificar status:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return isApproved ? <>{children}</> : null;
}