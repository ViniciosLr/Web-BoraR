import React, { useState, useEffect } from 'react';
import {
  Users,
  Store,
  Truck,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  BarChart3,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { DashboardStats } from '../../types';

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    ordersToday: 0,
    activeCommerces: 0,
    activeMotoboys: 0,
    totalCustomers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);

      // Buscar estatísticas de pedidos
      const { data: orders, error: ordersError } = await supabase
        .from('pedidos')
        .select('*');

      if (ordersError) throw ordersError;

      // Buscar comércios ativos
      const { data: commerces, error: commercesError } = await supabase
        .from('commerces')
        .select('*')
        .eq('is_active', true);

      if (commercesError) throw commercesError;

      // Buscar motoboys ativos
      const { data: motoboys, error: motoboysError } = await supabase
        .from('motoboys')
        .select('*')
        .eq('is_active', true);

      if (motoboysError) throw motoboysError;

      // Buscar clientes
      const { data: customers, error: customersError } = await supabase
        .from('clientes')
        .select('*')
        .eq('is_blocked', false);

      if (customersError) throw customersError;

      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders?.filter(order => 
        order.created_at.split('T')[0] === today
      ) || [];

      const pendingOrders = orders?.filter(order => 
        ['criado', 'aceito', 'pronto', 'aguardando_motoboy', 'motoboy_a_caminho', 'em_andamento'].includes(order.status)
      ) || [];

      const completedOrders = orders?.filter(order => 
        order.status === 'finalizado'
      ) || [];

      const totalRevenue = completedOrders.reduce((sum, order) => 
        sum + (order.total_amount || order.price), 0
      );

      const averageOrderValue = completedOrders.length > 0 
        ? totalRevenue / completedOrders.length 
        : 0;

      setStats({
        totalOrders: orders?.length || 0,
        pendingOrders: pendingOrders.length,
        completedOrders: completedOrders.length,
        totalRevenue,
        averageOrderValue,
        ordersToday: todayOrders.length,
        activeCommerces: commerces?.length || 0,
        activeMotoboys: motoboys?.length || 0,
        totalCustomers: customers?.length || 0,
      });

      // Buscar atividade recente
      const { data: recentOrders, error: recentError } = await supabase
        .from('pedidos')
        .select(`
          *,
          customer:clientes(name),
          commerce:commerces(name),
          motoboy:motoboys(name)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (recentError) throw recentError;
      setRecentActivity(recentOrders || []);

    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      criado: 'text-blue-600',
      aceito: 'text-green-600',
      pronto: 'text-purple-600',
      aguardando_motoboy: 'text-yellow-600',
      motoboy_a_caminho: 'text-orange-600',
      em_andamento: 'text-indigo-600',
      finalizado: 'text-green-600',
      cancelado: 'text-red-600',
    };
    return colors[status] || 'text-gray-600';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      criado: 'Novo',
      aceito: 'Aceito',
      pronto: 'Pronto',
      aguardando_motoboy: 'Aguardando Motoboy',
      motoboy_a_caminho: 'Motoboy a Caminho',
      em_andamento: 'Em Andamento',
      finalizado: 'Finalizado',
      cancelado: 'Cancelado',
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Administrativo</h1>
        <p className="text-gray-600">Visão geral completa do sistema</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <ShoppingBag className="h-12 w-12 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Pedidos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Clock className="h-12 w-12 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pedidos Pendentes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <CheckCircle className="h-12 w-12 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pedidos Completados</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <DollarSign className="h-12 w-12 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-gray-900">
                R$ {stats.totalRevenue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Store className="h-12 w-12 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Comércios Ativos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeCommerces}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Truck className="h-12 w-12 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Motoboys Ativos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeMotoboys}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Users className="h-12 w-12 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Clientes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCustomers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <TrendingUp className="h-12 w-12 text-indigo-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
              <p className="text-2xl font-bold text-gray-900">
                R$ {stats.averageOrderValue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Atividade Recente
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      Pedido #{activity.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.commerce?.name} • {activity.customer?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-medium ${getStatusColor(activity.status)}`}>
                      {getStatusLabel(activity.status)}
                    </span>
                    <p className="text-xs text-gray-500">
                      R$ {(activity.total_amount || activity.price).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  Nenhuma atividade recente
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Ações Rápidas</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <a
                href="/comercios"
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Store className="w-8 h-8 text-purple-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Comércios</span>
              </a>
              <a
                href="/usuarios"
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Users className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Usuários</span>
              </a>
              <a
                href="/pedidos"
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <ShoppingBag className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Pedidos</span>
              </a>
              <a
                href="/suporte"
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <AlertCircle className="w-8 h-8 text-orange-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Suporte</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}