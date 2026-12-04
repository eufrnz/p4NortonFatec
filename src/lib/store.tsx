import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { ApiError, carrinhoApi, clienteApi, pedidoApi, produtoApi, type LoginResposta } from './api';
import type { Carrinho, Cliente, ClienteInput, Pedido, Produto, ProdutoInput } from './types';

type Store = {
  cliente: Cliente | null;
  carrinho: Carrinho | null;
  pedidos: Pedido[];
  produtos: Produto[];

  login: (email: string, senha: string) => Promise<void>;
  cadastrar: (input: ClienteInput) => Promise<void>;
  logout: () => void;
  recarregarConta: () => Promise<void>;
  atualizarConta: (input: Partial<ClienteInput>) => Promise<void>;
  alterarSenha: (senha: string) => Promise<void>;
  excluirConta: () => Promise<void>;

  recarregarProdutos: () => Promise<Produto[]>;
  salvarProduto: (input: ProdutoInput, id?: number) => Promise<Produto>;
  excluirProduto: (id: number) => Promise<void>;

  recarregarCarrinho: () => Promise<void>;
  adicionar: (produtoId: number) => Promise<void>;
  remover: (produtoId: number) => Promise<void>;
  finalizar: () => Promise<Pedido>;
  cancelarPedido: (id: string) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}

const mesmoEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const USUARIO_INVALIDO = 'Usuário ou senha inválidos';
export const CADASTRO_OK = 'Cadastro atualizado com sucesso';

/** Interpreta a resposta de POST /api/cliente/login: cliente, true/false, "true" ou { sucesso | ok }. */
function loginAceito(r: LoginResposta): boolean {
  if (typeof r === 'boolean') return r;
  if (typeof r === 'string') return (r as string).trim().toLowerCase() === 'true';
  if (!r) return false;
  if ('id' in r) return true;
  if ('cliente' in r && r.cliente) return true;
  if ('sucesso' in r) return !!r.sucesso;
  if ('ok' in r) return !!r.ok;
  return false;
}

function clienteDaResposta(r: LoginResposta): Cliente | null {
  if (!r || typeof r !== 'object') return null;
  const c = 'id' in r ? r : 'cliente' in r ? r.cliente : null;
  if (!c) return null;
  return { ...c, cesta: c.cesta ?? { id: '', produtos: [] }, pedido: c.pedido ?? [] };
}

/** Sessão mínima quando a API só responde "true" e não lista clientes. */
function clienteMinimo(email: string, senha: string): Cliente {
  return { id: 0, nome: email.split('@')[0], email, senha, telefone: '', logradouro: '', cesta: { id: '', produtos: [] }, pedido: [] };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [carrinho, setCarrinho] = useState<Carrinho | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);

  const entrar = useCallback((c: Cliente) => {
    setCliente(c);
    setCarrinho(c.cesta?.id ? c.cesta : null);
  }, []);

  const buscarCliente = useCallback(async (pred: (c: Cliente) => boolean) => {
    const todos = await clienteApi.listar();
    return todos.find(pred) ?? null;
  }, []);

  const login = useCallback(
    async (email: string, senha: string) => {
      const invalido = () => new ApiError(USUARIO_INVALIDO, 401);
      const confere = (x: Cliente) => mesmoEmail(x.email, email) && x.senha === senha;

      // 1. POST /api/cliente/login (API da P3)
      let resp: LoginResposta | undefined;
      try {
        resp = await clienteApi.login(email, senha);
      } catch (e) {
        if (e instanceof ApiError && [400, 401, 403].includes(e.status)) throw invalido();
        if (!(e instanceof ApiError && (e.status === 404 || e.status === 405))) throw e;
      }

      if (resp !== undefined) {
        if (!loginAceito(resp)) throw invalido();
        const c = clienteDaResposta(resp) ?? (await buscarCliente(confere).catch(() => null)) ?? clienteMinimo(email, senha);
        entrar(c);
        return;
      }

      // 2. API sem rota de login (EcommerceBackEnd): confere pela lista de clientes.
      const c = await buscarCliente(confere).catch((e) => {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      });
      if (!c) throw invalido();
      entrar(c);
    },
    [buscarCliente, entrar],
  );

  // POST /api/cliente/ (ou /cliente). Não troca a sessão de quem já está logado.
  const cadastrar = useCallback(
    async (input: ClienteInput) => {
      const existe = await buscarCliente((x) => mesmoEmail(x.email, input.email)).catch(() => null);
      if (existe) throw new ApiError('Já existe uma conta com esse e-mail.', 409);
      let criado: Cliente | null;
      try {
        criado = await clienteApi.criar(input);
      } catch (e) {
        // O EcommerceBackEnd salva o cliente antes de enviar o e-mail de boas-vindas;
        // se o SMTP falhar ele responde 500, mas a conta já existe.
        criado = await buscarCliente((x) => mesmoEmail(x.email, input.email) && x.senha === input.senha).catch(() => null);
        if (!criado) throw e;
      }
      if (!cliente && criado && typeof criado === 'object' && 'id' in criado) entrar(criado);
    },
    [cliente, buscarCliente, entrar],
  );

  const logout = useCallback(() => {
    setCliente(null);
    setCarrinho(null);
  }, []);

  const recarregarConta = useCallback(async () => {
    if (!cliente) return;
    const c = await buscarCliente((x) => x.id === cliente.id);
    if (c) entrar(c);
    else logout();
  }, [cliente, buscarCliente, entrar, logout]);

  const atualizarConta = useCallback(
    async (input: Partial<ClienteInput>) => {
      if (!cliente) return;
      try {
        await clienteApi.atualizar(cliente.id, input);
      } catch (e) {
        // Mesmo caso do cadastro: dados salvos, e-mail de aviso falhou.
        const c = await buscarCliente((x) => x.id === cliente.id);
        if (!c || (input.email && !mesmoEmail(c.email, input.email))) throw e;
      }
      await recarregarConta();
    },
    [cliente, buscarCliente, recarregarConta],
  );

  const alterarSenha = useCallback(
    async (senha: string) => {
      if (!cliente) return;
      try {
        await clienteApi.alterarSenha(cliente.id, senha);
      } catch (e) {
        const c = await buscarCliente((x) => x.id === cliente.id);
        if (c?.senha !== senha) throw e;
      }
      await recarregarConta();
    },
    [cliente, buscarCliente, recarregarConta],
  );

  const excluirConta = useCallback(async () => {
    if (!cliente) return;
    await clienteApi.excluir(cliente.id);
    logout();
  }, [cliente, logout]);

  const recarregarProdutos = useCallback(async () => {
    const lista = await produtoApi.listar();
    setProdutos(lista);
    return lista;
  }, []);

  const salvarProduto = useCallback(
    async (input: ProdutoInput, id?: number) => {
      const p = id ? await produtoApi.atualizar(id, input) : await produtoApi.criar(input);
      await recarregarProdutos();
      return p;
    },
    [recarregarProdutos],
  );

  const excluirProduto = useCallback(
    async (id: number) => {
      await produtoApi.excluir(id);
      await recarregarProdutos();
    },
    [recarregarProdutos],
  );

  const carrinhoId = carrinho?.id;

  const recarregarCarrinho = useCallback(async () => {
    if (!carrinhoId) return;
    setCarrinho(await carrinhoApi.buscar(carrinhoId));
  }, [carrinhoId]);

  // Estoque muda ao adicionar/remover: atualiza o catálogo junto.
  const sincronizarEstoque = useCallback((afetado: number, delta: number) => {
    setProdutos((lista) =>
      lista.map((p) => (p.id === afetado ? { ...p, quantidade: Math.max(0, (p.quantidade ?? 0) + delta) } : p)),
    );
  }, []);

  const adicionar = useCallback(
    async (produtoId: number) => {
      if (!cliente || !carrinhoId) throw new ApiError('Entre na sua conta para comprar.', 401);
      setCarrinho(await carrinhoApi.adicionar(cliente.id, carrinhoId, [produtoId]));
      sincronizarEstoque(produtoId, -1);
    },
    [cliente, carrinhoId, sincronizarEstoque],
  );

  const remover = useCallback(
    async (produtoId: number) => {
      if (!carrinhoId) return;
      setCarrinho(await carrinhoApi.remover(carrinhoId, produtoId));
      // O backend remove todas as unidades do produto mas devolve só 1 ao estoque:
      // recarrega o catálogo para mostrar o valor real.
      recarregarProdutos().catch(() => {});
    },
    [carrinhoId, recarregarProdutos],
  );

  const finalizar = useCallback(async () => {
    if (!carrinhoId) throw new ApiError('Carrinho indisponível.', 400);
    const pedido = await pedidoApi.fazer(carrinhoId);
    await recarregarConta();
    return pedido;
  }, [carrinhoId, recarregarConta]);

  const cancelarPedido = useCallback(
    async (id: string) => {
      await pedidoApi.excluir(id);
      await recarregarConta();
    },
    [recarregarConta],
  );

  const value = useMemo<Store>(
    () => ({
      cliente,
      carrinho,
      pedidos: cliente?.pedido ?? [],
      produtos,
      login,
      cadastrar,
      logout,
      recarregarConta,
      atualizarConta,
      alterarSenha,
      excluirConta,
      recarregarProdutos,
      salvarProduto,
      excluirProduto,
      recarregarCarrinho,
      adicionar,
      remover,
      finalizar,
      cancelarPedido,
    }),
    [
      cliente, carrinho, produtos, login, cadastrar, logout, recarregarConta, atualizarConta, alterarSenha,
      excluirConta, recarregarProdutos, salvarProduto, excluirProduto, recarregarCarrinho, adicionar, remover,
      finalizar, cancelarPedido,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
