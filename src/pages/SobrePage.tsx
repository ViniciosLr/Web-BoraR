import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, LogIn, UserPlus, Info, Activity, Sparkles,
  ShoppingBag, Truck, CreditCard, Zap, Shield, Heart,
  Target, Users, MapPin, Smartphone, CheckCircle, Building2
} from 'lucide-react';
import logo from '../assets/logo.png';

export function SobrePage() {
  const [imageError, setImageError] = useState(false);

  return (
    <>
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md">
                {!imageError ? (
                  <img 
                    src={logo} 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <Store className="w-6 h-6 text-white" />
                )}
              </div>
              <span className="text-xl font-bold text-gray-900">BoraRangar</span>
            </Link>

            <div className="hidden md:flex items-center space-x-6">
              <Link to="/sobre" className="text-orange-600 hover:text-orange-700 transition-colors flex items-center gap-2 font-semibold">
                <Info className="w-4 h-4" />
                Sobre Nós
              </Link>
              <Link to="/planos" className="text-gray-700 hover:text-orange-600 transition-colors flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Planos
              </Link>
              <Link to="/status" className="text-gray-700 hover:text-orange-600 transition-colors flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Status do Sistema
              </Link>
          </div>

          <div className="flex items-center space-x-4">
              <Link to="/login" className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-orange-600 transition-colors">
                  <LogIn className="w-5 h-5" />
                  Entrar
              </Link>
              <Link to="/cadastro" className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">
                  <UserPlus className="w-5 h-5" />
                  Cadastrar
              </Link>
          </div>
        </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-orange-500 to-red-600 overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-black animate-fade-in">
                  Sobre o BoraRangar
              </h1>
              <p className="text-xl md:text-2xl text-black font-medium">
                  Tecnologia de ponta conectando comércios, clientes e entregadores com máxima eficiência
              </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full">
              <path fill="#ffffff" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,165.3C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          
            {/* Seção: Propriedade e Governança (SWT) */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-xl p-8 mb-8 text-white border border-gray-700">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center shadow-md">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Propriedade e Governança</h2>
                    <p className="text-orange-400 text-sm font-semibold">Plataforma Oficial da SWT</p>
                  </div>
                </div>
                <p className="text-gray-300 leading-relaxed text-lg mb-4">
                  O aplicativo e ecossistema <strong className="text-white">BoraRangar</strong> pertence e é operado com exclusividade pela empresa <strong className="text-orange-400">SWT</strong>, atuando como a Proprietária e Gestora Oficial da Tecnologia.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  Desenvolvido sob o mais alto rigor técnico do mercado global, o BoraRangar garante performance de ponta, alta disponibilidade e segurança avançada para todos os comércios parceiros e usuários.
                </p>
            </div>

            {/* Missão */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-[1.01] transition-transform">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Target className="w-6 h-6 text-orange-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Nossa Missão</h2>
                </div>
                <p className="text-gray-700 leading-relaxed text-lg">
                  O BoraRangar nasceu com um objetivo claro: <strong className="text-orange-600">revolucionar o mercado de delivery local</strong> oferecendo tecnologia avançada e de ponta, permitindo que comércios locais vendam mais no digital com autonomia e sem taxas abusivas sobre cada venda.
                </p>
            </div>

            {/* Pagamentos Online Avançados */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-[1.01] transition-transform">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-orange-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Pagamentos Online Inteligentes e Seguros</h2>
                </div>
                <p className="text-gray-700 leading-relaxed text-lg mb-4">
                  Utilizando a mais avançada tecnologia do mundo em transações digitais, nossa plataforma integra <strong className="text-orange-600">pagamentos online rápidos e seguros</strong> diretamente pelo aplicativo.
                </p>
                <div className="bg-orange-50 rounded-xl p-6 border border-orange-100">
                  <p className="text-gray-700 leading-relaxed">
                    Isso <strong>facilita drasticamente a vida do comerciante</strong>, que recebe com garantia e agilidade, e proporciona uma <strong className="text-orange-600">experiência de compra impecável para o consumidor final</strong>, que pode pagar com facilidade em poucos cliques, com total proteção de dados.
                  </p>
                </div>
            </div>

            {/* Automação de Entregas / Motoboys */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-[1.01] transition-transform">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Zap className="w-6 h-6 text-orange-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Automação Inteligente de Motoboys</h2>
                </div>
                <p className="text-gray-700 leading-relaxed text-lg">
                  Esqueça a dor de cabeça com a logística de entregas! Nosso aplicativo conta com um <strong className="text-orange-600">sistema totalmente automatizado de despacho de motoboys</strong>. Assim que o pedido é confirmado e preparado pelo estabelecimento, a plataforma aciona o entregador de forma inteligente e integrada, otimizando rotas, poupando tempo e garantindo que o produto chegue quente e rápido à casa do cliente.
                </p>
            </div>

            {/* Diferencial / Custo Justo */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl shadow-lg p-8 mb-8 text-white transform hover:scale-[1.01] transition-transform">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold">Nosso Diferencial: Mensalidade Fixa Justa</h2>
                </div>
                <p className="text-lg leading-relaxed mb-4">
                  Trabalhamos com uma <strong className="font-bold">mensalidade fixa única</strong>, sem cobrar taxas abusivas ou comissões pesadas sobre as vendas do comerciante. 
                </p>
                <p className="text-lg leading-relaxed">
                  Quanto mais o estabelecimento vende, mais ele lucra! Toda a tecnologia avançada do BoraRangar atua para maximizar os resultados do seu negócio com total transparência.
                </p>
            </div>

            {/* Grid de Valores */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform border border-gray-100">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Tecnologia Global</h3>
                <p className="text-gray-600 text-sm">Arquitetura moderna, veloz e segura</p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform border border-gray-100">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Automação Total</h3>
                <p className="text-gray-600 text-sm">Despacho de motoboys e pedidos automatizados</p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform border border-gray-100">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Pagamentos Online</h3>
                <p className="text-gray-600 text-sm">Facilidade e segurança para lojistas e clientes</p>
              </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gray-900 rounded-2xl shadow-xl p-8 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">
                Pronto para transformar o seu comércio?
              </h3>
              <p className="text-gray-300 mb-6">
                Faça parte da plataforma oficial da SWT e leve o seu delivery para o próximo nível com o BoraRangar
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/planos"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
                >
                  <Sparkles className="w-5 h-5" />
                  Ver Planos
                </Link>
                <Link
                  to="/cadastro"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  <UserPlus className="w-5 h-5" />
                  Cadastrar Agora
                </Link>
              </div>
            </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 border-t border-gray-800">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2026 BoraRangar • Plataforma oficial desenvolvida e de propriedade da <strong className="text-white">SWT</strong>.</p>
          <p className="text-sm mt-2">
            Conectando clientes, comércios e entregadores com pagamento online e automação inteligente.
          </p>
        </div>
      </footer>
      </>
  );
}