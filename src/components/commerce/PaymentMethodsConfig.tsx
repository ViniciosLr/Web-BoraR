import React, { useState } from 'react';
import { CreditCard, Smartphone, Landmark, Wallet, Save, AlertCircle, Bike, AlertTriangle } from 'lucide-react';

import { PaymentMethod } from '../../hooks/useCommerceConfig';

const iconMap: Record<string, React.ReactNode> = {
  credit_card: <CreditCard className="h-5 w-5" />,
  debit_card: <CreditCard className="h-5 w-5" />,
  pix: <Smartphone className="h-5 w-5" />,
  cash: <Wallet className="h-5 w-5" />,
  bank_transfer: <Landmark className="h-5 w-5" />,
};

interface PaymentMethodsConfigProps {
  selectedMethods: string[];
  availableMethods: PaymentMethod[];
  onSave: (methods: string[]) => void;
}

export function PaymentMethodsConfig({ selectedMethods, availableMethods, onSave }: PaymentMethodsConfigProps) {
  const [selected, setSelected] = useState<string[]>(selectedMethods);

  const toggleMethod = (code: string) => {
    setSelected(prev =>
      prev.includes(code)
        ? prev.filter(m => m !== code)
        : [...prev, code]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(selected);
  };

  // Verifica se alguma das opções selecionadas desativa a automação (ex: dinheiro ou maquininha física/presencial)
  // Verificamos por códigos comuns como 'cash', 'debit_offline', 'credit_offline', 'offline', etc. Você pode ajustar os códigos conforme o seu banco.
  const hasManualOrCashSelected = selected.some(code => 
    code === 'cash' || code.includes('offline') || code.includes('presencial') || code.includes('maquininha')
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Formas de Pagamento</h2>
        <p className="mt-1 text-sm text-gray-500">
          Selecione quais formas de pagamento seu estabelecimento aceita
        </p>

        {/* Legenda de pagamentos online */}
        <div className="mt-4 flex items-start space-x-3 bg-blue-50 border border-blue-200 rounded-md p-4">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">Pagamentos online processados pela plataforma</p>
            <p className="mt-1">
              Os métodos <strong>Cartão de Crédito (Online)</strong>, <strong>Cartão de Débito (Online)</strong> e <strong>Pix</strong> são processados diretamente pela plataforma. 
              Quando um cliente paga com essas opções, o valor fica disponível no saldo do seu estabelecimento e pode ser sacado a qualquer momento na seção <strong>Saques</strong>.
            </p>
          </div>
        </div>

        {/* AVISO DINÂMICO QUE APARECE QUANDO SELECIONA DINHEIRO OU PRESENCIAL */}
        {hasManualOrCashSelected && (
          <div className="mt-3 flex items-start space-x-3 bg-red-50 border border-red-300 rounded-md p-4 animate-fadeIn">
            <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0 animate-bounce" />
            <div className="text-sm text-red-800">
              <p className="font-bold">⚠️ Atenção: Automação de Motoboy Desativada</p>
              <p className="mt-1">
                Você selecionou uma opção de pagamento em <strong>Dinheiro ou Presencial</strong>. 
                Esta escolha <strong>retira a automação de motoboy</strong> para o seu comércio, pois o recurso automatizado é exclusivo para pagamentos online/Pix.
              </p>
            </div>
          </div>
        )}

        {/* Nota fixa informativa geral sobre a automação */}
        <div className="mt-3 flex items-start space-x-3 bg-amber-50 border border-amber-200 rounded-md p-4">
          <Bike className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            <p className="font-medium">Regra da Automação de Motoboy</p>
            <p className="mt-1">
              Quando a forma de pagamento escolhida for Dinheiro ou Maquininha Presencial, 
              a automação de despacho de motoboy fica desativada. Esse recurso automatizado é limitado 
              somente para pagamentos realizados de forma online ou via Pix.
            </p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => toggleMethod(method.code)}
                className={`
                  flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${selected.includes(method.code)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="text-gray-600">
                  {iconMap[method.icon_name] || <CreditCard className="h-5 w-5" />}
                </div>
                <span className="flex-1 font-medium text-gray-900">{method.name}</span>
                <div className={`
                  w-5 h-5 rounded-full border-2 flex items-center justify-center
                  ${selected.includes(method.code)
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                  }
                `}>
                  {selected.includes(method.code) && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-6 bg-gray-50 rounded-b-lg">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            Salvar Formas de Pagamento
          </button>
        </div>
      </form>
    </div>
  );
}