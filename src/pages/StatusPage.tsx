import React, { useState, useEffect } from 'react';
import { 
  Activity, CheckCircle, XCircle, AlertCircle, Server, Database, Cloud, 
  Clock, TrendingUp, TrendingDown, Zap, Shield, RefreshCw, Bell, CheckCheck,
  ShoppingBag, Smartphone, LayoutDashboard, CreditCard, Banknote, Wifi,
  Headphones, MessageCircle, Phone, Mail, AlertTriangle, BarChart3
} from 'lucide-react';

interface ServiceStatus {
  id: string;
  name: string;
  category: 'app' | 'api' | 'database' | 'payment' | 'infrastructure';
  status: 'online' | 'offline' | 'degraded' | 'maintenance';
  responseTime: number;
  uptime: number;
  lastIncident?: string;
  endpoint?: string;
}

interface OrderMetrics {
  totalOrders: number;
  ordersByCommerce: { name: string; count: number }[];
  ordersByCustomer: { name: string; count: number }[];
  lastOrders: { id: string; customer: string; commerce: string; amount: number; status: string; date: string }[];
}

export function StatusPage() {
  const [services, setServices] = useState<ServiceStatus[]>([
    // APPs
    { id: 'app-cliente', name: 'App BoraRangar (Cliente)', category: 'app', status: 'online', responseTime: 120, uptime: 99.9, endpoint: 'app.borarangar.com' },
    { id: 'app-motoboy', name: 'App BoraRangar Motoboy', category: 'app', status: 'online', responseTime: 95, uptime: 99.8, endpoint: 'motoboy.borarangar.com' },
    { id: 'dashboard-pedidos', name: 'Dashboard de Pedidos', category: 'app', status: 'online', responseTime: 180, uptime: 99.7, endpoint: 'dashboard.borarangar.com' },
    
    // APIs
    { id: 'api-pagamento', name: 'API de Pagamento (Mercado Pago)', category: 'payment', status: 'online', responseTime: 280, uptime: 99.5, endpoint: '/api/payments' },
    { id: 'api-saque', name: 'API de Saque', category: 'payment', status: 'online', responseTime: 350, uptime: 99.4, endpoint: '/api/withdrawals' },
    { id: 'api-notificacao', name: 'API de Notificações', category: 'api', status: 'online', responseTime: 150, uptime: 99.8, endpoint: '/api/notifications' },
    { id: 'api-auth', name: 'API de Autenticação', category: 'api', status: 'online', responseTime: 85, uptime: 99.99, endpoint: '/api/auth' },
    
    // Banco de Dados
    { id: 'db-postgres', name: 'Banco de Dados PostgreSQL', category: 'database', status: 'online', responseTime: 45, uptime: 99.99, endpoint: 'database.supabase.co' },
    { id: 'db-realtime', name: 'Realtime Database', category: 'database', status: 'online', responseTime: 65, uptime: 99.95, endpoint: 'realtime.supabase.co' },
    
    // Infraestrutura
    { id: 'storage', name: 'Storage (Imagens)', category: 'infrastructure', status: 'online', responseTime: 200, uptime: 99.9, endpoint: 'storage.supabase.co' },
    { id: 'supabase', name: 'Backend Supabase', category: 'infrastructure', status: 'online', responseTime: 60, uptime: 99.99, endpoint: 'supabase.co' },
  ]);

  const [orderMetrics, setOrderMetrics] = useState<OrderMetrics>({
    totalOrders: 1247,
    ordersByCommerce: [
      { name: 'Pizzaria do João', count: 432 },
      { name: 'Lanchonete do Zé', count: 356 },
      { name: 'Restaurante Sabor', count: 289 },
      { name: 'Mercado do Bairro', count: 170 },
    ],
    ordersByCustomer: [
      { name: 'Carlos Silva', count: 45 },
      { name: 'Maria Santos', count: 38 },
      { name: 'Pedro Oliveira', count: 32 },
      { name: 'Ana Costa', count: 28 },
    ],
    lastOrders: [
      { id: '#1247', customer: 'Carlos Silva', commerce: 'Pizzaria do João', amount: 89.90, status: 'entregue', date: '2025-01-20 19:30' },
      { id: '#1246', customer: 'Maria Santos', commerce: 'Lanchonete do Zé', amount: 45.50, status: 'preparando', date: '2025-01-20 19:15' },
      { id: '#1245', customer: 'Pedro Oliveira', commerce: 'Restaurante Sabor', amount: 67.80, status: 'a caminho', date: '2025-01-20 18:45' },
      { id: '#1244', customer: 'Ana Costa', commerce: 'Mercado do Bairro', amount: 123.40, status: 'entregue', date: '2025-01-20 18:00' },
    ]
  });

  const [supabaseStatus, setSupabaseStatus] = useState({ status: 'online', message: 'Operacional' });
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportType, setSupportType] = useState('problema');
  const [showMetrics, setShowMetrics] = useState(false);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        // Simular atualização dos dados
        setServices(prev => prev.map(service => ({
          ...service,
          responseTime: Math.max(20, service.responseTime + (Math.random() - 0.5) * 20),
        })));
        setLastUpdate(new Date());
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'offline': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'degraded': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'maintenance': return <Clock className="w-5 h-5 text-blue-500" />;
      default: return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Operacional';
      case 'offline': return 'Indisponível';
      case 'degraded': return 'Degradado';
      case 'maintenance': return 'Manutenção';
      default: return 'Desconhecido';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600';
      case 'offline': return 'text-red-600';
      case 'degraded': return 'text-yellow-600';
      case 'maintenance': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'app': return <Smartphone className="w-4 h-4" />;
      case 'api': return <Wifi className="w-4 h-4" />;
      case 'database': return <Database className="w-4 h-4" />;
      case 'payment': return <CreditCard className="w-4 h-4" />;
      default: return <Server className="w-4 h-4" />;
    }
  };

  const handleOpenSupport = () => {
    setShowSupportModal(true);
  };

  const handleSendSupport = () => {
    alert(`Chamado aberto com sucesso!\n\nTipo: ${supportType}\nMensagem: ${supportMessage}\n\nEm breve nossa equipe entrará em contato.`);
    setShowSupportModal(false);
    setSupportMessage('');
  };

  const overallStatus = services.every(s => s.status === 'online') ? 'online' : 
                         services.some(s => s.status === 'offline') ? 'offline' : 'degraded';
  
  const averageResponseTime = services.reduce((acc, s) => acc + s.responseTime, 0) / services.length;
  const averageUptime = services.reduce((acc, s) => acc + s.uptime, 0) / services.length;

  const servicesByCategory = {
    apps: services.filter(s => s.category === 'app'),
    apis: services.filter(s => s.category === 'api' || s.category === 'payment'),
    database: services.filter(s => s.category === 'database'),
    infrastructure: services.filter(s => s.category === 'infrastructure'),
  };

  const getResponseTimeColor = (time: number) => {
    if (time < 100) return 'bg-green-500';
    if (time < 300) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getResponseTimePercentage = (time: number) => {
    const maxTime = 500;
    return Math.min(100, Math.max(0, ((maxTime - time) / maxTime) * 100));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 shadow-lg ${
            overallStatus === 'online' ? 'bg-gradient-to-br from-green-400 to-green-600' :
            overallStatus === 'offline' ? 'bg-gradient-to-br from-red-400 to-red-600' :
            'bg-gradient-to-br from-yellow-400 to-yellow-600'
          }`}>
            <Activity className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Status do Sistema BoraRangar
          </h1>
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
            overallStatus === 'online' ? 'bg-green-100' : 
            overallStatus === 'offline' ? 'bg-red-100' : 'bg-yellow-100'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              overallStatus === 'online' ? 'bg-green-500' : 
              overallStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
            }`}></div>
            <span className={`font-semibold ${
              overallStatus === 'online' ? 'text-green-700' : 
              overallStatus === 'offline' ? 'text-red-700' : 'text-yellow-700'
            }`}>
              {overallStatus === 'online' ? 'Todos os sistemas estão operacionais' : 
               overallStatus === 'offline' ? 'Sistema com indisponibilidade parcial' : 
               'Alguns sistemas apresentam instabilidade'}
            </span>
          </div>
        </div>

        {/* Cards de Métricas Gerais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Server className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{averageUptime.toFixed(2)}%</span>
            </div>
            <h3 className="text-gray-600 font-medium">Disponibilidade Geral</h3>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 rounded-full h-2 transition-all duration-500" style={{ width: `${averageUptime}%` }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{Math.floor(averageResponseTime)}ms</span>
            </div>
            <h3 className="text-gray-600 font-medium">Tempo Médio de Resposta</h3>
            <div className="flex items-center gap-1 mt-2">
              {averageResponseTime < 150 ? (
                <TrendingDown className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingUp className="w-4 h-4 text-red-500" />
              )}
              <span className="text-sm text-gray-500">
                {averageResponseTime < 150 ? 'Excelente' : averageResponseTime < 300 ? 'Bom' : 'Lento'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{orderMetrics.totalOrders}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Pedidos Hoje</h3>
            <p className="text-sm text-gray-500 mt-2">+32 em relação a ontem</p>
          </div>

          <div 
            onClick={handleOpenSupport}
            className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <Headphones className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-white">Suporte</span>
            </div>
            <h3 className="text-white font-medium">Abrir Chamado</h3>
            <p className="text-sm text-white opacity-80 mt-2 group-hover:opacity-100">
              Clique aqui para solicitar suporte
            </p>
          </div>
        </div>

        {/* Status por Categoria */}
        <div className="space-y-6 mb-8">
          {/* APPs */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6">
              <Smartphone className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Aplicativos</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {servicesByCategory.apps.map((service) => (
                <div key={service.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(service.status)}
                      <span className="font-semibold text-gray-900">{service.name}</span>
                    </div>
                    <span className={`text-sm font-semibold ${getStatusColor(service.status)}`}>
                      {getStatusText(service.status)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    <div className="flex justify-between mb-1">
                      <span>Resposta: {service.responseTime.toFixed(0)}ms</span>
                      <span>Uptime: {service.uptime}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className={`${getResponseTimeColor(service.responseTime)} rounded-full h-1.5 transition-all duration-500`} 
                           style={{ width: `${getResponseTimePercentage(service.responseTime)}%` }}></div>
                    </div>
                    {service.endpoint && (
                      <p className="text-xs mt-2 text-gray-400">{service.endpoint}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* APIs e Pagamentos */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6">
              <CreditCard className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-bold text-gray-900">APIs e Pagamentos</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {servicesByCategory.apis.map((service) => (
                <div key={service.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(service.status)}
                      <span className="font-semibold text-gray-900">{service.name}</span>
                    </div>
                    <span className={`text-sm font-semibold ${getStatusColor(service.status)}`}>
                      {getStatusText(service.status)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    <div className="flex justify-between mb-1">
                      <span>Resposta: {service.responseTime.toFixed(0)}ms</span>
                      <span>Uptime: {service.uptime}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className={`${getResponseTimeColor(service.responseTime)} rounded-full h-1.5 transition-all duration-500`} 
                           style={{ width: `${getResponseTimePercentage(service.responseTime)}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Banco de Dados */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6">
              <Database className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900">Banco de Dados</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {servicesByCategory.database.map((service) => (
                <div key={service.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(service.status)}
                      <span className="font-semibold text-gray-900">{service.name}</span>
                    </div>
                    <span className={`text-sm font-semibold ${getStatusColor(service.status)}`}>
                      {getStatusText(service.status)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    <div className="flex justify-between mb-1">
                      <span>Latência: {service.responseTime.toFixed(0)}ms</span>
                      <span>Uptime: {service.uptime}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className={`${getResponseTimeColor(service.responseTime)} rounded-full h-1.5 transition-all duration-500`} 
                           style={{ width: `${getResponseTimePercentage(service.responseTime)}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Métricas de Pedidos */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-bold text-gray-900">Dashboard de Pedidos</h2>
            </div>
            <button
              onClick={() => setShowMetrics(!showMetrics)}
              className="text-sm text-orange-600 hover:text-orange-700"
            >
              {showMetrics ? 'Ocultar Métricas' : 'Ver Métricas'}
            </button>
          </div>

          {showMetrics && (
            <div className="space-y-6">
              {/* Total de Pedidos */}
              <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-80">Total de Pedidos</p>
                    <p className="text-4xl font-bold">{orderMetrics.totalOrders}</p>
                  </div>
                  <ShoppingBag className="w-12 h-12 opacity-50" />
                </div>
              </div>

              {/* Pedidos por Estabelecimento */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Pedidos por Estabelecimento</h3>
                <div className="space-y-2">
                  {orderMetrics.ordersByCommerce.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{item.name}</span>
                        <span className="text-gray-900 font-semibold">{item.count} pedidos</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-orange-500 rounded-full h-2" style={{ width: `${(item.count / orderMetrics.totalOrders) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pedidos por Cliente */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Top Clientes</h3>
                <div className="space-y-2">
                  {orderMetrics.ordersByCustomer.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">{item.name}</span>
                      <span className="text-orange-600 font-semibold">{item.count} pedidos</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Últimos Pedidos */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Últimos Pedidos</h3>
                <div className="space-y-2">
                  {orderMetrics.lastOrders.map((order) => (
                    <div key={order.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <span className="font-semibold text-gray-900">{order.id}</span>
                          <p className="text-sm text-gray-600">{order.customer}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'entregue' ? 'bg-green-100 text-green-700' :
                          order.status === 'preparando' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500">
                        <p>Estabelecimento: {order.commerce}</p>
                        <p>Valor: R$ {order.amount.toFixed(2)} - {order.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!showMetrics && (
            <div className="text-center py-8 text-gray-500">
              Clique em "Ver Métricas" para visualizar dados de pedidos
            </div>
          )}
        </div>

        {/* Status do Backend */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Server className="w-6 h-6 text-gray-600" />
            <h2 className="text-xl font-bold text-gray-900">Status do Backend</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-gray-900">Supabase</span>
                </div>
                <span className="text-sm text-green-600 font-semibold">Operacional</span>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <p>Auth, Database, Storage, Realtime</p>
                <p className="text-xs mt-1">Latência: 45ms • Uptime: 99.99%</p>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-gray-900">Mercado Pago</span>
                </div>
                <span className="text-sm text-green-600 font-semibold">Operacional</span>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <p>Gateway de Pagamento</p>
                <p className="text-xs mt-1">Resposta média: 280ms</p>
              </div>
            </div>
          </div>
        </div>

        {/* Botão de Atualização */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
              autoRefresh ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto Refresh {autoRefresh ? 'ON' : 'OFF'}
          </button>
          <div className="text-sm text-gray-500">
            Última atualização: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            Monitoramento em tempo real • Dados atualizados automaticamente a cada 30 segundos
          </p>
          <p className="text-xs text-gray-400 mt-2">
            © 2025 BoraRangar - Sistema de Monitoramento
          </p>
        </div>
      </div>

      {/* Modal de Suporte */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Headphones className="w-6 h-6 text-orange-500" />
                <h2 className="text-xl font-bold text-gray-900">Abrir Chamado</h2>
              </div>
              <button onClick={() => setShowSupportModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Problema
                </label>
                <select
                  value={supportType}
                  onChange={(e) => setSupportType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="problema">Problema Técnico</option>
                  <option value="duvida">Dúvida</option>
                  <option value="reclamacao">Reclamação</option>
                  <option value="sugestao">Sugestão</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensagem
                </label>
                <textarea
                  rows={4}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder="Descreva seu problema ou dúvida..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">📞 Canais de atendimento:</p>
                <p className="text-xs text-gray-500">Email: suporte@borarangar.com</p>
                <p className="text-xs text-gray-500">WhatsApp: (35) 99999-9999</p>
                <p className="text-xs text-gray-500">Horário: Seg-Sex 08h às 18h</p>
              </div>

              <button
                onClick={handleSendSupport}
                className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
              >
                Enviar Chamado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}