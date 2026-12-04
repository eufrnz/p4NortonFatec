# DROP CITY — app Expo

Frontend mobile (Expo Router) para o backend Spring em
https://github.com/eufrnz/EcommerceBackEnd/tree/main/backend.

## Rodar

1. Suba o backend (porta 8080) com o Postgres configurado no `application.yml` dele.
2. `npm install`
3. `npx expo start` → `w` para web, ou o QR code no Expo Go.

O app descobre o backend sozinho: usa o IP da máquina que roda o Metro (`http://<ip>:8080`),
`10.0.2.2` no emulador Android e `localhost` na web. Para forçar outro endereço:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080 npx expo start
```

O endereço em uso aparece no rodapé da aba **Conta**.

## Atividade: login e cadastro com a API da P3

- **Login** (`POST /api/cliente/login`, corpo `{ email, senha }`): se a API aceitar, o app vai para o
  Cadastro; se não, mostra "Usuário ou senha inválidos". A resposta pode ser `true`/`false`, o cliente
  ou `{ sucesso }`.
- **Cadastro** (`POST /api/cliente/`): grava os dados do formulário e mostra
  "Cadastro atualizado com sucesso". Também tenta `/api/cliente` sem a barra final, porque o
  Spring 6 não aceita a barra por padrão.
- Se a API não tiver essas rotas (404), o app usa as do EcommerceBackEnd (`GET /cliente` e
  `POST /cliente`).

## Telas → rotas do backend

| Tela | Rotas |
| --- | --- |
| Loja (busca + categorias) | `GET /produto`, `GET /produto/{nome}`, `GET /produto/produtoCategoria/{categoria}` |
| Produto | `POST /carrinho/{clienteId}/{carrinhoId}` |
| Carrinho | `GET /carrinho/{id}`, `POST /carrinho/...`, `DELETE /carrinho/{carrinhoId}/produto/{produtoId}`, `POST /pedido/{carrinhoId}` |
| Pedidos | `GET /cliente` (histórico), `DELETE /pedido/{pedidoId}` |
| Entrar / Criar conta | `GET /cliente` (login), `POST /cliente` |
| Conta | `PATCH /cliente/{id}`, `PATCH /cliente/alterarSenha/{id}`, `DELETE /cliente/{id}` |
| Gerenciar produtos | `POST /produto`, `PATCH /produto/{id}`, `DELETE /produto/{id}` |

## Limitações do backend

- Não há rota de login: o app busca o cliente em `GET /cliente` e compara e-mail e senha.
  A API devolve as senhas de todos os clientes, então isso serve só para a atividade.
- `DELETE /carrinho/{carrinhoId}/produto/{produtoId}` remove **todas** as unidades do produto,
  mas devolve só 1 ao estoque.
- `promo` é tratado como percentual de desconto no app. O e-mail do pedido soma o preço cheio.
- A sessão fica em memória: recarregar o app desloga.
