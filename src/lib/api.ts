import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { Carrinho, Cliente, ClienteInput, Pedido, Produto, ProdutoInput } from './types';

/**
 * URL do backend Spring.
 * 1. EXPO_PUBLIC_API_URL (ex.: http://192.168.0.10:8080) tem prioridade.
 * 2. Senão, usa o IP da máquina que roda o Metro (funciona no Expo Go em celular físico).
 * 3. Emulador Android sem Metro remoto: 10.0.2.2. Web/iOS simulator: localhost.
 */
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:8080`;
  if (Platform.OS === 'android') return 'http://10.0.2.2:8080';
  return 'http://localhost:8080';
}

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError(`Sem conexão com o servidor (${API_URL}).`, 0);
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    const serverMsg = body && typeof body === 'object' ? (body as { message?: unknown }).message : undefined;
    const msg =
      (typeof serverMsg === 'string' && serverMsg) ||
      (res.status === 404 ? 'Não encontrado.' : res.status >= 500 ? 'O servidor não conseguiu concluir.' : 'Requisição inválida.');
    throw new ApiError(msg, res.status);
  }
  return body as T;
}

const json = (data: unknown) => JSON.stringify(data);
const seg = (v: string | number) => encodeURIComponent(String(v));

/** Rota inexistente nesta API (Spring responde 404/405): vale tentar o próximo caminho. */
const rotaAusente = (e: unknown) => e instanceof ApiError && (e.status === 404 || e.status === 405);

/** Tenta cada caminho em ordem; só passa ao próximo se a rota não existir. */
async function tentar<T>(caminhos: string[], init?: RequestInit): Promise<T> {
  let ultimo: unknown;
  for (const c of caminhos) {
    try {
      return await request<T>(c, init);
    } catch (e) {
      if (!rotaAusente(e)) throw e;
      ultimo = e;
    }
  }
  throw ultimo;
}

/** Resposta do login da API P3: pode vir o cliente, true/false ou { sucesso }. */
export type LoginResposta = Cliente | boolean | { sucesso?: boolean; ok?: boolean; cliente?: Cliente } | null;

// ───────────── /cliente ─────────────
// A atividade pede POST /api/cliente/login e POST /api/cliente/ (API da P3).
// O backend EcommerceBackEnd só expõe /cliente; nesse caso o app usa essas rotas.
export const clienteApi = {
  listar: () => tentar<Cliente[]>(['/cliente', '/api/cliente']),
  /** POST /api/cliente/login. Lança ApiError 404 se a API não tiver essa rota. */
  login: (email: string, senha: string) =>
    request<LoginResposta>('/api/cliente/login', { method: 'POST', body: json({ email, senha }) }),
  criar: (input: ClienteInput) =>
    // Spring 6 não casa barra final por padrão, então tenta com e sem.
    tentar<Cliente>(['/api/cliente/', '/api/cliente', '/cliente'], { method: 'POST', body: json(input) }),
  atualizar: (id: number, input: Partial<ClienteInput>) =>
    request<Cliente>(`/cliente/${seg(id)}`, { method: 'PATCH', body: json(input) }),
  excluir: (id: number) => request<void>(`/cliente/${seg(id)}`, { method: 'DELETE' }),
  alterarSenha: (id: number, senha: string) =>
    request<string>(`/cliente/alterarSenha/${seg(id)}`, { method: 'PATCH', body: json({ senha }) }),
};

// ───────────── /produto ─────────────
export const produtoApi = {
  listar: () => request<Produto[]>('/produto'),
  buscarPorNome: (nome: string) => request<Produto[]>(`/produto/${seg(nome)}`),
  listarPorCategoria: (categoria: string) => request<Produto[]>(`/produto/produtoCategoria/${seg(categoria)}`),
  criar: (input: ProdutoInput) => request<Produto>('/produto', { method: 'POST', body: json(input) }),
  atualizar: (id: number, input: Partial<ProdutoInput>) =>
    request<Produto>(`/produto/${seg(id)}`, { method: 'PATCH', body: json(input) }),
  excluir: (id: number) => request<void>(`/produto/${seg(id)}`, { method: 'DELETE' }),
};

// ───────────── /carrinho ─────────────
export const carrinhoApi = {
  buscar: (carrinhoId: string) => request<Carrinho>(`/carrinho/${seg(carrinhoId)}`),
  adicionar: (clienteId: number, carrinhoId: string, produtoIds: number[]) =>
    request<Carrinho>(`/carrinho/${seg(clienteId)}/${seg(carrinhoId)}`, {
      method: 'POST',
      body: json({ produtoId: produtoIds }),
    }),
  remover: (carrinhoId: string, produtoId: number) =>
    request<Carrinho>(`/carrinho/${seg(carrinhoId)}/produto/${seg(produtoId)}`, { method: 'DELETE' }),
};

// ───────────── /pedido ─────────────
export const pedidoApi = {
  fazer: (carrinhoId: string) => request<Pedido>(`/pedido/${seg(carrinhoId)}`, { method: 'POST' }),
  excluir: (pedidoId: string) => request<void>(`/pedido/${seg(pedidoId)}`, { method: 'DELETE' }),
};

export function mensagemDeErro(e: unknown) {
  return e instanceof Error ? e.message : 'Algo deu errado.';
}
