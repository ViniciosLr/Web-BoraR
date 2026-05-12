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