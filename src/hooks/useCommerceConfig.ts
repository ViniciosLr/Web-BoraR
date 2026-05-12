import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface CommerceConfig {
  id: string;
  opening_time: string | null;
  closing_time: string | null;
  delivery_config: any;
  service_config: any;
  payment_methods: string[];
  certificates: Certificate[];
}

export interface Certificate {
  id: string;
  title: string;
  description: string;
  image_url: string;
  issued_by: string;
  issued_date: string;
  expiry_date?: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
  icon_name: string;
}

export interface ServiceType {
  id: string;
  name: 'delivery' | 'takeaway' | 'dine_in';
  label: string;
  is_active: boolean;
  min_order_value?: number;
  delivery_fee?: number;
  auto_request_motoboy?: boolean;
  auto_accept_motoboy?: boolean;
  card_machine_enabled?: boolean;
  card_machine_fee?: number;
}

export function useCommerceConfig(commerceId: string) {
  const [config, setConfig] = useState<CommerceConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<PaymentMethod[]>([]);
  const { user } = useAuth();

  // Buscar configuração do comércio
  const fetchConfig = async () => {
    if (!commerceId) return;

    try {
      setLoading(true);
      setError(null);

      // Buscar dados do comércio
      const { data: commerce, error: commerceError } = await supabase
        .from('commerces')
        .select('*')
        .eq('id', commerceId)
        .single();

      if (commerceError) throw commerceError;

      // Buscar métodos de pagamento configurados
      const { data: paymentConfigs, error: paymentError } = await supabase
        .from('commerce_payment_config')
        .select('payment_method_code')
        .eq('commerce_id', commerceId)
        .eq('is_active', true);

      if (paymentError) throw paymentError;

      const paymentMethods = paymentConfigs?.map(p => p.payment_method_code) || [];

      setConfig({
        id: commerce.id,
        opening_time: commerce.opening_time,
        closing_time: commerce.closing_time,
        delivery_config: commerce.delivery_config || {},
        service_config: commerce.service_config || {},
        payment_methods: paymentMethods,
        certificates: [], // Implementar se necessário
      });

    } catch (err: any) {
      console.error('Error fetching commerce config:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Buscar métodos de pagamento disponíveis
  const fetchAvailablePaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setAvailablePaymentMethods(data || []);
    } catch (err: any) {
      console.error('Error fetching payment methods:', err);
    }
  };

  // Salvar horário de funcionamento
  const saveBusinessHours = async (opening: string | null, closing: string | null) => {
    if (!commerceId) return { success: false, error: 'Commerce ID not found' };

    try {
      const { error } = await supabase
        .from('commerces')
        .update({
          opening_time: opening,
          closing_time: closing,
          updated_at: new Date().toISOString()
        })
        .eq('id', commerceId);

      if (error) throw error;

      // Atualizar estado local
      if (config) {
        setConfig({
          ...config,
          opening_time: opening,
          closing_time: closing
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Error saving business hours:', err);
      return { success: false, error: err.message };
    }
  };

  // Salvar métodos de pagamento
  const savePaymentMethods = async (methodCodes: string[]) => {
    if (!commerceId) return { success: false, error: 'Commerce ID not found' };

    try {
      // Buscar configurações atuais
      const { data: currentConfigs, error: fetchError } = await supabase
        .from('commerce_payment_config')
        .select('payment_method_code, id')
        .eq('commerce_id', commerceId);

      if (fetchError) throw fetchError;

      const currentCodes = currentConfigs?.map(c => c.payment_method_code) || [];
      
      // Métodos a serem adicionados
      const toAdd = methodCodes.filter(code => !currentCodes.includes(code));
      
      // Métodos a serem removidos
      const toRemove = currentConfigs?.filter(c => !methodCodes.includes(c.payment_method_code)) || [];

      // Adicionar novos métodos
      if (toAdd.length > 0) {
        const newConfigs = toAdd.map(code => ({
          commerce_id: commerceId,
          payment_method_code: code,
          is_active: true,
          requires_card_machine: ['credit_card', 'debit_card'].includes(code),
          card_machine_fee_percentage: code === 'credit_card' ? 2.5 : (code === 'debit_card' ? 1.5 : 0),
          additional_fee: 0,
          min_order_value: 0,
          max_order_value: null
        }));

        const { error: insertError } = await supabase
          .from('commerce_payment_config')
          .insert(newConfigs);

        if (insertError) throw insertError;
      }

      // Remover métodos não selecionados
      if (toRemove.length > 0) {
        const { error: deleteError } = await supabase
          .from('commerce_payment_config')
          .delete()
          .in('id', toRemove.map(c => c.id));

        if (deleteError) throw deleteError;
      }

      // Atualizar estado local
      if (config) {
        setConfig({
          ...config,
          payment_methods: methodCodes
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Error saving payment methods:', err);
      return { success: false, error: err.message };
    }
  };

  // Salvar tipos de serviço
  const saveServiceTypes = async (services: ServiceType[]) => {
    if (!commerceId) return { success: false, error: 'Commerce ID not found' };

    try {
      // Construir service_config
      const serviceConfig: any = {
        delivery: { enabled: false, min_order_value: null, delivery_fee: null, auto_request_motoboy: false, card_machine_enabled: false, card_machine_fee: 0 },
        takeaway: { enabled: false, min_order_value: null },
        dine_in: { enabled: false, min_order_value: null }
      };

      let deliveryConfig = config?.delivery_config || {
        auto_request_motoboy: false,
        motoboy_selection: 'manual',
        max_wait_time_minutes: 30,
        request_delay_minutes: 5,
        card_machine: {
          enabled: false,
          provider: 'mercadopago',
          device_return_fee: 5.00,
          provider_fee_percentage: 2.5
        }
      };

      for (const service of services) {
        if (service.name === 'delivery') {
          serviceConfig.delivery = {
            enabled: service.is_active,
            min_order_value: service.min_order_value || null,
            delivery_fee: service.delivery_fee || null,
            auto_request_motoboy: service.auto_request_motoboy || false,
            card_machine_enabled: service.card_machine_enabled || false,
            card_machine_fee: service.card_machine_fee || 0
          };
          
          // Atualizar delivery_config
          deliveryConfig = {
            ...deliveryConfig,
            auto_request_motoboy: service.auto_request_motoboy || false,
            motoboy_selection: service.auto_accept_motoboy ? 'automatic' : 'manual'
          };
        } else if (service.name === 'takeaway') {
          serviceConfig.takeaway = {
            enabled: service.is_active,
            min_order_value: service.min_order_value || null
          };
        } else if (service.name === 'dine_in') {
          serviceConfig.dine_in = {
            enabled: service.is_active,
            min_order_value: service.min_order_value || null
          };
        }
      }

      const { error } = await supabase
        .from('commerces')
        .update({
          service_config: serviceConfig,
          delivery_config: deliveryConfig,
          updated_at: new Date().toISOString()
        })
        .eq('id', commerceId);

      if (error) throw error;

      // Atualizar estado local
      if (config) {
        setConfig({
          ...config,
          service_config: serviceConfig,
          delivery_config: deliveryConfig
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Error saving service types:', err);
      return { success: false, error: err.message };
    }
  };

  // Adicionar certificado (mock - implementar se necessário)
  const addCertificate = async (certificate: Omit<Certificate, 'id'>) => {
    // Implementar se necessário
    return { success: true, data: { id: Date.now().toString(), ...certificate } };
  };

  // Remover certificado (mock - implementar se necessário)
  const removeCertificate = async (id: string) => {
    // Implementar se necessário
    return { success: true };
  };

  useEffect(() => {
    if (commerceId) {
      fetchConfig();
      fetchAvailablePaymentMethods();
    }
  }, [commerceId]);

  return {
    config,
    loading,
    error,
    availablePaymentMethods,
    saveBusinessHours,
    savePaymentMethods,
    saveServiceTypes,
    addCertificate,
    removeCertificate,
    refetch: fetchConfig
  };
}