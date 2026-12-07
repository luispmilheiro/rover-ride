# Resumo da automação

- **Cenário(s):** [nome] — **Tag:** [@N06]
- **Spec:** `playwright/e2e/kiosk/<arquivo>.spec.ts`
- **Page Objects:** [caminhos criados ou apenas reutilizados]
- **Fixture:** [ex.: `app.kiosk.bookingPage` adicionado em `createApp` / nenhuma alteração]
- **Massa:** [funções de `db.ts`, rover de teste, como é limpa]
- **Comando:** `npx playwright test --grep @N06`
- **Resultado da execução:** [passou | falhou (produto) | falhou (automação, já corrigida) | não executado]
- **Vezes em série:** `--repeat-each=3 --workers=1` — [estável | instável | não rodou]
- **Em paralelo com a suíte:** [sem colisão | colisão (descrever) | não rodou]

## Observações

- Textos de tela não definidos no Gherkin:
- Locators sem role/label/placeholder/testid:
- Decisões de arquitetura usadas ou registradas (`docs/arquitetura.md`):

## Falha de produto (se houver)

- Esperado (Então):
- Observado:
- Evidência (`test-results/` ou relatório):

## O que não foi feito

- [config, credenciais, refatoração, dependências, etc.]
