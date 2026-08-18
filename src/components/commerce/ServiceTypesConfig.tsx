// src/components/commerce/ServiceTypesConfig.tsx
import React, { useState } from 'react';
import { Truck, Package, Utensils, Save, Zap, AlertCircle, Info } from 'lucide-react';

interface ServiceType {
  id: string;
  name: 'delivery' | 'takeaway' | 'dine_in';
  label: string;
  is_active: boolean;
  min_order_value?: number;
  delivery_fee?: number;
  auto_request_motoboy?: boolean;
  auto_accept_motoboy?: boolean;
}

interface ServiceTypesConfigProps {
  services: ServiceType[];
  onSave: (services: ServiceType[]) => void;
}

const serviceIcons = {
  delivery: <Truck className="h-5 w-5" />,
  takeaway: <Package className="h-5 w-5" />,
  dine_in: <Utensils className="h-5 w-5" />,
};

const serviceLabels = {
  delivery: 'Delivery',
  takeaway: 'Retirada no Local',
  dine_in: 'Consumir no Local',
};

const serviceDescriptions = {
  delivery: 'Entregas no endereço do cliente',
  takeaway: 'O cliente retira o pedido no estabelecimento',
  dine_in: 'O cliente consome no próprio estabelecimento',
};

export function ServiceTypesConfig({ services, onSave }: ServiceTypesConfigProps) {
  const [localServices, setLocalServices] = useState(services);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const toggleService = (serviceId: string) => {
    setLocalServices(prev =>
      prev.map(service =>
        service.id === serviceId
          ? { ...service, is_active: !service.is_active }
          : service
      )
    );
  };

  const updateServiceConfig = (serviceId: string, field: string, value: any) => {
    setLocalServices(prev =>
      prev.map(service =>
        service.id === serviceId
          ? { ...service, [field]: value }
          : service
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localServices);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Tipos de Serviço</h2>
        <p className="mt-1 text-sm text-gray-500">
          Configure quais tipos de atendimento seu estabelecimento oferece
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-6">
          {localServices.map((service) => (
            <div key={service.id} className="border rounded-lg p-4 space-y-4">
              {/* Cabeçalho do serviço */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-gray-600">
                    {serviceIcons[service.name]}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{serviceLabels[service.name]}</h3>
                    <p className="text-sm text-gray-500">
                      {serviceDescriptions[service.name]}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleService(service.id)}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    ${service.is_active ? 'bg-blue-600' : 'bg-gray-200'}
                  `}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${service.is_active ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>

              {/* Configurações básicas */}
              {service.is_active && (
                <div className="pl-8 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Valor mínimo do pedido (opcional)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="R$ 0,00"
                        value={service.min_order_value || ''}
                        onChange={(e) => updateServiceConfig(service.id, 'min_order_value', parseFloat(e.target.value) || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    {service.name === 'delivery' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Taxa de entrega (opcional)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="R$ 0,00"
                          value={service.delivery_fee || ''}
                          onChange={(e) => updateServiceConfig(service.id, 'delivery_fee', parseFloat(e.target.value) || undefined)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* CONFIGURAÇÕES DE AUTOMAÇÃO DE DELIVERY - APENAS PARA DELIVERY */}
                  {service.name === 'delivery' && (
                    <div className="border-t border-gray-200 pt-4 mt-2">
                      <div className="flex items-center gap-2 mb-3">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        <h4 className="text-sm font-semibold text-gray-900">
                          Automação de Delivery
                        </h4>
                        <div 
                          className="relative"
                          onMouseEnter={() => setShowTooltip('auto_delivery')}
                          onMouseLeave={() => setShowTooltip(null)}
                        >
                          <AlertCircle className="h-4 w-4 text-gray-400 cursor-help" />
                          {showTooltip === 'auto_delivery' && (
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2 bg-gray-900text-white text-xs rounded-lg shadow-lg z-10">
                              Quando ativado, o sistema irá automaticamente:
                              <ul className="mt-1 list-disc list-inside">
                                <li>Solicitar um motoboy quando o pedido ficar pronto</li>
                                <li>Atribuir ao motoboy disponível mais próximo</li>
                                <li>Notificar o cliente sobre a entrega</li>
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Botão de Automação */}
                      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <label className="text-sm font-medium text-gray-700">
                                Solicitar Motoboy Automaticamente
                              </label>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                Recomendado
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              Quando o pedido ficar "Pronto", solicita automaticamente um motoboy
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateServiceConfig(service.id, 'auto_request_motoboy', !service.auto_request_motoboy)}
                            className={`
                              relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                              ${service.auto_request_motoboy ? 'bg-blue-600' : 'bg-gray-300'}
                            `}
                          >
                            <span
                              className={`
                                inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                                ${service.auto_request_motoboy ? 'translate-x-6' : 'translate-x-1'}
                              `}
                            />
                          </button>
                        </div>

                        {/* Alerta importante sobre restrição de pagamento na automação */}
                        {service.auto_request_motoboy && (
                          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mt-2">
                            <div className="flex items-start gap-2">
                              <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                              <div className="text-xs text-amber-800">
                                <p className="font-medium mb-1">Atenção sobre a Automação:</p>
                                <p>
                                  Esta opção funciona <strong>apenas para pedidos com pagamento online e PIX</strong>, para que não haja problemas de logística de retorno ou necessidade de acréscimo em saldo/dinheiro físico com o motoboy.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Informação adicional quando ativado */}
                        {service.auto_request_motoboy && (
                          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mt-2">
                            <div className="flex items-start gap-2">
                              <Zap className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <div className="text-xs text-blue-800">
                                <p className="font-medium mb-1">Como vai funcionar:</p>
                                <ol className="list-decimal list-inside space-y-1">
                                  <li>Cliente faz o pedido online (PIX ou Cartão Online)</li>
                                  <li>Você prepara e marca como <strong>"Pronto"</strong></li>
                                  <li>Sistema automaticamente solicita um motoboy</li>
                                  <li>Motoboy aceita e vai até seu estabelecimento</li>
                                  <li>Motoboy entrega no endereço do cliente</li>
                                  <li>Pedido é finalizado automaticamente</li>
                                </ol>
                                <p className="mt-2 text-blue-700">
                                  ⚡ Você não precisa fazer nada além de preparar o pedido!
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Opção de aceitar automaticamente (se auto_request estiver ativado) */}
                        {service.auto_request_motoboy && (
                          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                            <div>
                              <label className="text-sm font-medium text-gray-700">
                                Aceitar automaticamente
                              </label>
                              <p className="text-xs text-gray-500">
                                Aceita o primeiro motoboy disponível sem confirmação manual
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => updateServiceConfig(service.id, 'auto_accept_motoboy', !service.auto_accept_motoboy)}
                              className={`
                                relative inline-flex h-5 w-9 items-center rounded-full transition-colors
                                ${service.auto_accept_motoboy ? 'bg-blue-600' : 'bg-gray-300'}
                              `}
                            >
                              <span
                                className={`
                                  inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
                                  ${service.auto_accept_motoboy ? 'translate-x-4.5' : 'translate-x-0.5'}
                                `}
                              />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Fluxo visual */}
                      {service.auto_request_motoboy && (
                        <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                          <p className="text-xs font-medium text-gray-700 mb-2">Fluxo automatizado:</p>
                          <div className="flex items-center justify-between text-xs">
                            <div className="text-center">
                              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
                                <span className="text-green-600 font-bold">1</span>
                              </div>
                              <span className="text-gray-600">Pedido Pronto</span>
                            </div>
                            <div className="text-gray-400">→</div>
                            <div className="text-center">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-1">
                                <span className="text-blue-600 font-bold">2</span>
                              </div>
                              <span className="text-gray-600">Solicita Motoboy</span>
                            </div>
                            <div className="text-gray-400">→</div>
                            <div className="text-center">
                              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-1">
                                <span className="text-yellow-600 font-bold">3</span>
                              </div>
                              <span className="text-gray-600">Motoboy Aceita</span>
                            </div>
                            <div className="text-gray-400">→</div>
                            <div className="text-center">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-1">
                                <span className="text-purple-600 font-bold">4</span>
                              </div>
                              <span className="text-gray-600">Entrega</span>
                            </div>
                            <div className="text-gray-400">→</div>
                            <div className="text-center">
                              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
                                <span className="text-green-600 font-bold">5</span>
                              </div>
                              <span className="text-gray-600">Finalizado</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="p-6 bg-gray-50 rounded-b-lg flex justify-between items-center flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-sm text-gray-500">
              {localServices.find(s => s.name === 'delivery' && s.auto_request_motoboy) ? (
                <span className="flex items-center gap-1 text-green-600">
                  <Zap className="h-4 w-4" />
                  Automação de delivery ativada!
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  ⚙️ Configure a automação para agilizar as entregas
                </span>
              )}
            </div>
          </div>
          
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            Salvar Configurações
          </button>
        </div>
      </form>
    </div>
  );
}