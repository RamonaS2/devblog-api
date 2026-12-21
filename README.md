# DevBlog API

API REST para escrever rascunhos privados e publicar artigos por slug. O [contrato OpenAPI](openapi.json) descreve as dez operações, os parâmetros e as respostas.

## Serviço existente e limites

URL base: https://devblog-api-l6yd.onrender.com

O endereço não identifica a revisão em execução. A rota `/health` verifica a consulta de prontidão, não a integridade das migrações nem a capacidade de escrita. A integração local com MySQL não comprova conectividade nem configuração TLS no TiDB Cloud. O contrato OpenAPI é um arquivo do repositório, não uma interface interativa hospedada.

## Configuração de exemplo

Substitua os marcadores somente em ambiente local isolado. Não reutilize dados de produção nem use o mesmo banco para as duas URLs.

```dotenv
DATABASE_URL=mysql://<usuario>:<senha>@127.0.0.1:3306/<banco_local>
SHADOW_DATABASE_URL=mysql://<usuario>:<senha>@127.0.0.1:3306/<banco_auxiliar>
JWT_SECRET=<valor_aleatorio_exclusivo_do_ambiente>
PORT=3000
```

## Ambiente local isolado

Referência: Node.js 22.24.0, npm 10.9.9, Prisma 6.19.3 e MySQL 8.0.45. Use ambiente descartável sem credenciais reais. Os comandos descrevem as etapas dentro do executor.

1. Instale a árvore do lock com `npm ci --ignore-scripts --strict-peer-deps`. Disponibilize os motores oficiais do Prisma para a plataforma. A CLI pode precisar de rede na primeira execução.
2. Use `.env.example` como modelo. Defina `DATABASE_URL` para o banco local vazio e `SHADOW_DATABASE_URL` para outro banco descartável. A CLI exige as duas variáveis. Gere `JWT_SECRET` aleatoriamente para a sessão. A porta padrão é 3000. Não versione `.env`.
3. Execute `node_modules/.bin/prisma generate` e, somente no banco local vazio, `node_modules/.bin/prisma migrate deploy`.
4. Execute `npm run dev` ou `npm run build` seguido de `npm start`. Mantenha `generated/prisma` com a biblioteca nativa ao lado de `dist`. A compilação TypeScript não empacota essa biblioteca.

## Contrato e arquitetura

`src/app.ts` configura Express 5, Helmet, CORS e JSON. Os controladores validam os dados com Zod. Os serviços usam uma instância compartilhada do Prisma. O servidor encerra a conexão ao desligar. Há modelos de categorias, mas não há rotas para gerenciá-las.

- `POST /api/auth/register` recebe nome, e-mail e senha. `POST /api/auth/login` recebe e-mail e senha. Ambos retornam usuário e JWT válido por um dia, sem o hash bcrypt. Use `Authorization: Bearer <token>` nas rotas privadas.
- `GET /api/users/me` devolve o perfil. `GET /api/posts/mine` inclui rascunhos do autor. A identidade vem do token, não do corpo.
- `POST /api/posts` cria um rascunho por padrão. `PATCH` e `DELETE /api/posts/{id}` exigem autoria. Artigos de outro autor resultam em 404. Alterar o título pode mudar o endereço. Novos slugs evitam `mine`; registros antigos não são renomeados.
- `GET /api/posts` e `GET /api/posts/{slug}` mostram apenas publicações. As listas aceitam `page` e `limit` (padrões 1 e 10, máximo 100 por página).
- `GET /health` consulta o banco com `SELECT 1`. Retorna 200 ou 503. Não testa tabelas ou escrita.

Exemplo de corpo para criar um artigo com autenticação:

```json
{"title":"Primeiro artigo","content":"Texto de demonstração.","published":false}
```

Para consultar a primeira página no próprio ambiente: `curl 'http://127.0.0.1:3000/api/posts?page=1&limit=10'`. Uma lista vazia tem `posts: []` e `pagination.totalPages: 0`.

## Verificação

- `npm ls --all`, `npm test` (Vitest e Supertest), `node_modules/.bin/tsc --noEmit` e `npm run build`. O tsconfig exclui os testes. Não há script de lint.
- Integração: somente sem `.env`, com MySQL descartável em `127.0.0.1:3306`, base `synthetic` vazia já migrada e build gerado. Execute `NODE_ENV=test node integration/mysql.cjs`. O roteiro grava dados fictícios e exige descarte do banco ao final.
- O workflow de PR para `master` prepara um banco temporário no runner. Não publica a API. Para TiDB Cloud, confira o perfil Prisma do cluster, a validação TLS e o orçamento de conexões por instância antes de publicar.

Origem: [RamonaS2/devblog-api](https://github.com/RamonaS2/devblog-api). O histórico Git registra as contribuições. Licença indicada no manifesto: ISC.
