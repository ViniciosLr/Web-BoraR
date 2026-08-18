import React, { useState } from 'react';
import { useCommerceConfig } from '../../hooks/useCommerceConfig';
import { BusinessHoursConfig } from './BusinessHoursConfig';
import { PaymentMethodsConfig } from './PaymentMethodsConfig';
import { ServiceTypesConfig } from './ServiceTypesConfig';
import { CertificatesConfig } from './CertificatesConfig';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CommerceConfigPageProps {
  commerceId: string;
}

export function CommerceConfigPage({ commerceId }: CommerceConfigPageProps) {
  const { 
    config, 
    loading, 
    error, 
    availablePaymentMethods,
    saveBusinessHours, 
    savePaymentMethods, 
    saveServiceTypes, 
    addCertificate, 
    removeCertificate 
  } = useCommerceConfig(commerceId);
  
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('hours');

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // 🛠️ CORRIGIDO: Agora recebe o 'mode' e repassa para o hook
  const handleSaveBusinessHours = async (opening: string | null, closing: string | null, mode: 'manual' | 'automatic') => {
    const result = await saveBusinessHours(opening, closing, mode);
    if (result.success) {
      showSuccess('Configurações de funcionamento atualizadas com sucesso!');
    } else {
      alert(`Erro: ${result.error}`);
    }
  };

  const handleSavePaymentMethods = async (methods: string[]) => {
    const result = await savePaymentMethods(methods);
    if (result.success) {
      showSuccess('Formas de pagamento atualizadas com sucesso!');
    } else {
      alert(`Erro: ${result.error}`);
    }
  };

  const handleSaveServiceTypes = async (services: any[]) => {
    const result = await saveServiceTypes(services);
    if (result.success) {
      showSuccess('Tipos de serviço atualizados com sucesso!');
    } else {
      alert(`Erro: ${result.error}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'hours', label: 'Horário' },
    { id: 'payments', label: 'Pagamentos' },
    { id: 'services', label: 'Serviços' },
    { id: 'certificates', label: 'Certificados' },
  ];

  const getServiceTypes = () => {
    if (!config?.service_config) return [];

    const serviceConfig = config.service_config;
    const deliveryConfig = config.delivery_config || {};

    return [
      {
        id: 'delivery',
        name: 'delivery' as const,
        label: 'Delivery',
        is_active: serviceConfig.delivery?.enabled || false,
        min_order_value: serviceConfig.delivery?.min_order_value,
        delivery_fee: serviceConfig.delivery?.delivery_fee,
        auto_request_motoboy: deliveryConfig.auto_request_motoboy || false,
        auto_accept_motoboy: deliveryConfig.motoboy_selection === 'automatic',
        card_machine_enabled: serviceConfig.delivery?.card_machine_enabled || false,
        card_machine_fee: serviceConfig.delivery?.card_machine_fee || 0
      },
      {
        id: 'takeaway',
        name: 'takeaway' as const,
        label: 'Retirada no Local',
        is_active: serviceConfig.takeaway?.enabled || false,
        min_order_value: serviceConfig.takeaway?.min_order_value
      },
      {
        id: 'dine_in',
        name: 'dine_in' as const,
        label: 'Comer no Local',
        is_active: serviceConfig.dine_in?.enabled || false,
        min_order_value: serviceConfig.dine_in?.min_order_value
      }
    ];
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle2 className="h-4 w-4 text-green-600 mr-2" />
            <p className="text-green-600">{successMessage}</p>
          </div>
        </div>
      )}

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6">
        {activeTab === 'hours' && (
          <BusinessHoursConfig
            commerceId={commerceId}
            openingTime={config?.opening_time}
            closingTime={config?.closing_time}
            operationMode={config?.operation_mode || 'manual'}
            onSave={handleSaveBusinessHours}
          />
        )}
        {activeTab === 'payments' && (
          <PaymentMethodsConfig
            selectedMethods={config?.payment_methods || []}
            availableMethods={availablePaymentMethods}
            onSave={handleSavePaymentMethods}
          />
        )}
        {activeTab === 'services' && (
          <ServiceTypesConfig
            services={getServiceTypes()}
            onSave={handleSaveServiceTypes}
          />
        )}
        {activeTab === 'certificates' && (
          <CertificatesConfig
            certificates={config?.certificates || []}
            onAdd={addCertificate}
            onRemove={removeCertificate}
          />
        )}
      </div>
    </div>
  );
}