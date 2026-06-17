# Observabilidade do PetConecta

A observabilidade técnica do PetConecta foi implementada no backend com **OpenTelemetry**.

O objetivo é monitorar o sistema para identificar erros, lentidão e falhas de integração, sem precisar exibir uma tela de observabilidade para o usuário final.

## Onde está no código

```txt
backend/src/observability/otel.js
backend/src/server.js
backend/src/services/businessObservability.js
```

O arquivo `otel.js` inicializa o OpenTelemetry antes do Express subir. A instrumentação automática coleta dados de HTTP, Express e PostgreSQL.

## O que é monitorado

- Requisições recebidas pela API Node/Express;
- Tempo de resposta das rotas;
- Erros e exceções;
- Chamadas ao PostgreSQL;
- Fluxo das requisições por traces;
- Eventos importantes do negócio, como login, adoção, cadastro de animal, chat e doação.

## Execução local

No ambiente local, o projeto vem configurado para exportar os traces no console:

```env
OTEL_ENABLED=true
OTEL_EXPORTER=console
OTEL_SERVICE_NAME=petconecta-api
```

Assim, ao rodar o backend, as informações de trace aparecem no terminal.

## Integração com Datadog

Para enviar os dados ao Datadog, altere o `backend/.env`:

```env
OTEL_ENABLED=true
OTEL_EXPORTER=otlp
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_SERVICE_NAME=petconecta-api
```

Na raiz do projeto, crie um `.env` com a chave do Datadog:

```env
DD_API_KEY=sua_api_key_do_datadog
DD_SITE=datadoghq.com
DD_ENV=development
DD_SERVICE=petconecta-api
```

Depois suba o Datadog Agent junto com o PostgreSQL:

```bash
docker compose --profile observability up -d
```

Com isso, o backend envia telemetria via OTLP para o Datadog Agent.

## Logs de negócio

Além da observabilidade técnica com OpenTelemetry, o PetConecta salva eventos importantes no PostgreSQL:

```txt
LOGIN    Login de usuário
REGISTER Cadastro de usuário
RF001    Cadastro de animal
RF002    Solicitação de adoção
RF003    Agendamento de videochamada
RF004    Mensagem no chat
RF005    Doação realizada
```

Esses dados servem para auditoria e acompanhamento interno, não como tela de usuário final.
