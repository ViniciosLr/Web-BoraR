import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Shield,
  TrendingUp,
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
  
  // ⏱️ Estado para forçar a atualização em tempo real na tela
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    carregarDados();

    // Atualiza o relógio em tempo real a cada 1 minuto para recalcular os dias/horas restantes com precisão
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, [user]);

  const carregarDados = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Buscar dados do comércio
      const { data: commerceData } = await supabase
        .from('commerces')
        .select('id, name')
        .eq('user_id', user.id)
        .single();
      
      if (commerceData) {
        setCommerceName(commerceData.name);

        // Buscar assinatura na tabela commerce_subscriptions (removendo o filtro restrito de 'ativa' para podermos tratar o status vencido em tempo real)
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
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error('Erro ao buscar assinatura:', error);
        }

        if (assinaturaData && assinaturaData.plano) {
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
    const fim = new Date(dataFim).getTime();
    const hoje = currentTime.getTime();
    const diff = Math.ceil((fim - hoje) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const calcularPorcentagemRestante = (dataInicio: string, dataFim: string) => {
    const inicio = new Date(dataInicio).getTime();
    const fim = new Date(dataFim).getTime();
    const hoje = currentTime.getTime();
    
    const total = fim - inicio;
    const restante = fim - hoje;
    if (total <= 0) return 0;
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
            Nenhuma assinatura encontrada
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Você ainda não possui um plano registrado. Escolha o plano ideal para alavancar seu negócio e reativar sua visibilidade!
          </p>
          <a
            href="/renovar-assinatura"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:shadow-lg transition-all transform hover:scale-105"
          >
            <Zap className="w-5 h-5" />
            Ver Planos Disponíveis
          </a>
        </div>
      </div>
    );
  }

  const diasRestantes = calcularDiasRestantes(assinatura.data_fim);
  const porcentagemRestante = calcularPorcentagemRestante(assinatura.data_inicio, assinatura.data_fim);
  
  // Verificação em tempo real se expirou por data ou status do banco
  const isVencido = diasRestantes < 0 || assinatura.status !== 'ativa';
  const isVencendoEmBreve = diasRestantes <= 7 && !isVencido;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="w-8 h-8 text-orange-600" />
          Minha Assinatura
        </h1>
        <p className="text-gray-600 mt-2">
          Gerenciamento e status em tempo real do seu plano contratado
        </p>
      </div>

      {/* Alerta caso esteja vencido */}
      {isVencido && (
        <div className="mb-6 bg-red-50 border-2 border-red-300 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-red-100 p-3 rounded-full">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-900">Assinatura Vencida ou Inativa</h3>
              <p className="text-red-700 text-sm mt-1">
                O seu plano expirou. No momento, o seu estabelecimento encontra-se <strong>invisível para os clientes</strong> na plataforma. Renove agora para retornar imediatamente às atividades!
              </p>
              <div className="mt-4">
                <a
                  href="/renovar-assinatura"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm shadow"
                >
                  <Zap className="w-4 h-4" />
                  Renovar Assinatura Agora
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cards principais */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Card do Plano */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
          <div className={`p-6 bg-gradient-to-r ${isVencido ? 'from-gray-500 to-gray-700' : 'from-orange-500 to-red-500'} text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{assinatura.plano_nome}</h2>
                <p className="text-orange-100 mt-1">{isVencido ? 'Plano Expirado' : 'Plano Ativo'}</p>
              </div>
              <Shield className="w-12 h-12 text-white/80" />
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-600 mb-4">{assinatura.plano_descricao}</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-gray-600">Status atual:</span>
                {isVencido ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    <XCircle className="w-4 h-4" />
                    Expirado / Inativo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4" />
                    Ativo (Visível)
                  </span>
                )}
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
          <div className={`p-6 bg-gradient-to-r ${isVencido ? 'from-gray-600 to-gray-800' : 'from-blue-500 to-cyan-500'} text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Vencimento</h2>
                <p className="text-blue-100 mt-1">Controle de validade</p>
              </div>
              <Calendar className="w-12 h-12 text-white/80" />
            </div>
          </div>
          <div className="p-6">
            <div className="text-center mb-4">
              <p className="text-3xl font-bold text-gray-900">
                {formatarData(assinatura.data_fim)}
              </p>
              {!isVencido ? (
                <div className="mt-2">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    isVencendoEmBreve 
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}>
                    <Clock className="w-4 h-4" />
                    {isVencendoEmBreve 
                      ? `Faltam apenas ${diasRestantes} dias - Vence em breve!`
                      : `${diasRestantes} dias restantes`}
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    <AlertTriangle className="w-4 h-4" />
                    Vencido há {Math.abs(diasRestantes)} dias
                  </div>
                </div>
              )}
            </div>

            {/* Barra de progresso */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Período atual</span>
                <span>{isVencido ? '0%' : `${Math.round(porcentagemRestante)}% restante`}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    isVencido ? 'bg-red-600 w-full' : (isVencendoEmBreve ? 'bg-red-500' : 'bg-green-500')
                  }`}
                  style={{ width: isVencido ? '100%' : `${porcentagemRestante}%` }}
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
                    <p>Sua assinatura vence em breve. Renove agora para evitar a ocultação do seu estabelecimento.</p>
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
            <h4 className="text-sm font-medium text-gray-500 mb-1">Início do ciclo</h4>
            <p className="text-xl font-bold text-gray-900">{formatarData(assinatura.data_inicio)}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Validade / Vencimento</h4>
            <p className={`text-xl font-bold ${isVencido ? 'text-red-600' : 'text-orange-600'}`}>
              {formatarData(assinatura.data_fim)}
            </p>
          </div>
        </div>
      </div>

      {/* Botão de ação */}
      <div className="mt-8 text-center">
        <a
          href="/renovar-assinatura"
          className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-md font-medium"
        >
          <CreditCard className="w-5 h-5" />
          {isVencido ? 'Renovar Assinatura / Escolher Plano' : 'Ver outros planos ou fazer upgrade'}
        </a>
      </div>
    </div>
  );
}