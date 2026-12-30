# PayFlow Store

Loja virtual demonstrativa com checkout, API REST e acompanhamento de pedidos e pagamentos. O projeto demonstra um fluxo ponta a ponta, com responsabilidades separadas entre frontend, backend, banco de dados e provedor de pagamento.

> **Situação do gateway:** o projeto está configurado inicialmente com um provedor **mock**. A simulação cria uma transação pendente, não cobra valores e não deve ser apresentada como integração real. A Pagsmile será integrada após validar a documentação aplicável e obter credenciais de sandbox. Não há credenciais privadas no repositório.

## Tecnologias

- React 18 + Vite
- Node.js + Express
- PostgreSQL 17 no Neon (região São Paulo) ou PostgreSQL local
- pg, Zod, Helmet e CORS
- OpenAPI 3.0
- Node.js Test Runner

## Arquitetura

```text
Navegador (React/Vite)
        |
        | HTTP / JSON
        v
API Express
  |-- validação (Zod)
  |-- regras de pedidos
  |-- adaptador de pagamento
  |
  v
PostgreSQL
```

O navegador não define o preço final nem aprova transações. O backend consulta o preço cadastrado no banco, cria o pedido e registra a tentativa de pagamento. O status permanece pendente no modo mock. A confirmação de pagamentos reais deverá ocorrer somente por resposta autenticada da gateway ou webhook validado.

## Requisitos

- Node.js 20 ou superior
- npm
- PostgreSQL 14 ou superior, ou projeto Neon
- Git

## Configuração

1. Clone o repositório:

   ```bash
   git clone https://github.com/xpBrum/payflow-store.git
   cd payflow-store
   ```

2. Instale as dependências:

   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

3. Configure as variáveis:

   ```bash
   cp .env.example backend/.env
   ```

   No Windows PowerShell:

   ```powershell
   Copy-Item .env.example backend/.env
   ```

4. Edite `backend/.env` e configure `DATABASE_URL`. Nunca publique esse arquivo.

5. Execute o schema SQL no banco:

   ```bash
   psql "$DATABASE_URL" -f backend/sql/schema.sql
   ```

   O projeto Neon `payflow-store` já foi provisionado em São Paulo e o schema inicial foi aplicado no banco `payflow_store`. As tabelas `products`, `orders` e `payments` e o produto demonstrativo foram verificados. Para executar localmente, copie a connection string do Neon para `DATABASE_URL` em `backend/.env`; não a compartilhe nem a publique no GitHub. Se estiver configurando um banco novo, também é possível executar `backend/sql/schema.sql` no editor SQL do Neon.

## Executar localmente

Terminal 1 — API:

```bash
npm run dev
```

Terminal 2 — frontend:

```bash
npm run dev:frontend
```

Acesse http://localhost:5173. A API estará em http://localhost:3001.

Para apontar o frontend para outra URL de API, configure `VITE_API_URL` no ambiente do frontend (por exemplo, `frontend/.env.local`). Essa variável é pública e não pode conter segredos.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| PORT | Porta HTTP da API |
| NODE_ENV | Ambiente de execução |
| FRONTEND_URL | Origem permitida pelo CORS |
| DATABASE_URL | String privada de conexão PostgreSQL |
| PAYMENT_PROVIDER | `mock` enquanto não houver gateway ativa |
| PAGSMILE_BASE_URL | URL oficial de sandbox, quando habilitada |
| PAGSMILE_MERCHANT_ID | Identificador privado da conta sandbox |
| PAGSMILE_SECRET_KEY | Segredo privado da integração |
| PAGSMILE_WEBHOOK_SECRET | Segredo de validação de webhook |

As variáveis Pagsmile estão reservadas para a futura integração e não são lidas pelo adaptador mock. Não use credenciais de produção em desenvolvimento.

## Fluxo de checkout

1. Frontend consulta `GET /api/products`.
2. Cliente informa nome e e-mail.
3. Frontend envia `POST /api/orders` com o ID do produto e dados do cliente.
4. Backend valida o payload e busca o preço no banco de dados.
5. Backend persiste o pedido com status `pending`.
6. Frontend solicita `POST /api/orders/{id}/payment`.
7. Adaptador mock registra uma transação pendente e informa que nenhuma cobrança ocorreu.
8. O pedido pode ser consultado por `GET /api/orders/{id}`.

## API

A especificação OpenAPI está em [docs/openapi.yaml](docs/openapi.yaml).

### Exemplos

Verificar API e conexão com o banco:

```bash
curl http://localhost:3001/api/health
```

A resposta deve indicar `"database":"connected"`.

Listar produtos:

```bash
curl http://localhost:3001/api/products
```

Criar pedido (substitua o UUID pelo ID retornado na listagem):

```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":"UUID_DO_PRODUTO","customer":{"name":"Ana Silva","email":"ana@example.com"}}'
```

Iniciar pagamento:

```bash
curl -X POST http://localhost:3001/api/orders/UUID_DO_PEDIDO/payment
```

Consultar pedido:

```bash
curl http://localhost:3001/api/orders/UUID_DO_PEDIDO
```

## Testes

```bash
npm test
```

Os testes atuais verificam o adaptador de pagamento simulado e garantem que um provedor ainda não implementado falhe de forma explícita.

## Segurança e limitações atuais

- Helmet habilita cabeçalhos HTTP de segurança.
- CORS restringe a origem do frontend configurada.
- Zod valida dados recebidos pela API.
- Consultas SQL usam parâmetros, reduzindo risco de SQL injection.
- O backend usa preço do banco, não valor enviado pelo navegador.
- Nenhum dado de cartão é coletado ou armazenado.
- Não há autenticação de cliente, rate limiting, idempotência ou webhook implementados nesta etapa.
- A consulta de pedido ainda deve receber controle de acesso antes de uso com dados pessoais em produção.
- O mock não aprova pagamentos e não realiza cobranças.

## Uso de inteligência artificial

IA pode ser utilizada como apoio ao planejamento técnico, estruturação inicial, revisão de código, identificação de riscos e elaboração de documentação e testes. O código e as decisões devem ser revisados e validados pelo responsável pelo projeto.

## Deploy

Ainda não há links de frontend ou API publicados. O deploy será documentado após configuração e validação dos serviços de hospedagem e banco de dados.
