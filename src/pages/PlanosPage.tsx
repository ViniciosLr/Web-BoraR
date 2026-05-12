import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Plus, Edit, Power, PowerOff, AlertCircle, Calendar, CreditCard } from 'lucide-react';
import { Plano } from '../types/plano';
import { planoService } from '../services/planoService';
import { supabase } from '../lib/supabase';
import { PlanoAdminModal } from '../components/Planos/PlanoAdminModal';
import { PublicHeader } from '../components/layout/PublicHeader';

export function PlanosPage() {
  const navigate = useNavigate();
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editandoPlano, setEditandoPlano] = useState<Plano | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [commerceAtual, setCommerceAtual] = useState<any>(null);
  const [tipoCobranca, setTipoCobranca] = useState<'mensal' | 'anual'>('mensal');

  useEffect(() => {
    verificarUsuario();
    carregarPlanos();
  }, []);

  const verificarUsuario = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      
      setIsAdmin(profile?.role === 'admin');

      const { data: commerce } = await supabase
        .from('commerces')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      console.log('Commerce encontrado:', commerce);
      setCommerceAtual(commerce);
    }
  };

  const carregarPlanos = async () => {
    setLoading(true);
    try {
      const data = isAdmin 
        ? await planoService.getAllPlanos()
        : await planoService.getPlanosAtivos();
      setPlanos(data);
    } catch (error) {
      console.error('Erro ao carregar planos:', error);
      alert('Erro ao carregar planos');
    } finally {
      setLoading(false);
    }
  };

  const handleSalvarPlano = async (planoData: any) => {
    try {
      if (editandoPlano) {
        await planoService.atualizarPlano(editandoPlano.id, planoData);
        alert('Plano atualizado com sucesso!');
      } else {
        await planoService.criarPlano(planoData);
        alert('Plano criado com sucesso!');
      }
      await carregarPlanos();
      setModalOpen(false);
      setEditandoPlano(null);
    } catch (error: any) {
      alert('Erro ao salvar plano: ' + error.message);
    }
  };

  const handleToggleAtivo = async (plano: Plano) => {
    try {
      await planoService.togglePlanoAtivo(plano.id, !plano.ativo);
      alert(`Plano ${!plano.ativo ? 'ativado' : 'desativado'} com sucesso!`);
      await carregarPlanos();
    } catch (error: any) {
      alert('Erro ao alterar status do plano: ' + error.message);
    }
  };

  const handleDeletePlano = async (plano: Plano) => {
    if (!confirm(`Tem certeza que deseja excluir o plano "${plano.nome}"?`)) return;
    
    try {
      await planoService.excluirPlano(plano.id);
      alert('Plano excluído com sucesso!');
      await carregarPlanos();
    } catch (error: any) {
      alert('Erro ao excluir plano: ' + error.message);
    }
  };

  const handleContratarPlano = async (plano: Plano) => {
    if (!commerceAtual) {
      console.log('Commerce não encontrado, redirecionando para cadastro');
      navigate('/cadastro', { state: { planoSelecionado: plano.id, tipoCobranca } });
      return;
    }

    console.log('Commerce logado:', commerceAtual);

    const valor = tipoCobranca === 'mensal' 
      ? plano.preco_mensal 
      : (plano.preco_anual || plano.preco_mensal * 12);

    navigate('/payment-method', {
      state: {
        commerceId: commerceAtual.id,
        commerceName: commerceAtual.name,
        userId: commerceAtual.user_id,
        planId: plano.id,
        planName: plano.nome,
        plan: plano,
        amount: valor,
        email: commerceAtual.email,
        tipoCobranca: tipoCobranca
      }
    });
  };

  const getCorClasses = (cor: string) => {
    const cores: Record<string, string> = {
      orange: 'from-orange-500 to-red-500',
      blue: 'from-blue-500 to-cyan-500',
      purple: 'from-purple-500 to-pink-500',
      green: 'from-green-500 to-emerald-500',
    };
    return cores[cor] || cores.orange;
  };

  const planosAtivos = planos.filter(p => p.ativo);

  return (
    <>
      <PublicHeader />
      
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Planos e Preços
            </h1>
            <p className="text-xl text-gray-600">
              Escolha o plano ideal para alavancar seu negócio
            </p>
            {isAdmin && (
              <button
                onClick={() => {
                  setEditandoPlano(null);
                  setModalOpen(true);
                }}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Criar Novo Plano
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {planosAtivos.map((plano) => (
                  <div
                    key={plano.id}
                    className={`relative bg-white rounded-2xl shadow-lg overflow-hidden transition-transform hover:scale-105 ${
                      plano.destaque ? 'ring-2 ring-orange-500' : ''
                    }`}
                  >
                    {plano.destaque && (
                      <div className="absolute top-0 right-0 bg-orange-500 text-white px-4 py-1 rounded-bl-lg text-sm font-semibold flex items-center gap-1">
                        <Crown className="w-4 h-4" />
                        Recomendado
                      </div>
                    )}
                    
                    <div className={`p-6 bg-gradient-to-r ${getCorClasses(plano.cor)} text-white`}>
                      <h3 className="text-2xl font-bold mb-2">{plano.nome}</h3>
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold">
                          R$ {plano.preco_mensal.toFixed(2)}
                        </span>
                        <span className="text-white/90">/mês</span>
                      </div>
                      {plano.preco_anual && (
                        <p className="text-sm text-white/80 mt-2">
                          ou R$ {plano.preco_anual.toFixed(2)}/ano 
                          (economize {((1 - plano.preco_anual / (plano.preco_mensal * 12)) * 100).toFixed(0)}%)
                        </p>
                      )}
                    </div>

                    <div className="p-6">
                      <p className="text-gray-600 mb-6">{plano.descricao}</p>
                      
                      <div className="space-y-3 mb-8">
                        {plano.beneficios.map((beneficio, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span className="text-gray-700">{beneficio}</span>
                          </div>
                        ))}
                      </div>

                      {!isAdmin && (
                        <div className="space-y-3">
                          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                            <button
                              onClick={() => setTipoCobranca('mensal')}
                              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                                tipoCobranca === 'mensal'
                                  ? 'bg-orange-500 text-white'
                                  : 'text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              Mensal
                            </button>
                            <button
                              onClick={() => setTipoCobranca('anual')}
                              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                                tipoCobranca === 'anual'
                                  ? 'bg-orange-500 text-white'
                                  : 'text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              Anual
                              {plano.preco_anual && (
                                <span className="ml-1 text-xs text-green-600">
                                  -{((1 - plano.preco_anual / (plano.preco_mensal * 12)) * 100).toFixed(0)}%
                                </span>
                              )}
                            </button>
                          </div>
                          
                          <button
                            onClick={() => handleContratarPlano(plano)}
                            className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
                          >
                            Começar Agora
                          </button>
                        </div>
                      )}

                      {isAdmin && (
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => {
                              setEditandoPlano(plano);
                              setModalOpen(true);
                            }}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                          >
                            <Edit className="w-4 h-4" />
                            Editar
                          </button>
                          <button
                            onClick={() => handleToggleAtivo(plano)}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                              plano.ativo
                                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {plano.ativo ? (
                              <>
                                <PowerOff className="w-4 h-4" />
                                Desativar
                              </>
                            ) : (
                              <>
                                <Power className="w-4 h-4" />
                                Ativar
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDeletePlano(plano)}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                          >
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {planosAtivos.length === 0 && (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Nenhum plano disponível no momento
                  </h3>
                  <p className="text-gray-600">
                    Em breve teremos novidades para você!
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <PlanoAdminModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditandoPlano(null);
          }}
          onSave={handleSalvarPlano}
          plano={editandoPlano}
        />
      </div>
    </>
  );
}