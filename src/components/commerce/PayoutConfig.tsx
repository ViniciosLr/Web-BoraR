import React, { useState, useEffect } from 'react';
import {
  Banknote,
  Pix,
  Wallet,
  History,
  ArrowUpRight,
  Save,
  DollarSign,
  AlertCircle
} from 'lucide-react';

interface BankAccount {
  bankCode: string;
  agency: string;
  accountNumber: string;
  accountType: 'checking' | 'savings';
  pixKey: string;
}

interface WithdrawalRequest {
  amount: number;
  method: 'bank_transfer' | 'pix';
}

export function PayoutConfig() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [settings, setSettings] = useState<BankAccount>({
    bankCode: '',
    agency: '',
    accountNumber: '',
    accountType: 'checking',
    pixKey: ''
  });
  const [withdrawalAmount, setWithdrawalAmount] = useState<number>(0);
  const [withdrawalMethod, setWithdrawalMethod] = useState<'bank_transfer' | 'pix'>('pix');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchPayoutData();
  }, []);

  async function fetchPayoutData() {
    try {
      setLoading(true);
      const [balanceRes, settingsRes] = await Promise.all([
        fetch('/api/commerce/balance'),
        fetch('/api/commerce/payout-settings')
      ]);
      const balanceData = await balanceRes.json();
      const settingsData = await settingsRes.json();
      setBalance(balanceData.balance);
      // Garante que o objeto settings tenha todos os campos
      setSettings({
        bankCode: settingsData?.bankAccount?.bankCode || '',
        agency: settingsData?.bankAccount?.agency || '',
        accountNumber: settingsData?.bankAccount?.accountNumber || '',
        accountType: settingsData?.bankAccount?.accountType || 'checking',
        pixKey: settingsData?.bankAccount?.pixKey || ''
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao carregar dados financeiros.' });
    } finally {
      setLoading(false);
    }
  }

  async function savePayoutSettings() {
    setSaving(true);
    try {
      const res = await fetch('/api/commerce/payout-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bankAccount: settings }),
      });
      if (!res.ok) throw new Error();
      setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao salvar configurações.' });
    } finally {
      setSaving(false);
    }
  }

  async function requestWithdrawal() {
    if (withdrawalAmount <= 0) {
      setMessage({ type: 'error', text: 'Valor inválido para saque.' });
      return;
    }
    if (balance === null || withdrawalAmount > balance) {
      setMessage({ type: 'error', text: 'Saldo insuficiente.' });
      return;
    }

    setWithdrawing(true);
    try {
      const res = await fetch('/api/commerce/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: withdrawalAmount, method: withdrawalMethod }),
      });
      if (!res.ok) throw new Error();
      setMessage({
        type: 'success',
        text: 'Saque solicitado com sucesso! O valor será creditado em até 2 dias úteis.'
      });
      setWithdrawalAmount(0);
      const newBalanceRes = await fetch('/api/commerce/balance');
      const newBalanceData = await newBalanceRes.json();
      setBalance(newBalanceData.balance);
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao solicitar saque.' });
    } finally {
      setWithdrawing(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse flex space-x-4">
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Cabeçalho com a legenda explicativa */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Repasses e Saques</h2>
        <p className="mt-1 text-sm text-gray-500">
          Configure como deseja receber os pagamentos feitos pelos clientes online
          (cartão de crédito/débito via maquininha e Pix).
        </p>

        {/* LEGENDA ADICIONADA */}
        <div className="mt-4 flex items-start space-x-3 bg-amber-50 border border-amber-200 rounded-md p-4">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            <p className="font-medium">Atenção: métodos processados pela plataforma</p>
            <p className="mt-1">
              <strong>Cartão de Crédito (Maquininha), Cartão de Débito (Maquininha) e Pix</strong> são
              pagamentos que passam pela plataforma. Eles só estarão disponíveis para os seus clientes se você
              ativar esses métodos na seção <strong>Formas de Pagamento</strong> e permitir que os pagamentos
              sejam feitos diretamente para a plataforma (opção de repasse). O saldo mostrado aqui corresponde
              apenas a esses recebimentos.
            </p>
          </div>
        </div>
      </div>

      {/* Saldo disponível */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Saldo disponível na plataforma</span>
              <p className="text-3xl font-bold text-gray-900">
                {balance !== null ? `R$ ${balance.toFixed(2)}` : '—'}
              </p>
            </div>
          </div>
          <button
            onClick={fetchPayoutData}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Atualizar
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          *Valores referentes a pedidos pagos com cartão online ou Pix. O repasse é solicitado por você e
          processado em até 2 dias úteis.
        </p>
      </div>

      {/* Formulário de configuração bancária */}
      <div className="p-6 border-b border-gray-200">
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
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="ex: 001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Agência</label>
              <input
                type="text"
                value={settings.agency}
                onChange={(e) => setSettings(prev => ({ ...prev, agency: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Número da conta</label>
              <input
                type="text"
                value={settings.accountNumber}
                onChange={(e) => setSettings(prev => ({ ...prev, accountNumber: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Tipo de conta</label>
              <select
                value={settings.accountType}
                onChange={(e) => setSettings(prev => ({ ...prev, accountType: e.target.value as 'checking' | 'savings' }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="checking">Conta corrente</option>
                <option value="savings">Conta poupança</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center">
              <Pix className="h-4 w-4 mr-1 text-green-600" />
              Chave Pix
            </label>
            <input
              type="text"
              value={settings.pixKey}
              onChange={(e) => setSettings(prev => ({ ...prev, pixKey: e.target.value }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="CPF, e-mail, celular ou chave aleatória"
            />
            <p className="mt-1 text-xs text-gray-500">Se preferir receber via Pix, preencha a chave acima.</p>
          </div>
          <button
            onClick={savePayoutSettings}
            disabled={saving}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Salvando...' : 'Salvar dados bancários'}
          </button>
        </div>
      </div>

      {/* Solicitação de saque */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <ArrowUpRight className="h-5 w-5 mr-2 text-gray-500" />
          Solicitar saque
        </h3>
        <div className="space-y-4">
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
                value={withdrawalAmount}
                onChange={(e) => setWithdrawalAmount(parseFloat(e.target.value) || 0)}
                className="pl-8 block w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500"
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
                  className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Pix</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  value="bank_transfer"
                  checked={withdrawalMethod === 'bank_transfer'}
                  onChange={() => setWithdrawalMethod('bank_transfer')}
                  className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">TED/DOC (conta bancária)</span>
              </label>
            </div>
          </div>
          <button
            onClick={requestWithdrawal}
            disabled={withdrawing || balance === null || balance <= 0}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Wallet className="h-4 w-4 mr-2" />
            {withdrawing ? 'Processando...' : 'Solicitar saque'}
          </button>
        </div>
      </div>

      {/* Histórico de saques */}
      <div className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <History className="h-5 w-5 mr-2 text-gray-500" />
          Histórico de saques
        </h3>
        <p className="text-sm text-gray-500">Nenhum saque realizado ainda.</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-b-lg ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
}