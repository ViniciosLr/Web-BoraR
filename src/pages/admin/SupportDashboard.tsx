import React, { useState, useEffect } from 'react';
import {
  Headphones,
  Search,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
  Send,
  X,
  RefreshCw,
  Phone,
  Package,
  ArrowLeft
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

interface SupportTicket {
  id: string;
  cliente_id: string;
  pedido_id: string | null;
  status: 'pendente' | 'ativo' | 'resolvido';
  created_at: string;
  updated_at: string;
  cliente?: {
    name: string;
    phone: string;
    user_id: string;
  };
  pedido?: {
    id: string;
    total_amount: number;
  };
}

interface SupportMessage {
  id: string;
  chamado_id: string;
  user_id: string;
  mensagem: string;
  lido: boolean;
  created_at: string;
  user?: {
    role: string;
    email?: string;
  };
}

export function SupportDashboard() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [showMobileList, setShowMobileList] = useState(true);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      
      // Buscar chamados
      const { data: chamados, error: chamadosError } = await supabase
        .from('suporte_chamados')
        .select('*')
        .order('created_at', { ascending: false });

      if (chamadosError) throw chamadosError;

      if (!chamados || chamados.length === 0) {
        setTickets([]);
        return;
      }

      // Buscar dados dos clientes separadamente
      const clienteIds = [...new Set(chamados.map(t => t.cliente_id).filter(Boolean))];
      
      let clientesData = [];
      if (clienteIds.length > 0) {
        const { data: clientes, error: clientesError } = await supabase
          .from('clientes')
          .select('id, name, phone, user_id')
          .in('id', clienteIds);

        if (!clientesError && clientes) {
          clientesData = clientes;
        }
      }

      // Buscar dados dos pedidos separadamente
      const pedidoIds = [...new Set(chamados.map(t => t.pedido_id).filter(Boolean))];
      
      let pedidosData = [];
      if (pedidoIds.length > 0) {
        const { data: pedidos, error: pedidosError } = await supabase
          .from('pedidos')
          .select('id, total_amount')
          .in('id', pedidoIds);

        if (!pedidosError && pedidos) {
          pedidosData = pedidos;
        }
      }

      // Montar os tickets com os dados relacionados
      const ticketsCompletos = chamados.map(ticket => ({
        ...ticket,
        cliente: clientesData.find(c => c.id === ticket.cliente_id),
        pedido: pedidosData.find(p => p.id === ticket.pedido_id)
      }));

      setTickets(ticketsCompletos);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
      alert('Erro ao carregar tickets de suporte');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (ticketId: string) => {
    try {
      setLoadingMessages(true);
      
      // Buscar mensagens
      const { data: mensagens, error: messagesError } = await supabase
        .from('suporte_mensagens')
        .select('*')
        .eq('chamado_id', ticketId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      if (!mensagens || mensagens.length === 0) {
        setMessages([]);
        return;
      }

      // Buscar perfis dos usuários
      const userIds = [...new Set(mensagens.map(m => m.user_id).filter(Boolean))];
      
      let profilesData = [];
      if (userIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from('user_profiles')
          .select('id, role')
          .in('id', userIds);

        if (!profilesError && profiles) {
          profilesData = profiles;
        }
      }

      // Montar mensagens com os dados do usuário
      const mensagensCompletas = mensagens.map(message => ({
        ...message,
        user: profilesData.find(p => p.id === message.user_id) || { role: 'cliente' }
      }));

      setMessages(mensagensCompletas);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const sendMessage = async () => {
    if (!selectedTicket || !newMessage.trim() || sendingMessage) return;

    try {
      setSendingMessage(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('suporte_mensagens')
        .insert({
          chamado_id: selectedTicket.id,
          user_id: user.id,
          mensagem: newMessage.trim(),
          lido: false,
        });

      if (error) throw error;

      // Atualizar status do ticket para 'ativo' se estava pendente
      if (selectedTicket.status === 'pendente') {
        await supabase
          .from('suporte_chamados')
          .update({ status: 'ativo', updated_at: new Date().toISOString() })
          .eq('id', selectedTicket.id);
        
        setSelectedTicket({ ...selectedTicket, status: 'ativo' });
      }

      setNewMessage('');
      await fetchMessages(selectedTicket.id);
      await fetchTickets();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Erro ao enviar mensagem');
    } finally {
      setSendingMessage(false);
    }
  };

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('suporte_chamados')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', ticketId);

      if (error) throw error;
      
      await fetchTickets();
      
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status: newStatus as any });
      }
    } catch (error) {
      console.error('Error updating ticket status:', error);
      alert('Erro ao atualizar status do ticket');
    }
  };

  const selectTicket = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    await fetchMessages(ticket.id);
    setShowMobileList(false);
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchTickets();
    if (selectedTicket) {
      await fetchMessages(selectedTicket.id);
    }
    setRefreshing(false);
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.cliente?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.cliente?.phone?.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pendente: 'bg-yellow-100 text-yellow-800',
      ativo: 'bg-blue-100 text-blue-800',
      resolvido: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      pendente: <Clock className="h-4 w-4" />,
      ativo: <AlertCircle className="h-4 w-4" />,
      resolvido: <CheckCircle className="h-4 w-4" />,
    };
    return icons[status] || <Clock className="h-4 w-4" />;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pendente: 'Pendente',
      ativo: 'Ativo',
      resolvido: 'Resolvido',
    };
    return labels[status] || status;
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Headphones className="h-6 w-6 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">Central de Suporte</h1>
        </div>
        <Button 
          variant="secondary" 
          size="sm" 
          icon={RefreshCw} 
          onClick={refreshData}
          loading={refreshing}
        >
          Atualizar
        </Button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Lista de Tickets - Desktop */}
        <div className={`${showMobileList ? 'flex' : 'hidden'} md:flex w-full md:w-1/3 lg:w-1/4 border-r border-gray-200 bg-white flex-col overflow-hidden`}>
          <div className="p-4 border-b border-gray-200 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome, telefone ou ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todos os Status</option>
              <option value="pendente">Pendente</option>
              <option value="ativo">Ativo</option>
              <option value="resolvido">Resolvido</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => selectTicket(ticket)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedTicket?.id === ticket.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {ticket.cliente?.name || 'Cliente não identificado'}
                    </span>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ml-2 ${getStatusColor(ticket.status)}`}>
                    {getStatusIcon(ticket.status)}
                    {getStatusLabel(ticket.status)}
                  </span>
                </div>
                
                <div className="text-xs text-gray-500 mb-2">
                  #{ticket.id.slice(0, 8)}
                  {ticket.cliente?.phone && (
                    <span className="ml-2">• {ticket.cliente.phone}</span>
                  )}
                  {ticket.pedido_id && (
                    <span className="ml-2">• Pedido #{ticket.pedido_id.slice(0, 8)}</span>
                  )}
                </div>
                
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Calendar className="h-3 w-3" />
                  {new Date(ticket.created_at).toLocaleString('pt-BR')}
                </div>
              </div>
            ))}

            {filteredTickets.length === 0 && (
              <div className="p-8 text-center">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum ticket encontrado
                </h3>
                <p className="text-gray-600 text-sm">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Tente ajustar os filtros de busca.'
                    : 'Nenhum ticket de suporte foi aberto ainda.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Chat */}
        <div className={`${showMobileList ? 'hidden' : 'flex'} md:flex flex-1 flex-col bg-gray-50 overflow-hidden`}>
          {selectedTicket ? (
            <>
              {/* Header do Chat */}
              <div className="bg-white border-b border-gray-200 p-4 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowMobileList(true)}
                      className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <div>
                      <h2 className="text-lg font-medium text-gray-900">
                        {selectedTicket.cliente?.name || 'Cliente não identificado'}
                      </h2>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {selectedTicket.cliente?.phone || 'Sem telefone'}
                        </span>
                        <span>Ticket #{selectedTicket.id.slice(0, 8)}</span>
                        {selectedTicket.pedido_id && (
                          <span className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            Pedido #{selectedTicket.pedido_id.slice(0, 8)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="pendente">Pendente</option>
                      <option value="ativo">Ativo</option>
                      <option value="resolvido">Resolvido</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Mensagens */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <LoadingSpinner size="md" />
                  </div>
                ) : (
                  <>
                    {messages.map((message) => {
                      const isAdmin = message.user?.role === 'admin';
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[70%] rounded-lg p-3 ${
                              isAdmin
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-800 border border-gray-200'
                            }`}
                          >
                            {!isAdmin && (
                              <p className="text-xs text-gray-500 mb-1">
                                Cliente
                              </p>
                            )}
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {message.mensagem}
                            </p>
                            <p className={`text-xs mt-1 ${
                              isAdmin ? 'text-blue-100' : 'text-gray-500'
                            }`}>
                              {new Date(message.created_at).toLocaleString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {messages.length === 0 && (
                      <div className="text-center py-8">
                        <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Nenhuma mensagem ainda</p>
                        <p className="text-sm text-gray-500">
                          Envie uma mensagem para iniciar o atendimento
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Input de mensagem */}
              <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder={
                      selectedTicket.status === 'resolvido'
                        ? 'Este ticket foi resolvido. Altere o status para continuar.'
                        : 'Digite sua resposta...'
                    }
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={selectedTicket.status === 'resolvido' || sendingMessage}
                  />
                  <Button
                    icon={Send}
                    onClick={sendMessage}
                    loading={sendingMessage}
                    disabled={!newMessage.trim() || selectedTicket.status === 'resolvido'}
                  >
                    Enviar
                  </Button>
                </div>
                {selectedTicket.status === 'resolvido' && (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠️ Este ticket está marcado como resolvido. Altere o status para "Ativo" se precisar continuar o atendimento.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Selecione um ticket
                </h3>
                <p className="text-gray-600">
                  Escolha um ticket da lista para iniciar o atendimento
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}