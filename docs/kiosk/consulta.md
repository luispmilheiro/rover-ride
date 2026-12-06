# Funcionalidade: Consulta de reserva

**Como** cliente do Rover Ride, **eu quero** encontrar a minha reserva pelo passaporte ou pelo código, **para que** eu reveja o recibo antes da retirada.

**Origem:** `docs/requirements.md`, RF-03, RF-32 a RF-38, Regra 4.1 (reserva cancelada) e Regra 4.2 (consulta).

**Contexto:**  
**Dado** que existe uma reserva confirmada de código "LR-7D2X5Q" para o passaporte "AB12345"

## Acesso

### Cenário: Acessar a consulta pela tela inicial

*Regra de origem: RF-03*  
**Quando** eu escolho "Consultar minha reserva" na tela inicial  
**Então** eu posso informar o passaporte ou o código da reserva

## Busca encontrada

### Esquema do Cenário: Encontrar a reserva pelo código ou pelo passaporte

*Regra de origem: RF-32, RF-34, Regra 4.2 (consulta)*  
*Técnica: classes de equivalência (código × passaporte; maiúsculas × minúsculas; com e sem espaços nas pontas).*  
**Quando** eu consulto por <termo>  
**Então** eu vejo a reserva de código "LR-7D2X5Q"

**Exemplos:**

| termo |
|---|
| "LR-7D2X5Q" |
| "lr-7d2x5q" |
| "  LR-7D2X5Q  " |
| "AB12345" |
| "ab12345" |
| "  AB12345  " |

### Cenário: Ver o recibo da reserva com o título "Sua reserva"

*Regra de origem: RF-36*  
**Quando** eu consulto pelo código "LR-7D2X5Q"  
**Então** eu vejo o título "Sua reserva"  
**E** eu vejo o mesmo conteúdo do recibo apresentado na confirmação da reserva

### Cenário: Dar prioridade ao código quando o termo corresponde a um código e a um passaporte

*Regra de origem: Regra 4.2 (consulta: o código da reserva tem prioridade)*  
**Dado** que existe outra reserva confirmada de código "LR-9K4M2P" para o passaporte "LR-7D2X5Q"  
**Quando** eu consulto por "LR-7D2X5Q"  
**Então** eu vejo a reserva de código "LR-7D2X5Q"  
**E** eu não vejo a reserva de código "LR-9K4M2P"

### Cenário: Encontrar a reserva confirmada de um passaporte que também tem reserva cancelada

*Regra de origem: RF-35, Regra 4.1 (reserva cancelada permanece no histórico)*  
**Dado** que o passaporte "AB12345" também tem uma reserva cancelada de código "LR-1A2B3C"  
**Quando** eu consulto por "AB12345"  
**Então** eu vejo a reserva de código "LR-7D2X5Q"

## Busca sem resultado

### Esquema do Cenário: Não encontrar reserva cancelada, inexistente ou com valor parcial

*Regra de origem: RF-34 (correspondência exata), RF-35, RF-37*  
*Técnica: classes de equivalência inválidas da busca.*  
**Dado** que existe uma reserva cancelada de código "LR-1A2B3C" para o passaporte "CD67890"  
**Quando** eu consulto por <termo>  
**Então** eu vejo "Nenhuma reserva encontrada"

**Exemplos:**

| termo | classe |
|---|---|
| "LR-1A2B3C" | código de reserva cancelada |
| "CD67890" | passaporte que só tem reserva cancelada |
| "LR-7D2X" | parte de um código |
| "AB123" | parte de um passaporte |
| "LR-000000" | código que não existe |

## Campo obrigatório

### Esquema do Cenário: Exigir o termo de busca antes de consultar

*Regra de origem: RF-33, RF-34 (espaços no início e no fim são desconsiderados)*  
**Quando** eu consulto com o campo de busca <preenchimento>  
**Então** eu sou informado de que preciso preencher o campo de busca  
**E** nenhuma busca é realizada

**Exemplos:**

| preenchimento |
|---|
| vazio |
| só com espaços |

## Encerramento

### Esquema do Cenário: Fazer uma nova busca ou encerrar depois do resultado

*Regra de origem: RF-38*  
**Dado** que consultei por <termo> e vi o resultado  
**Quando** eu <ação>  
**Então** <resultado>

**Exemplos:**

| termo | ação | resultado |
|---|---|---|
| "AB12345" | faço uma nova busca | eu posso informar outro passaporte ou código |
| "AB12345" | encerro o atendimento | eu volto à tela inicial |
| "ZZ99999" | faço uma nova busca | eu posso informar outro passaporte ou código |
| "ZZ99999" | encerro o atendimento | eu volto à tela inicial |

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-03 | Acessar a consulta pela tela inicial | — |
| RF-32, RF-34 | Encontrar a reserva pelo código ou pelo passaporte | N10 |
| RF-33, RF-34 | Exigir o termo de busca antes de consultar | N12 |
| RF-35 | Encontrar a reserva confirmada de um passaporte que também tem reserva cancelada; Não encontrar reserva cancelada, inexistente ou com valor parcial | N11 |
| RF-36 | Encontrar a reserva pelo código ou pelo passaporte; Ver o recibo da reserva com o título "Sua reserva" | N10 |
| RF-37 | Não encontrar reserva cancelada, inexistente ou com valor parcial | N11 |
| RF-38 | Fazer uma nova busca ou encerrar depois do resultado | — |
| Regra 4.2 (prioridade do código) | Dar prioridade ao código quando o termo corresponde a um código e a um passaporte | B3 |

Pendências desta funcionalidade: P4 e P7 em [README.md](./README.md).
