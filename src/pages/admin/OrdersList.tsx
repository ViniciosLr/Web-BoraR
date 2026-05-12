import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  MapPin,
  User,
  Truck,
  Store,
  Calendar,
  DollarSign,
  Clock,
  Package,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Order, OrderFilters } from '../../types';

export function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<OrderFilters>({});
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('pedidos')
        .select(`
          *,
          customer:clientes(id, name, phone, address),
          motoboy:motoboys(id, name, phone, status),
          commerce:commerces(id, name, phone, address)
        `)
        .order('created_at', { ascending: false });

      // Aplicar filtros
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      if (filters.commerce) {
        query = query.eq('commerce_id', filters.commerce);
      }

      const { data, error } = await query;

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const updateData: any = { 
        status: newStatus,
        updated_at: new Date().toISOString()
      };

      // Adicionar timestamps específicos baseado no status
      if (newStatus === 'aceito') {
        updateData.accepted_at = new Date().toISOString();
      } else if (newStatus === 'finalizado') {
        updateData.completed_at = new Date().toISOString();
      } else if (newStatus === 'cancelado') {
        updateData.cancelled_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('pedidos')
        .update(updateData)
        .eq('id', orderId);

      if (error) throw error;
      await fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Erro ao atualizar status do pedido');
    }
  };

  const filteredOrders = orders.filter(order => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      order.id.toLowerCase().includes(term) ||
      order.customer?.name?.toLowerCase().includes(term) ||
      order.commerce?.name?.toLowerCase().includes(term) ||
      order.motoboy?.name?.toLowerCase().includes(term)
    );
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      criado: 'bg-blue-100 text-blue-800',
      aceito: 'bg-green-100 text-green-800',
      pronto: 'bg-purple-100 text-purple-800',
      aguardando_motoboy: 'bg-yellow-100 text-yellow-800',
      motoboy_a_caminho: 'bg-orange-100 text-orange-800',
      em_andamento: 'bg-indigo-100 text-indigo-800',
      finalizado: 'bg-green-100 text-green-800',
      cancelado: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      criado: 'Criado',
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

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  useEffect(() => {
    fetchOrders();
  }, [filters]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gestão de Pedidos</h1>
        <p className="text-gray-600">Visualize e gerencie todos os pedidos da plataforma</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar pedidos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filters.status || ''}
            onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined })}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Todos os Status</option>
            <option value="criado">Criado</option>
            <option value="aceito">Aceito</option>
            <option value="pronto">Pronto</option>
            <option value="aguardando_motoboy">Aguardando Motoboy</option>
            <option value="motoboy_a_caminho">Motoboy a Caminho</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="finalizado">Finalizado</option>
            <option value="cancelado">Cancelado</option>
          </select>
          <input
            type="date"
            value={filters.dateFrom || ''}
            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value || undefined })}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Data inicial"
          />
          <input
            type="date"
            value={filters.dateTo || ''}
            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value || undefined })}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Data final"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pedido
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comércio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Motoboy
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <ShoppingBag className="h-5 w-5 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          #{order.id.slice(0, 8)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.service_type}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <User className="h-4 w-4 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {order.customer?.name || 'Cliente não identificado'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.customer?.phone}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Store className="h-4 w-4 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {order.commerce?.name || 'Comércio não identificado'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.commerce?.phone}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {order.motoboy ? (
                      <div className="flex items-center">
                        <Truck className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.motoboy.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {order.motoboy.phone}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">Não atribuído</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <DollarSign className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm font-medium text-gray-900">
                        R$ {(order.total_amount || order.price).toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Eye}
                      onClick={() => openOrderModal(order)}
                    >
                      Ver
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum pedido encontrado
            </h3>
            <p className="text-gray-600">
              {searchTerm || Object.keys(filters).length > 0
                ? 'Tente ajustar os filtros de busca.'
                : 'Nenhum pedido foi criado ainda.'}
            </p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Detalhes do Pedido #{selectedOrder.id.slice(0, 8)}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Informações básicas */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Informações do Pedido</h4>
                    <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Status:</span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedOrder.status)}`}>
                          {getStatusLabel(selectedOrder.status)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Valor Total:</span>
                        <span className="text-sm font-medium">R$ {(selectedOrder.total_amount || selectedOrder.price).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Tipo de Serviço:</span>
                        <span className="text-sm font-medium">{selectedOrder.service_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Método de Pagamento:</span>
                        <span className="text-sm font-medium">{selectedOrder.payment_method || 'Não informado'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Cliente */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Cliente</h4>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-medium">{selectedOrder.customer?.name || 'Não identificado'}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.customer?.phone}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.customer?.address}</p>
                    </div>
                  </div>

                  {/* Comércio */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Comércio</h4>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-medium">{selectedOrder.commerce?.name || 'Não identificado'}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.commerce?.phone}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.commerce?.address}</p>
                    </div>
                  </div>
                </div>

                {/* Endereços e Motoboy */}
                <div className="space-y-4">
                  {/* Endereços */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Endereços</h4>
                    <div className="space-y-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Retirada:</p>
                        <p className="text-sm">{selectedOrder.pickup_address}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Entrega:</p>
                        <p className="text-sm">{selectedOrder.delivery_address}</p>
                      </div>
                    </div>
                  </div>

                  {/* Motoboy */}
                  {selectedOrder.motoboy && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Motoboy</h4>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm font-medium">{selectedOrder.motoboy.name}</p>
                        <p className="text-sm text-gray-500">{selectedOrder.motoboy.phone}</p>
                        <p className="text-sm text-gray-500">Status: {selectedOrder.motoboy.status}</p>
                      </div>
                    </div>
                  )}

                  {/* Itens do pedido */}
                  {selectedOrder.product_items && selectedOrder.product_items.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Itens do Pedido</h4>
                      <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                        {selectedOrder.product_items.map((item: any, index: number) => (
                          <div key={index} className="flex justify-between">
                            <span className="text-sm">{item.quantity}x {item.name}</span>
                            <span className="text-sm font-medium">R$ {(item.total || item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Observações */}
                  {selectedOrder.notes && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Observações</h4>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm">{selectedOrder.notes}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Ações de status */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Alterar Status</h4>
                <div className="flex flex-wrap gap-2">
                  {['criado', 'aceito', 'pronto', 'aguardando_motoboy', 'motoboy_a_caminho', 'em_andamento', 'finalizado', 'cancelado'].map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant={selectedOrder.status === status ? 'primary' : 'secondary'}
                      onClick={() => updateOrderStatus(selectedOrder.id, status)}
                      disabled={selectedOrder.status === status}
                    >
                      {getStatusLabel(status)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}