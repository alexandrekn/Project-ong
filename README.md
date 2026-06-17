# PetConecta MVP

Projeto **PetConecta** em **React + Node.js/Express + PostgreSQL local**, com site público, área logada, banco de dados funcional e monitoramento do backend com OpenTelemetry.

## O que esta versão entrega

- Frontend em React + Vite.
- Backend em Node.js + Express.
- Banco local em PostgreSQL.
- Cadastro e login com senha protegida por hash `scrypt`.
- Autenticação via JWT emitido pelo backend.
- CRUD base de pets/cachorros, ONGs, campanhas, parceiros, doações, adoções, favoritos, fórum, mensagens, notificações e voluntariado.
- Site público separado da área logada.
- Home pública com campanha principal de adoção.
- Páginas públicas separadas para campanhas, ONGs, animais, doações, parceiros e comunidade.
- Área logada separada em `/app`.
- Monitoramento técnico no backend com OpenTelemetry, pronto para exportar traces e métricas para Datadog via OTLP.
- Logs de negócio no PostgreSQL para eventos importantes, como login, cadastro de animal, solicitação de adoção, mensagens e doações.
- Upload local de arquivos em `backend/uploads`.

## Estrutura

```txt
petconecta/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── bootstrap.js
│   │   │   └── pool.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── observability.js
│   │   ├── observability/
│   │   │   └── otel.js
│   │   ├── routes/
│   │   ├── scripts/
│   │   │   └── setupDatabase.js
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   └── .env.example
│
├── frontend/
│   ├── src/
│   └── .env.example
│
├── database/
│   ├── create_database.sql
│   ├── schema.sql
│   ├── seed.sql
│   ├── reset.sql
│   └── migrations/
│       └── 001_business_observability.sql
│
├── docs/
│   └── OBSERVABILIDADE.md
├── docker-compose.yml
└── package.json
```

## Como rodar com Docker, mesmo sem PostgreSQL instalado

### 1. Subir o PostgreSQL

Na raiz do projeto:

```bash
docker compose up -d
```

Isso cria um PostgreSQL local com:

```txt
host: localhost
porta: 5432
banco: petconecta
usuário: postgres
senha: postgres
```

Se o banco não aparecer no pgAdmin, provavelmente você está olhando outro servidor Postgres. O banco do projeto está dentro do container `petconecta-postgres`.

Para verificar no Docker:

```bash
docker ps
```

Para listar os bancos dentro do container:

```bash
docker exec -it petconecta-postgres psql -U postgres -d petconecta -c "\l"
```

## Configurar `.env`

Na raiz do projeto, no PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

O `backend/.env` deve ter:

```env
PORT=3333
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgres://postgres:postgres@localhost:5432/petconecta
JWT_SECRET=troque-essa-chave-em-producao
JWT_EXPIRES_IN=7d
UPLOAD_DIR=uploads
PUBLIC_API_URL=http://localhost:3333
```

O `frontend/.env` deve ter:

```env
VITE_API_URL=http://localhost:3333/api
```

## Instalar dependências

Na raiz do projeto:

```bash
npm install
npm run install:all
```

Se o `npm install` do frontend falhar no meio, apague `frontend/node_modules` e rode de novo:

```powershell
taskkill /F /IM node.exe
Remove-Item -Recurse -Force frontend\node_modules
Remove-Item -Force frontend\package-lock.json
npm install --prefix frontend
```

## Criar banco, tabelas e dados iniciais

Esta versão tem configuração automática. Basta rodar:

```bash
npm run db:setup
```

Esse comando:

- cria o banco `petconecta`, se ele não existir;
- roda `database/schema.sql`;
- roda `database/seed.sql`;
- cria o usuário de teste.

Login de teste:

```txt
e-mail: maria@email.com
senha: 123456
```

Também deixei o backend fazendo essa verificação ao iniciar. Então, se o Docker estiver rodando, o backend tenta preparar o banco automaticamente antes de subir a API.

## Rodar o projeto

Na raiz:

```bash
npm run dev
```

Acesse:

```txt
Frontend: http://localhost:5173
Backend:  http://localhost:3333
```

Se a porta `5173` abrir outro projeto antigo, pare o container antigo que está ocupando a porta:

```bash
docker ps
```

Depois:

```bash
docker stop hackathon-frontend hackathon-backend hackathon-postgres
```

## Rotas principais do frontend

### Site público

```txt
/              Home pública com campanha principal
/campanhas     Campanhas de adoção, doação e parcerias
/ongs          Página pública das ONGs
/pets          Animais para adoção
/pets/:id      Detalhe público do animal
/doacoes       Doações públicas
/parceiros     Veterinários, clínicas, lojas e pet shops parceiros
/forum         Prévia pública da comunidade
/login         Login
/cadastro      Cadastro
```

### Área logada do sistema

```txt
/app                    Home logada
/app/pets               Pets dentro do sistema
/app/pets/:id           Detalhe do pet dentro do sistema
/app/ongs               Área das ONGs dentro do sistema
/app/forum              Fórum logado
/app/chat               Chat logado
/app/doacoes            Doações dentro do sistema
/app/adocao/:petId      Processo de adoção logado
/app/perfil             Perfil logado
```

## Rotas principais do backend

```txt
GET  /health
GET  /ready
GET  /metrics
GET  /metrics.json

POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PATCH /api/auth/me

GET  /api/pets
GET  /api/pets/:id
POST /api/pets
PATCH /api/pets/:id

GET  /api/ongs
GET  /api/ongs/:id

GET  /api/campaigns
POST /api/campaigns

GET  /api/partners
POST /api/partners

GET  /api/forum/posts
POST /api/forum/posts
POST /api/forum/posts/:postId/comments

POST /api/adoptions
GET  /api/adoptions/mine
GET  /api/adoptions/:id
PATCH /api/adoptions/:id/status
POST /api/adoptions/:id/video-calls

POST /api/donations
GET  /api/donations/mine

GET  /api/favorites
POST /api/favorites/:petId
DELETE /api/favorites/:petId

GET  /api/profiles/me
GET  /api/profiles/me/summary

GET  /api/notifications
PATCH /api/notifications/:id/read

GET  /api/volunteers/slots
POST /api/volunteers/signups

POST /api/upload

GET  /api/observability/metrics
GET  /api/observability/logs
GET  /api/observability/business
GET  /api/observability/events
GET  /api/observability/adoption-traces/:adoptionRequestId
```

## Monitoramento e observabilidade

O monitoramento técnico do backend foi configurado com **OpenTelemetry**. A instrumentação é inicializada antes do Express subir, neste arquivo:

```txt
backend/src/observability/otel.js
```

O OpenTelemetry coleta automaticamente dados de requisições HTTP, Express e PostgreSQL. Com isso, dá para identificar:

- quais rotas estão sendo acessadas;
- tempo de resposta das requisições;
- erros e exceções no backend;
- chamadas ao banco PostgreSQL;
- fluxo de uma requisição dentro da API.

Por padrão, em ambiente local, o projeto usa:

```env
OTEL_ENABLED=true
OTEL_EXPORTER=console
```

Assim, os traces aparecem no terminal quando a API roda. Isso permite testar a observabilidade sem criar conta em ferramenta externa.

Para exportar para Datadog, altere o `backend/.env`:

```env
OTEL_ENABLED=true
OTEL_EXPORTER=otlp
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_SERVICE_NAME=petconecta-api
```

Depois, crie um arquivo `.env` na raiz do projeto com sua chave do Datadog:

```env
DD_API_KEY=sua_api_key_do_datadog
DD_SITE=datadoghq.com
DD_ENV=development
DD_SERVICE=petconecta-api
```

Suba o PostgreSQL e o Datadog Agent:

```bash
docker compose --profile observability up -d
```

Com isso, o backend envia traces e métricas via OTLP para o Datadog Agent, e o Datadog passa a exibir o serviço `petconecta-api`.

Além do OpenTelemetry, o sistema mantém logs de negócio salvos no PostgreSQL para eventos importantes do PetConecta:

```txt
LOGIN    Login de usuário
REGISTER Cadastro de usuário
RF001    Cadastro de animal
RF002    Solicitação de adoção
RF003    Agendamento de videochamada
RF004    Mensagem no chat
RF005    Doação realizada
```

Esses eventos não aparecem como uma tela para o usuário final. Eles servem para auditoria e acompanhamento interno do projeto.

Endpoints técnicos úteis para teste local:

```txt
GET /health
GET /ready
GET /metrics
GET /metrics.json
GET /api/observability/events
GET /api/observability/business
```

## Banco de dados

Os arquivos do banco ficam em:

```txt
database/schema.sql
database/seed.sql
database/reset.sql
```

O schema cria as tabelas:

- `users`
- `ongs`
- `pets`
- `pet_media`
- `campaigns`
- `partners`
- `adoption_requests`
- `adoption_documents`
- `donations`
- `favorites`
- `forum_posts`
- `forum_comments`
- `conversations`
- `messages`
- `notifications`
- `volunteer_slots`
- `volunteer_signups`
- `event_logs`
- `adoption_trace_steps`
- `video_calls`

## Resetar o banco pelo Docker

Se quiser limpar tudo e recriar:

```bash
docker exec -it petconecta-postgres psql -U postgres -d postgres -c "drop database if exists petconecta;"
docker exec -it petconecta-postgres psql -U postgres -d postgres -c "create database petconecta;"
npm run db:setup
```

Se der erro dizendo que existem conexões abertas, pare o backend antes e tente de novo.

## Observação importante

Esta versão não depende de Supabase. O banco é PostgreSQL rodando na sua máquina ou em Docker.

## Correção importante do banco local

Esta versão não depende mais do banco administrativo `postgres` para iniciar. O backend tenta conectar primeiro no banco definido em `DATABASE_URL` (`petconecta`). Se ele existir, roda `schema.sql` e `seed.sql` diretamente. Se não existir, tenta criar usando `template1` ou `postgres`.

No Windows, se o Docker estiver rodando e o `backend/.env` tiver:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/petconecta
```

basta executar:

```bash
docker compose down -v
docker compose up -d
npm run db:setup
npm run dev
```
