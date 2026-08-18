// src/services/motoboyService.ts
import { supabase } from '../lib/supabase';
import { Motoboy } from '../types';

export const motoboyService = {
  // Buscar todos os motoboys online
  async getOnlineMotoboys(): Promise<Motoboy[]> {
    const { data, error } = await supabase
      .from('motoboys')
      .select(`
        id,
        name,
        phone,
        status,
        is_active,
        is_approved,
        current_latitude,
        current_longitude,
        total_deliveries,
        vehicle_type,
        license_plate,
        current_load,
        max_load
      `)
      .eq('is_active', true)
      .eq('is_approved', true)
      .in('status', ['ONLINE', 'IN_DELIVERY']);

    if (error) throw error;
    return data || [];
  },

  // Contar motoboys online
  async countOnlineMotoboys(): Promise<number> {
    const { count, error } = await supabase
      .from('motoboys')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('is_approved', true)
      .in('status', ['ONLINE', 'IN_DELIVERY']);

    if (error) throw error;
    return count || 0;
  },

  // Buscar motoboys mais ativos (top entregadores)
  async getTopMotoboys(limit: number = 5): Promise<Motoboy[]> {
    const { data, error } = await supabase
      .from('motoboys')
      .select('id, name, total_deliveries, status, vehicle_type')
      .eq('is_active', true)
      .eq('is_approved', true)
      .order('total_deliveries', { ascending: false, nullsLast: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Buscar motoboy por ID
  async getMotoboyById(id: string): Promise<Motoboy | null> {
    const { data, error } = await supabase
      .from('motoboys')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data;
  },

  // Inscrever para mudanças em tempo real dos motoboys
  subscribeToMotoboyStatus(callback: (payload: any) => void) {
    const channel = supabase
      .channel('motoboy-status-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'motoboys',
        },
        (payload) => {
          callback(payload);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // Buscar ganhos de um motoboy específico
  async getMotoboyEarnings(motoboyId: string, days: number = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('motoboy_earnings')
      .select('*')
      .eq('motoboy_id', motoboyId)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (error) throw error;
    return data;
  }
};