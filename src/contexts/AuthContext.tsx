import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  checkUserRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const initialCheckDone = useRef(false);

  const checkUserRole = async () => {
    if (!isMountedRef.current) return;

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('Erro na sessão:', sessionError);
        if (isMountedRef.current) setUser(null);
        return;
      }

      if (!session?.user) {
        if (isMountedRef.current) setUser(null);
        return;
      }

      const authUser = session.user;

      // Buscar perfil do usuário
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profileError) {
        console.error('Erro ao buscar perfil:', profileError);
        if (isMountedRef.current) setUser(null);
        return;
      }

      // Se não tem perfil, criar um padrão como 'comerciante'
      if (!profile) {
        const { data: newProfile, error: insertError } = await supabase
          .from('user_profiles')
          .insert({
            id: authUser.id,
            role: 'comerciante',
            is_active: true
          })
          .select()
          .single();

        if (insertError) {
          console.error('Erro ao criar perfil:', insertError);
          if (isMountedRef.current) setUser(null);
          return;
        }

        const userData: User = {
          id: authUser.id,
          email: authUser.email!,
          role: newProfile.role as User['role'],
        };
        if (isMountedRef.current) setUser(userData);
        return;
      }

      // Verificar se o role é válido para o sistema comerciante
      const validRoles = ['admin', 'comerciante'];
      if (!validRoles.includes(profile.role)) {
        console.error('Role não autorizado para o sistema comerciante:', profile.role);
        if (isMountedRef.current) setUser(null);
        return;
      }
      
      const userData: User = {
        id: authUser.id,
        email: authUser.email!,
        role: profile.role as User['role'],
      };
      if (isMountedRef.current) setUser(userData);
      
    } catch (error) {
      console.error('Erro ao verificar usuário:', error);
      if (isMountedRef.current) setUser(null);
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    
    // Evita executar duas vezes no React Strict Mode
    if (initialCheckDone.current) return;
    initialCheckDone.current = true;

    const initializeAuth = async () => {
      try {
        setLoading(true);
        await checkUserRole();
      } catch (error) {
        console.error('Erro na inicialização:', error);
        if (isMountedRef.current) {
          setUser(null);
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listener para mudanças de autenticação - CORRIGIDO
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMountedRef.current) return;

        console.log('Auth state change:', event);
        
        // CORREÇÃO: Removeu os setLoading daqui para evitar race condition
        if (event === 'SIGNED_IN') {
          await checkUserRole();
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setLoading(false);
        }
      }
    );

    return () => {
      isMountedRef.current = false;
      subscription.unsubscribe();
    };
  }, []); // ← DEPENDÊNCIA VAZIA - CRUCIAL!

  // signIn CORRIGIDO
  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      // CORREÇÃO: Atualiza usuário imediatamente após o login
      if (data.user) {
        await checkUserRole();
      }
      
      return {};
      
    } catch (error) {
      console.error('Erro no login:', error);
      return { error: 'Erro inesperado no login' };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Erro no logout:', error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    signIn,
    signOut,
    checkUserRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}