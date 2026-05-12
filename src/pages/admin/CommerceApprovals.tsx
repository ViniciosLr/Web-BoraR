// src/pages/admin/CommerceApprovals.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { CheckCircle, XCircle, Eye, Ban, AlertTriangle } from 'lucide-react';

interface CommerceToApprove {
  id: string;
  name: string;
  phone: string;
  address: string;
  email: string;
  approval_status: string;
  created_at: string;
  rejection_reason?: string;
  logo_url?: string;
  description?: string;
}

export function CommerceApprovals() {
  const [commerces, setCommerces] = useState<CommerceToApprove[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommerce, setSelectedCommerce] = useState<CommerceToApprove | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState<'reject' | 'ban' | null>(null);

  useEffect(() => {
    loadPendingCommerces();
  }, []);

  const loadPendingCommerces = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('commerces')
        .select('*')
        .in('approval_status', ['pending', 'approved', 'rejected', 'banned'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Buscar emails dos usuários
      const commercesWithEmail = await Promise.all(
        (data || []).map(async (commerce) => {
          const { data: userData } = await supabase.auth.admin.getUserById(commerce.user_id);
          return {
            ...commerce,
            email: userData?.user?.email || 'Email não encontrado'
          };
        })
      );

      setCommerces(commercesWithEmail);
    } catch (error) {
      console.error('Erro ao carregar comércios:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (commerceId: string, status: 'approved' | 'rejected' | 'banned', reason?: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { error } = await supabase
        .from('commerces')
        .update({
          approval_status: status,
          rejection_reason: reason,
          status_reason: reason,
          status_updated_by: session.user.id,
          status_updated_at: new Date().toISOString(),
          approved_at: status === 'approved' ? new Date().toISOString() : null
        })
        .eq('id', commerceId);

      if (error) throw error;

      alert(`Comércio ${status === 'approved' ? 'aprovado' : status === 'rejected' ? 'recusado' : 'banido'} com sucesso!`);
      loadPendingCommerces();
      setShowModal(false);
      setRejectionReason('');
      setActionType(null);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status. Tente novamente.');
    }
  };

  const openActionModal = (commerce: CommerceToApprove, type: 'reject' | 'ban') => {
    setSelectedCommerce(commerce);
    setActionType(type);
    setShowModal(true);
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { label: '⏳ Pendente', className: 'bg-yellow-100 text-yellow-800' },
      approved: { label: '✅ Aprovado', className: 'bg-green-100 text-green-800' },
      rejected: { label: '❌ Recusado', className: 'bg-red-100 text-red-800' },
      banned: { label: '🚫 Banido', className: 'bg-red-200 text-red-900' }
    };
    const c = config[status as keyof typeof config] || config.pending;
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.className}`}>{c.label}</span>;
  };

  if (loading) {
    return <div className="flex justify-center p-8">Carregando...</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Aprovação de Comércios</h1>
        <p className="text-gray-600">Gerencie os cadastros pendentes de aprovação</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Comércio</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contato</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {commerces.map((commerce) => (
              <tr key={commerce.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="font-medium text-gray-900">{commerce.name}</div>
                    <div className="text-sm text-gray-500">{commerce.description?.substring(0, 50)}</div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">{commerce.phone}</div>
                  <div className="text-sm text-gray-500">{commerce.email}</div>
                  <div className="text-sm text-gray-500">{commerce.address}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(commerce.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(commerce.approval_status)}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={() => setSelectedCommerce(commerce)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <Eye className="w-4 h-4 inline" /> Ver
                  </button>
                  {commerce.approval_status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(commerce.id, 'approved')}
                        className="text-green-600 hover:text-green-800 text-sm"
                      >
                        <CheckCircle className="w-4 h-4 inline" /> Aprovar
                      </button>
                      <button
                        onClick={() => openActionModal(commerce, 'reject')}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        <XCircle className="w-4 h-4 inline" /> Recusar
                      </button>
                    </>
                  )}
                  {commerce.approval_status === 'approved' && (
                    <button
                      onClick={() => openActionModal(commerce, 'ban')}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      <Ban className="w-4 h-4 inline" /> Banir
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de ação */}
      {showModal && selectedCommerce && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">
              {actionType === 'reject' ? 'Recusar Cadastro' : 'Banir Comércio'}
            </h3>
            <p className="text-gray-600 mb-4">
              {actionType === 'reject' 
                ? `Você está prestes a recusar o cadastro de "${selectedCommerce.name}"`
                : `Você está prestes a banir "${selectedCommerce.name}" do sistema`}
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Motivo da ação (opcional)"
              rows={4}
              className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (actionType === 'reject') {
                    updateStatus(selectedCommerce.id, 'rejected', rejectionReason);
                  } else {
                    updateStatus(selectedCommerce.id, 'banned', rejectionReason);
                  }
                }}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
              >
                Confirmar
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setRejectionReason('');
                }}
                className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalhes */}
      {selectedCommerce && !showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-900">{selectedCommerce.name}</h3>
              <button
                onClick={() => setSelectedCommerce(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              {selectedCommerce.logo_url && (
                <img src={selectedCommerce.logo_url} alt="Logo" className="w-24 h-24 object-cover rounded-lg" />
              )}
              <div>
                <h4 className="font-semibold text-gray-700">Descrição</h4>
                <p className="text-gray-600">{selectedCommerce.description || 'Sem descrição'}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Contato</h4>
                <p className="text-gray-600">📞 {selectedCommerce.phone}</p>
                <p className="text-gray-600">📧 {selectedCommerce.email}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Endereço</h4>
                <p className="text-gray-600">{selectedCommerce.address}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700">Status</h4>
                {getStatusBadge(selectedCommerce.approval_status)}
              </div>
              {selectedCommerce.rejection_reason && (
                <div className="bg-red-50 p-3 rounded-lg">
                  <h4 className="font-semibold text-red-800">Motivo da recusa</h4>
                  <p className="text-red-700">{selectedCommerce.rejection_reason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}