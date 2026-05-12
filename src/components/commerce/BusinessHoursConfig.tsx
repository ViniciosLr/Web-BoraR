import React, { useState } from 'react';
import { Clock, Save } from 'lucide-react';

interface BusinessHoursConfigProps {
  openingTime: string | null;
  closingTime: string | null;
  onSave: (opening: string | null, closing: string | null) => void;
}

export function BusinessHoursConfig({ openingTime, closingTime, onSave }: BusinessHoursConfigProps) {
  const [isAlwaysOpen, setIsAlwaysOpen] = useState(!openingTime && !closingTime);
  const [openTime, setOpenTime] = useState(openingTime || '09:00');
  const [closeTime, setCloseTime] = useState(closingTime || '18:00');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAlwaysOpen) {
      onSave(null, null);
    } else {
      onSave(openTime, closeTime);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">Horário de Funcionamento</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Configure o horário que seu estabelecimento está aberto para atendimento
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="font-medium text-gray-700">Sempre Aberto</label>
              <p className="text-sm text-gray-500">
                Marque se seu estabelecimento funciona 24 horas
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAlwaysOpen(!isAlwaysOpen)}
              className={`
                relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                ${isAlwaysOpen ? 'bg-blue-600' : 'bg-gray-200'}
              `}
            >
              <span
                className={`
                  inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                  ${isAlwaysOpen ? 'translate-x-6' : 'translate-x-1'}
                `}
              />
            </button>
          </div>

          {!isAlwaysOpen && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Horário de Abertura
                </label>
                <input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Horário de Fechamento
                </label>
                <input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
          )}
        </div>
        
        <div className="p-6 bg-gray-50 rounded-b-lg">
          <button
            type="submit"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            Salvar Horário
          </button>
        </div>
      </form>
    </div>
  );
}