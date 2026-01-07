
export enum ComandaStatus {
  NOVO = 'NOVO',
  EM_PREPARO = 'EM_PREPARO',
  A_CAMINHO = 'A_CAMINHO',
  ENTREGUE = 'ENTREGUE',
  FECHAMENTO_SOLICITADO = 'FECHAMENTO_SOLICITADO',
  PAGAMENTO_EM_CONFERENCIA = 'PAGAMENTO_EM_CONFERENCIA',
  PAGO = 'PAGO',
  CANCELADO = 'CANCELADO'
}

export enum ItemStatus {
  NOVO = 'NOVO',
  EM_PREPARO = 'EM_PREPARO',
  A_CAMINHO = 'A_CAMINHO',
  ENTREGUE = 'ENTREGUE',
  CANCELADO = 'CANCELADO'
}

export interface Config {
  [key: string]: string;
}

export interface Produto {
  produto_id: string;
  categoria: string;
  nome: string;
  descricao: string;
  preco: number;
  disponivel: string;
  ordem: number;
  tempo_preparo_min: number;
  imagem_url: string;
  observacoes?: string;
}

export interface Cliente {
  cliente_id_telefone: string;
  nome: string;
  codigo_acesso: string;
}

export interface ItemComanda {
  item_id: string;
  comanda_id: string;
  produto_id: string;
  produto_nome_snapshot: string;
  qtd: number;
  preco_unit_snapshot: number;
  total_item: number;
  observacao_item?: string;
  status_item: ItemStatus;
  criado_em: string;
}

export interface Comanda {
  comanda_id: string;
  barraca_id: string;
  cliente_id_telefone: string;
  guarda_sol_id: string;
  referencia: string;
  status: ComandaStatus;
  criado_em: string;
  fechado_em?: string;
  pago_em?: string;
  subtotal: number;
  taxa_servico: number;
  total: number;
  forma_pagamento?: string;
  observacoes?: string;
  token_curto: string;
  itens?: ItemComanda[];
}
