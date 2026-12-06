# Funcionalidade: Dados do cliente e confirmação

**Como** cliente do Rover Ride, **eu quero** informar meus dados e confirmar a reserva do rover que escolhi, **para que** eu receba o recibo e retire o rover pagando na retirada.

**Origem:** `docs/requirements.md`, RF-16 a RF-23, Regra 4.1 (condições da locação) e Regra 4.2 (validações dos dados do cliente).

**Contexto:**  
**Dado** que escolhi um rover disponível e a quantidade de diárias

## Caminho principal

### Cenário: Conferir o resumo da locação antes de confirmar

*Regra de origem: RF-16, Regra 4.1 (valor total)*  
**Dado** que o rover escolhido tem diária de USD 60.00 e escolhi 2 diárias  
**Quando** eu sigo para informar meus dados  
**Então** eu vejo no resumo o rover escolhido, 2 diárias, a diária de USD 60.00 e o total de USD 120.00

### Cenário: Confirmar a reserva com dados válidos

*Regra de origem: RF-17, RF-21, RF-24*  
**Quando** eu informo nome completo, e-mail, passaporte e data de nascimento válidos de um cliente com 30 anos  
**E** confirmo a reserva  
**Então** a reserva é confirmada  
**E** eu recebo o recibo da reserva

### Cenário: Ver a data de nascimento e o passaporte no formato do totem

*Regra de origem: RF-18*  
**Quando** eu informo meu passaporte em letras minúsculas e minha data de nascimento  
**Então** o passaporte é apresentado em letras maiúsculas  
**E** a data de nascimento é apresentada no formato DD/MM/AAAA

### Cenário: Confirmar com passaporte que só tem reservas canceladas

*Regra de origem: Regra 4.1 (reserva cancelada deixa de ocupar o passaporte)*  
**Dado** que meu passaporte tem apenas uma reserva cancelada  
**Quando** eu informo dados válidos com esse passaporte  
**E** confirmo a reserva  
**Então** a reserva é confirmada

### Cenário: Voltar dos meus dados para a escolha das diárias

*Regra de origem: Jornada 3.1 (o cliente pode voltar às etapas anteriores antes de confirmar a reserva), RF-12 (1 diária só quando nenhuma opção válida foi definida)*  
**Dado** que escolhi 2 diárias  
**Quando** eu decido voltar antes de confirmar a reserva  
**Então** eu volto à escolha das diárias do rover que escolhi  
**E** as 2 diárias que eu tinha escolhido continuam escolhidas

## Idade mínima

### Esquema do Cenário: Idade mínima de 18 anos completos na data da reserva

*Regra de origem: RF-20, Regra 4.2 (data de nascimento)*  
*Técnica: valores-limite na fronteira dos 18 anos completos.*  
**Quando** eu informo dados válidos de um cliente que <situação>  
**E** confirmo a reserva  
**Então** a reserva é <resultado>

**Exemplos:**

| situação | resultado |
|---|---|
| completa 18 anos hoje | confirmada |
| completa 18 anos amanhã | recusada, e eu sou informado de que preciso ter 18 anos completos |

### Cenário: Recusar data de nascimento inexistente

*Regra de origem: Regra 4.2 (data de nascimento válida), RF-19*  
**Quando** eu informo a data de nascimento 31/02/1990 e os demais dados válidos  
**E** confirmo a reserva  
**Então** a data de nascimento é indicada como incorreta  
**E** os demais dados que informei continuam preenchidos

### Cenário: Recusar data de nascimento no futuro

*Regra de origem: Regra 4.2 (data de nascimento válida), RF-19*  
**Quando** eu informo uma data de nascimento posterior a hoje e os demais dados válidos  
**E** confirmo a reserva  
**Então** a reserva não é confirmada  
**E** eu sou informado de que a data de nascimento não é aceita  
**E** os demais dados que informei continuam preenchidos

## Validação dos dados

### Esquema do Cenário: Exigir todos os dados do cliente

*Regra de origem: RF-17, RF-19*  
**Quando** eu deixo <dado> em branco e informo os demais dados válidos  
**E** confirmo a reserva  
**Então** <dado> é indicado como incorreto  
**E** os demais dados que informei continuam preenchidos

**Exemplos:**

| dado |
|---|
| o nome completo |
| o e-mail |
| o passaporte |
| a data de nascimento |

### Esquema do Cenário: Tamanho do nome completo

*Regra de origem: Regra 4.2 (nome de 3 a 120 caracteres), RF-19*  
*Técnica: valores-limite (logo abaixo, no limite e logo acima de cada fronteira).*  
**Quando** eu informo um nome com <tamanho> caracteres e os demais dados válidos  
**E** confirmo a reserva  
**Então** <resultado>

**Exemplos:**

| tamanho | resultado |
|---|---|
| 2 | o nome é indicado como incorreto e os demais dados continuam preenchidos |
| 3 | a reserva é confirmada |
| 120 | a reserva é confirmada |
| 121 | o nome é indicado como incorreto e os demais dados continuam preenchidos |

### Esquema do Cenário: Tamanho do passaporte

*Regra de origem: Regra 4.2 (passaporte de 5 a 30 caracteres), RF-19*  
*Técnica: valores-limite (logo abaixo, no limite e logo acima de cada fronteira).*  
**Quando** eu informo um passaporte com <tamanho> caracteres e os demais dados válidos  
**E** confirmo a reserva  
**Então** <resultado>

**Exemplos:**

| tamanho | resultado |
|---|---|
| 4 | o passaporte é indicado como incorreto e os demais dados continuam preenchidos |
| 5 | a reserva é confirmada |
| 30 | a reserva é confirmada |
| 31 | o passaporte é indicado como incorreto e os demais dados continuam preenchidos |

### Cenário: Recusar e-mail sem formato de e-mail

*Regra de origem: Regra 4.2 (e-mail com formato válido), RF-19*  
**Quando** eu informo o e-mail "cliente.rover.ride" sem o símbolo @ e os demais dados válidos  
**E** confirmo a reserva  
**Então** o e-mail é indicado como incorreto  
**E** os demais dados que informei continuam preenchidos

### Cenário: Recusar e-mail sem ponto no domínio

*Regra de origem: Regra 4.2 (e-mail com formato válido), RF-19*  
**Quando** eu informo o e-mail "ana@rover" e os demais dados válidos  
**E** confirmo a reserva  
**Então** o e-mail é indicado como incorreto  
**E** os demais dados que informei continuam preenchidos

## Condições da confirmação

*Técnica: tabela de decisão das condições de RF-21.*

| # | Rover ainda disponível | Passaporte com outra reserva confirmada | Resultado | Cenário |
|---|---|---|---|---|
| D1 | sim | não | confirma | Confirmar a reserva com dados válidos |
| D2 | sim | sim | recusa | Recusar passaporte que já tem reserva confirmada |
| D3 | não | não | recusa | Recusar quando o rover é reservado por outra pessoa durante o preenchimento |
| D4 | não | sim | recusa | Sem cenário: o resultado é o mesmo de D2 e D3, e o motivo a informar não está definido (pendência P3 do README) |

### Cenário: Recusar passaporte que já tem reserva confirmada

*Regra de origem: RF-21, RF-23, Regra 4.1 (no máximo uma reserva confirmada por passaporte)*  
**Dado** que meu passaporte já tem uma reserva confirmada  
**Quando** eu informo dados válidos com esse passaporte  
**E** confirmo a reserva  
**Então** a reserva é recusada  
**E** eu sou informado de que meu passaporte já tem uma reserva  
**E** os dados que informei continuam preenchidos

### Cenário: Recusar quando o rover é reservado por outra pessoa durante o preenchimento

*Regra de origem: RF-21, RF-23, Regra 4.1 (disponibilidade no momento de registrar a reserva)*  
**Quando** eu informo dados válidos  
**E** outra pessoa confirma uma reserva do mesmo rover antes de mim  
**E** eu confirmo a reserva  
**Então** a reserva é recusada  
**E** eu sou informado de que o rover não está mais disponível  
**E** os dados que informei continuam preenchidos

### Cenário: Recusar passaporte com reserva confirmada informado em letras minúsculas

*Regra de origem: Regra 4.2 (passaporte tratado em letras maiúsculas), Regra 4.1 (uma reserva confirmada por passaporte), RF-21*  
**Dado** que o passaporte "AB12345" já tem uma reserva confirmada  
**Quando** eu informo dados válidos com o passaporte "ab12345"  
**E** confirmo a reserva  
**Então** a reserva é recusada  
**E** eu sou informado de que meu passaporte já tem uma reserva

### Cenário: Não registrar reserva duplicada ao confirmar mais de uma vez

*Regra de origem: RF-22*  
**Quando** eu informo dados válidos  
**E** confirmo a reserva novamente enquanto ela ainda está sendo processada  
**Então** apenas uma reserva é registrada para mim

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-16, Regra 4.1 (valor total) | Conferir o resumo da locação antes de confirmar | — |
| Jornada 3.1 (voltar às etapas anteriores), RF-12 | Voltar dos meus dados para a escolha das diárias | — |
| RF-17 | Confirmar a reserva com dados válidos; Exigir todos os dados do cliente | N07 |
| RF-18 | Ver a data de nascimento e o passaporte no formato do totem | — |
| RF-19 | Exigir todos os dados do cliente; Tamanho do nome completo; Tamanho do passaporte; Recusar e-mail sem formato de e-mail; Recusar e-mail sem ponto no domínio; Recusar data de nascimento inexistente; Recusar data de nascimento no futuro | N07 |
| RF-20 | Idade mínima de 18 anos completos na data da reserva | N06 |
| RF-21 | Confirmar a reserva com dados válidos; Recusar passaporte que já tem reserva confirmada; Recusar quando o rover é reservado por outra pessoa durante o preenchimento | N08, N09 |
| RF-21, Regra 4.2 (passaporte em maiúsculas) | Recusar passaporte com reserva confirmada informado em letras minúsculas | — |
| RF-22 | Não registrar reserva duplicada ao confirmar mais de uma vez | — |
| RF-23 | Recusar passaporte que já tem reserva confirmada; Recusar quando o rover é reservado por outra pessoa durante o preenchimento | N08, N09 |
| Regra 4.1 (reserva cancelada) | Confirmar com passaporte que só tem reservas canceladas | — |
| Regra 4.2 (validações) | Tamanho do nome completo; Tamanho do passaporte; Recusar e-mail sem formato de e-mail; Recusar e-mail sem ponto no domínio; Recusar data de nascimento inexistente; Recusar data de nascimento no futuro | N07 |

Pendências desta funcionalidade: P1 a P6 em [README.md](./README.md).
