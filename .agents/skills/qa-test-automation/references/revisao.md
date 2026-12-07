# Revisão antes de entregar (Rover Ride)

Passe por todos os itens. Corrija o que falhar e só então entregue.

## Fidelidade ao cenário

- [ ] O título de cada teste é o nome do cenário (ou cenário + linha de Exemplos) **com a tag** da cobertura.
- [ ] `npx playwright test --grep @Nxx` encontra o teste.
- [ ] Existe uma asserção para cada **Então** e cada **E**, e nenhuma além delas.
- [ ] Nenhum passo, regra ou resultado foi inventado.
- [ ] O teste **prova** o que o cenário diz (falharia se o comportamento estivesse errado).
- [ ] Textos observados na tela e não definidos na especificação estão no resumo.

## Arquitetura

- [ ] Spec em `playwright/e2e/kiosk/` e import de `{ test, expect }` de `../../support`.
- [ ] Page Objects novos em `playwright/support/pages/kiosk/` e registrados no grupo `kiosk` de `createApp`.
- [ ] Nenhum `new XxxPage(page)` no spec.
- [ ] `goto` com caminho relativo.
- [ ] Nenhum teste ou Page Object existente foi refatorado sem pedido.
- [ ] `playwright.config.ts`, connection string e dependências não foram alterados sem pedido.

## Locators e esperas

- [ ] Ordem: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByTestId`.
- [ ] Não há XPath, subida no DOM nem classe CSS.
- [ ] Não há `waitForTimeout`; tempo controlado com `page.clock`.
- [ ] Cada asserção de estado teve contraprova na tela.

## Dados

- [ ] Passaporte, e-mail e códigos exclusivos (Faker no spec); valores-limite montados com o tamanho exato.
- [ ] Idade com `birthDateForAge`, sem data fixa.
- [ ] O teste limpa a própria massa antes de agir (`cleanRover` / `cleanAndInsertRover`) e ao terminar, mesmo quando falha (`docs/arquitetura.md`).
- [ ] Rovers do seed não foram alterados, apagados nem deixados reservados.
- [ ] Connection string e senhas não foram copiadas para a skill nem para o resumo.

## Execução

- [ ] Rodou, e o resultado no resumo é o que aconteceu.
- [ ] Rodou mais de uma vez em série (`--repeat-each=3 --workers=1`), sem variar o resultado.
- [ ] Rodou junto com os outros specs em paralelo, sem colisão.
- [ ] `npx playwright test --list` carrega sem erro.
- [ ] Falhas de produto reportadas com esperado e observado, sem asserção alterada.
- [ ] Nenhum `test.only`, `test.skip` ou asserção comentada ficou no código.
