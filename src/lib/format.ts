import type { Produto } from './types';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const moeda = (v: number) => brl.format(v);

export function temPromo(p: Produto) {
  return typeof p.promo === 'number' && p.promo > 0 && p.promo < 100;
}

/** Preço com desconto aplicado (promo = percentual). */
export function precoFinal(p: Produto) {
  const valor = Number(p.valor) || 0;
  return temPromo(p) ? valor * (1 - (p.promo as number) / 100) : valor;
}

export function esgotado(p: Produto) {
  return (p.quantidade ?? 0) <= 0;
}

/** Agrupa a lista do carrinho (o backend repete o produto por unidade). */
export function agrupar(produtos: Produto[]) {
  const map = new Map<number, { produto: Produto; qtd: number }>();
  for (const p of produtos) {
    const item = map.get(p.id);
    if (item) item.qtd += 1;
    else map.set(p.id, { produto: p, qtd: 1 });
  }
  return [...map.values()];
}

export const total = (produtos: Produto[]) => produtos.reduce((s, p) => s + precoFinal(p), 0);

export const pedidoCurto = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;
