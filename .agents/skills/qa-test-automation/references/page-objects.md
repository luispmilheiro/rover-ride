# Page Objects (Rover Ride)

Um Page Object representa uma tela ou componente e expõe o que o cliente faz nela. O teste lê pela fixture `app`.

## Onde vive

| Tipo | Pasta | Exemplos esperados |
|---|---|---|
| Telas do Kiosk | `playwright/support/pages/kiosk/` | `home.page.ts`, `catalog.page.ts`, `days.page.ts`, `booking.page.ts`, `receipt.page.ts`, `lookup.page.ts` |
| Componentes do Kiosk | `playwright/support/pages/kiosk/` (sem `.page`, como o `navbar.ts` do Lunar Pass) | `stepper.ts`, `idle-dialog.ts` |
| Compartilhado entre módulos | `playwright/support/pages/shared/` | Só se surgir um segundo módulo que use o mesmo componente |

Os nomes acima são a proposta. A tela real e `docs/arquitetura.md` mandam: se uma tela não existir como imaginado, não crie Page Object para ela.

Imports internos: tipos e helpers de `playwright/support/` (`../../types`, `../../helpers`).

## Registro na fixture

Arquivo: `playwright/support/index.ts`. Modelo:

```ts
import { test as base, expect, Page } from '@playwright/test'
import { HomePage } from './pages/kiosk/home.page'
import { CatalogPage } from './pages/kiosk/catalog.page'

const createApp = (page: Page) => ({
  kiosk: {
    homePage: new HomePage(page),
    catalogPage: new CatalogPage(page),
  },
})

type App = ReturnType<typeof createApp>

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
})

export { expect }
```

Page Object novo entra no grupo `kiosk` de `createApp`, como no Lunar Pass (`app.mission.*`, `app.store.*`). Não instancie Page Object no spec.

## Estilo

- Classe exportada, construtor com `page: Page`, locators `readonly` no construtor.
- Elemento que depende de dado vira método que devolve `Locator`, por exemplo `roverCard(model: string)`.
- Métodos são ações do cliente: `go()`, `selectRover(model)`, `chooseDays(2)`, `fillCustomer(customer)`, `confirm()`, `search(term)`.
- `goto` com **caminho relativo** (`await this.page.goto('/')`): o `baseURL` decide o ambiente. Todo `go()` termina com `await waitForApp(this.page)` de `helpers.ts` (por quê: `docs/arquitetura.md`, decisão 11).
- Data de nascimento: o Page Object recebe a data (`Date` ou `AAAA-MM-DD`) e formata para o campo com o helper de `helpers.ts`.
- Sem dados de teste nem credenciais no Page Object.
- Sem `waitForTimeout`. Sem asserções de resultado no Page Object (o `Então` fica no spec).

## Regras para o que você cria

1. **Um arquivo por tela** (`CatalogPage` em `catalog.page.ts`) ou componente (`IdleDialog` em `idle-dialog.ts`).
2. Locators na ordem de `descoberta-de-tela.md`.
3. Sem dados de teste hardcoded.
4. Sem espera fixa.
5. Não refatore Page Object existente. Ao completar: acrescente locators/métodos sem mudar o comportamento dos que existem; se precisar mudar o que já existe, pergunte.

## Reutilizar ou criar?

| Situação | Decisão |
|---|---|
| A tela já tem Page Object | Reutilize e complete |
| O elemento aparece em várias telas (etapas, "Recomeçar", aviso de inatividade) | Componente em `pages/kiosk/`, registrado no grupo `kiosk` |
| O recibo da confirmação e o da consulta ("Sua reserva", RF-36) | Um só Page Object do recibo, se a tela for a mesma |
| Tela nova | Arquivo novo em `pages/kiosk/` + entrada no grupo `kiosk` de `createApp` |
