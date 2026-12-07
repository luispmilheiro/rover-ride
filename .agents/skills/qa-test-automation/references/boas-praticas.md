# Boas práticas para o spec (Rover Ride)

## Estrutura

- Arquivo em `playwright/e2e/kiosk/` (um por arquivo de `docs/kiosk/`).
- Import obrigatório:

```ts
import { test, expect } from '../../support'
```

- Massa, fábricas e helpers quando o cenário precisa:

```ts
import { faker } from '@faker-js/faker'

import { Rover } from '../../support/types'
import { cleanAndInsertRover } from '../../support/db'
import { birthDateForAge } from '../../support/helpers'
```

- Consuma `{ app }`. Nunca `new XxxPage(page)`.
- **Contexto** no `beforeEach` só quando todos os testes do arquivo partem do mesmo ponto.
- Dentro do teste, AAA com os comentários `// Arrange`, `// Act`, `// Assert`.
- Um teste por cenário. Em Esquema do Cenário, um `test` por linha.

## Asserções

- Asserções que esperam sozinhas: `toBeVisible`, `toHaveText`, `toContainText`, `toHaveValue`, `toBeDisabled`, `toHaveURL`, `toHaveCount` (só do elemento do próprio teste).
- Uma asserção para cada **Então** e cada **E**. Nenhuma a mais, nenhuma a menos.
- Valor exato da tela. Valores em USD com duas casas, como a tela mostra.
- "Sem e-mail nem data de nascimento" (N04): `not.toBeVisible()` / `not.toContainText()` com o valor que o teste informou.
- "Sem perder os demais dados" (N07, N08): `toHaveValue` em cada campo que deveria continuar preenchido.
- Para "não permite escolher" (N02): estado observável (desabilitado, sem preço). Não force clique.
- **Ordem (N01):** compare a sequência lida da tela com a ordem esperada por diária e, no empate, pelo código (RF-05), seguindo a estratégia de catálogo de `docs/arquitetura.md`.

## Esperas e tempo

- Nada de `waitForTimeout`.
- O Playwright espera em ações e asserções. Operação lenta: espere o resultado visível.
- **Bônus B1 e B2 (75 s + 15 s, recibo 60 s):** controle o relógio do navegador, sem esperar de verdade.

```ts
// test('... @B1', async ({ app, page }) => {
await page.clock.install()            // antes de abrir a página
await app.kiosk.homePage.go()
// ... chega à tela do cenário
await passSeconds(page, 75)           // helpers.ts: 75 s sem interação
await expect(app.kiosk.idleDialog.dialog).toBeVisible()
await passSeconds(page, 15)
await expect(app.kiosk.homePage.rentButton).toBeVisible()
```

  - `install()` precisa vir **antes** do `goto`, para os timers do app usarem o relógio falso.
  - Avance o tempo com `passSeconds` de `helpers.ts`, não com `runFor` ou `fastForward` direto no spec. Como o helper controla o relógio, e por quê, está em `docs/arquitetura.md` (relógio controlado).
  - Se o teste também depende da data de hoje (idade), confira a convivência com o relógio em `docs/arquitetura.md`.
  - Para provar que o aviso **não** aparece antes da hora, avance um segundo a menos (74 s) e verifique que o aviso não está na tela.

## Isolamento

- Nenhum teste depende de outro nem da ordem.
- Dados exclusivos por teste; limpeza da própria massa conforme `docs/arquitetura.md` (antes de agir com `cleanRover` / `cleanAndInsertRover` e ao terminar, mesmo quando o teste falha).
- Sem contagem total do catálogo e sem posição na lista, exceto no N01, conforme `docs/arquitetura.md`.
- Nenhum teste altera dados que não criou.

## Nomes

- Variáveis, funções e Page Objects em inglês.
- Título = nome do cenário + tag (`@N01`…`@N12`, `@B1`…`@B3`).
- Dados de teste e textos esperados como na tela e na especificação.
