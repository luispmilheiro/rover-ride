# Kiosk Rover Ride: Especificação de Aceitação

## Objetivo de negócio

Permitir que o cliente alugue um rover na Lua por 1, 2 ou 3 diárias diretamente no totem, sem login, recebendo o recibo na tela, e que consulte depois a sua reserva pelo passaporte ou pelo código da reserva.

**Ator:** Cliente. "Piloto" é apenas o rótulo temático usado na interface; não é outro ator.

**Fonte:** [`docs/requirements.md`](../requirements.md) (RF-01 a RF-46 e regras 4.1 e 4.2).

## Como ler este documento

- Os cenários em Gherkin são a fonte de verdade dos critérios de aceitação. Cada cenário indica a regra de origem (`RF-xx` ou `Regra 4.x`).
- Cada cenário é independente: traz as pré-condições, os dados e os resultados esperados no próprio texto.
- Valores como `USD 60.00` indicam o valor em dólares com duas casas decimais (Regra 4.1). O formato exibido na tela pode ser diferente.
- Tudo o que não está definido está na seção **Lacunas e decisões pendentes**, no final. Nada ali foi transformado em cenário afirmativo.

## Funcionalidades

- [Catálogo de rovers](./catalogo.md)
- [Escolha das diárias](./diarias.md)
- [Dados do cliente e confirmação](./dados-e-confirmacao.md)
- [Recibo da reserva](./recibo.md)
- [Consulta de reserva](./consulta.md)
- [Continuidade e inatividade](./inatividade.md)

## Cobertura mínima do desafio

Onde cada item da cobertura mínima está especificado. O vínculo cenário a cenário fica na tabela de **Rastreabilidade** de cada funcionalidade.

| Item | O que prova | Funcionalidade |
|---|---|---|
| N01 | Catálogo em ordem crescente de diária | [Catálogo](./catalogo.md) |
| N02 | Rover com reserva confirmada aparece como "Indisponível", sem preço e sem seleção | [Catálogo](./catalogo.md) |
| N03 | Total para 1, 2 e 3 diárias, com 1 diária como escolha inicial | [Diárias](./diarias.md) |
| N04 | Recibo completo, passaporte em maiúsculas, sem e-mail nem data de nascimento | [Recibo](./recibo.md) |
| N05 | Depois da reserva, o rover fica indisponível no catálogo | [Catálogo](./catalogo.md) |
| N06 | Idade mínima no limite dos 18 anos completos | [Dados e confirmação](./dados-e-confirmacao.md) |
| N07 | Validação dos dados com valores-limite, sem perder os demais dados | [Dados e confirmação](./dados-e-confirmacao.md) |
| N08 | Passaporte com reserva confirmada é recusado, com mensagem e dados mantidos | [Dados e confirmação](./dados-e-confirmacao.md) |
| N09 | Rover reservado por outra pessoa durante o preenchimento é recusado | [Dados e confirmação](./dados-e-confirmacao.md) |
| N10 | Consulta pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas | [Consulta](./consulta.md) |
| N11 | Consulta não encontra reserva cancelada nem valor parcial | [Consulta](./consulta.md) |
| N12 | Consulta exige o campo preenchido | [Consulta](./consulta.md) |
| B1 | "Ainda está aí?" após 75 s e volta ao início após 15 s sem resposta | [Continuidade e inatividade](./inatividade.md) |
| B2 | Recibo volta sozinho ao início após 60 s | [Recibo](./recibo.md) |
| B3 | Código da reserva tem prioridade sobre o passaporte na consulta | [Consulta](./consulta.md) |

---

## Lacunas e decisões pendentes

Nenhum item abaixo foi resolvido ou transformado em cenário afirmativo. Permanecem em aberto até decisão.

| # | Pendência | Por que importa | Funcionalidade | Quem decide |
|---|---|---|---|---|
| P1 | Fronteira de data da idade mínima (RF-20): (a) a "data da reserva" é contada em qual fuso horário? (b) quem nasceu em 29/02 completa 18 anos em 28/02 ou em 01/03 nos anos não bissextos? | Perto da meia-noite, e nesses dias, o mesmo cliente pode ser aceito ou recusado conforme a regra adotada. | Dados e confirmação | Produto e DEV |
| P2 | Além da ausência de @ e de ponto no domínio, qual é o critério completo de "formato válido" do e-mail? Ex.: espaços, acentos, vários @. (Regra 4.2) | Sem o critério, só os casos sem @ e sem ponto no domínio podem ser especificados como inválidos; não há outras classes nem limites. | Dados e confirmação | Produto e DEV |
| P3 | Se o rover ficou indisponível **e** o passaporte já tem reserva confirmada ao mesmo tempo, qual motivo o cliente recebe? (RF-21, RF-23) | A recusa está definida, mas a mensagem explicativa depende da prioridade entre os motivos. | Dados e confirmação | Produto |
| P4 | Os textos exatos das mensagens não estão definidos: campo incorreto (RF-19), idade mínima (RF-20), passaporte com reserva e rover indisponível (RF-23), catálogo vazio (RF-09), rover que deixou de estar disponível (RF-15), campo de busca vazio (RF-33) e erro que impede a continuidade (RF-45). | Os cenários descrevem só o sentido da mensagem. | Várias | Produto |
| P5 | Espaços no início ou no fim do nome e do passaporte contam no tamanho? Na consulta eles são desconsiderados (RF-34), mas no cadastro a regra não diz. (Regra 4.2) | Muda o resultado nos valores-limite de 3/120 e 5/30 caracteres. | Dados e confirmação | Produto e DEV |
| P6 | Ao voltar às etapas anteriores antes de confirmar, os dados do cliente já informados (nome, e-mail, passaporte e data de nascimento) são mantidos? A quantidade de diárias é mantida pelo RF-12; os dados do cliente não têm regra. (Jornada 3.1) | Define se o cliente precisa digitar tudo de novo. | Dados e confirmação | Produto |
| P7 | As regras de continuidade valem para a consulta de reserva: a opção "Recomeçar" (RF-40) e a contagem de inatividade (RF-41, RF-44)? O resultado da consulta, que mostra o conteúdo do recibo (RF-36), é tratado como "exibição do recibo"? | Define se a consulta abandonada volta ao início e onde a opção "Recomeçar" existe. | Continuidade e inatividade, Consulta | Produto |
| P8 | "Layout vertical, adequado ao uso por toque" (RF-46) não tem critério verificável: tamanho mínimo das áreas de toque? Nenhuma ação dependente de passar o mouse por cima? Só a orientação em retrato? | Critério não testável: precisa de comportamento verificável para virar cenário. | Continuidade e inatividade | Produto e Design |
