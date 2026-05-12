import React, { useState } from 'react';
import { 
  Calendar, 
  CreditCard, 
  AlertCircle, 
  CheckCircle2, 
  Loader2,
  Crown,
  Zap,
  ChevronRight,
  XCircle,
  Copy,
  QrCode,
  Clock
} from 'lucide-react';
import { useCommerceSubscription } from '../../hooks/useCommerceSubscription';

interface CommercePlanTabProps {
  commerceId: string;
  onPaymentSuccess?: () => void;
}

export function CommercePlanTab({ commerceId, onPaymentSuccess }: CommercePlanTabProps) {
  const {
    subscription,
    loading,
    error,
    availablePlans,
    isGeneratingPayment,
    needsPayment,
    getDaysRemaining,
    generatePaymentQRCode,
    checkPaymentStatus,
    subscribeToPlan,
    cancelSubscription,
    refetch,
  } = useCommerceSubscription(commerceId);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'mensal' | 'anual'>('mensal');
  const [paymentQRCode, setPaymentQRCode] = useState<{ qrcode: string; copy_paste: string; transaction_id: string } | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Formatar data
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Formatar valor
  const formatPrice = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  // Realizar pagamento
  const handlePayment = async () => {
    if (!subscription) return;
    
    const qrData = await generatePaymentQRCode(subscription.id);
    if (qrData) {
      setPaymentQRCode(qrData);
      setShowPaymentModal(true);
      startPaymentCheck(qrData.transaction_id);
    } else {
      alert('Não foi possível gerar o QR Code para pagamento');
    }
  };

  // Verificar status do pagamento periodicamente
  const startPaymentCheck = (transactionId: string) => {
    setCheckingPayment(true);
    let attempts = 0;
    const maxAttempts = 30; // 30 * 5s = 2.5 minutos
    
    const interval = setInterval(async () => {
      attempts++;
      const isPaid = await checkPaymentStatus(transactionId);
      
      if (isPaid) {
        clearInterval(interval);
        setCheckingPayment(false);
        setShowPaymentModal(false);
        setPaymentQRCode(null);
        alert('Pagamento confirmado! Sua assinatura foi renovada.');
        onPaymentSuccess?.();
        refetch();
      } else if (attempts >= maxAttempts) {
        clearInterval(interval);
        setCheckingPayment(false);
        alert('Aguardando confirmação do pagamento. Ele será processado em breve.');
      }
    }, 5000);
  };

  // Copiar código PIX
  const copyPixCode = async () => {
    if (paymentQRCode?.copy_paste) {
      await navigator.clipboard.writeText(paymentQRCode.copy_paste);
      alert('Código PIX copiado para área de transferência');
    }
  };

  // Contratar plano
  const handleSubscribe = async () => {
    if (!selectedPlan) return;
    
    setSubscribing(true);
    const result = await subscribeToPlan(selectedPlan.id, selectedPeriod);
    setSubscribing(false);
    
    if (result.success && result.subscription?.qrData) {
      setPaymentQRCode(result.subscription.qrData);
      setShowPaymentModal(true);
      setShowPlansModal(false);
      startPaymentCheck(result.subscription.qrData.transaction_id);
    } else if (result.error) {
      alert(`Erro ao contratar plano: ${result.error}`);
    }
  };

  // Cancelar assinatura
  const handleCancel = async () => {
    if (!subscription) return;
    
    const confirmed = window.confirm('Tem certeza que deseja cancelar sua assinatura? Você perderá todos os benefícios do plano.');
    if (confirmed) {
      const success = await cancelSubscription(subscription.id);
      if (success) {
        alert('Assinatura cancelada com sucesso.');
        refetch();
      } else {
        alert('Erro ao cancelar assinatura.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Plano de Assinatura</h2>
            <p className="text-orange-100 mt-1">
              Gerencie sua assinatura e benefícios
            </p>
          </div>
          <Crown className="h-12 w-12 text-orange-200" />
        </div>
      </div>

      {!subscription ? (
        // Sem plano ativo - mostrar planos disponíveis
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-8">
            <Zap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Você ainda não possui um plano
            </h3>
            <p className="text-gray-500 mb-6">
              Escolha um plano para desbloquear todos os recursos e benefícios
            </p>
            <button
              onClick={() => setShowPlansModal(true)}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
            >
              Ver Planos Disponíveis
            </button>
          </div>

          {/* Lista rápida de planos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {availablePlans.slice(0, 3).map((plan) => (
              <div
                key={plan.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                  plan.destaque ? 'border-orange-400 bg-orange-50' : 'border-gray-200'
                }`}
                onClick={() => {
                  setSelectedPlan(plan);
                  setShowPlansModal(true);
                }}
              >
                {plan.destaque && (
                  <span className="inline-block bg-orange-500 text-white text-xs px-2 py-1 rounded mb-2">
                    Recomendado
                  </span>
                )}
                <h4 className="font-bold text-gray-800">{plan.nome}</h4>
                <p className="text-2xl font-bold text-orange-600 mt-2">
                  {formatPrice(plan.preco_mensal)}
                  <span className="text-sm font-normal text-gray-500">/mês</span>
                </p>
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                  {plan.descricao}
                </p>
                <button className="mt-3 text-orange-600 text-sm font-medium flex items-center">
                  Ver detalhes
                  <ChevronRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        // Com plano ativo
        <>
          {/* Status Card */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className={`p-6 ${
              subscription.status === 'ativa' ? 'bg-green-50' :
              subscription.status === 'pendente' ? 'bg-yellow-50' : 'bg-red-50'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {subscription.status === 'ativa' && (
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  )}
                  {subscription.status === 'pendente' && (
                    <AlertCircle className="h-8 w-8 text-yellow-600" />
                  )}
                  {subscription.status === 'expirada' && (
                    <XCircle className="h-8 w-8 text-red-600" />
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {subscription.plano?.nome || 'Plano'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {subscription.tipo_cobranca === 'mensal' ? 'Assinatura Mensal' : 'Assinatura Anual'}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  subscription.status === 'ativa' ? 'bg-green-200 text-green-800' :
                  subscription.status === 'pendente' ? 'bg-yellow-200 text-yellow-800' : 'bg-red-200 text-red-800'
                }`}>
                  {subscription.status === 'ativa' && '✓ Ativo'}
                  {subscription.status === 'pendente' && '⏳ Pendente'}
                  {subscription.status === 'expirada' && '⚠ Expirado'}
                  {subscription.status === 'cancelada' && '✗ Cancelado'}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Valor */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-600">Valor</span>
                </div>
                <span className="font-bold text-gray-800">
                  {formatPrice(subscription.valor)}
                  <span className="text-sm font-normal text-gray-500 ml-1">
                    /{subscription.tipo_cobranca === 'mensal' ? 'mês' : 'ano'}
                  </span>
                </span>
              </div>

              {/* Período */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-600">Período</span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    Início: {formatDate(subscription.data_inicio)}
                  </div>
                  <div className="text-sm font-medium">
                    Vencimento: {formatDate(subscription.data_fim)}
                  </div>
                </div>
              </div>

              {/* Dias restantes */}
              {subscription.status === 'ativa' && (
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">Dias restantes</span>
                  </div>
                  <span className={`font-semibold ${
                    getDaysRemaining(subscription.data_fim) <= 3 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {getDaysRemaining(subscription.data_fim)} dias
                  </span>
                </div>
              )}

              {/* Benefícios */}
              {subscription.plano?.beneficios && subscription.plano.beneficios.length > 0 && (
                <div className="pt-2">
                  <h4 className="font-semibold text-gray-800 mb-2">Benefícios do plano</h4>
                  <div className="space-y-1">
                    {subscription.plano.beneficios.map((beneficio, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span>{beneficio}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex gap-3">
            {needsPayment() && subscription.status !== 'cancelada' && (
              <button
                onClick={handlePayment}
                disabled={isGeneratingPayment}
                className="flex-1 bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGeneratingPayment ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <QrCode className="h-5 w-5" />
                )}
                {isGeneratingPayment ? 'Gerando...' : 'Realizar Pagamento'}
              </button>
            )}
            
            {subscription.status === 'ativa' && (
              <>
                <button
                  onClick={() => setShowPlansModal(true)}
                  className="flex-1 border border-orange-600 text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
                >
                  Mudar de Plano
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 border border-red-300 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors"
                >
                  Cancelar
                </button>
              </>
            )}
          </div>

          {/* Aviso de vencimento próximo */}
          {subscription.status === 'ativa' && getDaysRemaining(subscription.data_fim) <= 3 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-yellow-800">Atenção!</h4>
                  <p className="text-sm text-yellow-700">
                    Sua assinatura vence em {getDaysRemaining(subscription.data_fim)} dia(s). 
                    {getDaysRemaining(subscription.data_fim) <= 1 && ' Realize o pagamento hoje para não perder os benefícios.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de Planos */}
      {showPlansModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold">Escolha seu Plano</h3>
              <button
                onClick={() => setShowPlansModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {availablePlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`border rounded-lg overflow-hidden cursor-pointer transition-all ${
                      selectedPlan?.id === plan.id ? 'border-orange-500 ring-2 ring-orange-200' : 'border-gray-200 hover:shadow-lg'
                    } ${plan.destaque ? 'relative' : ''}`}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    {plan.destaque && (
                      <div className="absolute top-0 right-0 bg-orange-500 text-white px-3 py-1 text-sm rounded-bl-lg">
                        Popular
                      </div>
                    )}
                    <div className="p-6">
                      <h4 className="text-xl font-bold text-gray-800">{plan.nome}</h4>
                      <p className="text-gray-500 text-sm mt-1">{plan.descricao}</p>
                      <div className="mt-4">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold">{formatPrice(plan.preco_mensal)}</span>
                          <span className="text-gray-500">/mês</span>
                        </div>
                        {plan.preco_anual && (
                          <div className="text-sm text-green-600 mt-1">
                            Economize com plano anual: {formatPrice(plan.preco_anual)}/ano
                          </div>
                        )}
                      </div>
                      <div className="mt-4 space-y-2">
                        {plan.beneficios?.slice(0, 4).map((beneficio: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span>{beneficio}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedPlan && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold mb-3">Selecione o período</h4>
                  <div className="flex gap-3 mb-6">
                    <button
                      onClick={() => setSelectedPeriod('mensal')}
                      className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                        selectedPeriod === 'mensal'
                          ? 'bg-orange-600 text-white'
                          : 'border border-gray-300 text-gray-700 hover:border-orange-600'
                      }`}
                    >
                      Mensal - {formatPrice(selectedPlan.preco_mensal)}
                    </button>
                    {selectedPlan.preco_anual && (
                      <button
                        onClick={() => setSelectedPeriod('anual')}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                          selectedPeriod === 'anual'
                            ? 'bg-orange-600 text-white'
                            : 'border border-gray-300 text-gray-700 hover:border-orange-600'
                        }`}
                      >
                        Anual - {formatPrice(selectedPlan.preco_anual)}
                      </button>
                    )}
                  </div>
                  <button
                    onClick={handleSubscribe}
                    disabled={subscribing}
                    className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {subscribing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      'Contratar Plano'
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Pagamento PIX */}
      {showPaymentModal && paymentQRCode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="text-center">
              <QrCode className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Pagamento via PIX</h3>
              <p className="text-gray-500 text-sm mb-6">
                Escaneie o QR Code ou copie o código para pagar
              </p>

              {/* QR Code */}
              <div className="bg-white p-4 rounded-lg mb-4 flex justify-center">
                <img
                  src={`data:image/png;base64,${paymentQRCode.qrcode}`}
                  alt="QR Code PIX"
                  className="w-48 h-48"
                />
              </div>

              {/* Código copiável */}
              <div className="bg-gray-100 p-3 rounded-lg mb-4">
                <p className="text-xs text-gray-600 break-all font-mono">
                  {paymentQRCode.copy_paste}
                </p>
              </div>

              <button
                onClick={copyPixCode}
                className="w-full border border-orange-600 text-orange-600 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors flex items-center justify-center gap-2 mb-4"
              >
                <Copy className="h-4 w-4" />
                Copiar código PIX
              </button>

              {checkingPayment && (
                <div className="flex items-center justify-center gap-2 text-gray-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Aguardando confirmação do pagamento...</span>
                </div>
              )}

              <p className="text-xs text-gray-400 mt-4">
                Após o pagamento, sua assinatura será renovada automaticamente
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}