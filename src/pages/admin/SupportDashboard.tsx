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
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { SupportTicket, SupportMessage } from '../../types';

export function SupportDashboard() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('suporte_chamados')
        .select(`
          *,
          cliente:clientes(name, phone),
          pedido:pedidos(id)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      console.error('Error fetching support tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (ticketId: string) => {
    try {
      const { data, error } = await supabase
        .from('suporte_mensagens')
        .select(`
          *,
          user:user_profiles(role)
        `)
        .eq('chamado_id', ticketId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!selectedTicket || !newMessage.trim() || sendingMessage) return;

    try {
      setSendingMessage(true);
      
      // Buscar o ID do usuário admin atual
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
          .update({ status: 'ativo' })
          .eq('id', selectedTicket.id);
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
        .update({ status: newStatus })
        .eq('id', ticketId);

      if (error) throw error;
      await fetchTickets();
      
      // Atualizar ticket selecionado se for o mesmo
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating ticket status:', error);
      alert('Erro ao atualizar status do ticket');
    }
  };

  const selectTicket = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    await fetchMessages(ticket.id);
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.cliente?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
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
    <div className="h-[calc(100vh-8rem)] flex">
      {/* Lista de Tickets */}
      <div className="w-1/3 border-r border-gray-200 bg-white">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Headphones className="h-5 w-5" />
            Suporte
          </h1>
          
          {/* Filtros */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar tickets..."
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
        </div>

        {/* Lista */}
        <div className="overflow-y-auto h-full">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => selectTicket(ticket)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedTicket?.id === ticket.id ? 'bg-blue-50 border-blue-200' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">
                    {ticket.cliente?.name || 'Cliente não identificado'}
                  </span>
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                  {getStatusIcon(ticket.status)}
                  {getStatusLabel(ticket.status)}
                </span>
              </div>
              
              <div className="text-xs text-gray-500 mb-2">
                Ticket #{ticket.id.slice(0, 8)}
                {ticket.pedido_id && (
                  <span className="ml-2">• Pedido #{ticket.pedido_id.slice(0, 8)}</span>
                )}
              </div>
              
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar className="h-3 w-3" />
                {new Date(ticket.created_at).toLocaleDateString('pt-BR')} às{' '}
                {new Date(ticket.created_at).toLocaleTimeString('pt-BR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          ))}

          {filteredTickets.length === 0 && (
            <div className="p-8 text-center">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum ticket encontrado
              </h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'all'
                  ? 'Tente ajustar os filtros de busca.'
                  : 'Nenhum ticket de suporte foi aberto ainda.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {selectedTicket ? (
          <>
            {/* Header do Chat */}
            <div className="bg-white border-b border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">
                    {selectedTicket.cliente?.name || 'Cliente não identificado'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Ticket #{selectedTicket.id.slice(0, 8)}
                    {selectedTicket.pedido_id && (
                      <span className="ml-2">• Pedido #{selectedTicket.pedido_id.slice(0, 8)}</span>
                    )}
                  </p>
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
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.user?.role === 'admin' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.user?.role === 'admin'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <p className="text-sm">{message.mensagem}</p>
                    <p className={`text-xs mt-1 ${
                      message.user?.role === 'admin' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {new Date(message.created_at).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}

              {messages.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Nenhuma mensagem ainda</p>
                  <p className="text-sm text-gray-500">Envie uma mensagem para iniciar o atendimento</p>
                </div>
              )}
            </div>

            {/* Input de mensagem */}
            <div className="bg-white border-t border-gray-200 p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Digite sua resposta..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={selectedTicket.status === 'resolvido'}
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
                <p className="text-xs text-gray-500 mt-2">
                  Este ticket foi resolvido. Altere o status para continuar o atendimento.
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
  );
}