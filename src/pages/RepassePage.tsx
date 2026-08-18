// src/pages/RepassePage.tsx

import React, { useState, useEffect } from 'react';
import {
  Banknote,
  Smartphone,
  Wallet,
  History,
  ArrowUpRight,
  Save,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Lock,
  Loader2,
  Edit2
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { SaqueModal } from '../components/modals/SaqueModal';

interface BankAccount {
  bankCode: string;
  agency: string;
  accountNumber: string;
  accountType: 'checking' | 'savings';
  pixKey: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  method: 'bank_transfer' | 'pix';
  status: string;
  requested_at: string;
  processed_at: string | null;
}

export function RepassePage() {
  const { user } = useAuth();

  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const [commerceId, setCommerceId] = useState<string | null>(null);

  const [hasBankAccount, setHasBankAccount] = useState(false);
  const [isEditingBankData, setIsEditingBankData] = useState(false);

  const [settings, setSettings] = useState<BankAccount>({
    bankCode: '',
    agency: '',
    accountNumber: '',
    accountType: 'checking',
    pixKey: ''
  });

  const [withdrawalAmount, setWithdrawalAmount] = useState<number>(0);

  const [withdrawalMethod, setWithdrawalMethod] = useState<
    'bank_transfer' | 'pix'
  >('pix');

  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  // Modal
  const [showSaqueModal, setShowSaqueModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const isBankAccountComplete =
    settings.pixKey.trim() !== '' ||
    (
      settings.bankCode.trim() !== '' &&
      settings.agency.trim() !== '' &&
      settings.accountNumber.trim() !== ''
    );

  useEffect(() => {
    if (user) {
      fetchCommerceData();
    }
  }, [user]);

  // ============================================================
  // BUSCAR SALDO DIRETO DA TABELA
  // ============================================================
  async function fetchBalanceFromDatabase(currentCommerceId?: string) {
    const targetCommerceId = currentCommerceId || commerceId;

    if (!targetCommerceId) return null;

    try {
      const { data, error } = await supabase
        .from('commerce_balances')
        .select('balance')
        .eq('commerce_id', targetCommerceId)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar saldo:', error);
        return null;
      }

      const currentBalance = Number(data?.balance || 0);

      setBalance(currentBalance);

      return currentBalance;
    } catch (error) {
      console.error('Erro ao buscar saldo do banco:', error);
      return null;
    }
  }

  // ============================================================
  // RECALcular SALDO PELOS PEDIDOS (Forçar atualização)
  // ============================================================
  async function recalcBalanceFromOrders() {
    if (!commerceId) return null;

    try {
      setLoading(true);

      // Chamar a função do banco para recalcular
      const { data, error } = await supabase
        .rpc('recalc_commerce_balance', {
          p_commerce_id: commerceId
        });

      if (error) {
        console.error('Erro ao recalcular saldo via RPC:', error);
        
        // Fallback: cálculo manual
        const { data: orders, error: ordersError } = await supabase
          .from('pedidos')
          .select(`
            total_amount,
            payment_status,
            status,
            card_machine_used
          `)
          .eq('commerce_id', commerceId)
          .eq('status', 'finalizado')
          .in('payment_status', ['approved', 'pending'])
          .not('card_machine_used', 'eq', true);

        if (ordersError) throw ordersError;

        const totalOnline =
          orders?.reduce((sum, order) => {
            return sum + Number(order.total_amount || 0);
          }, 0) || 0;

        const { data: withdrawalsData, error: withdrawalsError } = await supabase
          .from('commerce_withdrawals')
          .select('amount, status')
          .eq('commerce_id', commerceId);

        if (withdrawalsError) throw withdrawalsError;

        const totalWithdrawn =
          withdrawalsData
            ?.filter(
              (w) =>
                w.status === 'completed' ||
                w.status === 'processing'
            )
            .reduce((sum, w) => {
              return sum + Number(w.amount || 0);
            }, 0) || 0;

        const currentBalance = totalOnline - totalWithdrawn;
        setBalance(currentBalance);
      } else {
        // Usar o resultado da RPC
        setBalance(Number(data));
      }

      setMessage({
        type: 'success',
        text: 'Saldo atualizado com sucesso!'
      });

      setTimeout(() => {
        setMessage(null);
      }, 3000);

      return balance;
    } catch (error) {
      console.error('Erro ao recalcular saldo:', error);

      setMessage({
        type: 'error',
        text: 'Erro ao recalcular saldo.'
      });

      return null;
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // BUSCAR DADOS DO COMÉRCIO
  // ============================================================
  async function fetchCommerceData() {
    try {
      setLoading(true);

      const { data: commerce, error: commerceError } = await supabase
        .from('commerces')
        .select('id, payout_config')
        .eq('user_id', user?.id)
        .single();

      if (commerceError) {
        throw commerceError;
      }

      if (commerce) {
        setCommerceId(commerce.id);

        const payoutConfig = commerce.payout_config as any;

        const hasExistingData =
          payoutConfig?.bankAccount &&
          (
            payoutConfig.bankAccount.pixKey ||
            (
              payoutConfig.bankAccount.bankCode &&
              payoutConfig.bankAccount.agency &&
              payoutConfig.bankAccount.accountNumber
            )
          );

        setHasBankAccount(!!hasExistingData);

        if (hasExistingData) {
          setSettings({
            bankCode: payoutConfig.bankAccount.bankCode || '',
            agency: payoutConfig.bankAccount.agency || '',
            accountNumber:
              payoutConfig.bankAccount.accountNumber || '',
            accountType:
              payoutConfig.bankAccount.accountType || 'checking',
            pixKey: payoutConfig.bankAccount.pixKey || ''
          });
        }

        // Buscar saldo usando o ID recém carregado
        await fetchBalanceFromDatabase(commerce.id);

        // Buscar histórico
        const {
          data: withdrawalsData,
          error: withdrawalsError
        } = await supabase
          .from('commerce_withdrawals')
          .select('*')
          .eq('commerce_id', commerce.id)
          .order('requested_at', { ascending: false });

        if (!withdrawalsError && withdrawalsData) {
          setWithdrawals(withdrawalsData as Withdrawal[]);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);

      setMessage({
        type: 'error',
        text: 'Erro ao carregar dados financeiros.'
      });
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // SALVAR DADOS BANCÁRIOS
  // ============================================================
  async function savePayoutSettings() {
    if (!isBankAccountComplete) {
      setMessage({
        type: 'error',
        text:
          'Preencha pelo menos uma forma de recebimento.'
      });

      return;
    }

    if (!commerceId) {
      setMessage({
        type: 'error',
        text: 'Comércio não encontrado.'
      });

      return;
    }

    setSaving(true);

    try {
      const payoutConfig = {
        enabled: true,
        bankAccount: {
          bankCode: settings.bankCode,
          agency: settings.agency,
          accountNumber: settings.accountNumber,
          accountType: settings.accountType,
          pixKey: settings.pixKey
        }
      };

      const { error } = await supabase
        .from('commerces')
        .update({
          payout_config: payoutConfig
        })
        .eq('id', commerceId);

      if (error) {
        throw error;
      }

      setHasBankAccount(true);
      setIsEditingBankData(false);

      setMessage({
        type: 'success',
        text:
          'Dados bancários salvos! Agora você pode solicitar saques.'
      });

      setTimeout(() => {
        setMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);

      setMessage({
        type: 'error',
        text: 'Erro ao salvar configurações.'
      });
    } finally {
      setSaving(false);
    }
  }

  // ============================================================
  // VALIDAR SAQUE
  // ============================================================
  function handleRequestWithdrawal() {
    if (withdrawalAmount <= 0) {
      setMessage({
        type: 'error',
        text: 'Valor inválido para saque.'
      });

      return;
    }

    if (balance === null || withdrawalAmount > balance) {
      setMessage({
        type: 'error',
        text: 'Saldo insuficiente.'
      });

      return;
    }

    if (!hasBankAccount) {
      setMessage({
        type: 'error',
        text:
          'Cadastre seus dados bancários antes de solicitar um saque.'
      });

      return;
    }

    if (!commerceId) {
      setMessage({
        type: 'error',
        text: 'Comércio não encontrado.'
      });

      return;
    }

    setShowSaqueModal(true);
  }

  // ============================================================
  // EXECUTAR SAQUE COM RPC ATÔMICA (CORRIGIDO)
  // ============================================================
  async function executeWithdrawal() {
    if (!commerceId) {
      setMessage({
        type: 'error',
        text: 'Comércio não encontrado.'
      });

      return;
    }

    setModalLoading(true);
    setWithdrawing(true);

    try {
      const { data: result, error: rpcError } =
        await supabase.rpc('request_withdrawal', {
          p_commerce_id: commerceId,
          p_amount: withdrawalAmount,
          p_method: withdrawalMethod,
          p_bank_account_snapshot: {
            bankCode: settings.bankCode,
            agency: settings.agency,
            accountNumber: settings.accountNumber,
            accountType: settings.accountType,
            pixKey: settings.pixKey
          }
        });

      if (rpcError) {
        console.error('Erro RPC:', rpcError);

        throw new Error(
          rpcError.message ||
            'Erro ao processar saque.'
        );
      }

      if (!result?.success) {
        throw new Error(
          result?.error ||
            'Erro ao processar saque.'
        );
      }

      // 🔧 CORREÇÃO: Usar o new_balance retornado pela RPC
      if (result.new_balance !== undefined && result.new_balance !== null) {
        setBalance(Number(result.new_balance));
      } else {
        // Fallback: buscar do banco se não veio na resposta
        await fetchBalanceFromDatabase(commerceId);
      }

      // Recarregar histórico de saques
      const { data: withdrawalsData } = await supabase
        .from('commerce_withdrawals')
        .select('*')
        .eq('commerce_id', commerceId)
        .order('requested_at', {
          ascending: false
        });

      if (withdrawalsData) {
        setWithdrawals(withdrawalsData as Withdrawal[]);
      }

      setMessage({
        type: 'success',
        text: `Saque de R$ ${withdrawalAmount.toFixed(
          2
        )} solicitado com sucesso!`
      });

      setTimeout(() => {
        setMessage(null);
      }, 5000);

      setWithdrawalAmount(0);
    } catch (error: any) {
      console.error('Erro ao solicitar saque:', error);

      setMessage({
        type: 'error',
        text:
          error.message ||
          'Erro ao solicitar saque.'
      });
    } finally {
      setModalLoading(false);
      setWithdrawing(false);
      setShowSaqueModal(false);
    }
  }

  // ============================================================
  // LOADING
  // ============================================================
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-center items-center h-32">
            <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Repasses e Saques</h1>

      {/* Legenda geral */}
      <div className="flex items-start space-x-3 bg-amber-50 border border-amber-200 rounded-md p-4">
        <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-amber-800">
          <p className="font-medium">Pagamentos processados pela plataforma</p>
          <p className="mt-1">
            Os valores de <strong>Cartão de Crédito, Débito (Online) e Pix</strong> são recebidos pela plataforma e ficam disponíveis para saque aqui. 
            Pagamentos em <strong>dinheiro ou maquininha</strong> vão direto para o comerciante.
          </p>
        </div>
      </div>

      {/* Se NÃO tem dados bancários OU está editando */}
      {(!hasBankAccount || isEditingBankData) ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Lock className="h-5 w-5 mr-2 text-gray-500" />
              {!hasBankAccount ? 'Cadastro obrigatório' : 'Editar dados bancários'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {!hasBankAccount 
                ? 'Antes de visualizar seu saldo e solicitar saques, você precisa cadastrar ao menos uma forma de recebimento.'
                : 'Atualize seus dados bancários para continuar recebendo os saques.'}
            </p>
          </div>
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Banknote className="h-5 w-5 mr-2 text-gray-500" />
              Dados para recebimento
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Código do banco</label>
                  <input
                    type="text"
                    value={settings.bankCode}
                    onChange={(e) => setSettings(prev => ({ ...prev, bankCode: e.target.value }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                    placeholder="ex: 001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Agência</label>
                  <input
                    type="text"
                    value={settings.agency}
                    onChange={(e) => setSettings(prev => ({ ...prev, agency: e.target.value }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Número da conta</label>
                  <input
                    type="text"
                    value={settings.accountNumber}
                    onChange={(e) => setSettings(prev => ({ ...prev, accountNumber: e.target.value }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tipo de conta</label>
                  <select
                    value={settings.accountType}
                    onChange={(e) => setSettings(prev => ({ ...prev, accountType: e.target.value as 'checking' | 'savings' }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                  >
                    <option value="checking">Conta corrente</option>
                    <option value="savings">Conta poupança</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 flex items-center">
                  <Smartphone className="h-4 w-4 mr-1 text-green-600" />
                  Chave Pix
                </label>
                <input
                  type="text"
                  value={settings.pixKey}
                  onChange={(e) => setSettings(prev => ({ ...prev, pixKey: e.target.value }))}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"
                  placeholder="CPF, e-mail, celular ou chave aleatória"
                />
                <p className="mt-1 text-xs text-gray-500">Você pode preencher os dados bancários OU a chave Pix. Pelo menos um é necessário.</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={savePayoutSettings}
                  disabled={saving || !isBankAccountComplete}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Salvando...' : 'Salvar dados'}
                </button>
                {hasBankAccount && (
                  <button
                    onClick={() => {
                      setIsEditingBankData(false);
                      fetchCommerceData();
                    }}
                    className="inline-flex items-center px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Saldo disponível */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-orange-50 to-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-full">
                    <DollarSign className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">Saldo disponível</span>
                    <p className="text-3xl font-bold text-gray-900">
                      {balance !== null ? `R$ ${balance.toFixed(2)}` : 'R$ 0,00'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Apenas vendas online (Pix, Cartão Online)
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => recalcBalanceFromOrders()}
                  disabled={loading}
                  className="text-sm text-orange-600 hover:text-orange-800 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Atualizar'}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                *Saque solicitado é processado em até 2 dias úteis.
              </p>
            </div>
          </div>

          {/* Solicitar saque */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <ArrowUpRight className="h-5 w-5 mr-2 text-gray-500" />
                Solicitar saque
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Valor a sacar</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">R$</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={balance || 0}
                    value={withdrawalAmount}
                    onChange={(e) => setWithdrawalAmount(parseFloat(e.target.value) || 0)}
                    className="pl-8 block w-full rounded-md border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    placeholder="0,00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Método de repasse</label>
                <div className="mt-2 space-x-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      value="pix"
                      checked={withdrawalMethod === 'pix'}
                      onChange={() => setWithdrawalMethod('pix')}
                      className="focus:ring-orange-500 h-4 w-4 text-orange-600 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Pix</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      value="bank_transfer"
                      checked={withdrawalMethod === 'bank_transfer'}
                      onChange={() => setWithdrawalMethod('bank_transfer')}
                      className="focus:ring-orange-500 h-4 w-4 text-orange-600 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">TED/DOC (conta bancária)</span>
                  </label>
                </div>
              </div>
              <button
                onClick={handleRequestWithdrawal}
                disabled={withdrawing || balance === null || balance <= 0}
                className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors disabled:opacity-50"
              >
                <Wallet className="h-4 w-4 mr-2" />
                {withdrawing ? 'Processando...' : 'Solicitar saque'}
              </button>
            </div>
          </div>

          {/* Histórico de saques */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <History className="h-5 w-5 mr-2 text-gray-500" />
                Histórico de saques
              </h2>
            </div>
            <div className="p-6">
              {withdrawals.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhum saque realizado ainda.</p>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {withdrawals.map((w) => (
                    <li key={w.id} className="py-3 flex justify-between items-center text-sm">
                      <div>
                        <span className="text-gray-600">
                          {w.method === 'pix' ? 'Pix' : 'TED/DOC'}
                        </span>
                        <span className="text-gray-400 text-xs ml-2">
                          {new Date(w.requested_at).toLocaleDateString()}
                        </span>
                        <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                          w.status === 'completed' ? 'bg-green-100 text-green-700' :
                          w.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {w.status === 'completed' ? 'Concluído' :
                           w.status === 'processing' ? 'Processando' : 'Pendente'}
                        </span>
                      </div>
                      <span className="font-medium text-gray-900">R$ {Number(w.amount).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Dados bancários cadastrados (resumo) */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-gray-600 flex-1">
                <p className="font-medium text-gray-900">Dados para recebimento</p>
                {settings.pixKey && (
                  <p className="mt-1">Chave Pix: {settings.pixKey}</p>
                )}
                {settings.bankCode && (
                  <p className="mt-1">Banco: {settings.bankCode} | Ag: {settings.agency} | Conta: {settings.accountNumber} ({settings.accountType === 'checking' ? 'Corrente' : 'Poupança'})</p>
                )}
                <button
                  onClick={() => setIsEditingBankData(true)}
                  className="mt-2 text-orange-600 hover:text-orange-700 flex items-center gap-1"
                >
                  <Edit2 className="h-3 w-3" />
                  Alterar dados bancários
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {message && (
        <div className={`p-4 rounded-md ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Modal de confirmação de saque */}
      <SaqueModal
        isOpen={showSaqueModal}
        onClose={() => setShowSaqueModal(false)}
        onConfirm={executeWithdrawal}
        amount={withdrawalAmount}
        method={withdrawalMethod}
        pixKey={settings.pixKey}
        bankInfo={{
          bankCode: settings.bankCode,
          agency: settings.agency,
          accountNumber: settings.accountNumber,
          accountType: settings.accountType
        }}
        isLoading={modalLoading}
      />
    </div>
  );
}