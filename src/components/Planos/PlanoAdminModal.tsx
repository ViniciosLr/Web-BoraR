import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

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
}

interface PlanoFormData {
  nome: string;
  descricao: string;
  preco_mensal: number;
  preco_anual?: number;
  beneficios: string[];
  cor: string;
  destaque: boolean;
  ativo: boolean;
}

interface PlanoAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (plano: PlanoFormData) => void;
  plano?: Plano | null;
}

export function PlanoAdminModal({ isOpen, onClose, onSave, plano }: PlanoAdminModalProps) {
  const [formData, setFormData] = useState<PlanoFormData>({
    nome: '',
    descricao: '',
    preco_mensal: 0,
    preco_anual: undefined,
    beneficios: [''],
    cor: 'orange',
    destaque: false,
    ativo: true,
  });

  useEffect(() => {
    if (plano) {
      setFormData({
        nome: plano.nome,
        descricao: plano.descricao || '',
        preco_mensal: plano.preco_mensal,
        preco_anual: plano.preco_anual || undefined,
        beneficios: plano.beneficios.length ? plano.beneficios : [''],
        cor: plano.cor,
        destaque: plano.destaque,
        ativo: plano.ativo,
      });
    }
  }, [plano]);

  const handleAddBeneficio = () => {
    setFormData({
      ...formData,
      beneficios: [...formData.beneficios, ''],
    });
  };

  const handleRemoveBeneficio = (index: number) => {
    const novosBeneficios = formData.beneficios.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      beneficios: novosBeneficios.length ? novosBeneficios : [''],
    });
  };

  const handleBeneficioChange = (index: number, valor: string) => {
    const novosBeneficios = [...formData.beneficios];
    novosBeneficios[index] = valor;
    setFormData({ ...formData, beneficios: novosBeneficios });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  const cores = [
    { value: 'orange', label: 'Laranja', class: 'from-orange-500 to-red-500' },
    { value: 'blue', label: 'Azul', class: 'from-blue-500 to-cyan-500' },
    { value: 'purple', label: 'Roxo', class: 'from-purple-500 to-pink-500' },
    { value: 'green', label: 'Verde', class: 'from-green-500 to-emerald-500' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">
            {plano ? 'Editar Plano' : 'Novo Plano'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Plano *
              </label>
              <input
                type="text"
                required
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                placeholder="Ex: Plano Pro"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preço Mensal (R$) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                value={formData.preco_mensal}
                onChange={(e) => setFormData({ ...formData, preco_mensal: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                placeholder="99.90"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preço Anual (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.preco_anual || ''}
                onChange={(e) => setFormData({ ...formData, preco_anual: e.target.value ? parseFloat(e.target.value) : undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                placeholder="999.90"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor do Plano
              </label>
              <select
                value={formData.cor}
                onChange={(e) => setFormData({ ...formData, cor: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              >
                {cores.map(cor => (
                  <option key={cor.value} value={cor.value}>{cor.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            <textarea
              rows={3}
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
              placeholder="Descreva o plano..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Benefícios
            </label>
            {formData.beneficios.map((beneficio, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={beneficio}
                  onChange={(e) => handleBeneficioChange(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Ex: Suporte 24h"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveBeneficio(index)}
                  className="p-2 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddBeneficio}
              className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700"
            >
              <Plus className="w-4 h-4" />
              Adicionar Benefício
            </button>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.destaque}
                onChange={(e) => setFormData({ ...formData, destaque: e.target.checked })}
                className="w-4 h-4 text-orange-500"
              />
              <span className="text-sm text-gray-700">Plano em Destaque (Recomendado)</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.ativo}
                onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                className="w-4 h-4 text-orange-500"
              />
              <span className="text-sm text-gray-700">Plano Ativo</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:text-gray-900"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              {plano ? 'Atualizar' : 'Criar'} Plano
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}