import React, { useState, useEffect } from 'react';
import { Store, Search, Plus, CreditCard as Edit, Trash2, Eye, EyeOff, MapPin, Phone, Clock, Filter, MoreVertical, X, Save } from 'lucide-react';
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
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    category: '',
    description: '',
    opening_time: '',
    closing_time: '',
    is_active: true,
    city: '',
    state: 'MG',
    cep: '',
    bairro: '',
    rua: '',
    numero: '',
    image_url: '',
    logo_url: '',
    latitude: null as number | null,
    longitude: null as number | null
  });

  const fetchCommerces = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('commerces')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      console.log('Comércios carregados:', data);
      setCommerces(data || []);
    } catch (error) {
      console.error('Error fetching commerces:', error);
      alert('Erro ao carregar comércios. Verifique o console para mais detalhes.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      category: '',
      description: '',
      opening_time: '',
      closing_time: '',
      is_active: true,
      city: '',
      state: 'MG',
      cep: '',
      bairro: '',
      rua: '',
      numero: '',
      image_url: '',
      logo_url: '',
      latitude: null,
      longitude: null
    });
  };

  const handleCreateCommerce = async () => {
    if (!formData.name || !formData.phone || !formData.address) {
      alert('Por favor, preencha os campos obrigatórios: Nome, Telefone e Endereço');
      return;
    }

    setSaving(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        alert('Usuário não autenticado. Faça login novamente.');
        return;
      }

      const newCommerce = {
        ...formData,
        user_id: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('commerces')
        .insert([newCommerce])
        .select();

      if (error) throw error;

      alert('Comércio criado com sucesso!');
      setShowModal(false);
      resetForm();
      await fetchCommerces();
    } catch (error: any) {
      console.error('Error creating commerce:', error);
      alert(`Erro ao criar comércio: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCommerce = async () => {
    if (!selectedCommerce) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('commerces')
        .update({
          ...formData,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedCommerce.id);

      if (error) throw error;

      alert('Comércio atualizado com sucesso!');
      setShowModal(false);
      await fetchCommerces();
    } catch (error: any) {
      console.error('Error updating commerce:', error);
      alert(`Erro ao atualizar comércio: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = () => {
    if (modalMode === 'create') {
      handleCreateCommerce();
    } else if (modalMode === 'edit') {
      handleUpdateCommerce();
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
    
    if (commerce && (mode === 'edit' || mode === 'view')) {
      setFormData({
        name: commerce.name || '',
        phone: commerce.phone || '',
        address: commerce.address || '',
        category: commerce.category || '',
        description: commerce.description || '',
        opening_time: commerce.opening_time || '',
        closing_time: commerce.closing_time || '',
        is_active: commerce.is_active ?? true,
        city: commerce.city || '',
        state: commerce.state || 'MG',
        cep: commerce.cep || '',
        bairro: commerce.bairro || '',
        rua: commerce.rua || '',
        numero: commerce.numero || '',
        image_url: commerce.image_url || '',
        logo_url: commerce.logo_url || '',
        latitude: commerce.latitude || null,
        longitude: commerce.longitude || null
      });
    } else {
      resetForm();
    }
    
    setShowModal(true);
  };

  const filteredCommerces = commerces.filter(commerce => {
    const matchesSearch = commerce.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (commerce.address && commerce.address.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || commerce.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && commerce.is_active) ||
                         (statusFilter === 'inactive' && !commerce.is_active);
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(commerces.map(c => c.category).filter(Boolean))];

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
                {commerce.category || 'Sem categoria'}
              </span>

              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {commerce.description || 'Sem descrição'}
              </p>

              <div className="space-y-1 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  <span>{commerce.phone || 'Não informado'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{commerce.address || 'Não informado'}</span>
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

      {/* Modal de Criação/Edição/Visualização */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-medium">
                {modalMode === 'create' ? 'Novo Comércio' : 
                 modalMode === 'edit' ? 'Editar Comércio' : 'Detalhes do Comércio'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {modalMode === 'view' && selectedCommerce ? (
                // Modo Visualização
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Nome:</label>
                      <p className="text-gray-900">{selectedCommerce.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Telefone:</label>
                      <p className="text-gray-900">{selectedCommerce.phone}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Categoria:</label>
                      <p className="text-gray-900">{selectedCommerce.category || 'Não informada'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Status:</label>
                      <p className={`inline-block px-2 py-1 rounded-full text-xs ${selectedCommerce.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {selectedCommerce.is_active ? 'Ativo' : 'Inativo'}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-gray-700">Endereço:</label>
                      <p className="text-gray-900">{selectedCommerce.address}</p>
                    </div>
                    {(selectedCommerce.city || selectedCommerce.state) && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Cidade/UF:</label>
                        <p className="text-gray-900">{selectedCommerce.city}/{selectedCommerce.state}</p>
                      </div>
                    )}
                    {(selectedCommerce.cep || selectedCommerce.bairro) && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">CEP/Bairro:</label>
                        <p className="text-gray-900">{selectedCommerce.cep} - {selectedCommerce.bairro}</p>
                      </div>
                    )}
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-gray-700">Descrição:</label>
                      <p className="text-gray-900">{selectedCommerce.description || 'Sem descrição'}</p>
                    </div>
                    {(selectedCommerce.opening_time && selectedCommerce.closing_time) && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Horário de Funcionamento:</label>
                        <p className="text-gray-900">{selectedCommerce.opening_time} - {selectedCommerce.closing_time}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Modo Criação/Edição
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome * <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Telefone * <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="(35) 99999-9999"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Endereço * <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rua</label>
                      <input
                        type="text"
                        name="rua"
                        value={formData.rua}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                      <input
                        type="text"
                        name="numero"
                        value={formData.numero}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                      <input
                        type="text"
                        name="bairro"
                        value={formData.bairro}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                      <input
                        type="text"
                        name="cep"
                        value={formData.cep}
                        onChange={handleInputChange}
                        placeholder="00000-000"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="AC">AC</option>
                        <option value="AL">AL</option>
                        <option value="AP">AP</option>
                        <option value="AM">AM</option>
                        <option value="BA">BA</option>
                        <option value="CE">CE</option>
                        <option value="DF">DF</option>
                        <option value="ES">ES</option>
                        <option value="GO">GO</option>
                        <option value="MA">MA</option>
                        <option value="MT">MT</option>
                        <option value="MS">MS</option>
                        <option value="MG" selected>MG</option>
                        <option value="PA">PA</option>
                        <option value="PB">PB</option>
                        <option value="PR">PR</option>
                        <option value="PE">PE</option>
                        <option value="PI">PI</option>
                        <option value="RJ">RJ</option>
                        <option value="RN">RN</option>
                        <option value="RS">RS</option>
                        <option value="RO">RO</option>
                        <option value="RR">RR</option>
                        <option value="SC">SC</option>
                        <option value="SP">SP</option>
                        <option value="SE">SE</option>
                        <option value="TO">TO</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                      <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        placeholder="Ex: Restaurante, Mercado, etc"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <label className="flex items-center gap-2 mt-2">
                        <input
                          type="checkbox"
                          name="is_active"
                          checked={formData.is_active}
                          onChange={handleInputChange}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Comércio ativo</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Horário de Abertura</label>
                      <input
                        type="time"
                        name="opening_time"
                        value={formData.opening_time}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Horário de Fechamento</label>
                      <input
                        type="time"
                        name="closing_time"
                        value={formData.closing_time}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">URL da Imagem</label>
                      <input
                        type="text"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleInputChange}
                        placeholder="https://exemplo.com/imagem.jpg"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">URL do Logo</label>
                      <input
                        type="text"
                        name="logo_url"
                        value={formData.logo_url}
                        onChange={handleInputChange}
                        placeholder="https://exemplo.com/logo.jpg"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Descreva o comércio..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        name="latitude"
                        value={formData.latitude || ''}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        name="longitude"
                        value={formData.longitude || ''}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                {modalMode === 'view' ? 'Fechar' : 'Cancelar'}
              </Button>
              {(modalMode === 'create' || modalMode === 'edit') && (
                <Button 
                  onClick={handleSubmit} 
                  disabled={saving}
                  icon={saving ? undefined : Save}
                >
                  {saving ? 'Salvando...' : (modalMode === 'create' ? 'Criar Comércio' : 'Salvar Alterações')}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}