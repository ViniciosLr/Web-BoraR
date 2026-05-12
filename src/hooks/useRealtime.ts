import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

interface RealtimeConfig {
  table: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  filter?: string;
  callback: (payload: any) => void;
}

export function useRealtime({ table, event = '*', filter, callback }: RealtimeConfig) {
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    let subscription = supabase
      .channel(`realtime-${table}`)
      .on(
        'postgres_changes',
        {
          event,
          schema: 'public',
          table,
          filter,
        },
        callback
      );

    subscription.subscribe();
    subscriptionRef.current = subscription;

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [table, event, filter, callback]);
}