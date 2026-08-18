import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity, CheckCircle, XCircle, AlertCircle, Server, Database, Cloud,
  Clock, TrendingUp, TrendingDown, Zap, Shield, RefreshCw, Bell,
  ShoppingBag, Smartphone, CreditCard, Wifi, Headphones, BarChart3,
  Users, Bike, Store, Package, AlertTriangle, ChevronDown, ChevronUp
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// ─── CONFIG ────────────────────────────────────────────────────────────────────
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://SEU_PROJETO.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'SUA_ANON_KEY';
const MERCADO_PAGO_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── TYPES ─────────────────────────────────────────────────────────────────────
type ServiceHealth = 'online' | 'offline' | 'degraded' | 'checking';

interface ServiceStatus {
  id: string;
  name: string;
  category: string;
  status: ServiceHealth;
  responseTime: number | null;
  uptime?: number;
  detail?: string;
}

interface RealMetrics {
  totalClientes: number;
  totalMotoboys: number;
  motoboysOnline: number;
  totalComercios: number;
  comerciosAtivos: number;
}

// ─── HELPERS ───────────────────────────────────────────────────────────────────
const measurePing = async (fn: () => Promise<unknown>): Promise<{ ok: boolean; ms: number }> => {
  const start = performance.now();
  try {
    await fn();
    return { ok: true, ms: Math.round(performance.now() - start) };
  } catch {
    return { ok: false, ms: -1 };
  }
};

const statusFromMs = (ms: number): ServiceHealth => {
  if (ms < 0) return 'offline';
  if (ms < 300) return 'online';
  if (ms < 800) return 'degraded';
  return 'degraded';
};

interface StatusPageProps {
  onNavigateHome?: () => void;
}

// ─── COMPONENT ─────────────────────────────────────────────────────────────────
export function StatusPage({ onNavigateHome }: StatusPageProps) {
  const [services, setServices] = useState<ServiceStatus[]>([
    { id: 'supabase-db', name: 'Banco de Dados (PostgreSQL)', category: 'database', status: 'checking', responseTime: null },
    { id: 'supabase-auth', name: 'Autenticação (Supabase Auth)', category: 'auth', status: 'checking', responseTime: null },
    { id: 'supabase-storage', name: 'Storage (Imagens)', category: 'storage', status: 'checking', responseTime: null },
    { id: 'supabase-realtime', name: 'Realtime Database', category: 'realtime', status: 'checking', responseTime: null },
    { id: 'mercadopago', name: 'Gateway de Pagamento (Mercado Pago)', category: 'payment', status: 'checking', responseTime: null },
  ]);

  const [metrics, setMetrics] = useState<RealMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportType, setSupportType] = useState('problema');
  const [submittingSupport, setSubmittingSupport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Checar saúde dos serviços ──────────────────────────────────────────────
  const checkServices = useCallback(async () => {
    const results: ServiceStatus[] = [];

    const db = await measurePing(() =>
      supabase.from('system_config').select('id').limit(1).single()
    );
    results.push({
      id: 'supabase-db',
      name: 'Banco de Dados (PostgreSQL)',
      category: 'database',
      status: db.ok ? statusFromMs(db.ms) : 'offline',
      responseTime: db.ok ? db.ms : null,
      detail: db.ok ? `Latência ${db.ms}ms` : 'Sem conexão',
    });

    const auth = await measurePing(() => supabase.auth.getSession());
    results.push({
      id: 'supabase-auth',
      name: 'Autenticação (Supabase Auth)',
      category: 'auth',
      status: auth.ok ? statusFromMs(auth.ms) : 'offline',
      responseTime: auth.ok ? auth.ms : null,
      detail: auth.ok ? `Resposta ${auth.ms}ms` : 'Indisponível',
    });

    const storage = await measurePing(() => supabase.storage.listBuckets());
    results.push({
      id: 'supabase-storage',
      name: 'Storage (Imagens)',
      category: 'storage',
      status: storage.ok ? statusFromMs(storage.ms) : 'offline',
      responseTime: storage.ok ? storage.ms : null,
      detail: storage.ok ? `Resposta ${storage.ms}ms` : 'Indisponível',
    });

    const realtimeResult = await measurePing(
      () =>
        new Promise<void>((resolve, reject) => {
          const ch = supabase.channel('__healthcheck__');
          const timeout = setTimeout(() => {
            ch.unsubscribe();
            reject(new Error('timeout'));
          }, 3000);
          ch.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              clearTimeout(timeout);
              ch.unsubscribe();
              resolve();
            }
          });
        })
    );
    results.push({
      id: 'supabase-realtime',
      name: 'Realtime Database',
      category: 'realtime',
      status: realtimeResult.ok ? statusFromMs(realtimeResult.ms) : 'degraded',
      responseTime: realtimeResult.ok ? realtimeResult.ms : null,
      detail: realtimeResult.ok ? `WS ${realtimeResult.ms}ms` : 'Instável',
    });

    const mp = await measurePing(() =>
      fetch('https://api.mercadopago.com/v1/payment_methods', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
      })
    );
    results.push({
      id: 'mercadopago',
      name: 'Gateway de Pagamento (Mercado Pago)',
      category: 'payment',
      status: mp.ok ? statusFromMs(mp.ms) : 'offline',
      responseTime: mp.ok ? mp.ms : null,
      detail: mp.ok ? `API ${mp.ms}ms` : 'Sem resposta',
    });

    setServices(results);
  }, []);

  // ── Buscar métricas públicas do Supabase (Apenas contadores gerais) ────────
  const fetchMetrics = useCallback(async () => {
    try {
      const [
        clientesRes,
        motoboysRes,
        motoboysOnlineRes,
        comerciosRes,
        comerciosAtivosRes,
      ] = await Promise.all([
        supabase.from('clientes').select('id', { count: 'exact', head: true }),
        supabase.from('motoboys').select('id', { count: 'exact', head: true }).eq('is_approved', true),
        supabase.from('motoboys').select('id', { count: 'exact', head: true }).eq('is_online', true),
        supabase.from('commerces').select('id', { count: 'exact', head: true }),
        supabase.from('commerces').select('id', { count: 'exact', head: true }).eq('is_active', true).eq('approval_status', 'approved'),
      ]);

      setMetrics({
        totalClientes: clientesRes.count || 0,
        totalMotoboys: motoboysRes.count || 0,
        motoboysOnline: motoboysOnlineRes.count || 0,
        totalComercios: comerciosRes.count || 0,
        comerciosAtivos: comerciosAtivosRes.count || 0,
      });
      setError(null);
    } catch (err: any) {
      setError('Erro ao buscar dados: ' + (err?.message || 'desconhecido'));
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    await Promise.all([checkServices(), fetchMetrics()]);
    setLastUpdate(new Date());
    setLoading(false);
  }, [checkServices, fetchMetrics]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(refresh, 30_000);
    return () => clearInterval(id);
  }, [autoRefresh, refresh]);

  const handleSendSupport = async () => {
    if (!supportMessage.trim()) return;
    setSubmittingSupport(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      if (!userId) {
        alert('Você precisa estar logado para abrir um chamado.');
        setSubmittingSupport(false);
        return;
      }
      const { data: chamado, error: chamadoErr } = await supabase
        .from('suporte_chamados')
        .insert({ cliente_id: userId })
        .select()
        .single();

      if (chamadoErr || !chamado) throw chamadoErr;

      await supabase.from('suporte_mensagens').insert({
        chamado_id: chamado.id,
        user_id: userId,
        mensagem: `[${supportType.toUpperCase()}] ${supportMessage}`,
      });

      alert('Chamado aberto com sucesso! Nossa equipe entrará em contato.');
      setShowSupportModal(false);
      setSupportMessage('');
    } catch (err: any) {
      alert('Erro ao abrir chamado: ' + (err?.message || 'tente novamente'));
    } finally {
      setSubmittingSupport(false);
    }
  };

  const allOnline = services.every((s) => s.status === 'online');
  const anyOffline = services.some((s) => s.status === 'offline');
  const overallStatus = allOnline ? 'online' : anyOffline ? 'offline' : 'degraded';

  const avgResponseTime =
    services.filter((s) => s.responseTime !== null).reduce((a, s) => a + (s.responseTime || 0), 0) /
    (services.filter((s) => s.responseTime !== null).length || 1);

  const getStatusIcon = (status: ServiceHealth) => {
    if (status === 'checking') return <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" />;
    if (status === 'online') return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    if (status === 'offline') return <XCircle className="w-5 h-5 text-red-500" />;
    return <AlertCircle className="w-5 h-5 text-amber-500" />;
  };

  const getStatusBadge = (status: ServiceHealth) => {
    const base = 'text-xs font-bold px-2 py-0.5 rounded-full';
    if (status === 'checking') return `${base} bg-gray-100 text-gray-500`;
    if (status === 'online') return `${base} bg-emerald-100 text-emerald-700`;
    if (status === 'offline') return `${base} bg-red-100 text-red-700`;
    return `${base} bg-amber-100 text-amber-700`;
  };

  const getStatusLabel = (status: ServiceHealth) => {
    if (status === 'checking') return 'Verificando...';
    if (status === 'online') return 'Operacional';
    if (status === 'offline') return 'Indisponível';
    return 'Degradado';
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* ── Top Bar ── */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full animate-pulse ${
                overallStatus === 'online'
                  ? 'bg-emerald-500'
                  : overallStatus === 'offline'
                  ? 'bg-red-500'
                  : 'bg-amber-500'
              }`}
            />
            <button
              onClick={() => {
                if (onNavigateHome) {
                  onNavigateHome();
                } else {
                  window.location.href = '/';
                }
              }}
              className="font-bold text-gray-900 text-lg hover:text-orange-500 transition-colors cursor-pointer text-left focus:outline-none"
              title="Voltar para a página home"
            >
              BoraRangar
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 hidden sm:block">
              Atualizado: {lastUpdate.toLocaleTimeString('pt-BR')}
            </span>
            <button
              onClick={refresh}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              onClick={() => setAutoRefresh((v) => !v)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                autoRefresh
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              Auto {autoRefresh ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* ── Banner status geral ── */}
        <div
          className={`rounded-2xl p-6 flex items-center gap-4 ${
            overallStatus === 'online'
              ? 'bg-emerald-50 border border-emerald-200'
              : overallStatus === 'offline'
              ? 'bg-red-50 border border-red-200'
              : 'bg-amber-50 border border-amber-200'
          }`}
        >
          <div
            className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
              overallStatus === 'online'
                ? 'bg-emerald-500'
                : overallStatus === 'offline'
                ? 'bg-red-500'
                : 'bg-amber-500'
            }`}
          >
            <Activity className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {overallStatus === 'online'
                ? 'Todos os sistemas estão operacionais'
                : overallStatus === 'offline'
                ? 'Sistema com indisponibilidade detectada'
                : 'Alguns sistemas estão instáveis'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {services.filter((s) => s.status === 'online').length} de {services.length} serviços
              operacionais • Tempo médio de resposta:{' '}
              {isNaN(avgResponseTime) ? '—' : `${Math.round(avgResponseTime)}ms`}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* ── Status dos Serviços ── */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Server className="w-5 h-5 text-gray-500" />
              Saúde dos Serviços
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {services.map((s) => (
              <div key={s.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(s.status)}
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{s.name}</p>
                    {s.detail && <p className="text-xs text-gray-400">{s.detail}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {s.responseTime !== null && (
                    <span className="text-xs text-gray-400">{s.responseTime}ms</span>
                  )}
                  <span className={getStatusBadge(s.status)}>{getStatusLabel(s.status)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Resumo da Comunidade (Visão Geral de Disponibilidade) ── */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                <Store className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{metrics.comerciosAtivos}</p>
                <p className="text-xs text-gray-500">Comércios parceiros ativos</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                <Bike className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{metrics.motoboysOnline}</p>
                <p className="text-xs text-gray-500">Entregadores online agora</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalClientes}</p>
                <p className="text-xs text-gray-500">Consumidores na plataforma</p>
              </div>
            </div>
          </div>
        )}

        {/* ── Suporte ── */}
        <div
          onClick={() => setShowSupportModal(true)}
          className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 cursor-pointer hover:from-orange-600 hover:to-red-600 transition-all group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Headphones className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-white text-lg">Precisando de suporte?</p>
                <p className="text-white text-opacity-80 text-sm">
                  Abra um chamado — nossa equipe responde em breve
                </p>
              </div>
            </div>
            <div className="bg-white bg-opacity-20 group-hover:bg-opacity-30 transition-all px-4 py-2 rounded-xl">
              <span className="text-white font-semibold text-sm">Abrir chamado</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 pb-4">
          © 2026 BoraRangar • Plataforma de entregas e comércio local
        </p>
      </div>

      {/* ── Modal Suporte ── */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Headphones className="w-5 h-5 text-orange-500" />
                Abrir Chamado
              </h2>
              <button
                onClick={() => setShowSupportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tipo
                </label>
                <select
                  value={supportType}
                  onChange={(e) => setSupportType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  <option value="problema">Problema Técnico</option>
                  <option value="duvida">Dúvida</option>
                  <option value="reclamacao">Reclamação</option>
                  <option value="sugestao">Sugestão</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mensagem
                </label>
                <textarea
                  rows={4}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder="Descreva seu problema ou dúvida em detalhes..."
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-500 space-y-1">
                <p className="font-medium text-gray-700">📞 Canais alternativos:</p>
                <p>Email: suporte@borarangar.com</p>
                <p>WhatsApp: (35) 99999-9999 • Seg–Sex 08h–18h</p>
              </div>

              <button
                onClick={handleSendSupport}
                disabled={submittingSupport || !supportMessage.trim()}
                className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submittingSupport ? 'Enviando...' : 'Enviar Chamado'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}