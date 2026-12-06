# Funcionalidade: Recibo da reserva

**Como** cliente do Rover Ride, **eu quero** receber o recibo da minha reserva no próprio totem, **para que** eu saiba o código e os valores para retirar o rover.

**Origem:** `docs/requirements.md`, RF-24 a RF-31 e Regra 4.1 (pagamento na retirada).

**Contexto:**  
**Dado** que escolhi um rover com diária de USD 60.00 por 2 diárias  
**E** informei dados válidos com o nome "Ana Souza" e o passaporte "ab12345"

## Conteúdo do recibo

### Cenário: Ver o recibo completo depois de confirmar

*Regra de origem: RF-24, RF-25, RF-26, RF-27, RF-29, Regra 4.1 (pagamento na retirada)*  
**Quando** eu confirmo a reserva  
**Então** eu vejo a mensagem "Reserva confirmada!" com o recibo no próprio totem  
**E** o recibo mostra a data e hora da reserva, o código de confirmação e a identificação do rover  
**E** o recibo mostra 2 diárias, a diária de USD 60.00, o total de USD 120.00 e "Pagamento na retirada"  
**E** eu sou orientado a apresentar o código da reserva na retirada

### Cenário: Identificar o cliente como Piloto, sem e-mail e sem data de nascimento

*Regra de origem: RF-28, Regra 4.2 (passaporte tratado em letras maiúsculas)*  
**Quando** eu confirmo a reserva  
**Então** o recibo me identifica sob o rótulo "Piloto" com o nome "Ana Souza" e o passaporte "AB12345"  
**E** o recibo não mostra o meu e-mail  
**E** o recibo não mostra a minha data de nascimento

## Encerramento

### Cenário: Concluir o atendimento a partir do recibo

*Regra de origem: RF-30*  
**Dado** que estou vendo o recibo da minha reserva  
**Quando** eu concluo o atendimento  
**Então** eu volto à tela inicial

### Esquema do Cenário: Encerrar o recibo automaticamente depois de 60 segundos

*Regra de origem: RF-31, RF-44 (no recibo, contagem própria de 60 segundos)*  
*Técnica: valores-limite no tempo de exibição do recibo.*  
**Dado** que estou vendo o recibo da minha reserva  
**Quando** se passam <tempo> sem que eu conclua o atendimento  
**Então** <resultado>

**Exemplos:**

| tempo | resultado |
|---|---|
| 59 segundos | eu continuo vendo o recibo |
| 60 segundos | eu volto à tela inicial |

## Variantes descartadas

- **Recibo "inspirado em tickets de impressora térmica" (RF-25):** é estilo visual, sem comportamento verificável. Não virou cenário.

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-24, RF-25, RF-26, RF-27, RF-29 | Ver o recibo completo depois de confirmar | N04 |
| RF-28 | Identificar o cliente como Piloto, sem e-mail e sem data de nascimento | N04 |
| Regra 4.1 (pagamento na retirada) | Ver o recibo completo depois de confirmar | N04 |
| RF-30 | Concluir o atendimento a partir do recibo | — |
| RF-31, RF-44 | Encerrar o recibo automaticamente depois de 60 segundos | B2 |

Esta funcionalidade não tem pendências em aberto no [README.md](./README.md).
