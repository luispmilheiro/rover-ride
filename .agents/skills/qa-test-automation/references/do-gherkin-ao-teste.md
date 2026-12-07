# Do Gherkin ao teste (Rover Ride)

O Gherkin declarativo descreve o comportamento de negócio. A automação traduz cada parte para o código **sem mudar o que foi especificado**, usando as camadas do projeto.

A especificação está em `docs/kiosk/<funcionalidade>.md` ou na conversa. Palavras-chave podem aparecer em texto puro, em **negrito** ou em `.feature`.

## Como cada parte vira código

| Gherkin | No teste | Como no Rover Ride |
|---|---|---|
| **Contexto** | `test.beforeEach` do arquivo | Em geral, abrir o Kiosk: `app.kiosk.homePage.go()`. Só use `beforeEach` se todos os cenários do arquivo partirem do mesmo ponto. |
| **Dado** | Arrange | Massa pelo banco (`db.ts`): rover próprio, reserva `confirmed` ou `cancelled`. Pela tela só quando o cenário pede a navegação. |
| **Quando** | Act | Ações do cliente por métodos do Page Object (`app.kiosk.catalogPage.selectRover(...)`). |
| **Então** / **E** | Assert | Uma asserção para cada resultado esperado, sobre locators do Page Object. |
| **Esquema do Cenário** + **Exemplos** | Um teste por linha | Lista de dados percorrida com um `test` por item, cada um com a tag. |
| Anotações (regra de origem, RF-xx) | Nada | Não viram código. |

## Título e tag

- Cenário: o nome exato + a tag da cobertura. `Cenário: Recusar cliente com 17 anos` vira `test('Recusar cliente com 17 anos @N06', ...)`.
- Esquema do Cenário: o nome, a identificação da linha e a tag, por exemplo `Validar tamanho do nome | 2 caracteres @N07`.
- A tag vem da tabela de rastreabilidade de `docs/kiosk/`. Cenário sem item da cobertura mínima fica sem tag (não invente tag nova).
- A correção roda `npx playwright test --grep @N06`: **todo** item de N01 a N12 precisa ter ao menos um teste com a tag.

## Funcionalidade → spec

| Funcionalidade (`docs/kiosk/`) | Spec | Cobertura |
|---|---|---|
| `catalogo.md` | `playwright/e2e/kiosk/catalog.spec.ts` | N01, N02, N05 |
| `diarias.md` | `playwright/e2e/kiosk/days.spec.ts` | N03 |
| `dados-e-confirmacao.md` | `playwright/e2e/kiosk/booking.spec.ts` | N06, N07, N08, N09 |
| `recibo.md` | `playwright/e2e/kiosk/receipt.spec.ts` | N04, B2 |
| `consulta.md` | `playwright/e2e/kiosk/lookup.spec.ts` | N10, N11, N12, B3 |
| `inatividade.md` | `playwright/e2e/kiosk/inactivity.spec.ts` | B1 |

Se `docs/arquitetura.md` definir outra divisão, ela manda.

## Quando o cenário não é suficiente

| Situação | O que fazer |
|---|---|
| O **Então** não diz o que verificar | Pergunte antes de escrever |
| O **Então** descreve uma mensagem sem o texto exato | Use o texto que a tela mostra e registre no resumo: "texto observado, não definido na especificação" |
| O **Quando** é uma ação que a tela impede (rover indisponível) | Não force o clique. Verifique o estado que impede a ação (`toBeDisabled`, ausência do preço) |
| O **Então** não tem correspondência clara na tela | Automatize o que é verificável, use o elemento mais próximo e registre a divergência no resumo |
| O **Dado** exige estado que `db.ts` não cobre | Crie a função seguindo `docs/schemas.md`. Não invente coluna nem tabela |
| O cenário depende de lacuna de `docs/kiosk/README.md` | Não automatize. Registre como pendente |
| A tela se comporta diferente do **Então** | O teste fica falhando. Reporte como possível defeito do produto |
