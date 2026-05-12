import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  Shield, 
  Smartphone, 
  Truck, 
  BarChart3, 
  Zap,
  ArrowRight,
  Package,
  Bell,
  LogIn,
  UserPlus
} from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { supabase } from '../lib/supabase';

export function Home() {
  const [stats, setStats] = useState({
    totalPedidos: 0,
    totalComercios: 0,
  });

  // Buscar estatísticas públicas
  useEffect(() => {
    async function fetchPublicStats() {
      try {
        // Buscar total de pedidos (exemplo)
        const { count: pedidosCount } = await supabase
          .from('pedidos')
          .select('*', { count: 'exact', head: true });

        // Buscar total de comércios
        const { count: comerciosCount } = await supabase
          .from('commerces')
          .select('*', { count: 'exact', head: true });

        setStats({
          totalPedidos: pedidosCount || 1250,
          totalComercios: comerciosCount || 48,
        });
      } catch (error) {
        console.error('Erro ao buscar estatísticas:', error);
      }
    }

    fetchPublicStats();
  }, []);

  const vantagens = [
    {
      icon: <Zap className="w-8 h-8 text-orange-500" />,
      title: 'Gestão Simplificada',
      description: 'Gerencie pedidos, produtos e entregas em um só lugar, de forma intuitiva e rápida.',
      color: 'bg-orange-50'
    },
    {
      icon: <DollarSign className="w-8 h-8 text-green-500" />,
      title: 'Taxas Transparentes',
      description: 'Sem surpresas! Você sabe exatamente quanto vai receber por cada pedido.',
      color: 'bg-green-50'
    },
    {
      icon: <Smartphone className="w-8 h-8 text-blue-500" />,
      title: 'App Completo',
      description: 'Acompanhe tudo pelo celular ou computador, onde você estiver.',
      color: 'bg-blue-50'
    },
    {
      icon: <Truck className="w-8 h-8 text-purple-500" />,
      title: 'Gestão de Entregas',
      description: 'Integração com motoboys e rastreamento em tempo real das entregas.',
      color: 'bg-purple-50'
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-indigo-500" />,
      title: 'Relatórios Completos',
      description: 'Acompanhe seu faturamento, produtos mais vendidos e crescimento do negócio.',
      color: 'bg-indigo-50'
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: 'Segurança Total',
      description: 'Dados protegidos e pagamentos seguros com criptografia de ponta a ponta.',
      color: 'bg-red-50'
    },
  ];

  const comoFunciona = [
    {
      step: '01',
      title: 'Cadastre seus produtos',
      description: 'Adicione seu cardápio com fotos, preços e descrições.',
      icon: <Package className="w-6 h-6" />
    },
    {
      step: '02',
      title: 'Receba pedidos',
      description: 'Pedidos chegam em tempo real com notificações instantâneas.',
      icon: <Bell className="w-6 h-6" />
    },
    {
      step: '03',
      title: 'Confirme e prepare',
      description: 'Aceite o pedido e comece a preparar imediatamente.',
      icon: <CheckCircle className="w-6 h-6" />
    },
    {
      step: '04',
      title: 'Entrega para o cliente',
      description: 'Acompanhe a entrega até a porta do cliente.',
      icon: <Truck className="w-6 h-6" />
    },
    {
      step: '05',
      title: 'Receba seu pagamento',
      description: 'Pagamentos seguros e rápidos na sua conta.',
      icon: <DollarSign className="w-6 h-6" />
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />
      
      <div className="space-y-12 pb-12">
        {/* Seção Hero */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Gerencie seu negócio de forma simples e eficiente
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-orange-100">
                Receba pedidos, gerencie entregas e aumente suas vendas com nossa plataforma completa
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/cadastro"
                  className="inline-flex items-center justify-center gap-2 bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105"
                >
                  Começar Agora
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-700 transition-all"
                >
                  <LogIn className="w-5 h-5" />
                  Já tenho conta
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Seção Estatísticas */}
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-white rounded-xl p-6 shadow-sm text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.totalPedidos.toLocaleString()}+
              </div>
              <div className="text-gray-600">Pedidos realizados</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.totalComercios}+
              </div>
              <div className="text-gray-600">Comércios parceiros</div>
            </div>
          </div>
        </div>

        {/* Seção Vantagens */}
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Por que escolher nossa plataforma? 🚀
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Oferecemos tudo que você precisa para gerenciar seu negócio de forma eficiente
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vantagens.map((vantagem, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all transform hover:-translate-y-1"
              >
                <div className={`${vantagem.color} rounded-lg p-3 w-fit mb-4`}>
                  {vantagem.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {vantagem.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {vantagem.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Seção Como Funciona */}
        <div className="bg-gradient-to-b from-gray-50 to-white py-12">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Como funciona? 📱
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Em poucos passos você começa a vender muito mais
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {comoFunciona.map((item, index) => (
                <div key={index} className="text-center relative">
                  {index < comoFunciona.length - 1 && (
                    <div className="hidden lg:block absolute top-1/3 -right-3 text-gray-300">
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  )}
                  <div className="bg-orange-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="text-orange-500 mb-3 flex justify-center">
                      {item.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Seção CTA Final */}
        <div className="container mx-auto px-4">
          <div className="text-center bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">
              Pronto para vender mais? 🎯
            </h2>
            <p className="mb-6 max-w-md mx-auto">
              Comece agora mesmo a gerenciar seus pedidos de forma eficiente
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all"
            >
              <UserPlus className="w-5 h-5" />
              Cadastrar Meu Comércio
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}