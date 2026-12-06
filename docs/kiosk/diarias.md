# Funcionalidade: Escolha das diárias

**Como** cliente do Rover Ride, **eu quero** conhecer o rover escolhido e definir por quantas diárias vou alugá-lo, **para que** eu saiba quanto vou pagar na retirada.

**Origem:** `docs/requirements.md`, RF-10 a RF-15, Regra 4.1 (valor total) e Regra 4.2 (diárias).

**Contexto:**  
**Dado** que escolhi no catálogo um rover disponível com diária de USD 60.00

## Conhecer o rover

### Cenário: Ver os detalhes do rover escolhido

*Regra de origem: RF-10*  
**Quando** eu sigo para a escolha das diárias  
**Então** eu vejo foto, modelo e descrição do rover  
**E** eu vejo a ficha técnica com lugares, autonomia, tipo de cabine e velocidade máxima

## Diárias e total

### Cenário: Começar com 1 diária escolhida

*Regra de origem: RF-12*  
**Quando** eu sigo para a escolha das diárias  
**Então** 1 diária já está escolhida  
**E** o resumo mostra o total de USD 60.00

### Cenário: Oferecer somente 1, 2 ou 3 diárias com o total de cada opção

*Regra de origem: RF-11, Regra 4.2 (diárias apenas 1, 2 ou 3)*  
*Técnica: valores-limite (0 e 4 diárias não são oferecidas).*  
**Quando** eu sigo para a escolha das diárias  
**Então** eu vejo apenas as opções de 1, 2 e 3 diárias  
**E** cada opção mostra o seu total: USD 60.00, USD 120.00 e USD 180.00

### Esquema do Cenário: Atualizar o resumo conforme a quantidade de diárias

*Regra de origem: RF-13, Regra 4.1 (valor total = diária × diárias, em USD, com duas casas decimais)*  
**Quando** eu escolho <diárias> diária(s)  
**Então** o resumo mostra <diárias> diária(s) e o total de <total>

**Exemplos:**

| diárias | total |
|---|---|
| 1 | USD 60.00 |
| 2 | USD 120.00 |
| 3 | USD 180.00 |

## Navegação

### Cenário: Voltar ao catálogo

*Regra de origem: RF-14*  
**Quando** eu decido voltar ao catálogo  
**Então** eu vejo o catálogo de rovers

### Cenário: Continuar para os meus dados

*Regra de origem: RF-14, RF-16*  
**Quando** eu escolho 2 diárias  
**E** continuo para informar meus dados  
**Então** eu sigo para a etapa dos meus dados com 2 diárias e o total de USD 120.00 no resumo

## Exceções

### Cenário: Informar que o rover não está mais disponível

*Regra de origem: RF-15*  
**Dado** que o rover que escolhi recebeu uma reserva confirmada de outra pessoa  
**Quando** eu sigo para a escolha das diárias  
**Então** eu sou informado de que o rover não está mais disponível  
**E** eu posso voltar ao catálogo ou ao início

## Variantes descartadas

- **Arredondamento do total:** diária com duas casas decimais multiplicada por 1, 2 ou 3 nunca gera mais de duas casas, então a regra de arredondamento da Regra 4.1 não muda o resultado nesta tela.
- **Rover inexistente (RF-15):** o resultado esperado é o mesmo do rover que deixou de estar disponível (informar e permitir voltar). Como nenhuma jornada do cliente no totem leva a um rover inexistente, o caso não virou cenário de aceitação.

## Rastreabilidade

| Regra | Cenários | Cobertura |
|---|---|---|
| RF-10 | Ver os detalhes do rover escolhido | — |
| RF-11, Regra 4.2 (diárias) | Oferecer somente 1, 2 ou 3 diárias com o total de cada opção | N03 |
| RF-12 | Começar com 1 diária escolhida | N03 |
| RF-13, Regra 4.1 (valor total) | Atualizar o resumo conforme a quantidade de diárias | N03 |
| RF-14 | Voltar ao catálogo; Continuar para os meus dados | — |
| RF-15 | Informar que o rover não está mais disponível | — |

Pendências desta funcionalidade: P4 em [README.md](./README.md).
