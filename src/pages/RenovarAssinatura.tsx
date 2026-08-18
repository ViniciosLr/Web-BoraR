import React from 'react';
import { CreditCard, ArrowLeft, Clock, ShieldAlert, Sparkles } from 'lucide-react';

export function RenovarAssinatura() {
  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      {/* Voltar */}
      <div className="mb-6">
        <a 
          href="/assinatura" 
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Minha Assinatura
        </a>
      </div>

      {/* Card Principal Em Breve */}
      <div className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-3xl shadow-2xl p-8 md:p-16 text-white text-center relative overflow-hidden">
        
        {/* Detalhe decorativo de fundo */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -left-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex p-4 bg-white/20 backdrop-blur-md rounded-2xl text-white mb-6 shadow-inner">
            <Clock className="w-12 h-12 animate-pulse" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Novidade a caminho
          </span>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 drop-shadow-md">
            EM BREVE
          </h1>

          <p className="text-lg md:text-xl text-orange-100 max-w-xl mx-auto mb-8 font-medium">
            Estamos preparando um novo portal de pagamentos e renovação automatizada muito mais rápido e seguro para o seu estabelecimento.
          </p>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-md mx-auto mb-8 text-sm text-orange-50">
            <div className="flex items-center justify-center gap-2 font-semibold mb-1">
              <ShieldAlert className="w-5 h-5 text-yellow-300" />
              Precisa renovar com urgência?
            </div>
            <p className="text-orange-100/90 text-xs">
              Entre em contato com o nosso suporte administrativo para regularizar a assinatura do seu comércio manualmente.
            </p>
          </div>

          <div>
            <a
              href="/assinatura"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 rounded-xl font-bold hover:bg-orange-50 transition-all transform hover:scale-105 shadow-xl"
            >
              <CreditCard className="w-5 h-5 text-orange-600" />
              Voltar para Minha Assinatura
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}