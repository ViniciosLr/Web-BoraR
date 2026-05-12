import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  Shield,
  TrendingUp,
  DollarSign,
  Zap
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Assinatura {
  id: string;
  plano_nome: string;
  plano_descricao: string;
  tipo_cobranca: 'mensal' | 'anual';
  valor: number;
  data_inicio: string;
  data_fim: string;
  status: string;
  beneficios: string[];
}

export function MinhaAssinatura() {
  const { user } = useAuth();
  const [assinatura, setAssinatura] = useState<Assinatura | null>(null);
  const [loading, setLoading] = useState(true);
  const [commerceName, setCommerceName] = useState<string>('');

  useEffect(() => {
    carregarDados();
  }, [user]);

  const carregarDados = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Buscar nome do comércio
      const { data: commerce } = await supabase
        .from('commerces')
        .select('name')
        .eq('user_id', user.id)
        .single();
      
      if (commerce) {
        setCommerceName(commerce.name);
      }

      // Buscar o commerce_id primeiro
      const { data: commerceData } = await supabase
        .from('commerces')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (commerceData) {
        // Buscar assinatura ativa na tabela CORRETA: commerce_subscriptions
        const { data: assinaturaData, error } = await supabase
          .from('commerce_subscriptions')
          .select(`
            *,
            plano:plano_id (
              nome,
              descricao,
              beneficios,
              preco_mensal,
              preco_anual
            )
          `)
          .eq('commerce_id', commerceData.id)
          .eq('status', 'ativa')
          .maybeSingle(); // Usar maybeSingle para não dar erro se não encontrar

        if (error) {
          console.error('Erro ao buscar assinatura:', error);
        }

        if (assinaturaData) {
          const plano = assinaturaData.plano;
          setAssinatura({
            id: assinaturaData.id,
            plano_nome: plano.nome,
            plano_descricao: plano.descricao || '',
            tipo_cobranca: assinaturaData.tipo_cobranca,
            valor: assinaturaData.valor,
            data_inicio: assinaturaData.data_inicio,
            data_fim: assinaturaData.data_fim,
            status: assinaturaData.status,
            beneficios: plano.beneficios || []
          });
        }
      }
    } catch (error) {
      console.error('Erro ao carregar assinatura:', error);
    } finally {
      setLoading(false);
    }
  };

  const calcularDiasRestantes = (dataFim: string) => {
    const fim = new Date(dataFim);
    const hoje = new Date();
    const diff = Math.ceil((fim.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const calcularPorcentagemRestante = (dataInicio: string, dataFim: string) => {
    const inicio = new Date(dataInicio).getTime();
    const fim = new Date(dataFim).getTime();
    const hoje = new Date().getTime();
    
    const total = fim - inicio;
    const restante = fim - hoje;
    const porcentagem = (restante / total) * 100;
    
    return Math.max(0, Math.min(100, porcentagem));
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!assinatura) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 text-center border border-blue-200">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Nenhuma assinatura ativa
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Você ainda não possui um plano ativo. Escolha o plano ideal para alavancar seu negócio!
          </p>
          <a
            href="/planos"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:shadow-lg transition-all transform hover:scale-105"
          >
            <Zap className="w-5 h-5" />
            Ver Planos Disponíveis
          </a>
        </div>

        {/* Cards de exemplo dos planos */}
        <div className="mt-12">
          <h3 className="text-xl font-semibold text-gray-900 text-center mb-6">
            Conheça nossos planos
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h4 className="text-lg font-bold text-gray-900">Básico</h4>
              <p className="text-2xl font-bold text-orange-600 mt-2">Grátis</p>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Até 50 produtos</li>
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Suporte por email</li>
              </ul>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 border-2 border-orange-500">
              <h4 className="text-lg font-bold text-gray-900">Pro</h4>
              <p className="text-2xl font-bold text-orange-600 mt-2">R$ 49,90</p>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Produtos ilimitados</li>
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Suporte prioritário</li>
              </ul>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h4 className="text-lg font-bold text-gray-900">Enterprise</h4>
              <p className="text-2xl font-bold text-orange-600 mt-2">Sob consulta</p>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Tudo do Pro</li>
                <li className="flex items-center gap-2 text-sm text-gray-600">✓ Suporte 24/7</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const diasRestantes = calcularDiasRestantes(assinatura.data_fim);
  const porcentagemRestante = calcularPorcentagemRestante(assinatura.data_inicio, assinatura.data_fim);
  const isVencendoEmBreve = diasRestantes <= 7;
  const isVencido = diasRestantes < 0;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="w-8 h-8 text-orange-600" />
          Minha Assinatura
        </h1>
        <p className="text-gray-600 mt-2">
          Acompanhe os detalhes do seu plano atual
        </p>
      </div>

      {/* Cards principais */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Card do Plano */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
          <div className={`p-6 bg-gradient-to-r from-orange-500 to-red-500 text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{assinatura.plano_nome}</h2>
                <p className="text-orange-100 mt-1">Plano ativo</p>
              </div>
              <Shield className="w-12 h-12 text-white/80" />
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-600 mb-4">{assinatura.plano_descricao}</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-gray-600">Status:</span>
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Ativo
                </span>
              </div>
              
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-gray-600">Valor:</span>
                <span className="text-lg font-bold text-gray-900">
                  {formatarMoeda(assinatura.valor)}
                  <span className="text-sm font-normal text-gray-500">
                    /{assinatura.tipo_cobranca === 'mensal' ? 'mês' : 'ano'}
                  </span>
                </span>
              </div>
              
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-gray-600">Tipo de cobrança:</span>
                <span className="font-medium text-gray-900 capitalize">
                  {assinatura.tipo_cobranca === 'mensal' ? 'Mensal' : 'Anual'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card de Vencimento */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
          <div className="p-6 bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Vencimento</h2>
                <p className="text-blue-100 mt-1">Próxima cobrança</p>
              </div>
              <Calendar className="w-12 h-12 text-white/80" />
            </div>
          </div>
          <div className="p-6">
            <div className="text-center mb-4">
              <p className="text-3xl font-bold text-gray-900">
                {formatarData(assinatura.data_fim)}
              </p>
              {!isVencido && (
                <div className="mt-2">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    isVencendoEmBreve 
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}>
                    <Clock className="w-4 h-4" />
                    {isVencendoEmBreve 
                      ? `Faltam ${diasRestantes} dias - Vence em breve!`
                      : `${diasRestantes} dias restantes`}
                  </div>
                </div>
              )}
            </div>

            {/* Barra de progresso */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Período atual</span>
                <span>{Math.round(porcentagemRestante)}% restante</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    isVencendoEmBreve ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${porcentagemRestante}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{formatarData(assinatura.data_inicio)}</span>
                <span>{formatarData(assinatura.data_fim)}</span>
              </div>
            </div>

            {isVencendoEmBreve && !isVencido && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold">Atenção!</p>
                    <p>Sua assinatura vence em breve. Renove para não perder os benefícios.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Benefícios do plano */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 mb-8">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            Benefícios do seu plano
          </h3>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-3">
            {assinatura.beneficios.map((beneficio, index) => (
              <div key={index} className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{beneficio}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Informações do comércio */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Comércio</h4>
            <p className="text-xl font-bold text-gray-900">{commerceName}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Desde</h4>
            <p className="text-xl font-bold text-gray-900">{formatarData(assinatura.data_inicio)}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Próxima renovação</h4>
            <p className="text-xl font-bold text-orange-600">{formatarData(assinatura.data_fim)}</p>
          </div>
        </div>
      </div>

      {/* Botão de ação */}
      <div className="mt-8 text-center">
        <a
          href="/planos"
          className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-md"
        >
          <CreditCard className="w-5 h-5" />
          Ver outros planos ou fazer upgrade
        </a>
      </div>
    </div>
  );
}