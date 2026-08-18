// components/modals/SaqueModal.tsx
import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Smartphone,
  Banknote,
  Receipt,
  Copy,
  Check,
  FileText,
  Clock
} from 'lucide-react';

interface SaqueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  amount: number;
  method: 'bank_transfer' | 'pix';
  pixKey?: string;
  bankInfo?: {
    bankCode: string;
    agency: string;
    accountNumber: string;
    accountType: string;
  };
  isLoading: boolean;
}

export function SaqueModal({
  isOpen,
  onClose,
  onConfirm,
  amount,
  method,
  pixKey,
  bankInfo,
  isLoading
}: SaqueModalProps) {
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [confirmStep, setConfirmStep] = useState<'confirm' | 'receipt'>('confirm');

  if (!isOpen) return null;

  const handleConfirm = async () => {
    await onConfirm();
    
    // Gerar comprovante após confirmação
    const receipt = {
      id: `SAQ-${Date.now()}`,
      date: new Date().toLocaleString('pt-BR'),
      amount: amount.toFixed(2),
      method: method === 'pix' ? 'PIX' : 'Transferência Bancária',
      destination: method === 'pix' ? pixKey : 
        `${bankInfo?.bankCode} | Ag: ${bankInfo?.agency} | CC: ${bankInfo?.accountNumber}`,
      status: 'pendente',
      estimatedDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')
    };
    setReceiptData(receipt);
    setConfirmStep('receipt');
    setShowReceipt(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setConfirmStep('confirm');
    setShowReceipt(false);
    setReceiptData(null);
    onClose();
  };

  const printReceipt = () => {
    const printContent = document.getElementById('receipt-content');
    const printWindow = window.open('', '_blank');
    if (printWindow && printContent) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Comprovante de Saque - ${receiptData?.id}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; }
              .receipt { max-width: 400px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; border-radius: 8px; }
              .header { text-align: center; border-bottom: 1px solid #eee; padding-bottom: 20px; margin-bottom: 20px; }
              .status { display: inline-block; padding: 4px 12px; background: #fef3c7; color: #92400e; border-radius: 20px; font-size: 12px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 12px; }
              .label { color: #666; }
              .value { font-weight: 500; }
              .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 12px; color: #999; }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay com animação */}
      <div 
        className="absolute inset-0 bg-black/50 transition-opacity duration-300 animate-in fade-in"
        onClick={handleClose}
      />
      
      {/* Modal com animação */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full transform transition-all duration-300 animate-in slide-in-from-bottom-4">
        
        {confirmStep === 'confirm' ? (
          // Tela de confirmação
          <>
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Confirmar Saque
              </h2>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-orange-50 rounded-lg p-4">
                <p className="text-sm text-orange-800 mb-2">Você está prestes a solicitar um saque de:</p>
                <p className="text-3xl font-bold text-orange-600">R$ {amount.toFixed(2)}</p>
              </div>

              <div className="border rounded-lg p-4 space-y-3">
                <h3 className="font-medium text-gray-700 flex items-center gap-2">
                  {method === 'pix' ? (
                    <Smartphone className="h-4 w-4 text-green-600" />
                  ) : (
                    <Banknote className="h-4 w-4 text-blue-600" />
                  )}
                  Destino do saque
                </h3>
                
                {method === 'pix' ? (
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-500 mb-1">Chave PIX</p>
                    <p className="font-mono text-sm">{pixKey}</p>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-500 mb-1">Dados bancários</p>
                    <p className="text-sm">
                      Banco: {bankInfo?.bankCode}<br />
                      Agência: {bankInfo?.agency}<br />
                      Conta: {bankInfo?.accountNumber} ({bankInfo?.accountType === 'checking' ? 'Corrente' : 'Poupança'})
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Status: Pendente</p>
                    <p className="mt-1">O saque ficará com status <strong>pendente</strong> até que o administrador aprove a solicitação.</p>
                    <p className="mt-1 text-xs">Após aprovação, o valor será creditado em até 2 dias úteis.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-4 border-t">
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirm}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Confirmar Saque
                  </>
                )}
              </button>
            </div>
          </>
        ) : (
          // Tela de comprovante
          <>
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-green-600" />
                Comprovante de Saque
              </h2>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6" id="receipt-content">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Solicitação enviada!</h3>
                <p className="text-sm text-gray-500 mt-1">Sua solicitação de saque foi registrada</p>
              </div>

              <div className="space-y-3 bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Protocolo:</span>
                  <span className="font-mono text-sm font-medium">{receiptData?.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Data/Hora:</span>
                  <span className="text-sm">{receiptData?.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Valor:</span>
                  <span className="font-bold text-lg text-gray-900">R$ {receiptData?.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Método:</span>
                  <span className="text-sm">{receiptData?.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Destino:</span>
                  <div className="text-sm text-right max-w-[200px] break-all">
                    {receiptData?.destination}
                    <button
                      onClick={() => copyToClipboard(receiptData?.destination)}
                      className="ml-2 text-orange-500 hover:text-orange-600 inline-flex"
                    >
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center border-t pt-3 mt-2">
                  <span className="text-gray-500">Status:</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    <Clock className="h-3 w-3 mr-1" />
                    Pendente
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Previsão:</span>
                  <span className="text-sm">{receiptData?.estimatedDate}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-800 text-center">
                  ⚠️ Este saque está pendente de aprovação pelo administrador.<br />
                  Você receberá uma notificação quando for aprovado.
                </p>
              </div>
            </div>

            <div className="flex gap-3 p-4 border-t">
              <button
                onClick={printReceipt}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="h-4 w-4" />
                Imprimir
              </button>
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Fechar
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-in-from-bottom-4 {
          from { transform: translateY(1rem); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-in {
          animation-duration: 0.3s;
          animation-fill-mode: both;
        }
        .fade-in {
          animation-name: fade-in;
        }
        .slide-in-from-bottom-4 {
          animation-name: slide-in-from-bottom-4;
        }
      `}</style>
    </div>
  );
}