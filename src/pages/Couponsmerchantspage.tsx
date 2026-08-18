import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, DollarSign, Globe, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { couponService, Coupon, CouponFormData } from '../services/couponService';
import CouponFormModal from '../components/modals/CouponFormModal';
import Toast from '../components/Toast';

export function CouponsMerchantsPage() {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (user?.role === 'comerciante') {
      carregarCupons();
    }
  }, [user]);

  const carregarCupons = async () => {
    setLoading(true);
    try {
      const { data: commerce } = await couponService.supabase
        .from('commerces')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (commerce) {
        const couponsData = await couponService.listarCuponsComercio(commerce.id);
        setCoupons(couponsData);
      }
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
      const { data: commerce } = await couponService.supabase
        .from('commerces')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!commerce) {
        setToast({ message: 'Comércio não encontrado', type: 'error' });
        return;
      }

      const dataToSave = {
        ...formData,
        commerce_id: commerce.id,
        visibility: formData.visibility || 'global',
      };

      if (selectedCoupon) {
        await couponService.atualizarCupom(selectedCoupon.id, dataToSave);
        setToast({ message: 'Cupom atualizado com sucesso!', type: 'success' });
      } else {
        await couponService.criarCupom(dataToSave, user?.id || '', 'commerce');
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
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Cupons de Desconto</h1>
            <p className="text-gray-600">
              Gerencie os cupons de desconto específicos do seu comércio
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

        {isModalOpen && (
          <CouponFormModal
            onClose={handleFecharModal}
            onSave={handleSalvarCupom}
            coupon={selectedCoupon}
            isAdmin={false}
          />
        )}

        {coupons.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-gray-400 mb-4">
              <DollarSign className="w-16 h-16 mx-auto opacity-20" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cupom criado</h3>
            <p className="text-gray-600 mb-6">
              Comece criando um cupom de desconto para seus clientes
            </p>
            <button
              onClick={() => handleAbrirModal()}
              className="inline-flex items-center bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Criar Primeiro Cupom
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {coupons.map((coupon) => (
              <div
                key={coupon.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2 flex-wrap gap-2">
                        <h3 className="text-xl font-bold text-gray-900 font-mono">
                          {coupon.code}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            coupon.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {coupon.is_active ? 'Ativo' : 'Inativo'}
                        </span>
                        {/* Badge de Visibilidade */}
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            coupon.visibility === 'restricted'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {coupon.visibility === 'restricted' ? (
                            <>
                              <Lock className="w-3 h-3 mr-1" /> Restrito (Apenas por código)
                            </>
                          ) : (
                            <>
                              <Globe className="w-3 h-3 mr-1" /> Global (Visível a todos)
                            </>
                          )}
                        </span>
                      </div>

                      {coupon.description && (
                        <p className="text-gray-600 mb-3">{coupon.description}</p>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Desconto</p>
                          <p className="font-semibold text-gray-900">
                            {getDescriptionDiscountType(coupon)}
                          </p>
                        </div>

                        {coupon.min_order_value > 0 && (
                          <div>
                            <p className="text-gray-500">Mínimo</p>
                            <p className="font-semibold text-gray-900">
                              {formatarValor(coupon.min_order_value)}
                            </p>
                          </div>
                        )}

                        <div>
                          <p className="text-gray-500">Usos</p>
                          <p className="font-semibold text-gray-900">
                            {coupon.current_uses}
                            {coupon.max_uses && `/${coupon.max_uses}`}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500">Válido até</p>
                          <p className="font-semibold text-gray-900">
                            {coupon.expires_at
                              ? formatarData(coupon.expires_at)
                              : 'Sem expiração'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 md:mt-0 md:ml-4 flex flex-wrap gap-2 justify-end">
                      <button
                        onClick={() => handleToggleStatus(coupon)}
                        className={`p-2 rounded-lg transition-colors ${
                          coupon.is_active
                            ? 'text-orange-600 hover:bg-orange-50'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                        title={coupon.is_active ? 'Desativar' : 'Ativar'}
                      >
                        {coupon.is_active ? (
                          <Eye className="w-5 h-5" />
                        ) : (
                          <EyeOff className="w-5 h-5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleAbrirModal(coupon)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => handleDeletar(coupon.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        title="Deletar"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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

export default CouponsMerchantsPage;