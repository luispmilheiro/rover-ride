# Rover Ride — testes do Kiosk

Suíte de testes do **Rover Ride Kiosk**, o totem de locação de rovers na Lua, feita no desafio final do Método ADT.

| Pasta | Conteúdo |
|---|---|
| `docs/kiosk/` | Especificação em Gherkin, uma funcionalidade por arquivo, e as lacunas dos requisitos no `README.md` |
| `output/` | Execução com IA (Playwright MCP): relatórios e evidências |
| `playwright/` | Suíte automatizada (Playwright + TypeScript) |
| `docs/arquitetura.md` | Estrutura da suíte e decisões de automação |
| `.github/workflows/tests.yml` | Testes contínuos no GitHub Actions |

## Pré-requisitos

- Node.js 24 e Yarn
- O Kiosk rodando (por padrão em `http://localhost:3000`)
- Acesso ao banco PostgreSQL (Supabase) do Kiosk: os testes criam e apagam a própria massa

## Instalação

```bash
yarn install
npx playwright install chromium
cp .env.example .env
```

Preencha o `.env`:

| Variável | Valor |
|---|---|
| `BASE_URL` | Endereço do Kiosk (padrão `http://localhost:3000`) |
| `DATABASE_URL` | String de conexão do Session pooler do Supabase |

O `.env` fica fora do Git. Nunca versione a string de conexão.

## Como rodar

```bash
npx playwright test                    # suíte inteira
npx playwright test --grep @N07        # um item da cobertura (N01 a N12, B1 a B3)
npx playwright test playwright/e2e/kiosk/lookup.spec.ts
npx playwright test --list             # lista os testes sem executar
npx playwright show-report reports/html  # abre o relatório HTML da última execução
```

### Contra o sandbox na Vercel

O Kiosk também está publicado em <https://rover-ride-olive.vercel.app>, usando o mesmo banco. A mesma suíte roda lá, trocando só o `BASE_URL` (o valor passado no comando tem prioridade sobre o `.env`):

```bash
BASE_URL=https://rover-ride-olive.vercel.app npx playwright test
```

Cada teste declara a massa pela fixture `data`, que a prepara no banco antes de agir e a apaga ao terminar, mesmo quando o teste falha. Ao fim da execução, o banco fica só com os 10 rovers do seed.

## Relatórios e evidências

Cada execução gera, fora do Git:

| Onde | O quê |
|---|---|
| `reports/html/` | Relatório HTML, com o trace de cada teste |
| `reports/junit.xml` | Relatório JUnit |
| `test-results/` | Por teste: o trace e, quando falha, o screenshot e o `error-context.md` |

Vídeo desligado. Para abrir o trace de um teste: `npx playwright show-trace test-results/<pasta-do-teste>/trace.zip`.

## Testes contínuos

O workflow `.github/workflows/tests.yml` roda a suíte inteira contra o sandbox na Vercel:

| Quando | O que roda |
|---|---|
| Todo dia às 07:00 de Brasília | Regressão completa |
| Sob demanda (aba *Actions* → **Testes contínuos** → **Run workflow**) | Regressão completa |
| Push na `main` | Listagem dos testes e regressão completa |
| Pull request | Só a listagem dos testes |

O resumo dos testes aparece na página do job, e o relatório HTML, o JUnit, os traces e os screenshots ficam no artefato `playwright-regression-<n>`, publicado mesmo quando a suíte falha.

Antes da primeira execução, cadastre em *Settings → Secrets and variables → Actions*:

| Nome | Tipo | Valor |
|---|---|---|
| `BASE_URL` | Variable | URL do sandbox na Vercel |
| `DATABASE_URL` | Secret | String do **Session pooler** do Supabase (a conexão direta não funciona no GitHub Actions, que não tem IPv6) |

## Cobertura

Cada título de teste termina com a tag do item que cobre:

| Tag | Spec | Funcionalidade |
|---|---|---|
| @N01, @N02, @N05 | `catalog.spec.ts` | Catálogo |
| @N03 | `days.spec.ts` | Diárias |
| @N06 a @N09 | `booking.spec.ts` | Dados e confirmação |
| @N04, @B2 | `receipt.spec.ts` | Recibo |
| @N10 a @N12, @B3 | `lookup.spec.ts` | Consulta |
| @B1, @B2 | `inactivity.spec.ts` | Inatividade |
