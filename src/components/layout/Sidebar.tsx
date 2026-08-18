import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  ShoppingBag,
  Package,
  Users,
  Settings,
  LogOut,
  Store,
  X,
  Headphones,
  DollarSign,
  CreditCard,
  PieChart,
  Ticket, // Adicionado ícone para cupons
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import logo from '../../assets/logo.png';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [commerceName, setCommerceName] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCommerceName() {
      if (!user || user.role !== 'comerciante') return;

      const { data, error } = await supabase
        .from('commerces')
        .select('name')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Erro ao buscar nome do comércio:', error);
        setCommerceName(null);
      } else {
        setCommerceName(data?.name || null);
      }
    }

    fetchCommerceName();
  }, [user]);

  useEffect(() => {
    if (isOpen && window.innerWidth < 768) {
      onClose();
    }
  }, [location.pathname, isOpen, onClose]);

  useEffect(() => {
    if (isOpen && window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const navigationItems = [
    // Rotas Comuns (Admin e Comerciante)
    { path: '/app', icon: Home, label: 'Dashboard', roles: ['admin', 'comerciante'] },
    { path: '/app/pedidos', icon: ShoppingBag, label: 'Pedidos', roles: ['admin', 'comerciante'] },
    { path: '/app/configuracoes', icon: Settings, label: 'Configurações', roles: ['admin', 'comerciante'] },
    
    // Rotas exclusivas do Comerciante
    { path: '/app/produtos', icon: Package, label: 'Produtos', roles: ['comerciante'] },
    { path: '/app/repasse', icon: DollarSign, label: 'Saques', roles: ['comerciante'] },
    { path: '/app/minha-assinatura', icon: CreditCard, label: 'Minha Assinatura', roles: ['comerciante'] },
    { path: '/app/cupons', icon: Ticket, label: 'Cupons', roles: ['comerciante'] }, // NOVA ROTA
    
    // Rotas exclusivas do Admin
    { path: '/admin/dashboard', icon: PieChart, label: 'Dashboard Admin', roles: ['admin'] },
    { path: '/admin/planos-comercios', icon: CreditCard, label: 'Planos e Comércios', roles: ['admin'] },
    { path: '/admin/comercios', icon: Store, label: 'Comércios', roles: ['admin'] },
    { path: '/admin/usuarios', icon: Users, label: 'Usuários', roles: ['admin'] },
    { path: '/admin/suporte', icon: Headphones, label: 'Suporte', roles: ['admin'] },
    { path: '/admin/pedidos', icon: ShoppingBag, label: 'Todos Pedidos', roles: ['admin'] },
    { path: '/admin/cupons', icon: Ticket, label: 'Cupons', roles: ['admin'] }, // NOVA ROTA
  ];

  const filteredItems = navigationItems.filter(item => 
    item.roles.includes(user?.role || '')
  );

  // Componente do Logo com a imagem
  const Logo = () => (
    <div className="flex items-center space-x-2">
      <img 
        src={logo}
        alt="BORANGAR"
        className="h-8 w-8 object-contain rounded-lg"
      />
      <span className="text-lg font-bold">
        <span className="text-orange-500">BORA</span>
        <span className="text-red-500">RANGAR</span>
      </span>
    </div>
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-50 
          transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0 lg:z-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <Logo />
          
          <button
            onClick={onClose}
            className="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => {
                if (window.innerWidth < 768) {
                  onClose();
                }
              }}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <item.icon className={`h-5 w-5 mr-3 flex-shrink-0 ${
                location.pathname === item.path ? 'text-orange-600' : 'text-gray-500'
              }`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <div className="bg-gray-50 rounded-lg p-3 mb-3">
            <p className="text-xs text-gray-500">Logado como:</p>
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.role === 'comerciante' ? (
                commerceName ? commerceName : 'Carregando...'
              ) : (
                user?.email
              )}
            </p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-orange-100 text-orange-800 rounded-full capitalize">
              {user?.role}
            </span>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5 mr-3 flex-shrink-0" />
            <span>Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
}