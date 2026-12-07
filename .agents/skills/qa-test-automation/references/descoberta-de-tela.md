# Descoberta de tela com o Playwright MCP (Rover Ride)

O cenário diz **o que** acontece; a tela diz **como**. Antes de escrever o Page Object, percorra o caminho na aplicação e anote os elementos reais.

## Ambiente

- URL: `http://localhost:3000` (app iniciado com `yarn start` na pasta do pacote).
- Kiosk em layout vertical 9:16, sem login. Jornadas: **"Quero alugar um Rover"** (Rover → Diárias → Seus dados → Recibo) e **"Consultar minha reserva"**.
- Não invente outra URL nem caminho: anote os caminhos que a navegação mostrar.

## Procedimento

1. Confirme que a aplicação responde em `http://localhost:3000`. Se não responder, não invente a tela: siga só com Page Objects já existentes e entregue como "não executado".
2. Use **somente** o Playwright MCP da sessão (navegação, snapshot de acessibilidade, clique, digitação, abas). Não use script, `curl` ou outro navegador para descobrir a tela.
3. Abra a tela inicial e siga o caminho do cenário.
4. Leia o **snapshot de acessibilidade** de cada tela (papel, nome acessível, estado).
5. Execute as ações do **Quando** para ver as telas seguintes e o resultado do **Então**.
6. Anote, por tela: caminho da URL, cada elemento usado e o locator segundo a ordem abaixo.
7. Feche a aba ao terminar.

## Cuidados

- **Não confirme reservas com rovers do seed só para explorar.** Uma reserva confirmada deixa o rover indisponível para todos os testes. Se precisar ver o recibo, use um rover de teste inserido pelo banco e apague a massa no fim (`massa-de-teste.md`).
- Se reservou algo durante a descoberta, limpe antes de terminar (reserva e rover de teste).
- Se todos os rovers aparecem indisponíveis, há reservas confirmadas sobrando no banco: avise o usuário, não apague o que o teste não criou.

## Ordem de locators

| Prioridade | Locator | Quando |
|---|---|---|
| 1 | `getByRole(papel, { name })` | Botões, links, títulos, diálogos, alertas, campos, opções de diária |
| 2 | `getByLabel(rótulo)` | Campos do formulário (nome, e-mail, passaporte, data de nascimento) |
| 3 | `getByPlaceholder(texto)` | Campo de busca da consulta, se não tiver rótulo |
| 4 | `getByTestId(id)` | Quando a semântica não basta (ex.: card de um rover específico) |

Evite XPath, subidas no DOM (`/..`) e classes CSS. `getByText` só se a tela não oferecer nada acima; registre no resumo.

## Estados que a descoberta precisa revelar

- **Card de rover:** como localizar **o rover do teste** (nome do modelo, código, testid). Nunca planeje asserção por índice da lista, exceto no N01, conforme a estratégia de catálogo de `docs/arquitetura.md`.
- **Rover indisponível:** como a tela marca "Indisponível", a ausência do preço e o bloqueio da seleção (botão desabilitado? card sem ação?).
- **Diárias:** opções 1, 2 e 3, qual vem selecionada, onde aparece o total.
- **Formulário:** como a tela indica campo inválido (mensagem por campo, `aria-invalid`) e se mantém os outros valores.
- **Data de nascimento:** formato aceito pelo campo (DD/MM/AAAA, RF-18) e se é `textbox` ou `date`.
- **Recibo:** "Reserva confirmada!", código `LR-XXXXXX`, rótulo "Piloto", passaporte em maiúsculas, "Pagamento na retirada".
- **Mensagens dinâmicas:** anote o texto de cada estado que o cenário usa.
- **Contraprova:** quando a asserção verifica um estado (desabilitado, vazio, ausente), confirme na tela que o estado oposto existe.
