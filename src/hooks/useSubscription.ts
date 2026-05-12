import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Subscription {
  id: string;
  cliente_id: string;
  plano_id: string;
  tipo_cobranca: 'mensal' | 'anual';
  status: 'ativa' | 'cancelada' | 'expirada' | 'pendente';
  valor: number;
  data_inicio: string;
  data_fim: string;
  data_cancelamento?: string;
  plano?: {
    nome: string;
    descricao: string;
    beneficios: string[];
  };
}

export interface PaymentQRCode {
  qrcode: string;
  copy_paste: string;
  transaction_id: string;
}

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingPayment, setIsGeneratingPayment] = useState(false);

  // Buscar assinatura ativa do cliente
  const fetchSubscription = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Buscar cliente pelo user_id
      const { data: cliente, error: clienteError } = await supabase
        .from('clientes')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (clienteError) throw clienteError;

      // Buscar assinatura ativa
      const { data: subscriptionData, error: subError } = await supabase
        .from('assinaturas')
        .select(`
          *,
          plano:plano_id (
            nome,
            descricao,
            beneficios
          )
        `)
        .eq('cliente_id', cliente.id)
        .in('status', ['ativa', 'pendente'])
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (subError && subError.code !== 'PGRST116') throw subError;

      setSubscription(subscriptionData || null);
    } catch (err: any) {
      console.error('Error fetching subscription:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Gerar QR Code PIX para pagamento
  const generatePaymentQRCode = async (subscriptionId: string): Promise<PaymentQRCode | null> => {
    if (!user) return null;

    try {
      setIsGeneratingPayment(true);
      setError(null);

      // Buscar assinatura
      const { data: sub, error: subError } = await supabase
        .from('assinaturas')
        .select('*')
        .eq('id', subscriptionId)
        .single();

      if (subError) throw subError;

      // Chamar API para gerar QR Code PIX
      const response = await fetch('/api/pix/subscription-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: sub.id,
          amount: sub.valor,
          description: `Renovação de plano ${sub.tipo_cobranca} - R$ ${sub.valor}`,
          customerId: user.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao gerar QR Code');
      }

      const data = await response.json();
      
      // Atualizar status da assinatura para pendente
      await supabase
        .from('assinaturas')
        .update({ status: 'pendente', updated_at: new Date().toISOString() })
        .eq('id', subscriptionId);

      return {
        qrcode: data.qrcode,
        copy_paste: data.copy_paste,
        transaction_id: data.transaction_id,
      };
    } catch (err: any) {
      console.error('Error generating PIX:', err);
      setError(err.message);
      return null;
    } finally {
      setIsGeneratingPayment(false);
    }
  };

  // Verificar status do pagamento
  const checkPaymentStatus = async (transactionId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/pix/check-status?transaction_id=${transactionId}`);
      const data = await response.json();
      
      if (data.status === 'approved') {
        // Atualizar assinatura
        if (subscription) {
          const newEndDate = new Date();
          if (subscription.tipo_cobranca === 'mensal') {
            newEndDate.setMonth(newEndDate.getMonth() + 1);
          } else {
            newEndDate.setFullYear(newEndDate.getFullYear() + 1);
          }
          
          await supabase
            .from('assinaturas')
            .update({
              status: 'ativa',
              data_inicio: new Date().toISOString(),
              data_fim: newEndDate.toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq('id', subscription.id);
          
          await fetchSubscription();
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error checking payment:', err);
      return false;
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, [user]);

  return {
    subscription,
    loading,
    error,
    isGeneratingPayment,
    generatePaymentQRCode,
    checkPaymentStatus,
    refetch: fetchSubscription,
  };
}