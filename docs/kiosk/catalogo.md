# Funcionalidade: Catálogo de rovers

**Como** cliente do Rover Ride, **eu quero** ver a frota e escolher um rover disponível, **para que** eu possa alugá-lo.

**Origem:** `docs/requirements.md`, RF-01, RF-02, RF-04 a RF-09 e Regra 4.1 (disponibilidade do rover).

## Início da locação

### Cenário: Apresentar a identidade do Rover Ride na tela inicial

*Regra de origem: RF-01*  
**Quando** eu chego ao totem  
**Então** eu vejo a identidade Rover Ride e uma imagem de destaque  
**E** eu vejo o slogan "A Lua é grande demais para ir a pé."

### Cenário: Iniciar a locação pela tela inicial

*Regra de origem: RF-02*  
**Quando** eu escolho "Quero alugar um Rover"  
**Então** eu vejo o catálogo de rovers

## Catálogo

### Cenário: Ver todos os rovers em ordem crescente de diária

*Regra de origem: RF-04, RF-05*  
**Dado** que existem rovers cadastrados com diárias de USD 70.00, USD 50.00 e USD 60.00  
**Quando** eu abro o catálogo  
**Então** eu vejo todos os rovers cadastrados em uma única lista, sem divisão por categorias  
**E** os rovers aparecem na ordem das diárias USD 50.00, USD 60.00 e USD 70.00

### Cenário: Desempatar pelo código do rover quando a diária é igual

*Regra de origem: RF-05*  
*Técnica: classes de equivalência da ordenação (diárias diferentes × diárias empatadas).*  
**Dado** que existem dois rovers com a mesma diária, de códigos RVR-031 e RVR-030  
**Quando** eu abro o catálogo  
**Então** o rover de código RVR-030 aparece antes do rover de código RVR-031

### Cenário: Ver as informações de cada rover

*Regra de origem: RF-06*  
**Quando** eu abro o catálogo  
**Então** cada rover mostra foto ou ilustração, nome do modelo, número de lugares e autonomia

### Cenário: Escolher um rover disponível

*Regra de origem: RF-07*  
**Dado** que um rover não tem reserva confirmada  
**Quando** eu abro o catálogo  
**Então** esse rover mostra o valor da diária  
**E** eu consigo escolhê-lo para seguir para as diárias

## Disponibilidade

*Técnica: transição de estados do rover (disponível → indisponível ao confirmar uma reserva; indisponível → disponível quando a reserva é cancelada).*

### Cenário: Manter visível o rover com reserva confirmada, sem preço e sem seleção

*Regra de origem: RF-08, Regra 4.1*  
**Dado** que um rover tem uma reserva confirmada  
**Quando** eu abro o catálogo  
**Então** esse rover continua visível, identificado como "Indisponível"  
**E** ele não mostra o valor da diária  
**E** eu não consigo escolhê-lo

### Cenário: O rover fica indisponível depois da minha reserva

*Regra de origem: Regra 4.1 (cada rover é uma unidade individual, com no máximo uma reserva confirmada)*  
**Dado** que eu confirmei a reserva de um rover  
**Quando** eu inicio uma nova locação  
**Então** esse rover aparece no catálogo como "Indisponível"

### Cenário: O rover volta a ficar disponível quando a reserva é cancelada

*Regra de origem: Regra 4.1 (reserva cancelada deixa de ocupar o rover)*  
**Dado** que um rover tem apenas reservas canceladas  
**Quando** eu abro o catálogo  
**Então** esse rover mostra o valor da diária  
**E** eu consigo escolhê-lo

## Exceções

### Cenário: Informar quando não há rovers cadastrados

*Regra de origem: RF-09*  
**Dado** que não existe nenhum rover cadastrado  
**Quando** eu abro o catálogo  
**Então** eu sou informado de que não há rovers cadastrados

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-01 | Apresentar a identidade do Rover Ride na tela inicial | — |
| RF-02 | Iniciar a locação pela tela inicial | — |
| RF-04, RF-05 | Ver todos os rovers em ordem crescente de diária; Desempatar pelo código do rover quando a diária é igual | N01 |
| RF-06 | Ver as informações de cada rover | — |
| RF-07 | Escolher um rover disponível | — |
| RF-08 | Manter visível o rover com reserva confirmada, sem preço e sem seleção | N02 |
| Regra 4.1 (disponibilidade) | O rover fica indisponível depois da minha reserva | N05 |
| Regra 4.1 (reserva cancelada) | O rover volta a ficar disponível quando a reserva é cancelada | — |
| RF-09 | Informar quando não há rovers cadastrados | — |

Pendências desta funcionalidade: P4 em [README.md](./README.md).
