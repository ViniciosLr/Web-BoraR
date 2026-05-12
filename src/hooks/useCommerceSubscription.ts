import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface CommerceSubscription {
  id: string;
  commerce_id: string;
  plano_id: string;
  tipo_cobranca: 'mensal' | 'anual';
  status: 'ativa' | 'cancelada' | 'expirada' | 'pendente';
  valor: number;
  data_inicio: string;
  data_fim: string;
  data_cancelamento?: string;
  created_at: string;
  updated_at: string;
  plano?: {
    id: string;
    nome: string;
    descricao: string;
    preco_mensal: number;
    preco_anual: number;
    beneficios: string[];
    cor: string;
    destaque: boolean;
  };
}

export interface PaymentQRCode {
  qrcode: string;
  copy_paste: string;
  transaction_id: string;
}

export function useCommerceSubscription(commerceId: string) {
  const [subscription, setSubscription] = useState<CommerceSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingPayment, setIsGeneratingPayment] = useState(false);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);

  // Buscar assinatura ativa do comércio
  const fetchSubscription = async () => {
    if (!commerceId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Buscar assinatura ativa do comércio
      const { data: subscriptionData, error: subError } = await supabase
        .from('commerce_subscriptions')
        .select(`
          *,
          plano:plano_id (
            id,
            nome,
            descricao,
            preco_mensal,
            preco_anual,
            beneficios,
            cor,
            destaque
          )
        `)
        .eq('commerce_id', commerceId)
        .in('status', ['ativa', 'pendente'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (subError && subError.code !== 'PGRST116') throw subError;

      setSubscription(subscriptionData || null);
    } catch (err: any) {
      console.error('Error fetching commerce subscription:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Buscar planos disponíveis
  const fetchAvailablePlans = async () => {
    try {
      const { data, error } = await supabase
        .from('planos')
        .select('*')
        .eq('ativo', true)
        .order('preco_mensal', { ascending: true });

      if (error) throw error;
      setAvailablePlans(data || []);
    } catch (err: any) {
      console.error('Error fetching plans:', err);
    }
  };

  // Calcular dias restantes
  const getDaysRemaining = (endDate: string): number => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Verificar se está perto do vencimento (1 dia)
  const isCloseToExpiration = (): boolean => {
    if (!subscription?.data_fim) return false;
    const daysRemaining = getDaysRemaining(subscription.data_fim);
    return daysRemaining <= 1 && subscription.status === 'ativa';
  };

  // Verificar se precisa de pagamento
  const needsPayment = (): boolean => {
    if (!subscription) return false;
    return isCloseToExpiration() || subscription.status === 'pendente';
  };

  // Gerar QR Code PIX para pagamento
  const generatePaymentQRCode = async (subscriptionId: string): Promise<PaymentQRCode | null> => {
    if (!commerceId) return null;

    try {
      setIsGeneratingPayment(true);
      setError(null);

      // Buscar assinatura
      const { data: sub, error: subError } = await supabase
        .from('commerce_subscriptions')
        .select('*')
        .eq('id', subscriptionId)
        .single();

      if (subError) throw subError;

      // Buscar dados do comércio
      const { data: commerce } = await supabase
        .from('commerces')
        .select('name, email, cnpj')
        .eq('id', commerceId)
        .single();

      // Chamar API para gerar QR Code PIX
      const response = await fetch('/api/pix/commerce-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: sub.id,
          amount: sub.valor,
          description: `Renovação de plano ${sub.tipo_cobranca} - ${commerce?.name}`,
          commerceId: commerceId,
          document: commerce?.cnpj,
          name: commerce?.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao gerar QR Code');
      }

      const data = await response.json();
      
      // Atualizar status da assinatura para pendente
      await supabase
        .from('commerce_subscriptions')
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
            .from('commerce_subscriptions')
            .update({
              status: 'ativa',
              data_inicio: new Date().toISOString(),
              data_fim: newEndDate.toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq('id', subscription.id);
          
          // Atualizar selected_plan_id no comércio
          await supabase
            .from('commerces')
            .update({
              selected_plan_id: subscription.plano_id,
              updated_at: new Date().toISOString(),
            })
            .eq('id', commerceId);
          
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

  // Contratar novo plano
  const subscribeToPlan = async (planoId: string, tipo: 'mensal' | 'anual'): Promise<{ success: boolean; error?: string; subscription?: any }> => {
    try {
      setError(null);

      // Buscar plano
      const { data: plano, error: planoError } = await supabase
        .from('planos')
        .select('*')
        .eq('id', planoId)
        .single();

      if (planoError) throw planoError;

      const valor = tipo === 'mensal' ? plano.preco_mensal : plano.preco_anual;
      const dataInicio = new Date();
      const dataFim = new Date();
      
      if (tipo === 'mensal') {
        dataFim.setMonth(dataFim.getMonth() + 1);
      } else {
        dataFim.setFullYear(dataFim.getFullYear() + 1);
      }

      // Criar assinatura
      const { data: subscription, error: subError } = await supabase
        .from('commerce_subscriptions')
        .insert({
          commerce_id: commerceId,
          plano_id: planoId,
          tipo_cobranca: tipo,
          status: 'pendente',
          valor: valor,
          data_inicio: dataInicio.toISOString(),
          data_fim: dataFim.toISOString(),
        })
        .select()
        .single();

      if (subError) throw subError;

      // Gerar QR Code para pagamento
      const qrData = await generatePaymentQRCode(subscription.id);
      
      return { 
        success: true, 
        subscription: { ...subscription, qrData } 
      };
    } catch (err: any) {
      console.error('Error subscribing to plan:', err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Cancelar assinatura
  const cancelSubscription = async (subscriptionId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('commerce_subscriptions')
        .update({
          status: 'cancelada',
          data_cancelamento: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', subscriptionId);

      if (error) throw error;

      await fetchSubscription();
      return true;
    } catch (err) {
      console.error('Error cancelling subscription:', err);
      return false;
    }
  };

  useEffect(() => {
    if (commerceId) {
      fetchSubscription();
      fetchAvailablePlans();
    }
  }, [commerceId]);

  return {
    subscription,
    loading,
    error,
    availablePlans,
    isGeneratingPayment,
    isCloseToExpiration,
    needsPayment,
    getDaysRemaining,
    generatePaymentQRCode,
    checkPaymentStatus,
    subscribeToPlan,
    cancelSubscription,
    refetch: fetchSubscription,
  };
}