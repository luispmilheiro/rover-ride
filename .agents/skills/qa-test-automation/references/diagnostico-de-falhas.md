# Diagnóstico de falhas (Rover Ride)

Usado ao rodar um teste recém-criado (passo 7) e no modo `corrigir`.

## Como rodar o recorte certo

```bash
npx playwright test --grep @N06
npx playwright test playwright/e2e/kiosk/<arquivo>.spec.ts --project=kiosk
```

Instabilidade: `--repeat-each=5 --workers=1` no mesmo recorte. Depois, rode o arquivo junto com os outros em paralelo: colisão de massa só aparece assim.

## Onde olhar

1. Mensagem no terminal: linha, locator, esperado e recebido.
2. `error-context.md` em `test-results/`.
3. Screenshot e trace na mesma pasta.
4. Relatório HTML: `npx playwright show-report` (ou a pasta configurada em `reporter`).
5. Se ainda houver dúvida, reproduza o caminho com o Playwright MCP.

## Classifique a causa antes de mexer

| Causa | Sinais típicos | O que fazer |
|---|---|---|
| **Locator** | Elemento não encontrado; strict mode (mais de um); texto ou papel mudou | Corrija o locator no Page Object, pela ordem de `descoberta-de-tela.md` |
| **Sincronização** | Passa às vezes; age antes da tela carregar; campos vazios ao confirmar ou página inteira recarregada no trace (mais na Vercel) | Espere estado visível; o `go()` do Page Object termina com `waitForApp` (`docs/arquitetura.md`, decisão 11). Nunca `waitForTimeout` |
| **Relógio** | B1/B2 não mostram o aviso; contagem não termina | `clock.install()` antes do `goto`? O tempo avança com `passSeconds` de `helpers.ts` (ver `docs/arquitetura.md`)? |
| **Dados** | `duplicate key`; rover já indisponível; passaporte já tem reserva; catálogo com rover de outro teste | Dados exclusivos por teste; `cleanRover` / `cleanAndInsertRover` antes de agir; apagar `orders` antes de `rovers` |
| **Idade/data** | N06 falha só em certos horários ou datas | Conferir se `birthDateForAge` usa a mesma referência de "hoje" que o app (`docs/arquitetura.md`) antes de mexer no teste |
| **Ambiente** | `localhost:3000` fora do ar; `DATABASE_URL` ausente; banco `ENOTFOUND` / SSL / auth; `Executable doesn't exist` | Não altere teste, `baseURL` nem `db.ts`. Entregue como "não executado". Navegador ausente: `npx playwright install chromium`, com autorização |
| **Produto** | Tela diferente do **Então**, de forma consistente | Não altere a asserção. Reporte esperado e observado |

## Regras da correção

- Corrija só a causa identificada. Uma correção por vez, rodando de novo depois.
- **Nunca** altere asserção, valor esperado ou título para o teste passar.
- **Nunca** use `test.skip`, `retries` no teste ou comentários para esconder a falha. Não mude `retries` do `playwright.config.ts`.
- Se a causa não ficar clara, entregue o diagnóstico com evidências e hipóteses, sem alterar o código.
- Se a massa de um teste interrompido ficou no banco, apague **só** a massa de teste (rovers e passaportes do teste), nunca dados do seed.
