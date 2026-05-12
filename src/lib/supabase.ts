import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env file and ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.'
  );
}

// Validate URL format
try {
  new URL(supabaseUrl);
} catch {
  throw new Error('VITE_SUPABASE_URL must be a valid URL');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      // Tabelas de usuários e perfis
      user_profiles: {
        Row: {
          id: string;
          role: string;
          is_active: boolean;
          last_login: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role: string;
          is_active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: string;
          is_active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      
      // Tabelas de clientes
      clientes: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          phone: string;
          address: string;
          total_orders: number;
          is_blocked: boolean;
          created_at: string;
          updated_at: string;
          cpf: string | null;
          expo_push_token: string | null;
          city: string | null;
          ban_reason: string | null;
          banned_at: string | null;
          banned_by: string | null;
          profile_image_url: string | null;
        };
      };
      
      // Tabelas de motoboys
      motoboys: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          phone: string;
          vehicle_type: string;
          license_plate: string;
          is_online: boolean;
          is_active: boolean;
          is_approved: boolean;
          last_activity: string;
          total_deliveries: number;
          monthly_fee_total: number;
          fee_status: string;
          created_at: string;
          updated_at: string;
          cpf: string | null;
          vehicle_document_url: string | null;
          cnh_url: string | null;
          vehicle_photo_url: string | null;
          driver_photo_url: string | null;
          profile_completed: boolean;
          status: string;
          current_latitude: number | null;
          current_longitude: number | null;
          expo_push_token: string | null;
          fast_deliveries: number;
          slow_deliveries: number;
          has_card_machine: boolean;
          card_machine_type: string | null;
          current_load: number;
          max_load: number;
        };
      };
      
      // Tabelas de comércios
      commerces: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          phone: string;
          address: string;
          latitude: number | null;
          longitude: number | null;
          is_active: boolean;
          category: string;
          description: string;
          image_url: string | null;
          created_at: string;
          updated_at: string;
          opening_time: string | null;
          closing_time: string | null;
          delivery_config: any;
          service_config: any;
          payout_config: any;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          phone: string;
          address: string;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
          category?: string;
          description?: string;
          image_url?: string | null;
          created_at?: string;
          updated_at?: string;
          opening_time?: string | null;
          closing_time?: string | null;
          delivery_config?: any;
          service_config?: any;
          payout_config?: any;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          phone?: string;
          address?: string;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
          category?: string;
          description?: string;
          image_url?: string | null;
          created_at?: string;
          updated_at?: string;
          opening_time?: string | null;
          closing_time?: string | null;
          delivery_config?: any;
          service_config?: any;
          payout_config?: any;
        };
      };
      
      // Tabelas de produtos
      products: {
        Row: {
          id: string;
          commerce_id: string;
          category_id: string | null;
          name: string;
          description: string;
          price: number;
          image_url: string | null;
          is_available: boolean;
          has_ingredients: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          commerce_id: string;
          category_id?: string | null;
          name: string;
          description?: string;
          price?: number;
          image_url?: string | null;
          is_available?: boolean;
          has_ingredients?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          commerce_id?: string;
          category_id?: string | null;
          name?: string;
          description?: string;
          price?: number;
          image_url?: string | null;
          is_available?: boolean;
          has_ingredients?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      
      product_categories: {
        Row: {
          id: string;
          name: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      
      // Tabelas de pedidos
      pedidos: {
        Row: {
          id: string;
          customer_id: string | null;
          motoboy_id: string | null;
          commerce_id: string | null;
          pickup_address: string;
          delivery_address: string;
          distance_km: number;
          price: number;
          platform_fee: number;
          status: string;
          notes: string | null;
          created_at: string;
          accepted_at: string | null;
          completed_at: string | null;
          cancelled_at: string | null;
          updated_at: string;
          merchandise_type: string | null;
          picked_up_at: string | null;
          delivery_city: string;
          pickup_city: string;
          pickup_lat: number | null;
          pickup_lng: number | null;
          delivery_lat: number | null;
          delivery_lng: number | null;
          pickup_coordinates: any;
          delivery_coordinates: any;
          pickup_bairro: string | null;
          delivery_bairro: string | null;
          payment_method: string | null;
          calculated_distance: boolean;
          is_next_delivery: boolean;
          parent_order_id: string | null;
          is_reserved: boolean;
          late_cancel_fee: number;
          cancelled_by: string | null;
          cancel_reason: string | null;
          product_items: any;
          total_amount: number;
          payment_status: string;
          payment_details: any;
          card_machine_used: boolean;
          ready_at: string | null;
          motoboy_requested_at: string | null;
          motoboy_assigned_at: string | null;
          service_type: string;
        };
        Insert: {
          id?: string;
          customer_id?: string | null;
          motoboy_id?: string | null;
          commerce_id?: string | null;
          pickup_address: string;
          delivery_address: string;
          distance_km: number;
          price: number;
          platform_fee: number;
          status?: string;
          notes?: string | null;
          created_at?: string;
          accepted_at?: string | null;
          completed_at?: string | null;
          cancelled_at?: string | null;
          updated_at?: string;
          merchandise_type?: string | null;
          picked_up_at?: string | null;
          delivery_city?: string;
          pickup_city?: string;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          delivery_lat?: number | null;
          delivery_lng?: number | null;
          pickup_coordinates?: any;
          delivery_coordinates?: any;
          pickup_bairro?: string | null;
          delivery_bairro?: string | null;
          payment_method?: string | null;
          calculated_distance?: boolean;
          is_next_delivery?: boolean;
          parent_order_id?: string | null;
          is_reserved?: boolean;
          late_cancel_fee?: number;
          cancelled_by?: string | null;
          cancel_reason?: string | null;
          product_items?: any;
          total_amount?: number;
          payment_status?: string;
          payment_details?: any;
          card_machine_used?: boolean;
          ready_at?: string | null;
          motoboy_requested_at?: string | null;
          motoboy_assigned_at?: string | null;
          service_type?: string;
        };
        Update: {
          id?: string;
          customer_id?: string | null;
          motoboy_id?: string | null;
          commerce_id?: string | null;
          pickup_address?: string;
          delivery_address?: string;
          distance_km?: number;
          price?: number;
          platform_fee?: number;
          status?: string;
          notes?: string | null;
          created_at?: string;
          accepted_at?: string | null;
          completed_at?: string | null;
          cancelled_at?: string | null;
          updated_at?: string;
          merchandise_type?: string | null;
          picked_up_at?: string | null;
          delivery_city?: string;
          pickup_city?: string;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          delivery_lat?: number | null;
          delivery_lng?: number | null;
          pickup_coordinates?: any;
          delivery_coordinates?: any;
          pickup_bairro?: string | null;
          delivery_bairro?: string | null;
          payment_method?: string | null;
          calculated_distance?: boolean;
          is_next_delivery?: boolean;
          parent_order_id?: string | null;
          is_reserved?: boolean;
          late_cancel_fee?: number;
          cancelled_by?: string | null;
          cancel_reason?: string | null;
          product_items?: any;
          total_amount?: number;
          payment_status?: string;
          payment_details?: any;
          card_machine_used?: boolean;
          ready_at?: string | null;
          motoboy_requested_at?: string | null;
          motoboy_assigned_at?: string | null;
          service_type?: string;
        };
      };
      
      // Outras tabelas importantes
      payment_methods: {
        Row: {
          id: string;
          name: string;
          code: string;
          is_active: boolean;
          icon_name: string;
          created_at: string;
        };
      };
      
      commerce_payment_config: {
        Row: {
          id: string;
          commerce_id: string;
          payment_method_code: string;
          is_active: boolean;
          requires_card_machine: boolean;
          card_machine_fee_percentage: number;
          additional_fee: number;
          min_order_value: number;
          max_order_value: number | null;
          created_at: string;
          updated_at: string;
        };
      };
      
      cart_items: {
        Row: {
          id: string;
          customer_id: string;
          product_id: string;
          commerce_id: string;
          name: string;
          price: number;
          quantity: number;
          image_url: string | null;
          observations: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      
      ingredient_items: {
        Row: {
          id: string;
          name: string;
          price_adjustment: number;
          is_available: boolean;
          sort_order: number;
          default_quantity: number;
          allow_multiple: boolean;
          max_quantity: number;
          commerce_id: string;
          created_at: string;
          updated_at: string;
        };
      };
      
      product_ingredients: {
        Row: {
          id: string;
          product_id: string;
          ingredient_item_id: string;
          quantity: number;
          sort_order: number;
          created_at: string;
        };
      };
      
      order_assignments: {
        Row: {
          id: string;
          pedido_id: string;
          motoboy_id: string;
          assigned_at: string;
          response: string | null;
          response_at: string | null;
          distance_km: number | null;
          created_at: string;
          response_deadline: string | null;
          status: string;
        };
      };
      
      notifications: {
        Row: {
          id: string;
          user_id: string | null;
          type: string;
          title: string;
          message: string;
          is_read: boolean;
          created_at: string;
          related_order_id: string | null;
          sent_at: string | null;
          send_error: string | null;
        };
      };
      
      system_config: {
        Row: {
          id: string;
          base_price: number;
          price_per_km: number;
          platform_fee: number;
          pricing_type: string;
          rain_surcharge_percent: number;
          holiday_surcharge_percent: number;
          sunday_surcharge_percent: number;
          is_raining: boolean;
          is_holiday: boolean;
          updated_at: string;
        };
      };
      
      available_cities: {
        Row: {
          id: string;
          name: string;
          is_active: boolean;
          created_at: string;
        };
      };
      
      neighborhoods: {
        Row: {
          id: string;
          name: string;
          city: string;
          fixed_price: number;
          created_at: string;
        };
      };
      
      motoboy_requests: {
        Row: {
          id: string;
          order_id: string;
          commerce_id: string;
          status: string;
          requested_at: string;
          assigned_motoboy_id: string | null;
          assigned_at: string | null;
          accepted_at: string | null;
          rejection_count: number;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      
      delivery_automation_logs: {
        Row: {
          id: string;
          order_id: string;
          commerce_id: string;
          action: string;
          status: string;
          details: any;
          error_message: string | null;
          created_at: string;
        };
      };
      
      card_machine_transactions: {
        Row: {
          id: string;
          order_id: string;
          commerce_id: string;
          amount: number;
          provider_fee: number;
          device_return_fee: number;
          total_amount: number;
          status: string;
          transaction_id: string | null;
          payment_method: string | null;
          card_last_digits: string | null;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      
      motoboy_daily_earnings: {
        Row: {
          id: string;
          motoboy_id: string;
          date: string;
          total_orders: number;
          completed_orders: number;
          cancelled_orders: number;
          gross_earnings: number;
          platform_fees: number;
          net_earnings: number;
          total_distance_km: number;
          average_order_value: number;
          created_at: string;
          updated_at: string;
        };
      };
      
      suporte_chamados: {
        Row: {
          id: string;
          cliente_id: string;
          pedido_id: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
      };
      
      suporte_mensagens: {
        Row: {
          id: string;
          chamado_id: string;
          user_id: string;
          mensagem: string;
          lido: boolean;
          created_at: string;
        };
      };
    };
  };
};