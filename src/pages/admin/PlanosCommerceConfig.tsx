import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Power, PowerOff, Trash2, CheckCircle, XCircle, 
  Clock, Search, Filter, Eye, DollarSign, Users, Package,
  AlertCircle, Loader, CreditCard, Calendar, Building2,
  User, Phone, Mail, MapPin, Calendar as CalendarIcon,
  FileText, Briefcase, Info, X, CreditCard as CardIcon
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PlanoAdminModal } from '../../components/Planos/PlanoAdminModal';

interface Plano {
  id: string;
  nome: string;
  descricao: string | null;
  preco_mensal: number;
  preco_anual: number | null;
  beneficios: string[];
  cor: string;
  destaque: boolean;
  ativo: boolean;
  criado_em: Date;
}

interface Commerce {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  address: string;
  email?: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  selected_plan_id: string | null;
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  image_url: string | null;
  description: string | null;
  plan?: Plano;
  cnpj?: string;
  responsible_name?: string;
  responsible_phone?: string;
}

interface Subscription {
  id: string;
  cliente_id: string;
  plano_id: string;
  tipo_cobranca: 'mensal' | 'anual';
  status: 'ativa' | 'cancelada' | 'expirada' | 'pendente';
  valor: number;
  data_inicio: string;
  data_fim: string | null;
  data_cancelamento: string | null;
}

export function PlanosCommerceConfig() {
  const [activeTab, setActiveTab] = useState<'planos' | 'comercios'>('planos');
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [comercios, setComercios] = useState<Commerce[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editandoPlano, setEditandoPlano] = useState<Plano | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedCommerce, setSelectedCommerce] = useState<Commerce | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    carregarPlanos();
    carregarComercios();
  }, []);

  const carregarPlanos = async () => {
    try {
      const { data, error } = await supabase
        .from('planos')
        .select('*')
        .order('preco_mensal', { ascending: true });

      if (error) throw error;
      setPlanos(data || []);
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
    }
  };

  const carregarComercios = async () => {
    setLoading(true);
    try {
      const { data: comerciosData, error: comerciosError } = await supabase
        .from('commerces')
        .select('*')
        .order('created_at', { ascending: false });

      if (comerciosError) throw comerciosError;

      const comerciosComEmail = await Promise.all(
        (comerciosData || []).map(async (commerce) => {
          const { data: userData } = await supabase.auth.admin.getUserById(commerce.user_id);
          return {
            ...commerce,
            email: userData?.user?.email || 'Email não encontrado',
          };
        })
      );

      const comerciosComPlanos = await Promise.all(
        comerciosComEmail.map(async (commerce) => {
          if (commerce.selected_plan_id) {
            const { data: planoData } = await supabase
              .from('planos')
              .select('*')
              .eq('id', commerce.selected_plan_id)
              .single();
            return { ...commerce, plan: planoData };
          }
          return commerce;
        })
      );

      setComercios(comerciosComPlanos);
    } catch (error) {
      console.error('Erro ao carregar comércios:', error);
    } finally {
      setLoading(false);
    }
  };

  const carregarDetalhesCommerce = async (commerce: Commerce) => {
    setLoadingDetails(true);
    try {
      // Buscar assinatura do comércio
      const { data: clienteData } = await supabase
        .from('clientes')
        .select('id')
        .eq('user_id', commerce.user_id)
        .single();

      if (clienteData) {
        const { data: subData } = await supabase
          .from('assinaturas')
          .select('*')
          .eq('cliente_id', clienteData.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        setSubscription(subData);
      }

      // Buscar informações adicionais do comércio (você pode adicionar esses campos na tabela commerces)
      // Por enquanto, vamos usar dados mockados, mas você pode expandir a tabela
      
    } catch (error) {
      console.error('Erro ao carregar detalhes:', error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleVerDetalhes = async (commerce: Commerce) => {
    setSelectedCommerce(commerce);
    await carregarDetalhesCommerce(commerce);
    setShowDetailsModal(true);
  };

  const handleSalvarPlano = async (planoData: any) => {
    try {
      if (editandoPlano) {
        const { error } = await supabase
          .from('planos')
          .update({
            nome: planoData.nome,
            descricao: planoData.descricao,
            preco_mensal: planoData.preco_mensal,
            preco_anual: planoData.preco_anual || null,
            beneficios: planoData.beneficios,
            cor: planoData.cor,
            destaque: planoData.destaque,
            ativo: planoData.ativo,
            atualizado_em: new Date()
          })
          .eq('id', editandoPlano.id);

        if (error) throw error;
        alert('Plano atualizado com sucesso!');
      } else {
        const { error } = await supabase
          .from('planos')
          .insert({
            nome: planoData.nome,
            descricao: planoData.descricao,
            preco_mensal: planoData.preco_mensal,
            preco_anual: planoData.preco_anual || null,
            beneficios: planoData.beneficios,
            cor: planoData.cor,
            destaque: planoData.destaque,
            ativo: planoData.ativo,
          });

        if (error) throw error;
        alert('Plano criado com sucesso!');
      }
      await carregarPlanos();
      setModalOpen(false);
      setEditandoPlano(null);
    } catch (error: any) {
      alert('Erro ao salvar plano: ' + error.message);
    }
  };

  const handleToggleAtivo = async (plano: Plano) => {
    try {
      const { error } = await supabase
        .from('planos')
        .update({ ativo: !plano.ativo, atualizado_em: new Date() })
        .eq('id', plano.id);

      if (error) throw error;
      alert(`Plano ${!plano.ativo ? 'ativado' : 'desativado'} com sucesso!`);
      await carregarPlanos();
    } catch (error: any) {
      alert('Erro ao alterar status: ' + error.message);
    }
  };

  const handleDeletePlano = async (plano: Plano) => {
    if (!confirm(`Tem certeza que deseja excluir o plano "${plano.nome}"?`)) return;
    
    try {
      const { error } = await supabase
        .from('planos')
        .delete()
        .eq('id', plano.id);

      if (error) throw error;
      alert('Plano excluído com sucesso!');
      await carregarPlanos();
    } catch (error: any) {
      alert('Erro ao excluir plano: ' + error.message);
    }
  };

  const handleAprovarCommerce = async (commerce: Commerce) => {
    try {
      const { error } = await supabase
        .from('commerces')
        .update({
          approval_status: 'approved',
          approved_at: new Date().toISOString(),
          is_active: true
        })
        .eq('id', commerce.id);

      if (error) throw error;

      alert(`Comércio ${commerce.name} aprovado com sucesso!`);
      await carregarComercios();
    } catch (error: any) {
      alert('Erro ao aprovar comércio: ' + error.message);
    }
  };

  const handleRejeitarCommerce = async () => {
    if (!selectedCommerce) return;

    try {
      const { error } = await supabase
        .from('commerces')
        .update({
          approval_status: 'rejected',
          rejection_reason: rejectionReason,
          is_active: false
        })
        .eq('id', selectedCommerce.id);

      if (error) throw error;

      alert(`Comércio ${selectedCommerce.name} recusado.`);
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedCommerce(null);
      await carregarComercios();
    } catch (error: any) {
      alert('Erro ao recusar comércio: ' + error.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs"><CheckCircle className="w-3 h-3" /> Aprovado</span>;
      case 'rejected':
        return <span className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs"><XCircle className="w-3 h-3" /> Recusado</span>;
      default:
        return <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs"><Clock className="w-3 h-3" /> Pendente</span>;
    }
  };

  const getSubscriptionStatusBadge = (status: string) => {
    switch (status) {
      case 'ativa':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Ativo</span>;
      case 'cancelada':
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">Cancelado</span>;
      case 'expirada':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">Expirado</span>;
      default:
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">Pendente</span>;
    }
  };

  const filteredComercios = comercios.filter(commerce => {
    const matchesSearch = commerce.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (commerce.email && commerce.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || commerce.approval_status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getCorClasse = (cor: string) => {
    const cores = {
      orange: 'from-orange-500 to-red-500',
      blue: 'from-blue-500 to-cyan-500',
      purple: 'from-purple-500 to-pink-500',
      green: 'from-green-500 to-emerald-500',
    };
    return cores[cor as keyof typeof cores] || cores.orange;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Configurações do Sistema</h1>
          <p className="text-gray-600 mt-2">Gerencie planos e aprove novos comércios</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          <button
            onClick={() => setActiveTab('planos')}
            className={`pb-3 px-4 font-medium transition-colors ${
              activeTab === 'planos'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Planos
            </div>
          </button>
          <button
            onClick={() => setActiveTab('comercios')}
            className={`pb-3 px-4 font-medium transition-colors ${
              activeTab === 'comercios'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Novos Comércios
              {comercios.filter(c => c.approval_status === 'pending').length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                  {comercios.filter(c => c.approval_status === 'pending').length}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Aba de Planos */}
        {activeTab === 'planos' && (
          <>
            <div className="flex justify-end mb-6">
              <button
                onClick={() => {
                  setEditandoPlano(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Plano
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {planos.map((plano) => (
                <div
                  key={plano.id}
                  className={`bg-white rounded-2xl shadow-lg overflow-hidden ${
                    !plano.ativo ? 'opacity-60' : ''
                  }`}
                >
                  <div className={`p-6 bg-gradient-to-r ${getCorClasse(plano.cor)} text-white`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold">{plano.nome}</h3>
                        <div className="flex items-baseline gap-1 mt-2">
                          <span className="text-3xl font-bold">
                            R$ {plano.preco_mensal.toFixed(2)}
                          </span>
                          <span className="text-sm">/mês</span>
                        </div>
                        {plano.preco_anual && (
                          <p className="text-sm opacity-90 mt-1">
                            ou R$ {plano.preco_anual.toFixed(2)}/ano
                          </p>
                        )}
                      </div>
                      {plano.destaque && (
                        <span className="bg-white/20 px-2 py-1 rounded-lg text-xs">
                          Recomendado
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="text-gray-600 text-sm mb-4">{plano.descricao}</p>
                    
                    <div className="space-y-2 mb-6">
                      {plano.beneficios?.map((beneficio, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-600">{beneficio}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditandoPlano(plano);
                          setModalOpen(true);
                        }}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                      >
                        <Edit className="w-4 h-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleToggleAtivo(plano)}
                        className={`flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-sm ${
                          plano.ativo
                            ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                            : 'bg-green-500 text-white hover:bg-green-600'
                        }`}
                      >
                        {plano.ativo ? (
                          <>
                            <PowerOff className="w-4 h-4" />
                            Desativar
                          </>
                        ) : (
                          <>
                            <Power className="w-4 h-4" />
                            Ativar
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDeletePlano(plano)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {planos.length === 0 && (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum plano cadastrado ainda.</p>
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-4 text-orange-600 hover:text-orange-700"
                >
                  Criar primeiro plano
                </button>
              </div>
            )}
          </>
        )}

        {/* Aba de Comércios */}
        {activeTab === 'comercios' && (
          <>
            {/* Filtros */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar comércio por nome ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterStatus('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === 'all'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Todos
                  </button>
                  <button
                    onClick={() => setFilterStatus('pending')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === 'pending'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    }`}
                  >
                    Pendentes
                  </button>
                  <button
                    onClick={() => setFilterStatus('approved')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === 'approved'
                        ? 'bg-green-500 text-white'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    Aprovados
                  </button>
                  <button
                    onClick={() => setFilterStatus('rejected')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === 'rejected'
                        ? 'bg-red-500 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    Recusados
                  </button>
                </div>
              </div>
            </div>

            {/* Lista de Comércios */}
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader className="w-8 h-8 animate-spin text-orange-500" />
              </div>
            ) : (
              <div className="space-y-4">
                {filteredComercios.map((commerce) => (
                  <div key={commerce.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{commerce.name}</h3>
                          {getStatusBadge(commerce.approval_status)}
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
                          <div>
                            <p className="text-gray-500">📧 {commerce.email}</p>
                            <p className="text-gray-500 mt-1">📞 {commerce.phone}</p>
                            <p className="text-gray-500 mt-1">📍 {commerce.address}</p>
                          </div>
                          <div>
                            {commerce.plan && (
                              <div className="bg-orange-50 rounded-lg p-3">
                                <p className="font-semibold text-orange-700">Plano Selecionado:</p>
                                <p className="text-gray-800">{commerce.plan.nome}</p>
                                <p className="text-sm text-gray-600">
                                  R$ {commerce.plan.preco_mensal.toFixed(2)}/mês
                                </p>
                              </div>
                            )}
                            <p className="text-gray-500 text-xs mt-2">
                              Cadastrado em: {new Date(commerce.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {commerce.description && (
                          <p className="text-gray-600 text-sm mt-3 border-t pt-3">
                            {commerce.description}
                          </p>
                        )}

                        {commerce.rejection_reason && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-3">
                            <p className="text-sm text-red-700">
                              <strong>Motivo da recusa:</strong> {commerce.rejection_reason}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        {/* Botão Ver Detalhes */}
                        <button
                          onClick={() => handleVerDetalhes(commerce)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Ver Detalhes
                        </button>

                        {commerce.approval_status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAprovarCommerce(commerce)}
                              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Aprovar
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCommerce(commerce);
                                setShowRejectModal(true);
                              }}
                              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                            >
                              <XCircle className="w-4 h-4" />
                              Recusar
                            </button>
                          </>
                        )}
                        {commerce.approval_status === 'rejected' && (
                          <button
                            onClick={() => {
                              setSelectedCommerce(commerce);
                              setShowRejectModal(true);
                            }}
                            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
                          >
                            Reavaliar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {filteredComercios.length === 0 && (
                  <div className="text-center py-12">
                    <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum comércio encontrado.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal de Plano */}
      <PlanoAdminModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditandoPlano(null);
        }}
        onSave={handleSalvarPlano}
        plano={editandoPlano}
      />

      {/* Modal de Recusa */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Recusar Comércio</h2>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                  setSelectedCommerce(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Informe o motivo da recusa para o comércio <strong>{selectedCommerce?.name}</strong>:
            </p>
            <textarea
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="Ex: Documentação incompleta, endereço inválido, etc."
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                  setSelectedCommerce(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleRejeitarCommerce}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Confirmar Recusa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhes do Comércio */}
      {showDetailsModal && selectedCommerce && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header do Modal */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Detalhes do Comércio</h2>
                <p className="text-gray-500 text-sm mt-1">Informações completas do estabelecimento</p>
              </div>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedCommerce(null);
                  setSubscription(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {loadingDetails ? (
              <div className="flex justify-center items-center py-12">
                <Loader className="w-8 h-8 animate-spin text-orange-500" />
              </div>
            ) : (
              <div className="p-6 space-y-6">
                {/* Informações do Estabelecimento */}
                <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Building2 className="w-5 h-5 text-orange-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Informações do Estabelecimento</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Nome do Estabelecimento</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tipo de Estabelecimento</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.category || 'Não informado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">CNPJ</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.cnpj || 'Não informado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Telefone do Estabelecimento</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.phone}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Endereço</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.address}</p>
                    </div>
                  </div>
                </div>

                {/* Informações do Responsável */}
                <div className="bg-blue-50 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Informações do Responsável</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Nome do Responsável</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.responsible_name || 'Não informado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Telefone do Responsável</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.responsible_phone || selectedCommerce.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.email}</p>
                    </div>
                  </div>
                </div>

                {/* Informações do Plano */}
                <div className="bg-green-50 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Informações do Plano</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Plano Contratado</p>
                      <p className="font-medium text-gray-900">{selectedCommerce.plan?.nome || 'Nenhum plano'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Valor do Plano</p>
                      <p className="font-medium text-gray-900">
                        R$ {selectedCommerce.plan?.preco_mensal.toFixed(2) || '0,00'}/mês
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status do Plano</p>
                      <div className="mt-1">
                        {subscription ? getSubscriptionStatusBadge(subscription.status) : 
                         <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">Sem assinatura</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Forma de Pagamento</p>
                      <p className="font-medium text-gray-900">Cartão de Crédito</p>
                    </div>
                    {subscription && (
                      <>
                        <div>
                          <p className="text-sm text-gray-500">Data de Assinatura</p>
                          <p className="font-medium text-gray-900">
                            {new Date(subscription.data_inicio).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Próximo Vencimento</p>
                          <p className="font-medium text-gray-900">
                            {subscription.data_fim ? new Date(subscription.data_fim).toLocaleDateString() : 'Não definido'}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Status do Cadastro */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Info className="w-5 h-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Status do Cadastro</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Status da Aprovação</p>
                      <div className="mt-1">{getStatusBadge(selectedCommerce.approval_status)}</div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Data do Cadastro</p>
                      <p className="font-medium text-gray-900">
                        {new Date(selectedCommerce.created_at).toLocaleString()}
                      </p>
                    </div>
                    {selectedCommerce.approved_at && (
                      <div>
                        <p className="text-sm text-gray-500">Data de Aprovação</p>
                        <p className="font-medium text-gray-900">
                          {new Date(selectedCommerce.approved_at).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Descrição */}
                {selectedCommerce.description && (
                  <div className="bg-purple-50 rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-purple-600" />
                      <h3 className="text-lg font-semibold text-gray-900">Descrição</h3>
                    </div>
                    <p className="text-gray-700">{selectedCommerce.description}</p>
                  </div>
                )}

                {/* Botões de Ação no Modal */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedCommerce(null);
                      setSubscription(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Fechar
                  </button>
                  {selectedCommerce.approval_status === 'pending' && (
                    <>
                      <button
                        onClick={() => {
                          handleAprovarCommerce(selectedCommerce);
                          setShowDetailsModal(false);
                        }}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Aprovar Comércio
                      </button>
                      <button
                        onClick={() => {
                          setShowDetailsModal(false);
                          setShowRejectModal(true);
                        }}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Recusar Comércio
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}