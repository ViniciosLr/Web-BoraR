import React, { useState, useEffect } from 'react';

interface PriceInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export function PriceInput({ 
  value, 
  onChange, 
  placeholder = "0,00",
  required = false,
  className = ""
}: PriceInputProps) {
  const [displayValue, setDisplayValue] = useState('');

  // Formatar valor para exibição
  const formatToDisplay = (value: string) => {
    // Remove tudo que não é número
    let numbers = value.replace(/\D/g, '');
    
    if (!numbers) return '';
    
    // Converte para centavos
    let cents = parseInt(numbers, 10);
    
    // Divide por 100 para obter reais
    let reais = Math.floor(cents / 100);
    let centavos = cents % 100;
    
    // Formata com vírgula
    return `${reais},${centavos.toString().padStart(2, '0')}`;
  };

  // Converter valor para backend (ponto)
  const convertToBackend = (displayValue: string) => {
    if (!displayValue) return '0';
    // Remove vírgula e converte para número com ponto
    return displayValue.replace(',', '.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatToDisplay(rawValue);
    setDisplayValue(formatted);
    
    // Envia o valor no formato correto para o backend
    const backendValue = convertToBackend(formatted);
    onChange(backendValue);
  };

  // Atualizar display quando o valor externo mudar
  useEffect(() => {
    if (value && !isNaN(parseFloat(value))) {
      // Se veio como número (ex: 28.5), converte para formato brasileiro
      const numValue = parseFloat(value);
      const reais = Math.floor(numValue);
      const centavos = Math.round((numValue - reais) * 100);
      setDisplayValue(`${reais},${centavos.toString().padStart(2, '0')}`);
    } else if (value === '0' || value === '0.00') {
      setDisplayValue('0,00');
    } else if (!value) {
      setDisplayValue('');
    } else {
      // Se já veio formatado
      setDisplayValue(value);
    }
  }, [value]);

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
        R$
      </span>
      <input
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        className={`pl-8 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      />
    </div>
  );
}