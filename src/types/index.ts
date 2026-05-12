// Tipos principais do sistema
export interface User {
  id: string;
  email?: string;
  role: 'admin' | 'comerciante' | 'motoboy' | 'cliente' | 'pendente';
}

export interface Commerce {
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
  delivery_config: DeliveryConfig;
  service_config: ServiceConfig;
  payout_config: PayoutConfig;
}

export interface DeliveryConfig {
  auto_request_motoboy: boolean;
  request_delay_minutes: number;
  card_machine: {
    enabled: boolean;
    device_return_fee: number;
    provider: string;
    provider_fee_percentage: number;
  };
  motoboy_selection: 'automatic' | 'manual' | 'nearest';
  max_wait_time_minutes: number;
}

export interface ServiceConfig {
  delivery: {
    enabled: boolean;
    min_order_value: number | null;
    delivery_fee: number | null;
    auto_request_motoboy: boolean;
    card_machine_enabled: boolean;
    card_machine_fee: number;
  };
  takeaway: {
    enabled: boolean;
    min_order_value: number | null;
  };
  dine_in: {
    enabled: boolean;
    min_order_value: number | null;
  };
}

export interface PayoutConfig {
  enabled: boolean;
  bankAccount: string | null;
  payoutOption: string | null;
}

export interface Product {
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
  category?: ProductCategory;
  ingredients?: ProductIngredient[];
}

export interface ProductCategory {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface ProductIngredient {
  id: string;
  product_id: string;
  ingredient_item_id: string;
  quantity: number;
  sort_order: number;
  ingredient_item?: IngredientItem;
}

export interface IngredientItem {
  id: string;
  name: string;
  price_adjustment: number;
  is_available: boolean;
  sort_order: number;
  default_quantity: number;
  allow_multiple: boolean;
  max_quantity: number;
  commerce_id: string;
}

export interface Order {
  id: string;
  customer_id: string | null;
  motoboy_id: string | null;
  commerce_id: string | null;
  pickup_address: string;
  delivery_address: string;
  distance_km: number;
  price: number;
  platform_fee: number;
  status: 'criado' | 'aceito' | 'pronto' | 'aguardando_motoboy' | 'motoboy_a_caminho' | 'em_andamento' | 'finalizado' | 'cancelado';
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
  product_items: ProductItem[];
  total_amount: number;
  payment_status: string;
  payment_details: any;
  card_machine_used: boolean;
  ready_at: string | null;
  motoboy_requested_at: string | null;
  motoboy_assigned_at: string | null;
  service_type: 'delivery' | 'takeaway' | 'dine_in';
  customer?: Customer;
  motoboy?: Motoboy;
  commerce?: Commerce;
}

export interface Customer {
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
}

export interface Motoboy {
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
}

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  observations?: string;
}

export interface CartItem {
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
}

export interface PaymentMethod {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
  icon_name: string;
  created_at: string;
}

export interface CommercePaymentConfig {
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
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersToday: number;
  activeCommerces?: number;
  activeMotoboys?: number;
  totalCustomers?: number;
}

export interface OrderStatusUpdate {
  orderId: string;
  status: Order['status'];
  timestamp: string;
}

export interface OrderAssignment {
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
}

export interface Notification {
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
}

export interface SystemConfig {
  id: string;
  base_price: number;
  price_per_km: number;
  platform_fee: number;
  pricing_type: 'fixed' | 'per_km';
  rain_surcharge_percent: number;
  holiday_surcharge_percent: number;
  sunday_surcharge_percent: number;
  is_raining: boolean;
  is_holiday: boolean;
  updated_at: string;
}

export interface AvailableCity {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface Neighborhood {
  id: string;
  name: string;
  city: string;
  fixed_price: number;
  created_at: string;
}

export interface MotoboyRequest {
  id: string;
  order_id: string;
  commerce_id: string;
  status: 'pending' | 'assigned' | 'accepted' | 'rejected' | 'expired' | 'cancelled';
  requested_at: string;
  assigned_motoboy_id: string | null;
  assigned_at: string | null;
  accepted_at: string | null;
  rejection_count: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliveryAutomationLog {
  id: string;
  order_id: string;
  commerce_id: string;
  action: 'auto_request' | 'auto_assign' | 'card_payment' | 'device_return_fee';
  status: 'success' | 'failed' | 'pending';
  details: any;
  error_message: string | null;
  created_at: string;
}

export interface CardMachineTransaction {
  id: string;
  order_id: string;
  commerce_id: string;
  amount: number;
  provider_fee: number;
  device_return_fee: number;
  total_amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transaction_id: string | null;
  payment_method: 'credit' | 'debit' | null;
  card_last_digits: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MotoboyEarnings {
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
}

export interface SupportTicket {
  id: string;
  cliente_id: string;
  pedido_id: string | null;
  status: 'pendente' | 'ativo' | 'resolvido';
  created_at: string;
  updated_at: string;
  messages?: SupportMessage[];
}

export interface SupportMessage {
  id: string;
  chamado_id: string;
  user_id: string;
  mensagem: string;
  lido: boolean;
  created_at: string;
}

// Tipos para filtros e busca
export interface OrderFilters {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  commerce?: string;
  motoboy?: string;
  customer?: string;
}

export interface CommerceFilters {
  category?: string;
  city?: string;
  isActive?: boolean;
  search?: string;
}

export interface ProductFilters {
  category?: string;
  isAvailable?: boolean;
  search?: string;
  commerce?: string;
}