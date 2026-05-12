import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, LogIn, UserPlus, Info, Activity, Sparkles,
  ShoppingBag, Truck, CreditCard, Zap, Shield, Heart,
  Target, Users, MapPin, Smartphone, CheckCircle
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
      <div className="relative bg-gradient-to-r from-orange-500 to-red-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">
              Sobre o BoraRangar
            </h1>
            <p className="text-xl md:text-2xl opacity-95">
              Conectando clientes, comércios e entregadores de forma simples, rápida e inteligente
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
          
          {/* Missão */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Nossa Missão</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg">
              O BoraRangar nasceu com um objetivo simples: <strong className="text-orange-600">ajudar comércios locais a vender mais no digital</strong> sem precisar pagar altas taxas sobre cada pedido.
            </p>
          </div>

          {/* O que é */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Info className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">O que é o BoraRangar?</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg mb-4">
              Somos uma <strong className="text-orange-600">plataforma de vitrine e pedidos online</strong>, onde restaurantes, lanchonetes, pizzarias, mercados e diversos outros estabelecimentos podem cadastrar seus produtos, divulgar seu cardápio e receber pedidos diretamente pelo aplicativo.
            </p>
            <div className="bg-orange-50 rounded-xl p-6 mt-4">
              <p className="text-gray-700 leading-relaxed">
                No BoraRangar, o cliente pode navegar pelos produtos, fazer pedidos de forma rápida e até realizar o pagamento pelo próprio aplicativo, trazendo mais <strong className="text-orange-600">praticidade tanto para o consumidor quanto para o estabelecimento</strong>.
              </p>
            </div>
          </div>

          {/* Automação de Entregas */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Sistema Inteligente de Entregas</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg">
              Contamos com um <strong className="text-orange-600">sistema inteligente de automação de motoboys</strong>. Caso o estabelecimento permita, nossa plataforma automatiza a solicitação de entrega: assim que o pedido estiver pronto e for confirmado pelo comércio, um motoboy é chamado automaticamente pelo sistema, agilizando todo o processo de entrega.
            </p>
          </div>

          {/* Diferencial */}
          <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl shadow-lg p-8 mb-8 text-white transform hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold">Nosso Diferencial</h2>
            </div>
            <p className="text-lg leading-relaxed mb-4">
              Nosso diferencial é a <strong className="font-bold">simplicidade e o custo justo</strong>. Trabalhamos com uma <strong className="font-bold">mensalidade fixa única</strong>, sem cobrar taxas sobre o lucro mensal do comércio.
            </p>
            <p className="text-lg leading-relaxed">
              Isso significa que o estabelecimento pode cadastrar todos os produtos do seu cardápio, vender à vontade e crescer dentro da plataforma <strong className="font-bold">sem se preocupar com comissões abusivas em cada venda</strong>.
            </p>
          </div>

          {/* Por que fomos criados */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 transform hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <MapPin className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Nosso Propósito</h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-lg">
              O BoraRangar foi criado pensando principalmente nos <strong className="text-orange-600">comércios locais e nas cidades menores</strong>, oferecendo tecnologia, automação e praticidade de uma forma acessível e eficiente.
            </p>
          </div>

          {/* Valores */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Tecnologia</h3>
              <p className="text-gray-600">Plataforma moderna e fácil de usar</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Automação</h3>
              <p className="text-gray-600">Entregas automatizadas e eficientes</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:scale-105 transition-transform">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Acessibilidade</h3>
              <p className="text-gray-600">Custo justo e sem taxas abusivas</p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-gray-900 rounded-2xl shadow-lg p-8 text-center">
            <h3 className="text-2xl font-bold text-white mb-4">
              Pronto para transformar seu negócio?
            </h3>
            <p className="text-gray-300 mb-6">
              Junte-se a nós e comece a vender mais com o BoraRangar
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
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 BoraRangar. Todos os direitos reservados.</p>
          <p className="text-sm mt-2">
            Conectando clientes, comércios e entregadores de forma simples, rápida e inteligente.
          </p>
        </div>
      </footer>
    </>
  );
}