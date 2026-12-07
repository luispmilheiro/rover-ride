# Arquitetura da suíte de testes — Rover Ride

**Projeto:** testes do Rover Ride Kiosk (totem de locação de rovers na Lua)  
**Stack:** Playwright, TypeScript, Kysely, PostgreSQL (Supabase), Faker  
**Referência:** a arquitetura do Lunar Pass construída no curso, com um módulo só: `kiosk`.

Este documento descreve a estrutura da suíte e registra as decisões tomadas ao automatizar os cenários de [`docs/kiosk/`](./kiosk/README.md). Os cenários em Gherkin são a fonte de verdade do que cada teste prova.

---

## 1. Visão geral

1. **Fixtures `{ app }` e `{ data }` injetadas pela extensão do `test`.** Nenhum spec instancia Page Object nem acessa o banco. O `test` estendido em `playwright/support/index.ts` entrega `app.kiosk.*`, agrupado por módulo como no Lunar Pass, e `data`, que cuida do ciclo de vida da massa.
2. **Page Objects por tela e componente.** Cada tela do Kiosk tem um Page Object em `playwright/support/pages/kiosk/`. Componentes que aparecem sobre as telas (o aviso "Ainda está aí?") ficam no mesmo módulo, sem o sufixo `.page`.
3. **Massa direto no banco, com ciclo de vida na fixture `data`.** O teste declara o Dado do cenário (`data.cleanAndInsertRover`, `data.insertOrder`); a fixture registra o que foi criado e apaga tudo no teardown, passe ou falhe o teste. As consultas ficam em `playwright/support/db.ts` (Kysely), conforme [`docs/schemas.md`](./schemas.md). O banco termina cada execução só com os 10 rovers do seed.
4. **Locators semânticos.** `getByRole` → `getByLabel` → `getByPlaceholder` → `getByTestId`. Sem XPath, subida no DOM ou classes CSS.
5. **Testes independentes.** Cada teste roda sozinho, em qualquer ordem e em paralelo com os demais.
6. **Sem espera fixa.** O Playwright espera nas ações e asserções. Os tempos de inatividade e do recibo são controlados com `page.clock`.

---

## 2. Estrutura de diretórios

```plaintext
rover-ride/
├── .agents/skills/                  # skills usadas com a IA (design, execução, automação, testes contínuos)
├── .github/workflows/tests.yml      # testes contínuos no GitHub Actions
├── docs/
│   ├── arquitetura.md               # este documento
│   ├── kiosk/                       # especificação em Gherkin (um arquivo por funcionalidade) + README com lacunas
│   ├── requirements.md              # requisitos funcionais (RF-01 a RF-46) e regras de negócio
│   └── schemas.md                   # modelo de dados (rovers e orders)
├── output/                          # etapa 2: relatórios e evidências da execução com IA
├── playwright/
│   ├── e2e/
│   │   └── kiosk/
│   │       ├── catalog.spec.ts      # catalogo.md            (N01, N02, N05)
│   │       ├── days.spec.ts         # diarias.md             (N03)
│   │       ├── booking.spec.ts      # dados-e-confirmacao.md (N06, N07, N08, N09)
│   │       ├── receipt.spec.ts      # recibo.md              (N04, B2)
│   │       ├── lookup.spec.ts       # consulta.md            (N10, N11, N12, B3)
│   │       └── inactivity.spec.ts   # inatividade.md         (B1, B2)
│   └── support/
│       ├── pages/
│       │   └── kiosk/
│       │       ├── home.page.ts     # tela inicial
│       │       ├── catalog.page.ts  # catálogo de rovers
│       │       ├── days.page.ts     # escolha das diárias e resumo
│       │       ├── booking.page.ts  # "Seus dados" e confirmação
│       │       ├── receipt.page.ts  # recibo (confirmação e consulta)
│       │       ├── lookup.page.ts   # consulta de reserva
│       │       └── idle-dialog.ts   # aviso "Ainda está aí?"
│       ├── data.ts                  # TestData: massa do teste e limpeza no teardown da fixture { data }
│       ├── db.ts                    # conexão Kysely e consultas por tabela (usadas só por data.ts)
│       ├── factories.ts             # testRover, validCustomer, orderFor: montagem da massa
│       ├── helpers.ts               # datas (idade, formato), avanço do relógio e espera do app
│       ├── index.ts                 # test.extend com as fixtures { app } (app.kiosk.*) e { data }
│       └── types.ts                 # Rover, Order, Customer
├── reports/                         # fora do Git: relatório HTML (html/) e JUnit (junit.xml)
├── .env.example                     # nomes das variáveis (sem valores)
├── playwright.config.ts
├── package.json
└── README.md                        # como instalar e rodar a suíte
```

---

## 3. Camadas

### 3.1. Fixtures (`playwright/support/index.ts`)

```typescript
const createApp = (page: Page) => ({
  kiosk: {
    homePage: new HomePage(page),
    catalogPage: new CatalogPage(page),
    daysPage: new DaysPage(page),
    bookingPage: new BookingPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
  },
})

export type App = ReturnType<typeof createApp>

export const test = base.extend<{ app: App, data: TestData }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
  data: async ({}, use) => {
    const data = new TestData()
    await use(data)
    await data.cleanAll()
  },
})
```

Os specs importam `{ test, expect }` de `../../support` e consomem `app.kiosk.*` e `data`. Os tipos `App` e `TestData` são exportados para as funções auxiliares dos specs. A fixture `data` tem escopo de teste: cada teste recebe a sua instância, e o código depois do `use` roda mesmo quando o teste falha (decisão 1).

### 3.2. Page Objects (`playwright/support/pages/kiosk/`)

- Uma classe por tela ou componente, com locators `readonly` no construtor.
- Elemento que depende de dado vira método que devolve `Locator`: `roverTile(model)`, `dayOption(days)`, `receiptText(text)`.
- Métodos são ações do cliente: `go()`, `startRental()`, `selectRover(model)`, `chooseDays(n)`, `fillCustomer(customer)`, `confirm()`, `search(term)`, `finish()`.
- `goto` com caminho relativo: o `baseURL` decide o ambiente. Todo `go()` termina com `waitForApp` (decisão 11).
- Sem asserções de resultado nem dados de teste no Page Object; a única espera é o `waitForApp` do `go()` (decisão 11).
- O recibo da confirmação e o da consulta são o mesmo componente na tela (mesmos identificadores, título "Reserva confirmada!" ou "Sua reserva"), por isso um só `ReceiptPage`.

### 3.3. Massa de teste

**Fixture `data` (`playwright/support/data.ts`).** É a única porta dos specs para o banco:

| Método | Uso |
|---|---|
| `cleanAndInsertRover(rover)` | Registra o rover para a limpeza, apaga sobras de uma execução interrompida e o insere; devolve o `id` |
| `insertOrder(order)` | Insere uma reserva de um rover inserido por `cleanAndInsertRover` no mesmo teste, que a apaga junto no fim; recusa, com erro, reserva de qualquer outro rover (do seed, por exemplo), que ficaria no banco |
| `deleteOrdersByPassport(passport, roverCodes)` | Apaga as reservas de um passaporte fixado pelo cenário, só nos rovers de teste informados, antes de agir |
| `cleanAll()` | Chamado pela fixture depois do teste: apaga cada rover registrado e suas reservas, inclusive as criadas pela UI |

**Consultas (`playwright/support/db.ts`).** Conexão por `process.env.DATABASE_URL`, com `CamelCasePlugin` como no Lunar Pass. A conexão é criada na primeira consulta (`db()`), e não na importação: `npx playwright test --list` carrega a suíte mesmo sem `DATABASE_URL`. Funções agrupadas por tabela:

| Grupo | Função | Uso |
|---|---|---|
| `rovers` | `cleanRover(rover)` | Apaga as `orders` do rover e depois o rover, pelo `code` (a FK impede apagar rover com reservas) |
| `rovers` | `cleanAndInsertRover(rover)` | Limpa e insere o rover do teste; devolve o `id` |
| `rovers` | `insertRover(rover)` / `deleteRover(code)` | Insert e delete simples |
| `orders` | `insertOrder(order)` | Reserva `confirmed` (rover indisponível, passaporte ocupado) ou `cancelled` |
| `orders` | `deleteOrdersByPassport(passport, roverCodes)` | Apaga as reservas de um passaporte nos rovers informados |

**Fábricas (`playwright/support/factories.ts`).** Montam os objetos da massa, sem tocar no banco:

| Função | Uso |
|---|---|
| `testRover(code, model, dailyRate = 60)` | Rover de um teste, com o código fixo da spec (decisão 2); o resto dos campos é fixo |
| `validCustomer(overrides)` | Cliente adulto com dados válidos do Faker; `overrides` define o campo em teste |
| `orderFor(roverId, rover, customer, overrides)` | Reserva `confirmed` de 1 diária do rover para o cliente; `overrides` muda diárias, status ou outra coluna |

### 3.4. Helpers (`playwright/support/helpers.ts`)

| Função | Uso |
|---|---|
| `birthDateForAge(age)` | Data de nascimento (AAAA-MM-DD) de quem completa `age` anos hoje, com "hoje" em UTC (ver decisão 5) |
| `addDays(isoDate, days)` | Desloca uma data; usado para "completa 18 anos amanhã" |
| `toDisplayDate(isoDate)` | AAAA-MM-DD → DD/MM/AAAA, o formato do campo e do recibo (RF-18) |
| `passSeconds(page, seconds)` | Pausa o relógio falso do navegador e o avança de 1 em 1 segundo (ver decisão 6) |
| `waitForApp(page)` | Espera o app assumir a página aberta pelo `goto` (ver decisão 11) |

### 3.5. Specs (`playwright/e2e/kiosk/`)

- Um spec por arquivo de `docs/kiosk/`, um `test` por cenário e um por linha de Exemplos.
- Título = nome do cenário (+ linha de Exemplos) + tag da cobertura, como `Tamanho do nome completo | 121 caracteres @N07`.
- Estrutura AAA com os comentários `// Arrange`, `// Act`, `// Assert`; uma asserção para cada Então e cada E.
- Dados que não estão em teste vêm do Faker, pelas fábricas de `factories.ts`. Valores-limite são montados com o tamanho exato (`'A'.repeat(120)`).

---

## 4. Configuração (`playwright.config.ts`)

- `testDir: './playwright/e2e'` e um project `kiosk` (`Desktop Chrome`, `testDir: './playwright/e2e/kiosk'`).
- `baseURL` vem de `BASE_URL`, com `http://localhost:3000` como padrão. O `.env` é carregado com `process.loadEnvFile()` quando existe.
- `fullyParallel: true`; `retries` e `workers` só mudam no CI.
- **Relatórios:** `list` no terminal, HTML em `reports/html` (`open: 'never'`), JUnit em `reports/junit.xml` e, só no GitHub Actions, o resumo dos testes na página do job (`@estruyf/github-actions-reporter`, versão fixa). `reports/` e `test-results/` ficam fora do Git.
- **Evidências:** `trace: 'on'` (todo teste, passe ou falhe), `screenshot: 'only-on-failure'` (toda falha) e `video: 'off'`.
- **Título único depois de virar nome de pasta:** o Playwright grava as evidências numa pasta nomeada pelo título, e na conversão os espaços somem. Por isso as linhas de Exemplos que só diferem por espaços nas pontas levam "(com espaços nas pontas)" no título (N10); sem isso, a evidência de um teste sobrescreveria a do outro.

| Variável | Onde fica | Para quê |
|---|---|---|
| `BASE_URL` | `.env` local ou variável do CI | Endereço do Kiosk |
| `DATABASE_URL` | `.env` local (fora do Git) ou segredo do CI | Conexão do Session pooler do Supabase |

A mesma suíte roda local (`http://localhost:3000`) e contra o sandbox na Vercel (`https://rover-ride-olive.vercel.app`): só o `BASE_URL` muda. O app publicado usa o mesmo banco, então a massa preparada pelo `DATABASE_URL` vale para os dois ambientes.

O `.env.example` traz só os nomes. Senha e string de conexão nunca entram no Git.

**Testes contínuos (`.github/workflows/tests.yml`):** a suíte inteira roda contra o sandbox todo dia às 07:00 de Brasília, sob demanda e em cada push na `main`; pull request só lista os testes. O `BASE_URL` é uma Variable e o `DATABASE_URL` um Secret do GitHub. A regressão roda uma de cada vez (`concurrency` sem cancelamento), porque duas execuções simultâneas colidiriam nos códigos de rover fixos (decisão 2), e cancelar uma execução no meio interromperia o teardown da fixture `data`. O relatório, o JUnit e o `test-results/` são publicados como artefato mesmo quando a suíte falha.

---

## 5. Decisões de arquitetura

### 1. Ciclo de vida da massa na fixture `data`

O Lunar Pass limpa só antes de agir. Aqui a massa é limpa antes **e** depois de cada teste, porque a regra do desafio é "no banco, só a massa que o seu teste cria e apaga". Assim, o banco termina cada execução só com o seed, e o catálogo (inclusive na Vercel) não acumula rovers de teste.

Quem cuida disso é a fixture `data`, não o teste:

- **Antes:** `data.cleanAndInsertRover` apaga a sobra do mesmo código, deixada por uma execução interrompida, e só então insere.
- **Depois:** o teardown da fixture (o código depois do `use`) apaga cada rover registrado e as reservas dele. O Playwright executa o teardown mesmo quando o teste falha ou estoura o tempo, então os specs não têm `try/finally`.
- **Isolamento:** a fixture tem escopo de teste. Cada teste só registra e só apaga a própria massa, por isso testes em paralelo não interferem na limpeza uns dos outros.

Não se usa `afterEach` de arquivo: com `fullyParallel`, os testes de um arquivo rodam em workers diferentes, e um `afterEach` que limpasse a massa do arquivo apagaria o rover de outro teste em andamento. A fixture resolve o mesmo problema sem esse risco, porque sabe exatamente o que o seu teste criou.

### 2. Rover próprio e faixa de códigos por spec

Todo teste que precisa de rover usa um rover próprio, inserido pelo banco, com código fixo da faixa do seu spec (como os IDs fixos do Lunar Pass). Os 10 rovers do seed nunca são reservados, alterados nem apagados.

| Spec | Códigos |
|---|---|
| `catalog.spec.ts` | RVR-030 e RVR-031 (fixados pelo cenário de desempate), RVR-1xx |
| `days.spec.ts` | RVR-2xx |
| `receipt.spec.ts` | RVR-3xx |
| `booking.spec.ts` | RVR-4xx |
| `lookup.spec.ts` | RVR-5xx |
| `inactivity.spec.ts` | RVR-6xx |

Como o código é fixo, o mesmo teste não pode rodar duas vezes ao mesmo tempo (`--repeat-each` com vários workers). Numa execução normal cada teste roda uma vez.

### 3. Catálogo compartilhado (N01)

Outros testes inserem rovers próprios em paralelo, e eles aparecem no mesmo catálogo. Por isso o N01 não conta itens nem usa posição fixa:

- "Ver todos os rovers em ordem crescente de diária": os 10 rovers do seed aparecem, numa única lista, na ordem esperada (diária e, no empate, código), e as diárias da lista inteira estão em ordem crescente.
- "Desempatar pelo código do rover": RVR-030 e RVR-031 com a mesma diária. O RVR-031 é inserido primeiro e tem o modelo que vem antes em ordem alfabética, então só o desempate pelo código coloca o RVR-030 na frente.

### 4. Pré-condições: banco ou tela

O Dado é preparado pelo banco, exceto quando o cenário descreve a navegação:

- **N05** ("Dado que eu confirmei a reserva de um rover"): a reserva é feita pela tela; o N02 já cobre a reserva preparada pelo banco.
- **N09** ("outra pessoa confirma uma reserva do mesmo rover antes de mim"): a reserva concorrente é inserida pelo banco **depois** de preencher os dados e **antes** de confirmar.

### 5. Referência de data da idade mínima (N06)

O comportamento observado com o relógio do navegador controlado:

- O navegador valida a idade com a data em **UTC**: às 23:30 de 06/12 (-03), que já é 07/12 em UTC, aceita quem completa 18 anos em 07/12.
- O servidor valida de novo, com o próprio relógio, e recusa com outra mensagem ("O piloto precisa ter 18 anos ou mais na data da reserva."). A função `create_order` do banco, lida sem alteração, também calcula a data da reserva em UTC: `(now() at time zone 'utc')::date`.

`birthDateForAge` calcula "hoje" em UTC, a mesma referência do navegador e do servidor, usando só os componentes UTC da data, e por isso não depende do fuso de quem roda a suíte (máquina local ou CI). Trocar o ano na hora local erraria por um dia onde o fuso tinha horário de verão no ano de nascimento e não tem hoje (no Brasil, entre 21:00 e 22:00, de outubro a fevereiro). Em 29/02, quando o ano de nascimento não é bissexto, a função usa 28/02: ninguém completa a idade exatamente nesse dia, e 01/03 é quem completa amanhã. O fuso de referência da regra segue em aberto no requisito (pendência P1 do [`docs/kiosk/README.md`](./kiosk/README.md)).

### 6. Relógio controlado (B1, B2)

- `page.clock.install()` é chamado antes de abrir a página, para os timers do app usarem o relógio falso.
- Depois do `install()`, o relógio falso continua andando em tempo real. Por isso `passSeconds` primeiro pausa o relógio (`pauseAt`, 100 ms à frente, porque não aceita voltar no tempo) e só o `runFor` o move. Sem a pausa, o tempo real gasto pelo próprio teste se somaria aos segundos simulados e encurtaria a folga dos limites.
- As contagens regressivas do Kiosk agendam cada segundo só depois que a tela é redesenhada; um único `runFor` longo dispara um tique só. Por isso `passSeconds(page, n)` avança de 1 em 1 segundo.
- Os limites são testados dos dois lados: 74/75 s para o aviso, 14/15 s para a volta ao início, 59/60 s para o recibo.
- Os testes com relógio controlado que passam pela idade usam um cliente de 30 anos: a data instalada no navegador não interfere na validação.

### 7. Dados fixados pelos cenários

- **Recibo (`receipt.spec.ts`)** usa "Ana Souza" e "ab12345", do Contexto do `recibo.md`, porque o N04 verifica esses valores. Como o passaporte só pode ter uma reserva confirmada por vez, o arquivo roda com `test.describe.configure({ mode: 'default' })` (em ordem, no mesmo worker, sem pular os testes seguintes se um falhar), e cada teste apaga antes as reservas desse passaporte **só nos rovers do próprio arquivo** (RVR-301 a RVR-304). Uma reserva de "AB12345" em qualquer outro rover não foi criada pela suíte e não é apagada: nesse caso o teste falha, com a recusa "Este passaporte já possui uma locação.", e mostra a pré-condição que não foi atendida.
- **Consulta (`lookup.spec.ts`)**: os valores do `consulta.md` ("LR-7D2X5Q", "AB12345", "LR-1A2B3C", "CD67890") são exemplos de cada classe da busca. Cada teste gera código e passaporte próprios e mantém a classe do exemplo (código ou passaporte, minúsculas, espaços nas pontas, parte do valor, código inexistente). Assim a consulta não colide com o passaporte do recibo.

### 8. Como as asserções leem a tela

| Resultado esperado | Como o teste verifica |
|---|---|
| "X é indicado como incorreto" | `aria-invalid="true"` no campo e `toHaveAccessibleDescription(<mensagem>)`; o app liga a mensagem ao campo por `aria-describedby` |
| "Os demais dados continuam preenchidos" | `toHaveValue` em cada um dos outros campos (passaporte em maiúsculas, data em DD/MM/AAAA) |
| "A reserva é recusada" / "não é confirmada" | Verificado depois que a mensagem de recusa aparece, para não passar antes de o app responder |
| "Nenhuma busca é realizada" (N12) | A URL continua `/lookup`; uma busca realizada grava o termo em `?reservation_code=` |
| "Eu não consigo escolher o rover" (N02) | O card não é link e não mostra preço |
| "O recibo não mostra o e-mail nem a data de nascimento" (N04) | `not.toContainText` sobre o recibo com o valor informado |

Passaram por contraprova (o teste foi alterado temporariamente para o caso oposto e falhou): o rover indisponível do N02, o desempate do N01, o recibo sem os dados do cliente (N04), as recusas do N08 e do N09, o "Nenhuma reserva encontrada" do N11, o "nenhuma busca é realizada" do N12, a prioridade do código no B3 e o recomeço da contagem no B1.

### 9. Locators fora de role, label ou placeholder

| Locator | Por quê |
|---|---|
| `getByTestId('rover-tile')` | O card do rover indisponível é um `div` sem papel acessível |
| `getByTestId('order-breakdown')`, `getByTestId('order-total')` | O resumo das diárias não tem papel nem rótulo |
| `getByTestId('reservation-code')`, `receipt-*` | Os valores do recibo não têm papel nem rótulo próprio |
| `getByTestId('order-error')` | Mensagem de recusa da confirmação (passaporte ou rover) |
| `locator('label', { has: radio })` | O radio da diária é visualmente oculto e o rótulo intercepta o clique; clicar no rótulo evita `force` |
| `getByText(texto, { exact: true })` dentro do recibo | "Piloto", "Pagamento na retirada", "2 diárias × USD 60.00" e a orientação de retirada não têm identificador |

### 10. Textos observados na tela

Os textos exatos não estão definidos nos requisitos (pendência P4). Os testes usam o que a tela mostra:

| Situação | Texto |
|---|---|
| Campo obrigatório vazio | "Informe o nome completo", "Informe o e-mail", "Informe o passaporte", "Informe a data de nascimento" |
| Nome fora do tamanho | "O nome deve ter pelo menos 3 caracteres" / "O nome deve ter no máximo 120 caracteres" |
| Passaporte fora do tamanho | "O passaporte deve ter pelo menos 5 caracteres" / "O passaporte deve ter no máximo 30 caracteres" |
| E-mail inválido | "Informe um e-mail válido" |
| Data de nascimento inexistente | "Informe uma data de nascimento válida" |
| Idade mínima e data no futuro | "O piloto precisa ter 18 anos ou mais." |
| Passaporte com reserva confirmada | "Este passaporte já possui uma locação." |
| Rover reservado por outra pessoa | "Este rover está indisponível." |
| Consulta sem termo | "Informe o passaporte ou o código da reserva" |

### 11. Agir só depois de o app assumir a página

O Kiosk chega do servidor já desenhado: links, botões e campos aparecem antes de o código do app ser ligado a eles. Um teste que age nesse intervalo não testa o app. O link vira um carregamento completo da página, e os campos preenchidos são apagados quando o app assume o formulário. Contra a Vercel, uma execução falhou assim no N06: o recibo não veio, e os quatro campos estavam vazios na hora de confirmar. O trace mostrava os carregamentos completos.

Por isso todo `go()` dos Page Objects termina com `waitForApp`. Ele espera até todos os links, botões e campos da página estarem ligados ao React (a chave `__reactProps` que o React põe em cada elemento). A partir daí, as navegações acontecem dentro do app, que já está ativo. A espera é feita pelo lado do Node (`expect.poll`), e não pelo navegador, para funcionar também com o relógio controlado (decisão 6). O framework do app também apaga `window.$_TSR` ao carregar, mas isso acontece uns 10 ms antes de o React terminar, e por isso esse sinal não basta.

Contraprova: um teste provisório atrasou os arquivos das rotas, que o app baixa depois do `load`. Sem a espera, ele reproduziu a falha (carregamentos completos, campos vazios, `days=1`). Com a espera, passou localmente e contra a Vercel. O teste provisório foi apagado.

---

## 6. Comandos

```bash
npx playwright test                       # suíte inteira
npx playwright test --project=kiosk       # só o módulo kiosk
npx playwright test --grep @N06           # um item da cobertura
npx playwright test playwright/e2e/kiosk/booking.spec.ts
npx playwright test --list                # carrega a suíte sem executar
npx playwright show-report reports/html   # abre o relatório HTML
```

---

## 7. Como acrescentar um teste

1. Leia o cenário em `docs/kiosk/` e a tag na tabela de rastreabilidade. Cenário que depende de lacuna do README não é automatizado.
2. Descubra a tela com o Playwright MCP e anote os elementos reais.
3. Reutilize ou complete o Page Object da tela; tela nova entra em `pages/kiosk/` e no grupo `kiosk` de `createApp`.
4. Prepare a massa pela fixture `data` (`data.cleanAndInsertRover`, `data.insertOrder`), com um rover da faixa de códigos do spec montado por `testRover`. A limpeza é da fixture: não escreva `try/finally` nem chame `db.ts` no spec.
5. Rode o teste sozinho, em série (`--repeat-each=3 --workers=1`) e junto com a suíte em paralelo, e faça a contraprova das asserções de ausência e de recusa.
