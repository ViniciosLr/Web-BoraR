import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { 
  Crown, 
  Calendar, 
  CreditCard, 
  AlertCircle, 
  CheckCircle2,
  Loader2,
  QrCode,
  Copy,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface Subscription {
  id: string;
  plano_id: string;
  tipo_cobranca: 'mensal' | 'anual';
  status: 'ativa' | 'cancelada' | 'expirada' | 'pendente';
  valor: number;
  data_inicio: string;
  data_fim: string;
  plano: {
    nome: string;
    descricao: string;
    beneficios: string[];
  };
}

export function CommercePlanPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [commerceId, setCommerceId] = useState<string | null>(null);
  const [generatingPix, setGeneratingPix] = useState(false);
  const [showPixModal, setShowPixModal] = useState(false);
  const [pixData, setPixData] = useState<{ qrcode: string; copy_paste: string; txid: string } | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!user) return;

      // Buscar commerce_id
      const { data: commerce } = await supabase
        .from('commerces')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (commerce) {
        setCommerceId(commerce.id);
        await fetchSubscription(commerce.id);
      }
      setLoading(false);
    }

    loadData();
  }, [user]);

  async function fetchSubscription(commerceId: string) {
    const { data, error } = await supabase
      .from('commerce_subscriptions')
      .select(`
        *,
        plano:plano_id (
          nome,
          descricao,
          beneficios
        )
      `)
      .eq('commerce_id', commerceId)
      .in('status', ['ativa', 'pendente'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setSubscription(data);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('pt-BR');
  }

  function formatPrice(value: number) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getDaysRemaining(endDate: string): number {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  function needsPayment(): boolean {
    if (!subscription) return false;
    if (subscription.status === 'pendente') return true;
    if (subscription.status === 'ativa') {
      const days = getDaysRemaining(subscription.data_fim);
      return days <= 1;
    }
    return false;
  }

  async function handlePayment() {
    if (!subscription || !commerceId) return;

    setGeneratingPix(true);
    try {
      const response = await fetch('/api/pix/commerce-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: subscription.id,
          amount: subscription.valor,
          commerceId: commerceId,
          description: `Renovação - ${subscription.tipo_cobranca}`
        })
      });

      const data = await response.json();
      if (data.qrcode) {
        setPixData({
          qrcode: data.qrcode,
          copy_paste: data.copy_paste,
          txid: data.transaction_id
        });
        setShowPixModal(true);
        startPaymentCheck(data.transaction_id);
      }
    } catch (error) {
      alert('Erro ao gerar PIX');
    } finally {
      setGeneratingPix(false);
    }
  }

  async function startPaymentCheck(transactionId: string) {
    const interval = setInterval(async () => {
      const response = await fetch(`/api/pix/check-status?transaction_id=${transactionId}`);
      const data = await response.json();
      
      if (data.status === 'approved') {
        clearInterval(interval);
        setShowPixModal(false);
        alert('Pagamento confirmado! Assinatura renovada.');
        if (commerceId) await fetchSubscription(commerceId);
      }
    }, 3000);

    setTimeout(() => clearInterval(interval), 120000);
  }

  async function copyPixCode() {
    if (pixData?.copy_paste) {
      await navigator.clipboard.writeText(pixData.copy_paste);
      alert('Código PIX copiado!');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <Crown className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Nenhum plano ativo</h2>
          <p className="text-gray-500">Entre em contato com o suporte para contratar um plano</p>
        </div>
      </div>
    );
  }

  const daysRemaining = subscription.data_fim ? getDaysRemaining(subscription.data_fim) : 0;
  const showPaymentButton = needsPayment();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Crown className="h-6 w-6 text-orange-600" />
            Meu Plano
          </h1>
          <p className="text-gray-500">Acompanhe sua assinatura</p>
        </div>

        {/* Card Principal */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Status Bar */}
          <div className={`p-4 ${
            subscription.status === 'ativa' ? 'bg-green-50' :
            subscription.status === 'pendente' ? 'bg-yellow-50' : 'bg-red-50'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {subscription.status === 'ativa' && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                {subscription.status === 'pendente' && <AlertCircle className="h-5 w-5 text-yellow-600" />}
                <span className={`font-semibold ${
                  subscription.status === 'ativa' ? 'text-green-700' :
                  subscription.status === 'pendente' ? 'text-yellow-700' : 'text-red-700'
                }`}>
                  {subscription.status === 'ativa' && '✓ ATIVO'}
                  {subscription.status === 'pendente' && '⏳ AGUARDANDO PAGAMENTO'}
                </span>
              </div>
              <span className="text-sm text-gray-500 capitalize">
                {subscription.tipo_cobranca}
              </span>
            </div>
          </div>

          {/* Conteúdo */}
          <div className="p-6 space-y-4">
            {/* Nome do Plano */}
            <div>
              <h2 className="text-xl font-bold text-gray-800">{subscription.plano?.nome}</h2>
              <p className="text-gray-500 text-sm">{subscription.plano?.descricao}</p>
            </div>

            {/* Valor */}
            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center gap-2 text-gray-600">
                <CreditCard className="h-4 w-4" />
                <span>Valor</span>
              </div>
              <span className="font-bold text-gray-800">{formatPrice(subscription.valor)}</span>
            </div>

            {/* Período */}
            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Período</span>
              </div>
              <div className="text-right">
                <div className="text-sm">Início: {formatDate(subscription.data_inicio)}</div>
                <div className="text-sm">Vencimento: {formatDate(subscription.data_fim)}</div>
              </div>
            </div>

            {/* Dias Restantes */}
            {subscription.status === 'ativa' && (
              <div className="flex items-center justify-between py-3 border-b">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Dias restantes</span>
                </div>
                <span className={`font-semibold ${daysRemaining <= 3 ? 'text-red-600' : 'text-green-600'}`}>
                  {daysRemaining} dias
                </span>
              </div>
            )}

            {/* Benefícios */}
            {subscription.plano?.beneficios && subscription.plano.beneficios.length > 0 && (
              <div className="pt-2">
                <h3 className="font-semibold text-gray-800 mb-2">Benefícios</h3>
                <div className="space-y-1">
                  {subscription.plano.beneficios.map((beneficio, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span>{beneficio}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Aviso de Vencimento */}
        {subscription.status === 'ativa' && daysRemaining <= 3 && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-800">Atenção!</h4>
                <p className="text-sm text-yellow-700">
                  Sua assinatura vence em {daysRemaining} dia(s).
                  {daysRemaining <= 1 && ' Realize o pagamento para não perder os benefícios.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Botão de Pagamento */}
        {showPaymentButton && subscription.status !== 'cancelada' && (
          <div className="mt-6">
            <button
              onClick={handlePayment}
              disabled={generatingPix}
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generatingPix ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <QrCode className="h-5 w-5" />
              )}
              {generatingPix ? 'Gerando PIX...' : 'Realizar Pagamento'}
            </button>
          </div>
        )}

        {/* Modal PIX */}
        {showPixModal && pixData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <div className="text-center">
                <QrCode className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Pagamento via PIX</h3>
                <p className="text-gray-500 text-sm mb-6">Escaneie o QR Code ou copie o código</p>

                {/* QR Code */}
                <div className="bg-white p-4 rounded-lg mb-4 flex justify-center">
                  <img 
                    src={`data:image/png;base64,${pixData.qrcode}`}
                    alt="QR Code PIX"
                    className="w-48 h-48"
                  />
                </div>

                {/* Código */}
                <div className="bg-gray-100 p-3 rounded-lg mb-4">
                  <p className="text-xs text-gray-600 break-all font-mono">
                    {pixData.copy_paste}
                  </p>
                </div>

                <button
                  onClick={copyPixCode}
                  className="w-full border border-orange-600 text-orange-600 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copiar código PIX
                </button>

                <p className="text-xs text-gray-400 mt-4">
                  Após o pagamento, a assinatura será renovada automaticamente
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}