import React, { useState } from 'react';
import { Award, Plus, Trash2, Upload, X } from 'lucide-react';

interface Certificate {
  id: string;
  title: string;
  description: string;
  image_url: string;
  issued_by: string;
  issued_date: string;
  expiry_date?: string;
}

interface CertificatesConfigProps {
  certificates: Certificate[];
  onAdd: (certificate: Omit<Certificate, 'id'>) => Promise<{ success: boolean; data?: Certificate; error?: string }>;
  onRemove: (id: string) => Promise<{ success: boolean }>;
}

export function CertificatesConfig({ certificates, onAdd, onRemove }: CertificatesConfigProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCertificate, setNewCertificate] = useState({
    title: '',
    description: '',
    image_url: '',
    issued_by: '',
    issued_date: '',
    expiry_date: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await onAdd(newCertificate);
    if (result.success) {
      setIsDialogOpen(false);
      setNewCertificate({
        title: '',
        description: '',
        image_url: '',
        issued_by: '',
        issued_date: '',
        expiry_date: '',
      });
    }
  };

  const handleRemove = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este certificado?')) {
      await onRemove(id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Certificados e Selos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Adicione certificados de qualidade, segurança e prêmios do seu estabelecimento
          </p>
        </div>
        <button
          onClick={() => setIsDialogOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Certificado
        </button>
      </div>
      
      <div className="p-6">
        {certificates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Nenhum certificado adicionado ainda</p>
            <p className="text-sm">Adicione certificados para aumentar a confiança dos clientes</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="border rounded-lg p-4 space-y-3 relative group">
                <button
                  onClick={() => handleRemove(cert.id)}
                  className="absolute top-2 right-2 p-1 bg-red-100 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                
                {cert.image_url && (
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    className="w-full h-32 object-contain mb-2"
                  />
                )}
                
                <div>
                  <h4 className="font-semibold text-gray-900">{cert.title}</h4>
                  <p className="text-sm text-gray-500">Emissor: {cert.issued_by}</p>
                  <p className="text-xs text-gray-500">
                    Emitido em: {new Date(cert.issued_date).toLocaleDateString('pt-BR')}
                  </p>
                  {cert.expiry_date && (
                    <p className="text-xs text-gray-500">
                      Válido até: {new Date(cert.expiry_date).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                  {cert.description && (
                    <p className="text-sm mt-2 text-gray-600">{cert.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Adicionar Certificado</h3>
                  <p className="text-sm text-gray-500">Preencha as informações do certificado ou selo</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título do Certificado *
                  </label>
                  <input
                    type="text"
                    value={newCertificate.title}
                    onChange={(e) => setNewCertificate(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Certificado de Segurança Alimentar"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emissor *
                  </label>
                  <input
                    type="text"
                    value={newCertificate.issued_by}
                    onChange={(e) => setNewCertificate(prev => ({ ...prev, issued_by: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: ANVISA, Prefeitura, ABRASEL"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Emissão *
                    </label>
                    <input
                      type="date"
                      value={newCertificate.issued_date}
                      onChange={(e) => setNewCertificate(prev => ({ ...prev, issued_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data de Validade
                    </label>
                    <input
                      type="date"
                      value={newCertificate.expiry_date}
                      onChange={(e) => setNewCertificate(prev => ({ ...prev, expiry_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={newCertificate.description}
                    onChange={(e) => setNewCertificate(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Descreva o que este certificado representa..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL da Imagem
                  </label>
                  <input
                    type="url"
                    value={newCertificate.image_url}
                    onChange={(e) => setNewCertificate(prev => ({ ...prev, image_url: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://exemplo.com/imagem.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Cole a URL da imagem do certificado
                  </p>
                </div>
              </div>
              
              <div className="p-6 bg-gray-50 rounded-b-lg flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Adicionar Certificado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}