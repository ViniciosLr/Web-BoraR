import React, { useState, useEffect } from 'react';
import { Store, Search, Plus, CreditCard as Edit, Trash2, Eye, EyeOff, MapPin, Phone, Clock, Filter, MoreVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Commerce } from '../../types';

export function CommerceDashboard() {
  const [commerces, setCommerces] = useState<Commerce[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCommerce, setSelectedCommerce] = useState<Commerce | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'view' | 'edit' | 'create'>('view');

  const fetchCommerces = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('commerces')
        .select(`
          *,
          user:user_profiles(id, role, is_active)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCommerces(data || []);
    } catch (error) {
      console.error('Error fetching commerces:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCommerceStatus = async (commerceId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('commerces')
        .update({ is_active: !currentStatus })
        .eq('id', commerceId);

      if (error) throw error;
      await fetchCommerces();
    } catch (error) {
      console.error('Error toggling commerce status:', error);
      alert('Erro ao alterar status do comércio');
    }
  };

  const deleteCommerce = async (commerceId: string) => {
    if (!confirm('Tem certeza que deseja excluir este comércio? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('commerces')
        .delete()
        .eq('id', commerceId);

      if (error) throw error;
      await fetchCommerces();
    } catch (error) {
      console.error('Error deleting commerce:', error);
      alert('Erro ao excluir comércio');
    }
  };

  const openModal = (mode: 'view' | 'edit' | 'create', commerce?: Commerce) => {
    setModalMode(mode);
    setSelectedCommerce(commerce || null);
    setShowModal(true);
  };

  const filteredCommerces = commerces.filter(commerce => {
    const matchesSearch = commerce.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         commerce.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || commerce.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && commerce.is_active) ||
                         (statusFilter === 'inactive' && !commerce.is_active);
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(commerces.map(c => c.category))];

  useEffect(() => {
    fetchCommerces();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestão de Comércios</h1>
          <p className="text-gray-600">Gerencie todos os comércios da plataforma</p>
        </div>
        <Button icon={Plus} onClick={() => openModal('create')}>
          Novo Comércio
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar comércios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todas Categorias</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">Todos Status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Commerces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCommerces.map((commerce) => (
          <div
            key={commerce.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="bg-gray-100 h-32 flex items-center justify-center">
              {commerce.image_url ? (
                <img
                  src={commerce.image_url}
                  alt={commerce.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="h-12 w-12 text-gray-400" />
              )}
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 truncate flex-1">
                  {commerce.name}
                </h3>
                <div className="flex items-center gap-1 ml-2">
                  {commerce.is_active ? (
                    <Eye className="h-4 w-4 text-green-500" title="Ativo" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-red-500" title="Inativo" />
                  )}
                  <div className="relative group">
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="h-4 w-4 text-gray-400" />
                    </button>
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                      <button
                        onClick={() => openModal('view', commerce)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        Ver Detalhes
                      </button>
                      <button
                        onClick={() => openModal('edit', commerce)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Edit className="h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => toggleCommerceStatus(commerce.id, commerce.is_active)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2"
                      >
                        {commerce.is_active ? (
                          <>
                            <EyeOff className="h-4 w-4" />
                            Desativar
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" />
                            Ativar
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => deleteCommerce(commerce.id)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 text-red-600 flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full mb-2">
                {commerce.category}
              </span>

              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {commerce.description || 'Sem descrição'}
              </p>

              <div className="space-y-1 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  <span>{commerce.phone}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{commerce.address}</span>
                </div>
                {(commerce.opening_time && commerce.closing_time) && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{commerce.opening_time} - {commerce.closing_time}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
                Criado em {new Date(commerce.created_at).toLocaleDateString('pt-BR')}
              </div>
            </div>
          </div>
        ))}

        {filteredCommerces.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum comércio encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all'
                ? 'Tente ajustar os filtros de busca.'
                : 'Comece criando o primeiro comércio.'}
            </p>
            {!searchTerm && categoryFilter === 'all' && statusFilter === 'all' && (
              <Button icon={Plus} onClick={() => openModal('create')}>
                Criar Comércio
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modal placeholder - implementar conforme necessário */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium mb-4">
                {modalMode === 'create' ? 'Novo Comércio' : 
                 modalMode === 'edit' ? 'Editar Comércio' : 'Detalhes do Comércio'}
              </h3>
              <p className="text-gray-600">Modal em desenvolvimento...</p>
              <div className="mt-6 flex justify-end">
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  Fechar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}