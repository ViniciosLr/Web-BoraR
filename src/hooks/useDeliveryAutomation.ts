// src/hooks/useDeliveryAutomation.ts
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useDeliveryAutomation() {
  const [loading, setLoading] = useState(false);

  // Função para marcar pedido como pronto e acionar automação
  const markOrderAsReady = async (orderId: string) => {
    setLoading(true);
    try {
      // 1. Buscar configuração do comerciante
      const { data: order, error: orderError } = await supabase
        .from('pedidos')
        .select(`
          *,
          commerces (
            delivery_config,
            service_config
          )
        `)
        .eq('id', orderId)
        .single();

      if (orderError) throw orderError;

      // 2. Verificar se automação está ativada para delivery
      const autoRequestEnabled = order.commerces?.service_config?.delivery?.auto_request_motoboy;

      // 3. Atualizar status para 'pronto'
      const { error: updateError } = await supabase
        .from('pedidos')
        .update({ 
          status: 'pronto',
          ready_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (updateError) throw updateError;

      // 4. Se automação estiver ativada, solicitar motoboy automaticamente
      if (autoRequestEnabled) {
        // Aguardar o delay configurado (ex: 5 segundos para teste)
        const delayMinutes = order.commerces?.delivery_config?.request_delay_minutes || 0;
        setTimeout(async () => {
          await autoRequestMotoboy(orderId);
        }, delayMinutes * 1000);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Erro ao marcar pedido como pronto:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Função para solicitar motoboy automaticamente
  const autoRequestMotoboy = async (orderId: string) => {
    try {
      // Buscar motoboys disponíveis
      const { data: motoboys, error: motoboyError } = await supabase
        .from('motoboys')
        .select('*')
        .eq('status', 'ONLINE')
        .eq('is_active', true)
        .eq('is_approved', true)
        .order('current_load', { ascending: true });

      if (motoboyError) throw motoboyError;

      if (!motoboys || motoboys.length === 0) {
        throw new Error('Nenhum motoboy disponível no momento');
      }

      // Selecionar o motoboy com menor carga
      const selectedMotoboy = motoboys[0];

      // Criar solicitação
      const { error: requestError } = await supabase
        .from('motoboy_requests')
        .insert({
          order_id: orderId,
          commerce_id: (await supabase.from('pedidos').select('commerce_id').eq('id', orderId).single()).data?.commerce_id,
          assigned_motoboy_id: selectedMotoboy.id,
          status: 'assigned',
          assigned_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 2 * 60 * 1000).toISOString()
        });

      if (requestError) throw requestError;

      // Atualizar status do pedido
      await supabase
        .from('pedidos')
        .update({
          status: 'aguardando_motoboy',
          motoboy_id: selectedMotoboy.id,
          motoboy_requested_at: new Date().toISOString(),
          motoboy_assigned_at: new Date().toISOString()
        })
        .eq('id', orderId);

      // Criar notificação para o motoboy
      await supabase
        .from('notifications')
        .insert({
          user_id: selectedMotoboy.user_id,
          type: 'new_order',
          title: 'Nova entrega disponível',
          message: `Pedido #${orderId.slice(0, 8)} pronto para retirada`,
          related_order_id: orderId
        });

      // Registrar log de automação
      await supabase
        .from('delivery_automation_logs')
        .insert({
          order_id: orderId,
          commerce_id: (await supabase.from('pedidos').select('commerce_id').eq('id', orderId).single()).data?.commerce_id,
          action: 'auto_request',
          status: 'success',
          details: { motoboy_id: selectedMotoboy.id }
        });

      return { success: true, motoboy: selectedMotoboy };
    } catch (error: any) {
      console.error('Erro na automação:', error);
      
      // Registrar erro no log
      await supabase
        .from('delivery_automation_logs')
        .insert({
          order_id: orderId,
          commerce_id: (await supabase.from('pedidos').select('commerce_id').eq('id', orderId).single()).data?.commerce_id,
          action: 'auto_request',
          status: 'failed',
          error_message: error.message
        });
      
      return { success: false, error: error.message };
    }
  };

  return {
    markOrderAsReady,
    autoRequestMotoboy,
    loading
  };
}