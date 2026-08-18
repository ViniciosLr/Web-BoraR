// src/services/dashboardService.ts
import { supabase } from '../lib/supabase';
import { DashboardStats, Order } from '../types';

export const dashboardService = {
  // Buscar estatísticas do dashboard
  async getDashboardStats(commerceId?: string, userRole?: string): Promise<DashboardStats> {
    try {
      let query = supabase.from('pedidos').select(`
        *,
        customer:clientes(id, name, phone, address)
      `);

      if (userRole === 'comerciante' && commerceId) {
        query = query.eq('commerce_id', commerceId);
      }

      const { data: orders, error } = await query;

      if (error) throw error;

      const ordersList = orders || [];
      const today = new Date().toISOString().split('T')[0];
      
      const todayOrders = ordersList.filter((order: Order) => 
        order.created_at.split('T')[0] === today
      );

      const pendingOrders = ordersList.filter((order: Order) => 
        ['criado', 'aceito', 'aguardando_motoboy', 'motoboy_a_caminho', 'em_andamento'].includes(order.status)
      );

      const completedOrders = ordersList.filter((order: Order) => 
        order.status === 'finalizado'
      );

      const totalRevenue = completedOrders.reduce((sum: number, order: Order) => 
        sum + (order.total_amount || order.price), 0
      );

      const averageOrderValue = completedOrders.length > 0 
        ? totalRevenue / completedOrders.length 
        : 0;

      // Buscar métricas adicionais para admin
      let activeCommerces, activeMotoboys, totalCustomers;
      
      if (userRole === 'admin') {
        const [{ count: commercesCount }, { count: motoboysCount }, { count: customersCount }] = await Promise.all([
          supabase.from('commerces').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('motoboys').select('id', { count: 'exact', head: true }).eq('is_active', true).eq('is_approved', true),
          supabase.from('clientes').select('id', { count: 'exact', head: true })
        ]);
        
        activeCommerces = commercesCount || 0;
        activeMotoboys = motoboysCount || 0;
        totalCustomers = customersCount || 0;
      }

      return {
        totalOrders: ordersList.length,
        pendingOrders: pendingOrders.length,
        completedOrders: completedOrders.length,
        totalRevenue,
        averageOrderValue,
        ordersToday: todayOrders.length,
        activeCommerces,
        activeMotoboys,
        totalCustomers
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return {
        totalOrders: 0,
        pendingOrders: 0,
        completedOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        ordersToday: 0
      };
    }
  },

  // Buscar tempo médio de entrega
  async getAverageDeliveryTime(commerceId?: string, days: number = 30): Promise<number> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let query = supabase
      .from('pedidos')
      .select('created_at, completed_at')
      .eq('status', 'finalizado')
      .not('completed_at', 'is', null)
      .gte('created_at', startDate.toISOString());

    if (commerceId) {
      query = query.eq('commerce_id', commerceId);
    }

    const { data: orders, error } = await query;

    if (error || !orders || orders.length === 0) return 0;

    const totalTime = orders.reduce((acc, order) => {
      const created = new Date(order.created_at);
      const completed = new Date(order.completed_at);
      const diffMinutes = (completed.getTime() - created.getTime()) / 1000 / 60;
      return acc + diffMinutes;
    }, 0);

    return Math.round(totalTime / orders.length);
  },

  // Buscar receita por período
  async getRevenueByPeriod(commerceId?: string, days: number = 7): Promise<{ date: string; revenue: number; orders: number }[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let query = supabase
      .from('pedidos')
      .select('created_at, total_amount')
      .eq('status', 'finalizado')
      .gte('created_at', startDate.toISOString());

    if (commerceId) {
      query = query.eq('commerce_id', commerceId);
    }

    const { data: orders, error } = await query;

    if (error || !orders) return [];

    const dailyData: { [key: string]: { revenue: number; orders: number } } = {};

    orders.forEach(order => {
      const date = new Date(order.created_at).toLocaleDateString('pt-BR');
      if (!dailyData[date]) {
        dailyData[date] = { revenue: 0, orders: 0 };
      }
      dailyData[date].revenue += order.total_amount || 0;
      dailyData[date].orders += 1;
    });

    return Object.entries(dailyData).map(([date, data]) => ({
      date,
      revenue: data.revenue,
      orders: data.orders
    }));
  },

  // Buscar pedidos recentes
  async getRecentOrders(commerceId?: string, limit: number = 10): Promise<Order[]> {
    let query = supabase
      .from('pedidos')
      .select(`
        *,
        customer:clientes(id, name, phone, address),
        motoboy:motoboys(id, name, phone, status)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (commerceId) {
      query = query.eq('commerce_id', commerceId);
    }

    const { data, error } = await query;

    if (error) return [];
    return data || [];
  }
};