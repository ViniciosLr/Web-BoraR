import React, { useState, useEffect } from 'react';
import { Clock, Save, Settings, AlertCircle, Info } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface BusinessHoursConfigProps {
  commerceId: string;
  openingTime: string | null;
  closingTime: string | null;
  operationMode: 'manual' | 'automatic';
  onSave: (opening: string | null, closing: string | null, mode: 'manual' | 'automatic') => void;
}

export function BusinessHoursConfig({ 
  commerceId, 
  openingTime, 
  closingTime, 
  operationMode: initialMode,
  onSave 
}: BusinessHoursConfigProps) {
  const [isAlwaysOpen, setIsAlwaysOpen] = useState(!openingTime && !closingTime);
  const [openTime, setOpenTime] = useState(openingTime || '09:00');
  const [closeTime, setCloseTime] = useState(closingTime || '18:00');
  const [operationMode, setOperationMode] = useState<'manual' | 'automatic'>(initialMode || 'manual');
  const [isUpdating, setIsUpdating] = useState(false);

  // 🛠️ Sincroniza o estado caso as props mudem após o carregamento da página
  useEffect(() => {
    if (initialMode) {
      setOperationMode(initialMode);
    }
    if (openingTime !== undefined || closingTime !== undefined) {
      setIsAlwaysOpen(!openingTime && !closingTime);
      if (openingTime) setOpenTime(openingTime);
      if (closingTime) setCloseTime(closingTime);
    }
  }, [initialMode, openingTime, closingTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    try {
      let finalOpening = null;
      let finalClosing = null;
      
      if (!isAlwaysOpen) {
        finalOpening = openTime;
        finalClosing = closeTime;
      }
      
      // Envia explicitamente o modo atual guardado no estado
      await onSave(finalOpening, finalClosing, operationMode);
      
      alert(operationMode === 'manual' 
        ? '✅ Modo Manual ativado! Use o botão na Dashboard para abrir/fechar.' 
        : '✅ Modo Automático ativado! O estabelecimento abrirá/fechará conforme o horário.');
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erro ao salvar configurações');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">Configuração de Funcionamento</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Escolha como deseja controlar o funcionamento do seu estabelecimento
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-6">
          {/* Opções de Modo de Operação */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Modo de Operação
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Opção 1: Manual */}
              <button
                type="button"
                onClick={() => setOperationMode('manual')}
                className={`
                  p-4 border-2 rounded-lg text-left transition-all
                  ${operationMode === 'manual' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">🔘 Modo Manual</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Você controla manualmente quando abrir ou fechar
                    </p>
                    <ul className="text-xs text-gray-500 mt-2 space-y-1">
                      <li>✓ Horário é apenas informativo</li>
                      <li>✓ Botão na Dashboard para abrir/fechar</li>
                      <li>✓ Ideal para horários variáveis</li>
                    </ul>
                  </div>
                  {operationMode === 'manual' && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </button>

              {/* Opção 2: Automático */}
              <button
                type="button"
                onClick={() => setOperationMode('automatic')}
                className={`
                  p-4 border-2 rounded-lg text-left transition-all
                  ${operationMode === 'automatic' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">🤖 Modo Automático</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      O sistema controla abertura/fechamento pelo horário
                    </p>
                    <ul className="text-xs text-gray-500 mt-2 space-y-1">
                      <li>✓ Horário define quando abrir/fechar</li>
                      <li>✓ Não precisa de botão manual</li>
                      <li>✓ Ideal para horários fixos</li>
                    </ul>
                  </div>
                  {operationMode === 'automatic' && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Configuração de Horário */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-gray-500" />
              <label className="text-sm font-medium text-gray-700">
                Horário Comercial (Referência)
              </label>
              {operationMode === 'manual' && (
                <span className="text-xs text-gray-500 ml-2">
                  (Apenas para exibição na página do comércio)
                </span>
              )}
              {operationMode === 'automatic' && (
                <span className="text-xs text-green-600 ml-2">
                  (Usado para controle automático)
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="font-medium text-gray-700">Sempre Aberto 24h</label>
                <p className="text-sm text-gray-500">
                  Marque se seu estabelecimento funciona 24 horas por dia
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAlwaysOpen(!isAlwaysOpen)}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${isAlwaysOpen ? 'bg-blue-600' : 'bg-gray-200'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${isAlwaysOpen ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>

            {!isAlwaysOpen && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Horário de Abertura
                  </label>
                  <input
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Horário de Fechamento
                  </label>
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            )}

            {/* Informação adicional */}
            <div className={`
              p-3 rounded-lg text-sm
              ${operationMode === 'manual' ? 'bg-blue-50 text-blue-800' : 'bg-green-50 text-green-800'}
            `}>
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div>
                  {operationMode === 'manual' ? (
                    <>
                      <p className="font-medium">📌 Modo Manual ativo</p>
                      <p className="text-xs mt-1">
                        O horário configurado será exibido na página do seu comércio, 
                        mas <strong>quem controla se recebe pedidos é o botão na Dashboard</strong>.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium">🤖 Modo Automático ativo</p>
                      <p className="text-xs mt-1">
                        O sistema <strong>automaticamente abre e fecha</strong> seu estabelecimento 
                        conforme o horário configurado.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 bg-gray-50 rounded-b-lg flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {operationMode === 'manual' && '🔘 Modo Manual selecionado'}
            {operationMode === 'automatic' && '🤖 Modo Automático selecionado'}
          </div>
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" />
            {isUpdating ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </form>
    </div>
  );
}