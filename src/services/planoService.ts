// /home/project/src/services/planoService.ts
import { supabase } from '../lib/supabase';

export interface Plano {
  id: string;
  nome: string;
  descricao: string | null;
  preco_mensal: number;
  preco_anual: number | null;
  beneficios: string[];
  cor: string;
  destaque: boolean;
  ativo: boolean;
  criado_em: Date;
  atualizado_em: Date;
}

export interface PlanoFormData {
  nome: string;
  descricao: string;
  preco_mensal: number;
  preco_anual?: number;
  beneficios: string[];
  cor: string;
  destaque: boolean;
  ativo: boolean;
}

export const planoService = {
  async getPlanosAtivos(): Promise<Plano[]> {
    try {
      const { data, error } = await supabase
        .from('planos')
        .select('*')
        .eq('ativo', true)
        .order('preco_mensal', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar planos ativos:', error);
      return [];
    }
  },

  async getAllPlanos(): Promise<Plano[]> {
    try {
      const { data, error } = await supabase
        .from('planos')
        .select('*')
        .order('criado_em', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar todos os planos:', error);
      return [];
    }
  },

  async criarPlano(plano: PlanoFormData): Promise<Plano> {
    const { data, error } = await supabase
      .from('planos')
      .insert([{
        nome: plano.nome,
        descricao: plano.descricao,
        preco_mensal: plano.preco_mensal,
        preco_anual: plano.preco_anual || null,
        beneficios: plano.beneficios,
        cor: plano.cor,
        destaque: plano.destaque,
        ativo: plano.ativo,
        atualizado_em: new Date()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async atualizarPlano(id: string, plano: Partial<PlanoFormData>): Promise<Plano> {
    const { data, error } = await supabase
      .from('planos')
      .update({
        ...plano,
        atualizado_em: new Date()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async togglePlanoAtivo(id: string, ativo: boolean): Promise<void> {
    const { error } = await supabase
      .from('planos')
      .update({ 
        ativo, 
        atualizado_em: new Date() 
      })
      .eq('id', id);

    if (error) throw error;
  },

  async excluirPlano(id: string): Promise<void> {
    const { error } = await supabase
      .from('planos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};

// Adicionar export padrão também
export default planoService;