// src/pages/CommerceStatus.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  LogOut,
  RefreshCw,
  Store,
  Mail,
  Phone,
  MapPin,
  Ban
} from 'lucide-react';

type CommerceStatus = 'pending' | 'approved' | 'rejected' | 'banned';

interface CommerceData {
  id: string;
  name: string;
  phone: string;
  address: string;
  email: string;
  approval_status: CommerceStatus;
  rejection_reason?: string;
  status_reason?: string;
  status_updated_at?: string;
  created_at: string;
}

export function CommerceStatus() {
  const navigate = useNavigate();
  const [commerce, setCommerce] = useState<CommerceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    checkCommerceStatus();
  }, []);

  const checkCommerceStatus = async () => {
    setLoading(true);
    try {
      // Verificar sessão atual
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        navigate('/login');
        return;
      }

      setUserEmail(session.user.email || '');

      // Buscar dados do comércio
      const { data: commerceData, error: commerceError } = await supabase
        .from('commerces')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (commerceError) {
        console.error('Erro ao buscar comércio:', commerceError);
        // Se não encontrar comércio, volta pro cadastro
        navigate('/cadastro');
        return;
      }

      if (commerceData) {
        setCommerce({
          ...commerceData,
          email: session.user.email || '',
        });
      }

      // Se já está aprovado, redireciona pro dashboard
      if (commerceData?.approval_status === 'approved') {
        navigate('/dashboard/commerce');
        return;
      }

    } catch (error) {
      console.error('Erro ao verificar status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getStatusConfig = (status: CommerceStatus) => {
    switch (status) {
      case 'pending':
        return {
          icon: <Clock className="w-20 h-20 text-yellow-500" />,
          title: 'Aguardando Aprovação',
          message: 'Seu cadastro foi recebido e está aguardando análise da nossa equipe.',
          submessage: 'Assim que for aprovado, você receberá um e-mail de confirmação e poderá acessar o sistema.',
          color: 'yellow',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800',
        };
      case 'rejected':
        return {
          icon: <XCircle className="w-20 h-20 text-red-500" />,
          title: 'Cadastro Recusado',
          message: 'Infelizmente seu cadastro não foi aprovado.',
          submessage: commerce?.rejection_reason || commerce?.status_reason || 'Entre em contato com o suporte para mais informações.',
          color: 'red',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
        };
      case 'banned':
        return {
          icon: <Ban className="w-20 h-20 text-red-600" />,
          title: 'Conta Bloqueada',
          message: 'Sua conta foi bloqueada por violar os termos de uso.',
          submessage: commerce?.status_reason || 'Entre em contato com o suporte para mais informações.',
          color: 'red',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
        };
      default:
        return {
          icon: <Clock className="w-20 h-20 text-gray-500" />,
          title: 'Status Desconhecido',
          message: 'Não foi possível determinar o status do seu cadastro.',
          submessage: 'Entre em contato com o suporte.',
          color: 'gray',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800',
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando seu cadastro...</p>
        </div>
      </div>
    );
  }

  if (!commerce) {
    return null;
  }

  const statusConfig = getStatusConfig(commerce.approval_status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Card Principal */}
        <div className={`${statusConfig.bgColor} rounded-2xl shadow-xl border ${statusConfig.borderColor} overflow-hidden`}>
          
          {/* Header */}
          <div className="bg-white border-b px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                  <Store className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">
                  <span className="text-orange-500">BORA</span>
                  <span className="text-red-500">RANGAR</span>
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </div>

          {/* Conteúdo principal */}
          <div className="p-8 text-center">
            <div className="flex justify-center mb-6">
              {statusConfig.icon}
            </div>

            <h1 className={`text-2xl font-bold ${statusConfig.textColor} mb-3`}>
              {statusConfig.title}
            </h1>
            
            <p className="text-gray-700 mb-2">
              {statusConfig.message}
            </p>
            
            <p className="text-gray-500 text-sm mb-6">
              {statusConfig.submessage}
            </p>

            {/* Informações do estabelecimento */}
            <div className="bg-white rounded-xl p-5 text-left mb-6">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Store className="w-4 h-4 text-orange-500" />
                Informações do Estabelecimento
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <Store className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <span className="text-gray-500">Nome:</span>{' '}
                    <span className="text-gray-900 font-medium">{commerce.name}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <span className="text-gray-500">Email:</span>{' '}
                    <span className="text-gray-900 font-medium">{userEmail}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <span className="text-gray-500">Telefone:</span>{' '}
                    <span className="text-gray-900 font-medium">{commerce.phone}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <span className="text-gray-500">Endereço:</span>{' '}
                    <span className="text-gray-900 font-medium">{commerce.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Botões de ação */}
            <div className="space-y-3">
              <button
                onClick={checkCommerceStatus}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Verificar Status Novamente
              </button>

              <button
                onClick={() => window.location.href = 'mailto:suporte@borarangar.com.br'}
                className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                Falar com Suporte
              </button>
            </div>

            {/* Informações adicionais para status pending */}
            {commerce.approval_status === 'pending' && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg text-left">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5" />
                  <div className="text-xs text-blue-800">
                    <p className="font-semibold mb-1">⏳ Prazo de análise:</p>
                    <p>O prazo médio para análise é de até 48 horas úteis.</p>
                    <p className="mt-1">Você receberá um e-mail quando seu cadastro for aprovado.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}