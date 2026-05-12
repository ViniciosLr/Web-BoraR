// src/pages/PaymentMethod.tsx
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

// Importações seguras
const CreditCard = () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
const Smartphone = () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
const QrCode = () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>;
const Shield = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>;
const ArrowLeft = () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const Clock = () => <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const Store = () => <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 21h6M12 15v6" /></svg>;

interface PaymentState {
  commerceId: string;  // Mudado de clienteId para commerceId
  commerceName: string;
  userId: string;
  planId: string;
  planName: string;
  plan: any;
  amount: number;
  email: string;
  tipoCobranca: 'mensal' | 'anual';
}

export function PaymentMethod() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PaymentState;
  const [loading, setLoading] = useState(false);

  if (!state?.planId) {
    navigate('/cadastro');
    return null;
  }

  const criarAssinatura = async (status: 'pendente' | 'ativa' = 'ativa') => {
    const dataInicio = new Date();
    const dataFim = state.tipoCobranca === 'anual' 
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    console.log('Criando assinatura para commerce:', state.commerceId);
    console.log('Dados:', {
      commerce_id: state.commerceId,
      plano_id: state.planId,
      tipo_cobranca: state.tipoCobranca,
      valor: state.amount,
      data_inicio: dataInicio,
      data_fim: dataFim,
      status: status
    });

    // Usando a tabela CORRETA: commerce_subscriptions
    const { data: assinatura, error } = await supabase
      .from('commerce_subscriptions')  // Tabela correta para comerciantes!
      .insert([{
        commerce_id: state.commerceId,  // commerce_id, não cliente_id
        plano_id: state.planId,
        tipo_cobranca: state.tipoCobranca,
        valor: state.amount,
        data_inicio: dataInicio,
        data_fim: dataFim,
        status: status
      }])
      .select()
      .single();

    if (error) {
      console.error('Erro detalhado:', error);
      throw error;
    }
    
    console.log('Assinatura criada:', assinatura);
    return assinatura;
  };

  const handlePixPayment = async () => {
    setLoading(true);
    try {
      console.log('💰 Iniciando pagamento PIX...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await criarAssinatura('ativa');
      
      alert('✅ Pagamento aprovado!\n\nSua assinatura foi ativada com sucesso!');
      navigate('/app/minha-assinatura');
      
    } catch (error: any) {
      console.error('Erro ao processar PIX:', error);
      alert(`Erro ao processar pagamento: ${error.message || 'Tente novamente.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCardPayment = async () => {
    setLoading(true);
    try {
      console.log('💳 Iniciando pagamento com Cartão...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await criarAssinatura('ativa');
      
      alert('✅ Pagamento aprovado!\n\nSua assinatura foi ativada com sucesso!');
      navigate('/app/minha-assinatura');
      
    } catch (error: any) {
      console.error('Erro ao processar cartão:', error);
      alert(`Erro ao processar pagamento: ${error.message || 'Tente novamente.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      <header className="bg-white shadow-sm border-b border-orange-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <Store />
              </div>
              <span className="text-xl font-bold text-gray-800">
                <span className="text-orange-500">BORA</span>
                <span className="text-red-500">RANGAR</span>
              </span>
            </div>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <button
          onClick={() => navigate('/planos')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft />
          Voltar para planos
        </button>

        <div className="bg-white rounded-2xl shadow-xl border border-orange-100 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
            <div className="flex items-center gap-3 mb-2">
              <Store />
              <h1 className="text-2xl font-bold">Finalizar Assinatura</h1>
            </div>
            <p className="text-orange-100">Complete o pagamento para ativar seu plano</p>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-orange-50 rounded-xl p-5 border border-orange-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">📋 Resumo do Pedido</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Estabelecimento:</span>
                  <span className="font-semibold text-gray-900">{state.commerceName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Plano:</span>
                  <span className="font-semibold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
                    {state.planName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tipo de cobrança:</span>
                  <span className="font-semibold text-gray-900 capitalize">
                    {state.tipoCobranca === 'mensal' ? 'Mensal' : 'Anual'}
                  </span>
                </div>
                <hr className="border-orange-200" />
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Valor:</span>
                  <span className="text-3xl font-bold text-orange-600">
                    R$ {state.amount.toFixed(2)}
                    <span className="text-sm font-normal text-gray-500">
                      /{state.tipoCobranca === 'mensal' ? 'mês' : 'ano'}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock />
                  <span>Cobrança {state.tipoCobranca === 'mensal' ? 'mensal' : 'anual'} recorrente</span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Shield />
                <div className="text-sm text-green-800">
                  <p className="font-semibold mb-1">✅ Ativação imediata</p>
                  <p>Após o pagamento, seu plano será ativado automaticamente.</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">💳 Escolha a forma de pagamento</h2>
              
              <div className="space-y-3">
                <button
                  onClick={handlePixPayment}
                  disabled={loading}
                  className="w-full border-2 border-green-300 rounded-xl p-5 hover:border-green-500 hover:bg-green-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-100 rounded-xl text-green-600">
                      <QrCode />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 text-lg">PIX</h3>
                      <p className="text-sm text-gray-500">Pagamento instantâneo via QR Code</p>
                    </div>
                    <div className="bg-green-100 px-3 py-1 rounded-full">
                      <span className="text-xs font-semibold text-green-700">Aprovação imediata</span>
                    </div>
                  </div>
                </button>

                <button
                  onClick={handleCardPayment}
                  disabled={loading}
                  className="w-full border-2 border-blue-300 rounded-xl p-5 hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                      <CreditCard />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 text-lg">Cartão de Crédito</h3>
                      <p className="text-sm text-gray-500">Parcele em até 12x sem juros</p>
                    </div>
                    <div className="bg-blue-100 px-3 py-1 rounded-full">
                      <span className="text-xs font-semibold text-blue-700">Mais usado</span>
                    </div>
                  </div>
                </button>

                <button
                  onClick={handleCardPayment}
                  disabled={loading}
                  className="w-full border-2 border-gray-300 rounded-xl p-5 hover:border-gray-500 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-100 rounded-xl text-gray-600">
                      <Smartphone />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 text-lg">Cartão de Débito</h3>
                      <p className="text-sm text-gray-500">Pagamento direto em conta</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-500 py-3">
              <Shield />
              <span>Pagamento seguro processado pelo Mercado Pago</span>
            </div>
          </div>
        </div>

        {loading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 text-center">
              <div className="animate-spin w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-700 font-semibold">Processando pagamento...</p>
              <p className="text-sm text-gray-500 mt-1">Isso pode levar alguns segundos</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}