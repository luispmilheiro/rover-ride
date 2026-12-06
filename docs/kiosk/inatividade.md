# Funcionalidade: Continuidade e inatividade

**Como** cliente do Rover Ride, **eu quero** saber em que etapa estou e poder recomeçar, **e** o totem precisa voltar ao início quando eu o abandono, **para que** o próximo cliente encontre o totem pronto e meus dados não fiquem expostos.

**Origem:** `docs/requirements.md`, RF-39 a RF-46.

## Progresso e recomeço

### Esquema do Cenário: Indicar a etapa atual da reserva

*Regra de origem: RF-39*  
**Quando** eu estou na etapa <etapa> da reserva  
**Então** eu vejo as quatro etapas: Rover, Diárias, Seus dados e Recibo  
**E** a etapa <etapa> está indicada como a atual

**Exemplos:**

| etapa |
|---|
| Rover |
| Diárias |
| Seus dados |
| Recibo |

### Esquema do Cenário: Oferecer "Recomeçar" durante a reserva, exceto no recibo

*Regra de origem: RF-40*  
**Quando** eu estou na etapa <etapa> da reserva  
**Então** a opção "Recomeçar" <disponibilidade>

**Exemplos:**

| etapa | disponibilidade |
|---|---|
| Rover | está disponível |
| Diárias | está disponível |
| Seus dados | está disponível |
| Recibo | não está disponível |

### Cenário: Recomeçar volta à tela inicial

*Regra de origem: RF-40, RF-42 (recomeçar imediatamente), RF-43 (retornar ao início e descartar os dados ainda não confirmados)*  
**Dado** que escolhi um rover e estou informando meus dados da reserva  
**Quando** eu escolho "Recomeçar"  
**Então** eu volto à tela inicial  
**E** ao iniciar uma nova locação, nenhum dos dados anteriores está preenchido

## Inatividade

*Técnica: valores-limite no tempo sem interação (75 segundos) e no tempo de resposta (15 segundos).*

### Esquema do Cenário: Perguntar se ainda estou aí depois de 75 segundos sem interação

*Regra de origem: RF-41*  
**Dado** que estou informando meus dados da reserva  
**Quando** se passam <tempo> sem interação  
**Então** <resultado>

**Exemplos:**

| tempo | resultado |
|---|---|
| 74 segundos | eu não vejo a pergunta "Ainda está aí?" |
| 75 segundos | eu vejo a pergunta "Ainda está aí?" |

### Cenário: Recomeçar a contagem quando eu interajo com o totem

*Regra de origem: RF-41 (75 segundos sem interação contam a partir da última interação)*  
**Dado** que estou informando meus dados da reserva  
**E** se passaram 60 segundos sem interação  
**Quando** eu volto a digitar meus dados  
**E** se passam mais 74 segundos sem interação  
**Então** eu não vejo a pergunta "Ainda está aí?"

### Cenário: Retomar o atendimento durante a contagem

*Regra de origem: RF-42*  
**Dado** que estou informando meus dados da reserva  
**E** a pergunta "Ainda está aí?" apareceu  
**Quando** eu retomo o atendimento antes do fim da contagem  
**Então** eu continuo na etapa em que estava, com os dados que já tinha informado

### Cenário: Recomeçar imediatamente durante a contagem

*Regra de origem: RF-42*  
**Dado** que a pergunta "Ainda está aí?" apareceu  
**Quando** eu escolho recomeçar  
**Então** eu volto à tela inicial

### Esquema do Cenário: Voltar ao início e descartar os dados sem resposta à pergunta

*Regra de origem: RF-41, RF-43*  
**Dado** que escolhi um rover e informei meus dados sem confirmar a reserva  
**E** a pergunta "Ainda está aí?" apareceu  
**Quando** se passam <tempo> sem resposta  
**Então** <resultado>

**Exemplos:**

| tempo | resultado |
|---|---|
| 14 segundos | eu continuo vendo a pergunta "Ainda está aí?" |
| 15 segundos | eu volto à tela inicial e, ao iniciar uma nova locação, nenhum dos dados anteriores está preenchido |

### Cenário: Não contar inatividade na tela inicial

*Regra de origem: RF-44*  
**Dado** que estou na tela inicial  
**Quando** se passam 75 segundos sem interação  
**Então** eu não vejo a pergunta "Ainda está aí?"  
**E** eu continuo na tela inicial

## Erros e idioma

### Cenário: Explicar um erro que impede a continuidade

*Regra de origem: RF-45*  
**Dado** que o totem não consegue se comunicar com o serviço de reservas  
**Quando** eu tento seguir com a reserva  
**Então** eu sou informado do problema  
**E** eu posso tentar novamente ou voltar ao início

### Cenário: Apresentar o atendimento em português brasileiro

*Regra de origem: RF-46*  
**Quando** eu uso o totem  
**Então** os textos do atendimento estão em português brasileiro

## Variantes descartadas

- **Pergunta "Ainda está aí?" no recibo (RF-44):** o RF-44 define que o recibo usa a contagem própria de 60 segundos, e não a pergunta "Ainda está aí?". Esse comportamento está coberto em `recibo.md` (RF-31).
- **Layout vertical adequado ao toque (RF-46):** não há critério verificável definido. Ver P8.

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-39 | Indicar a etapa atual da reserva | — |
| RF-40 | Oferecer "Recomeçar" durante a reserva, exceto no recibo; Recomeçar volta à tela inicial | — |
| RF-41 | Perguntar se ainda estou aí depois de 75 segundos sem interação; Recomeçar a contagem quando eu interajo com o totem | B1 |
| RF-42 | Retomar o atendimento durante a contagem; Recomeçar imediatamente durante a contagem | — |
| RF-43 | Voltar ao início e descartar os dados sem resposta à pergunta | B1 |
| RF-44 | Não contar inatividade na tela inicial; Encerrar o recibo automaticamente depois de 60 segundos (em `recibo.md`) | B2 |
| RF-45 | Explicar um erro que impede a continuidade | — |
| RF-46 | Apresentar o atendimento em português brasileiro | — |

Pendências desta funcionalidade: P4, P7 e P8 em [README.md](./README.md).
