# Relatório de execução

- **Cenário:** Ver o recibo completo depois de confirmar ([`docs/kiosk/recibo.md`](../../docs/kiosk/recibo.md), com o Contexto do arquivo)
- **Status:** Passou
- **Data e hora de início:** 06/12/2026 19:06, horário local (-03)
- **Duração:** 1 min 4 s (19:06:29 a 19:07:33)
- **Execução:** Playwright MCP, Google Chrome com janela visível, `http://localhost:3000`

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto | Rover com diária de USD 60.00 por 2 diárias | Rover de USD 60.00 e 2 diárias escolhidas | Rover Orion (RVR-005), USD 60.00 por diária, opção "2 diárias USD 120.00" marcada; resumo da locação: "2 diárias × USD 60.00", Total USD 120.00 | ok |
| Contexto | Dados válidos com nome "Ana Souza" e passaporte "ab12345" | Dados preenchidos | Nome "Ana Souza", e-mail "ana.souza@example.com", passaporte digitado "ab12345", data de nascimento "15/03/1990" | ok |
| Quando | Eu confirmo a reserva | Ação de confirmar | "Confirmar reserva" acionado | ok |
| Então | Mensagem "Reserva confirmada!" com o recibo no próprio totem | Mensagem e recibo na tela | Título "Reserva confirmada!" e o recibo da reserva na mesma tela, passo 4 de 4 · Recibo | atendido |
| E | Data e hora da reserva, código de confirmação e identificação do rover | Os três itens no recibo | Data "06/12/2026 22:07"; código da reserva "LR-WVSWU8"; Rover "Orion", Código "RVR-005" | atendido |
| E | 2 diárias, diária de USD 60.00, total de USD 120.00 e "Pagamento na retirada" | Os quatro itens no recibo | "2 diárias × USD 60.00 · USD 120.00"; "TOTAL USD 120.00"; "Pagamento na retirada" | atendido |
| E | Orientação para apresentar o código da reserva na retirada | Orientação presente | "Apresente este código na retirada." | atendido |

## Falhas ou bloqueios

Nenhum.

## Evidências

- `output/ver-o-recibo-completo-depois-de-confirmar/01-preparacao-passaporte-sem-reserva.png`: consulta por "AB12345" antes da execução, com "Nenhuma reserva encontrada".
- `output/ver-o-recibo-completo-depois-de-confirmar/02-orion-2-diarias.png`: Orion com 2 diárias escolhidas.
- `output/ver-o-recibo-completo-depois-de-confirmar/03-dados-preenchidos.png`: resumo da locação e dados do cliente antes de confirmar.
- `output/ver-o-recibo-completo-depois-de-confirmar/04-recibo-reserva-confirmada.png`: "Reserva confirmada!" e o recibo completo.

## Observações e limitações

- **Preparação pela interface:** antes de reservar, consultei o passaporte "AB12345" em "Consultar minha reserva" para garantir que ele não tinha reserva confirmada. Resultado: "Nenhuma reserva encontrada". Nenhum acesso ao banco.
- **Escolha do rover:** o Orion (RVR-005) foi o único rover disponível com diária de USD 60.00 no catálogo no momento da execução.
- **Dados não definidos pelo cenário:** o e-mail "ana.souza@example.com" e a data de nascimento "15/03/1990" (cliente com 36 anos) foram escolhidos por mim como dados válidos.
- **Valores observados que o cenário não define:**
  - código da reserva no formato `LR-` seguido de 6 caracteres ("LR-WVSWU8");
  - valores exibidos como "USD 60.00" e "USD 120.00";
  - data e hora no formato "DD/MM/AAAA HH:MM";
  - o passaporte digitado em minúsculas apareceu em maiúsculas no campo ("AB12345") e no recibo; a data de nascimento recebeu a máscara "15/03/1990".
- **Data e hora do recibo:** o recibo mostrou "06/12/2026 22:07", e o horário local da máquina de execução era 19:07 (-03). A diferença coincide com 3 horas. O cenário pede apenas que a data e a hora da reserva apareçam, sem definir o fuso, então isso não altera o status. O fuso de referência da "data da reserva" está em aberto na pendência P1 do [`docs/kiosk/README.md`](../../docs/kiosk/README.md).
- **Contagem do recibo:** o rodapé mostrou "Voltando ao início em 58 s" e o botão "Concluir". Isso não foi validado aqui: pertence a outros cenários (RF-30, RF-31).
- **Incidente de execução, corrigido:** na primeira tentativa, o clique na opção "2 diárias" não foi aplicado, e o fluxo avançou com 1 diária. Voltei pelo botão "Voltar", escolhi 2 diárias, descartei a evidência gerada na tentativa e refiz os passos. A reserva só foi confirmada na segunda passagem, com 2 diárias.

## Massa deixada no banco

| Código da reserva | Rover | Passaporte | Situação |
|---|---|---|---|
| LR-WVSWU8 | Orion (RVR-005) | AB12345 | confirmada: apagar a linha em `orders` no Supabase |

## Encerramento do navegador

- **Aba fechada:** sim, pelo Playwright MCP (`browser_close`).
- **Fechamento confirmado:** sim. A listagem de abas (`browser_tabs`, ação `list`) mostrou apenas `about:blank`, sem a aba de `localhost:3000` usada no teste.
