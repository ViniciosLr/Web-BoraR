import React from 'react';
import { Link } from 'react-router-dom';
import { Store, LogIn, UserPlus, Info, Activity, Sparkles } from 'lucide-react';
import logo from '../../assets/logo.png';

export function PublicHeader() {
  const [imageError, setImageError] = React.useState(false);

  return (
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
            <span className="text-xl font-bold">
              <span className="text-orange-500">BORA</span>
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                RANGAR
              </span>
            </span>
          </Link>

          {/* Links de navegação central */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/sobre"
              className="text-gray-700 hover:text-orange-600 transition-colors flex items-center gap-2"
            >
              <Info className="w-4 h-4" />
              Sobre Nós
            </Link>
            <Link
              to="/planos"
              className="text-gray-700 hover:text-orange-600 transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Planos
            </Link>
            <Link
              to="/status"
              className="text-gray-700 hover:text-orange-600 transition-colors flex items-center gap-2"
            >
              <Activity className="w-4 h-4" />
              Status do Sistema
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-orange-600 transition-colors"
            >
              <LogIn className="w-5 h-5" />
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <UserPlus className="w-5 h-5" />
              Cadastrar
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}