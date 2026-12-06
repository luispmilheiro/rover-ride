# Execução com IA

Cenários de [`docs/kiosk/`](../docs/kiosk/README.md) executados no navegador com o Playwright MCP, usando a skill [`qa-test-executor`](../.agents/skills/qa-test-executor/SKILL.md), contra o Kiosk em `http://localhost:3000`. Cada pasta traz o relatório e as evidências em PNG.

| Cenário | Tipo | Status | Data | Relatório |
|---|---|---|---|---|
| Ver o recibo completo depois de confirmar ([recibo.md](../docs/kiosk/recibo.md)) | Reserva confirmada com o recibo | Passou | 06/12/2026 | [relatorio.md](./ver-o-recibo-completo-depois-de-confirmar/relatorio.md) |
| Idade mínima de 18 anos completos na data da reserva, linha 2: "completa 18 anos amanhã" ([dados-e-confirmacao.md](../docs/kiosk/dados-e-confirmacao.md)) | Reserva recusada (idade) | Passou | 06/12/2026 | [relatorio.md](./idade-minima-de-18-anos-completos-na-data-da-reserva-linha-2/relatorio.md) |
