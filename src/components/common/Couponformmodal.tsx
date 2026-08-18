import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Coupon, CouponFormData } from '../../services/couponService';

interface CouponFormModalProps {
  onClose: () => void;
  onSave: (data: CouponFormData) => Promise<void>;
  coupon?: Coupon | null;
  isAdmin: boolean;
}

export function CouponFormModal({ onClose, onSave, coupon, isAdmin }: CouponFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CouponFormData>({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 0,
    max_discount_value: undefined,
    max_uses: undefined,
    max_uses_per_user: 1,
    is_active: true,
    starts_at: new Date(),
    expires_at: undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Preencher formulário ao editar
  useEffect(() => {
    if (coupon) {
      setFormData({
        code: coupon.code,
        description: coupon.description || '',
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        min_order_value: coupon.min_order_value || 0,
        max_discount_value: coupon.max_discount_value || undefined,
        max_uses: coupon.max_uses || undefined,
        max_uses_per_user: coupon.max_uses_per_user || 1,
        is_active: coupon.is_active,
        starts_at: new Date(coupon.starts_at),
        expires_at: coupon.expires_at ? new Date(coupon.expires_at) : undefined,
      });
    }
  }, [coupon]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = 'Código é obrigatório';
    } else if (formData.code.length < 3) {
      newErrors.code = 'Código deve ter pelo menos 3 caracteres';
    } else if (!/^[A-Z0-9-_]+$/.test(formData.code.toUpperCase())) {
      newErrors.code = 'Código deve conter apenas letras, números, hífens e underscores';
    }

    if (formData.discount_value <= 0) {
      newErrors.discount_value = 'Valor de desconto deve ser maior que 0';
    }

    if (formData.discount_type === 'percentage' && formData.discount_value > 100) {
      newErrors.discount_value = 'Desconto em percentual não pode ser maior que 100%';
    }

    if (formData.min_order_value && formData.min_order_value < 0) {
      newErrors.min_order_value = 'Valor mínimo não pode ser negativo';
    }

    if (
      formData.max_discount_value &&
      formData.discount_type === 'percentage' &&
      formData.max_discount_value < 0
    ) {
      newErrors.max_discount_value = 'Máximo de desconto não pode ser negativo';
    }

    if (formData.max_uses && formData.max_uses < 1) {
      newErrors.max_uses = 'Máximo de usos deve ser pelo menos 1';
    }

    if (formData.max_uses_per_user && formData.max_uses_per_user < 1) {
      newErrors.max_uses_per_user = 'Máximo de usos por usuário deve ser pelo menos 1';
    }

    if (formData.expires_at && formData.expires_at <= formData.starts_at) {
      newErrors.expires_at = 'Data de expiração deve ser após a data de início';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Erro ao salvar:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    field: keyof CouponFormData,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Limpar erro ao editar o campo
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleDateChange = (field: 'starts_at' | 'expires_at', value: string) => {
    const date = value ? new Date(value) : undefined;
    handleInputChange(field, date);
  };

  const formatDateForInput = (date: Date | undefined) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-900">
            {coupon ? 'Editar Cupom' : 'Novo Cupom'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Código */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Código do Cupom *
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
              placeholder="EX: PROMO10"
              className={`w-full px-4 py-2 border rounded-lg font-mono font-bold focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none ${
                errors.code ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={!!coupon} // Não permitir editar código
            />
            {errors.code && <p className="text-red-600 text-sm mt-1">{errors.code}</p>}
            <p className="text-gray-500 text-xs mt-1">3+ caracteres, sem espaços</p>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Descrição
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Ex: Desconto para clientes novos"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          {/* Grid de Configurações */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Tipo de Desconto */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Tipo de Desconto *
              </label>
              <select
                value={formData.discount_type}
                onChange={(e) => handleInputChange('discount_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              >
                <option value="percentage">Percentual (%)</option>
                <option value="fixed">Valor Fixo (R$)</option>
                <option value="free_delivery">Frete Grátis</option>
              </select>
            </div>

            {/* Valor do Desconto */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Valor do Desconto *
              </label>
              <div className="relative">
                <input
                  type="number"
                  step={formData.discount_type === 'percentage' ? '0.01' : '0.01'}
                  min="0"
                  max={formData.discount_type === 'percentage' ? '100' : undefined}
                  value={formData.discount_value}
                  onChange={(e) => handleInputChange('discount_value', parseFloat(e.target.value))}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none pr-8 ${
                    errors.discount_value ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  {formData.discount_type === 'percentage' ? '%' : 'R$'}
                </span>
              </div>
              {errors.discount_value && (
                <p className="text-red-600 text-sm mt-1">{errors.discount_value}</p>
              )}
            </div>

            {/* Valor Mínimo */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Valor Mínimo do Pedido
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.min_order_value || ''}
                  onChange={(e) =>
                    handleInputChange('min_order_value', e.target.value ? parseFloat(e.target.value) : undefined)
                  }
                  placeholder="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none pr-8"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  R$
                </span>
              </div>
            </div>

            {/* Máximo de Desconto */}
            {formData.discount_type === 'percentage' && (
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Máximo de Desconto
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.max_discount_value || ''}
                    onChange={(e) =>
                      handleInputChange(
                        'max_discount_value',
                        e.target.value ? parseFloat(e.target.value) : undefined
                      )
                    }
                    placeholder="Sem limite"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none pr-8"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    R$
                  </span>
                </div>
              </div>
            )}

            {/* Máximo de Usos */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Máximo de Usos
              </label>
              <input
                type="number"
                min="1"
                value={formData.max_uses || ''}
                onChange={(e) =>
                  handleInputChange('max_uses', e.target.value ? parseInt(e.target.value) : undefined)
                }
                placeholder="Sem limite"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
              {errors.max_uses && <p className="text-red-600 text-sm mt-1">{errors.max_uses}</p>}
            </div>

            {/* Máximo de Usos por Usuário */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Máximo de Usos por Usuário
              </label>
              <input
                type="number"
                min="1"
                value={formData.max_uses_per_user}
                onChange={(e) => handleInputChange('max_uses_per_user', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
              {errors.max_uses_per_user && (
                <p className="text-red-600 text-sm mt-1">{errors.max_uses_per_user}</p>
              )}
            </div>

            {/* Data de Início */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Data de Início *
              </label>
              <input
                type="date"
                value={formatDateForInput(formData.starts_at)}
                onChange={(e) => handleDateChange('starts_at', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Data de Expiração */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Data de Expiração
              </label>
              <input
                type="date"
                value={formatDateForInput(formData.expires_at)}
                onChange={(e) => handleDateChange('expires_at', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none ${
                  errors.expires_at ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.expires_at && (
                <p className="text-red-600 text-sm mt-1">{errors.expires_at}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => handleInputChange('is_active', e.target.checked)}
              className="w-4 h-4 text-orange-600 rounded focus:ring-2 focus:ring-orange-500"
            />
            <label htmlFor="is_active" className="ml-2 text-sm text-gray-900 font-medium">
              Cupom ativo
            </label>
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Salvando...' : coupon ? 'Atualizar' : 'Criar Cupom'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CouponFormModal;