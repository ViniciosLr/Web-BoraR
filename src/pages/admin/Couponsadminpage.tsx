import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, DollarSign, Globe, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { couponService, Coupon, CouponFormData } from '../../services/couponService';
import CouponFormModal from '../../components/modals/CouponFormModal';
import Toast from '../../components/Toast';

export function CouponsAdminPage() {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [filteredCoupons, setFilteredCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'global' | 'store'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Carregar cupons ao montar componente
  useEffect(() => {
    if (user?.role === 'admin') {
      carregarCupons();
    }
  }, [user]);

  // Filtrar cupons baseado nas opções selecionadas
  useEffect(() => {
    let filtered = coupons;

    // Filtrar por tipo
    if (filterType !== 'all') {
      filtered = filtered.filter((c) => c.type === filterType);
    }

    // Filtrar por busca
    if (searchTerm) {
      filtered = filtered.filter(
        (c) =>
          c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredCoupons(filtered);
  }, [coupons, filterType, searchTerm]);

  const carregarCupons = async () => {
    setLoading(true);
    try {
      const couponsData = await couponService.listarTodosCupons();
      setCoupons(couponsData);
    } catch (error) {
      console.error('Erro ao carregar cupons:', error);
      setToast({ message: 'Erro ao carregar cupons', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAbrirModal = (coupon?: Coupon) => {
    if (coupon) {
      setSelectedCoupon(coupon);
    } else {
      setSelectedCoupon(null);
    }
    setIsModalOpen(true);
  };

  const handleFecharModal = () => {
    setIsModalOpen(false);
    setSelectedCoupon(null);
  };

  const handleSalvarCupom = async (formData: CouponFormData) => {
    try {
      const dataToSave = {
        ...formData,
        visibility: formData.visibility || 'global',
      };

      if (selectedCoupon) {
        // Atualizar cupom existente
        await couponService.atualizarCupom(selectedCoupon.id, dataToSave);
        setToast({ message: 'Cupom atualizado com sucesso!', type: 'success' });
      } else {
        // Criar novo cupom
        await couponService.criarCupom(dataToSave, user?.id || '', 'admin');
        setToast({ message: 'Cupom criado com sucesso!', type: 'success' });
      }
      handleFecharModal();
      carregarCupons();
    } catch (error) {
      console.error('Erro ao salvar cupom:', error);
      setToast({ message: 'Erro ao salvar cupom', type: 'error' });
    }
  };

  const handleToggleStatus = async (coupon: Coupon) => {
    try {
      await couponService.toggleCouponStatus(coupon.id, !coupon.is_active);
      setToast({
        message: coupon.is_active ? 'Cupom desativado' : 'Cupom ativado',
        type: 'success',
      });
      carregarCupons();
    } catch (error) {
      console.error('Erro ao alternar status:', error);
      setToast({ message: 'Erro ao alternar status', type: 'error' });
    }
  };

  const handleDeletar = async (id: string) => {
    if (window.confirm('Tem certeza que deseja deletar este cupom?')) {
      try {
        await couponService.deletarCupom(id);
        setToast({ message: 'Cupom deletado com sucesso!', type: 'success' });
        carregarCupons();
      } catch (error) {
        console.error('Erro ao deletar cupom:', error);
        setToast({ message: 'Erro ao deletar cupom', type: 'error' });
      }
    }
  };

  const formatarData = (data: string | Date) => {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatarValor = (valor: number) => {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
  };

  const getDescriptionDiscountType = (coupon: Coupon) => {
    switch (coupon.discount_type) {
      case 'percentage':
        return `${coupon.discount_value}% de desconto`;
      case 'fixed':
        return `${formatarValor(coupon.discount_value)} de desconto`;
      case 'free_delivery':
        return 'Frete grátis';
      default:
        return 'Desconto';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando cupons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Cupons de Desconto</h1>
            <p className="text-gray-600">
              Gerencie cupons globais e específicos de comércios
            </p>
          </div>
          <button
            onClick={() => handleAbrirModal()}
            className="mt-4 md:mt-0 flex items-center justify-center bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5 mr-2" />
            Novo Cupom
          </button>
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Busca */}
          <input
            type="text"
            placeholder="Buscar por código ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
          />

          {/* Filtro de tipo */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'global' | 'store')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
          >
            <option value="all">Todos os cupons</option>
            <option value="global">Apenas Globais</option>
            <option value="store">Apenas de Comércios</option>
          </select>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <CouponFormModal
            onClose={handleFecharModal}
            onSave={handleSalvarCupom}
            coupon={selectedCoupon}
            isAdmin={true}
          />
        )}

        {/* Lista de Cupons */}
        {filteredCoupons.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-gray-400 mb-4">
              <DollarSign className="w-16 h-16 mx-auto opacity-20" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cupom encontrado</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? 'Tente ajustar seus filtros de busca'
                : 'Comece criando um cupom de desconto'}
            </p>
            {!searchTerm && (
              <button
                onClick={() => handleAbrirModal()}
                className="inline-flex items-center bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
              >
                <Plus className="w-5 h-5 mr-2" />
                Criar Primeiro Cupom
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-gray-600 text-sm">Total de Cupons</p>
                <p className="text-2xl font-bold text-gray-900">{filteredCoupons.length}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-gray-600 text-sm">Cupons Ativos</p>
                <p className="text-2xl font-bold text-green-600">
                  {filteredCoupons.filter((c) => c.is_active).length}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-gray-600 text-sm">Cupons Globais</p>
                <p className="text-2xl font-bold text-blue-600">
                  {filteredCoupons.filter((c) => c.type === 'global').length}
                </p>
              </div>
            </div>

            {/* Tabela de Cupons */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Tipo & Visibilidade
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Desconto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Usos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Válido até
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredCoupons.map((coupon) => (
                      <tr key={coupon.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono font-bold text-gray-900">{coupon.code}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            {coupon.type === 'global' ? (
                              <span className="inline-flex items-center text-blue-600 font-medium">
                                <Globe className="w-4 h-4 mr-1" /> Global
                              </span>
                            ) : (
                              <span className="text-gray-600">Específico</span>
                            )}
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                coupon.visibility === 'restricted'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {coupon.visibility === 'restricted' ? (
                                <>
                                  <Lock className="w-3 h-3 mr-1" /> Restrito
                                </>
                              ) : (
                                'Visível'
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-gray-900 font-medium">
                            {getDescriptionDiscountType(coupon)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                          {coupon.current_uses}
                          {coupon.max_uses && `/${coupon.max_uses}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                          {coupon.expires_at ? formatarData(coupon.expires_at) : 'Sem prazo'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              coupon.is_active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {coupon.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleToggleStatus(coupon)}
                              className={`p-1 rounded transition-colors ${
                                coupon.is_active
                                  ? 'text-orange-600 hover:bg-orange-50'
                                  : 'text-gray-600 hover:bg-gray-100'
                              }`}
                              title={coupon.is_active ? 'Desativar' : 'Ativar'}
                            >
                              {coupon.is_active ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleAbrirModal(coupon)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeletar(coupon.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Deletar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default CouponsAdminPage;