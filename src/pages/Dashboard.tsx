import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Clock,
  DollarSign,
  Users,
  AlertCircle,
  Plus,
  Timer,
  Bike,
  ChefHat,
  CheckCircle,
  XCircle,
  Bell,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useCommerce } from '../hooks/useCommerce';
import { useRealtime } from '../hooks/useRealtime';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/common/Button';
import { DashboardStats, Order } from '../types';

// Tipos para o estimador
interface DeliveryEstimate {
  queuePosition: number;
  estimatedPrepTime: number;
  estimatedDeliveryTime: number;
  estimatedTotalTime: number;
  motoboysOnline: number;
  ordersInQueue: number;
  ordersBeingPrepared: number;
  avgPrepTimePerOrder: number;
}

export function Dashboard() {
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    ordersToday: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCommerceForm, setShowCommerceForm] = useState(false);
  const [commerceForm, setCommerceForm] = useState({
    name: '',
    phone: '',
    address: '',
    category: 'diversos',
    description: '',
  });
  const [savingCommerce, setSavingCommerce] = useState(false);

  // Estado para o estimador de entrega
  const [deliveryEstimate, setDeliveryEstimate] = useState<DeliveryEstimate>({
    queuePosition: 0,
    estimatedPrepTime: 0,
    estimatedDeliveryTime: 25,
    estimatedTotalTime: 0,
    motoboysOnline: 0,
    ordersInQueue: 0,
    ordersBeingPrepared: 0,
    avgPrepTimePerOrder: 15,
  });
  const [motoboysOnlineCount, setMotoboysOnlineCount] = useState(0);

  // Estado para novos pedidos (notificações)
  const [newOrders, setNewOrders] = useState<Order[]>([]);

  const { user } = useAuth();
  const { commerce, loading: commerceLoading, createCommerce } = useCommerce();

  // Buscar quantidade de motoboys online
  const fetchMotoboysOnline = async () => {
    try {
      const { data, error } = await supabase
        .from('motoboys')
        .select('id, status')
        .eq('is_active', true)
        .eq('is_approved', true)
        .or('status.eq.ONLINE,status.eq.IN_DELIVERY');

      if (error) throw error;
      
      const onlineCount = data?.length || 0;
      setMotoboysOnlineCount(onlineCount);
      return onlineCount;
    } catch (error) {
      console.error('Error fetching motoboys online:', error);
      return 0;
    }
  };

  // Buscar detalhes completos de um pedido
  const fetchOrderWithDetails = async (orderId: string): Promise<Order | null> => {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        *,
        customer:clientes(id, name, phone, address),
        motoboy:motoboys(id, name, phone, status)
      `)
      .eq('id', orderId)
      .single();

    if (error) {
      console.error('Error fetching order details:', error);
      return null;
    }
    return data as Order;
  };

  // Aceitar pedido
  const handleAcceptOrder = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('pedidos')
        .update({ status: 'aceito', updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      setNewOrders(prev => prev.filter(o => o.id !== orderId));
      navigate('/orders');
    } catch (error) {
      console.error('Error accepting order:', error);
      alert('Erro ao aceitar o pedido.');
    }
  };

  // Recusar pedido
  const handleRejectOrder = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('pedidos')
        .update({ status: 'cancelado', updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;

      setNewOrders(prev => prev.filter(o => o.id !== orderId));
      navigate('/orders');
    } catch (error) {
      console.error('Error rejecting order:', error);
      alert('Erro ao recusar o pedido.');
    }
  };

  // Remover notificação manualmente
  const dismissNotification = (orderId: string) => {
    setNewOrders(prev => prev.filter(o => o.id !== orderId));
  };

  // Calcular estimativa de entrega
  const calculateDeliveryEstimate = (
    orders: any[], 
    motoboysOnline: number
  ): DeliveryEstimate => {
    const ordersInQueue = orders.filter(order => 
      ['criado', 'aceito'].includes(order.status)
    );

    const ordersAwaitingDelivery = orders.filter(order => 
      ['aguardando_motoboy', 'motoboy_a_caminho'].includes(order.status)
    );

    const totalPendingOrders = ordersInQueue.length;
    const ordersBeingPrepared = ordersInQueue.filter(o => o.status === 'aceito').length;

    const AVG_PREP_TIME = 15;
    const queuePosition = totalPendingOrders + ordersAwaitingDelivery.length + 1;
    const maxSimultaneousPrep = 2;
    const prepBatches = Math.ceil(ordersBeingPrepared / maxSimultaneousPrep);
    const estimatedPrepTime = (prepBatches + 1) * AVG_PREP_TIME;

    let estimatedWaitForMotoboy = 0;
    if (motoboysOnline === 0) {
      estimatedWaitForMotoboy = 999;
    } else {
      const waitingPerMotoboy = ordersAwaitingDelivery.length / motoboysOnline;
      estimatedWaitForMotoboy = waitingPerMotoboy * 25;
    }

    const avgDeliveryTime = 25;
    const estimatedTotalTime = motoboysOnline === 0 
      ? 999 
      : estimatedPrepTime + estimatedWaitForMotoboy + avgDeliveryTime;

    return {
      queuePosition,
      estimatedPrepTime,
      estimatedDeliveryTime: avgDeliveryTime + Math.round(estimatedWaitForMotoboy),
      estimatedTotalTime: Math.round(estimatedTotalTime),
      motoboysOnline,
      ordersInQueue: totalPendingOrders,
      ordersBeingPrepared,
      avgPrepTimePerOrder: AVG_PREP_TIME,
    };
  };

  const fetchDashboardData = async () => {
    if (!commerce && user?.role !== 'admin') return;

    try {
      let query = supabase.from('pedidos').select(`
        *,
        customer:clientes(id, name, phone, address),
        motoboy:motoboys(id, name, phone, status)
      `);

      if (user?.role === 'comerciante' && commerce) {
        query = query.eq('commerce_id', commerce.id);
      }

      const { data: ordersData, error: ordersError } = await query
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      const orders = ordersData || [];
      
      const motoboysOnline = await fetchMotoboysOnline();
      const estimate = calculateDeliveryEstimate(orders, motoboysOnline);
      setDeliveryEstimate(estimate);

      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders.filter(order => 
        order.created_at.split('T')[0] === today
      );

      const pendingOrders = orders.filter(order => 
        ['criado', 'aceito', 'aguardando_motoboy', 'motoboy_a_caminho', 'em_andamento'].includes(order.status)
      );

      const completedOrders = orders.filter(order => 
        order.status === 'finalizado'
      );

      const totalRevenue = completedOrders.reduce((sum, order) => 
        sum + (order.total_amount || order.price), 0
      );

      const averageOrderValue = completedOrders.length > 0 
        ? totalRevenue / completedOrders.length 
        : 0;

      setStats({
        totalOrders: orders.length,
        pendingOrders: pendingOrders.length,
        completedOrders: completedOrders.length,
        totalRevenue,
        averageOrderValue,
        ordersToday: todayOrders.length,
      });

      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Limpeza de canais realtime
  useEffect(() => {
    if (!commerceLoading) {
      if (commerce || user?.role === 'admin') {
        fetchDashboardData();
      } else {
        setLoading(false);
      }
    }
  }, [commerce, commerceLoading, user]);

  // Realtime para novos pedidos (já existente)
  useRealtime({
    table: 'pedidos',
    event: 'INSERT',
    filter: commerce ? `commerce_id=eq.${commerce.id}` : undefined,
    callback: () => {
      fetchDashboardData();
    },
  });

  useRealtime({
    table: 'pedidos',
    event: 'UPDATE',
    filter: commerce ? `commerce_id=eq.${commerce.id}` : undefined,
    callback: () => {
      fetchDashboardData();
    },
  });

  useRealtime({
    table: 'motoboys',
    event: 'UPDATE',
    callback: () => {
      fetchDashboardData();
    },
  });

  // Inscrição realtime dedicada para notificações (com detalhes completos)
  useEffect(() => {
    if (!commerce?.id) return;

    const channel = supabase
      .channel('new-orders-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'pedidos',
          filter: `commerce_id=eq.${commerce.id}`,
        },
        async (payload) => {
          const fullOrder = await fetchOrderWithDetails(payload.new.id);
          if (fullOrder) {
            // Tocar som de notificação (opcional)
            // const audio = new Audio('/sounds/notification.mp3');
            // audio.play().catch(() => {});
            setNewOrders((prev) => [fullOrder, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [commerce?.id]);

  const handleCreateCommerce = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSavingCommerce(true);
      await createCommerce({
        ...commerceForm,
        user_id: user!.id,
        latitude: null,
        longitude: null,
        is_active: true,
        image_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      setShowCommerceForm(false);
      setCommerceForm({
        name: '',
        phone: '',
        address: '',
        category: 'diversos',
        description: '',
      });
    } catch (error) {
      console.error('Error creating commerce:', error);
      alert('Erro ao criar comércio');
    } finally {
      setSavingCommerce(false);
    }
  };

  // Formatar tempo em minutos para exibição
  const formatTime = (minutes: number): string => {
    if (minutes === 999) return 'Indisponível';
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}min`;
    }
    return `${minutes} minutos`;
  };

  // Determinar cor do status de tempo
  const getTimeStatusColor = (minutes: number): string => {
    if (minutes === 999) return 'text-gray-600';
    if (minutes <= 30) return 'text-green-600';
    if (minutes <= 45) return 'text-yellow-600';
    if (minutes <= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  if (commerceLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Se é comerciante mas não tem comércio cadastrado
  if (user?.role === 'comerciante' && !commerce) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Comércio não cadastrado
          </h2>
          <p className="text-gray-600 mb-6">
            Você precisa cadastrar seu comércio para começar a usar o sistema.
          </p>
          <Button icon={Plus} onClick={() => setShowCommerceForm(true)}>
            Cadastrar Comércio
          </Button>
        </div>

        {/* Modal de cadastro de comércio */}
        {showCommerceForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Cadastrar Comércio
                </h3>
              </div>
              
              <form onSubmit={handleCreateCommerce} className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Comércio
                  </label>
                  <input
                    type="text"
                    required
                    value={commerceForm.name}
                    onChange={(e) => setCommerceForm({ ...commerceForm, name: e.target.value })}
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Pizzaria do João"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    required
                    value={commerceForm.phone}
                    onChange={(e) => setCommerceForm({ ...commerceForm, phone: e.target.value })}
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="(35) 99999-9999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Endereço
                  </label>
                  <input
                    type="text"
                    required
                    value={commerceForm.address}
                    onChange={(e) => setCommerceForm({ ...commerceForm, address: e.target.value })}
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Rua, número, bairro"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria
                  </label>
                  <select
                    value={commerceForm.category}
                    onChange={(e) => setCommerceForm({ ...commerceForm, category: e.target.value })}
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="diversos">Diversos</option>
                    <option value="alimentacao">Alimentação</option>
                    <option value="farmacia">Farmácia</option>
                    <option value="supermercado">Supermercado</option>
                    <option value="padaria">Padaria</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição
                  </label>
                  <textarea
                    rows={3}
                    value={commerceForm.description}
                    onChange={(e) => setCommerceForm({ ...commerceForm, description: e.target.value })}
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Descreva seu comércio..."
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowCommerceForm(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    loading={savingCommerce}
                  >
                    Cadastrar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  const statusColors = {
    criado: 'bg-yellow-100 text-yellow-800',
    aceito: 'bg-blue-100 text-blue-800',
    aguardando_motoboy: 'bg-orange-100 text-orange-800',
    motoboy_a_caminho: 'bg-indigo-100 text-indigo-800',
    em_andamento: 'bg-purple-100 text-purple-800',
    finalizado: 'bg-green-100 text-green-800',
    cancelado: 'bg-red-100 text-red-800',
  };

  const statusLabels = {
    criado: 'Recebido',
    aceito: 'Em Preparo',
    aguardando_motoboy: 'Aguardando Motoboy',
    motoboy_a_caminho: 'Motoboy a Caminho',
    em_andamento: 'Saiu para Entrega',
    finalizado: 'Finalizado',
    cancelado: 'Cancelado',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">
          {user?.role === 'admin' ? 'Visão geral do sistema' : 'Visão geral do seu negócio'}
        </p>
      </div>

      {/* Estimador de Tempo de Entrega - Card Principal */}
      {user?.role === 'comerciante' && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm border border-blue-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Timer className="h-5 w-5 text-blue-600" />
              Estimativa de Entrega para Novo Pedido
            </h3>
            <span className="text-sm text-gray-500">
              Atualizado em tempo real
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Tempo Total Estimado */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-500 mb-1">Tempo Total Estimado</p>
              <p className={`text-3xl font-bold ${getTimeStatusColor(deliveryEstimate.estimatedTotalTime)}`}>
                {formatTime(deliveryEstimate.estimatedTotalTime)}
              </p>
              <p className="text-xs text-gray-400 mt-1">até a entrega</p>
            </div>

            {/* Tempo de Preparo */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <ChefHat className="h-4 w-4 text-orange-500" />
                <p className="text-sm text-gray-500">Tempo de Preparo</p>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {formatTime(deliveryEstimate.estimatedPrepTime)}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {deliveryEstimate.ordersBeingPrepared} pedido(s) sendo preparado(s)
              </p>
            </div>

            {/* Tempo de Entrega */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Bike className="h-4 w-4 text-green-500" />
                <p className="text-sm text-gray-500">Tempo de Entrega</p>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {formatTime(deliveryEstimate.estimatedDeliveryTime)}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                com o motoboy
              </p>
            </div>

            {/* Status da Fila */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4 text-purple-500" />
                <p className="text-sm text-gray-500">Status da Fila</p>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {deliveryEstimate.queuePosition}º na fila
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {deliveryEstimate.ordersInQueue} pedido(s) na frente
              </p>
            </div>
          </div>

          {/* Informações adicionais */}
          <div className="mt-4 flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Bike className="h-4 w-4 text-blue-500" />
                <span className="text-gray-600">
                  <strong>{deliveryEstimate.motoboysOnline}</strong> motoboy(s) online
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-orange-500" />
                <span className="text-gray-600">
                  <strong>{deliveryEstimate.avgPrepTimePerOrder}</strong> min por pedido
                </span>
              </span>
            </div>
            
            {deliveryEstimate.motoboysOnline === 0 && (
              <span className="text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Nenhum motoboy online no momento
              </span>
            )}
          </div>

          {/* Explicação do cálculo */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs text-gray-600">
              <strong>Como calculamos:</strong> Cada pedido leva em média {deliveryEstimate.avgPrepTimePerOrder} minutos para ficar pronto. 
              Com {deliveryEstimate.ordersBeingPrepared} pedido(s) em preparo e {deliveryEstimate.motoboysOnline} motoboy(s) online, 
              o tempo estimado considera o preparo + deslocamento do motoboy até o comércio + entrega.
            </p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
              <p className="text-sm font-medium text-gray-600">Pendentes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Package className="h-12 w-12 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completados</p>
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
            <TrendingUp className="h-12 w-12 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
              <p className="text-2xl font-bold text-gray-900">
                R$ {stats.averageOrderValue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <Users className="h-12 w-12 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pedidos Hoje</p>
              <p className="text-2xl font-bold text-gray-900">{stats.ordersToday}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Pedidos Recentes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Endereço
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {order.customer?.name || 'Cliente não identificado'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.customer?.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {order.delivery_address}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      R$ {(order.total_amount || order.price).toFixed(2)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusLabels[order.status as keyof typeof statusLabels] || order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Nenhum pedido encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notificações de novos pedidos (fixo no canto inferior direito) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full">
        {newOrders.map((order) => (
          <div
            key={order.id}
            className="bg-white border border-green-200 shadow-lg rounded-lg p-4 animate-slide-in-right"
          >
            <button
              onClick={() => dismissNotification(order.id)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
            >
              <XCircle className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 bg-green-100 p-2 rounded-full">
                <Bell className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900">
                  Novo Pedido #{order.id.slice(0, 8)}
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  <span className="font-medium">
                    {order.customer?.name || 'Cliente'}
                  </span>
                  {' · '}
                  {order.delivery_address}
                </p>
                <p className="text-sm font-bold text-green-700 mt-1">
                  R$ {Number(order.total_amount || order.price).toFixed(2)}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleAcceptOrder(order.id)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Aceitar
                  </button>
                  <button
                    onClick={() => handleRejectOrder(order.id)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Recusar
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Animação CSS */}
      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}