# Relatório de execução

- **Cenário:** Esquema do Cenário "Idade mínima de 18 anos completos na data da reserva" ([`docs/kiosk/dados-e-confirmacao.md`](../../docs/kiosk/dados-e-confirmacao.md), com o Contexto do arquivo), linha 2 dos Exemplos: situação "completa 18 anos amanhã", resultado "recusada, e eu sou informado de que preciso ter 18 anos completos"
- **Status:** Passou
- **Data e hora de início:** 06/12/2026 19:07, horário local (-03)
- **Duração:** 28 s (19:07:55 a 19:08:23)
- **Execução:** Playwright MCP, Google Chrome com janela visível, `http://localhost:3000`

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Escolhi um rover disponível e a quantidade de diárias | Rover disponível e diárias escolhidas | Tycho XR (RVR-001), USD 50.00 por diária, 1 diária; resumo da locação: "1 diária × USD 50.00", Total USD 50.00 | ok |
| Quando | Informo dados válidos de um cliente que completa 18 anos amanhã | Dados válidos, com nascimento 18 anos antes de amanhã | Nome "Bruno Idade Limite", e-mail "bruno.idade@example.com", passaporte "ADT2IDADE01", data de nascimento "07/12/2008" (execução em 06/12/2026) | ok |
| E | Confirmo a reserva | Ação de confirmar | "Confirmar reserva" acionado | ok |
| Então | A reserva é recusada | Reserva não confirmada | A tela permaneceu em "Seus dados" (passo 3 de 4), sem "Reserva confirmada!", sem recibo e sem código de reserva; o campo "Data de nascimento" ficou marcado como inválido | atendido |
| Então (cont.) | Eu sou informado de que preciso ter 18 anos completos | Mensagem com esse sentido | Alerta junto à data de nascimento: "O piloto precisa ter 18 anos ou mais." | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/idade-minima-de-18-anos-completos-na-data-da-reserva-linha-2/01-linha-2-dados-preenchidos.png`: dados preenchidos antes de confirmar.
- `output/idade-minima-de-18-anos-completos-na-data-da-reserva-linha-2/02-linha-2-reserva-recusada-idade.png`: reserva recusada, com a mensagem de idade mínima.

## Observações e limitações

- **Linha executada:** só a linha 2 dos Exemplos ("completa 18 anos amanhã"). A linha 1 ("completa 18 anos hoje") não fez parte desta execução.
- **Dados escolhidos por mim:** o cenário pede "dados válidos" sem fixá-los. Usei o rover Tycho XR (primeiro disponível no catálogo) com a diária inicial (1 diária), o nome "Bruno Idade Limite", o e-mail "bruno.idade@example.com" e o passaporte exclusivo "ADT2IDADE01".
- **Cálculo da data:** execução em 06/12/2026, no horário local da máquina (-03). Quem nasceu em 07/12/2008 completa 18 anos em 07/12/2026, ou seja, amanhã. O fuso de referência da "data da reserva" está em aberto na pendência P1 do [`docs/kiosk/README.md`](../../docs/kiosk/README.md). Como a execução foi às 19:08 (-03), 22:08 em UTC, a data era 06/12/2026 nos dois fusos.
- **Texto observado:** "O piloto precisa ter 18 anos ou mais.", exibido como alerta abaixo do campo "Data de nascimento", que ficou destacado. O texto exato não é definido pelos requisitos (pendência P4 do README), então foi validado só o sentido.
- **Fora do escopo desta linha:** os demais dados continuaram preenchidos após a recusa (nome, e-mail, passaporte e data), mas esta linha dos Exemplos não pede essa validação.
- **Catálogo:** ao entrar no catálogo, o Orion (RVR-005) aparecia como "Indisponível", efeito da reserva confirmada na execução de [`ver-o-recibo-completo-depois-de-confirmar`](../ver-o-recibo-completo-depois-de-confirmar/relatorio.md). Isso não interferiu neste cenário.

## Massa deixada no banco

Nenhuma. A reserva foi recusada e nenhum código de reserva foi gerado.

## Encerramento do navegador

- **Aba fechada:** sim, pelo Playwright MCP (`browser_close`).
- **Fechamento confirmado:** sim. A listagem de abas (`browser_tabs`, ação `list`) mostrou apenas `about:blank`, sem a aba de `localhost:3000` usada no teste.
