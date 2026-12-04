// Espelha os models/DTOs do backend Spring (com.fatec.norton.atv)

export type Produto = {
  id: number;
  nome: string;
  imageUrl: string | null;
  descricao: string | null;
  valor: number;
  /** Percentual de desconto (0–99). 0/null = sem promoção. */
  promo: number | null;
  /** Estoque disponível. O backend decrementa ao adicionar no carrinho. */
  quantidade: number | null;
  categoria: string | null;
};

export type ProdutoInput = Omit<Produto, 'id'>;

export type Carrinho = {
  id: string;
  produtos: Produto[];
};

export type Pedido = {
  id: string;
  carrinho: Carrinho;
  produtos: Produto[];
};

export type Cliente = {
  id: number;
  nome: string;
  senha: string;
  email: string;
  telefone: string;
  logradouro: string;
  cesta: Carrinho;
  pedido: Pedido[];
};

export type ClienteInput = {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
  logradouro: string;
};
