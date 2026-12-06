---
name: gherkin-qa-design
description: Design de testes e critérios de aceitação com raciocínio de QA, em pt-BR, que transforma histórias de usuário, critérios de aceite, regras de negócio, requisitos funcionais e tickets em especificações por exemplos escritas em Gherkin declarativo. Analisa criticamente os artefatos, separa o que é explícito, derivável ou a investigar, aplica técnicas (classes de equivalência, valores-limite, tabela de decisão, transição de estados, combinações, fluxos alternativos e de exceção) e nunca inventa regra de negócio. Use SEMPRE que o usuário mencionar Gherkin, cenários, Dado/Quando/Então, critérios de aceite, refinamento de história, Três Amigos, especificação por exemplos, casos de teste a partir de requisitos ou ticket, ou pedir para "escrever cenários", "revisar critérios de aceite" ou "pensar nos testes" de uma funcionalidade, mesmo que a palavra Gherkin não apareça.
---

# Gherkin QA Design

Esta skill transforma artefatos de requisito em uma **especificação por exemplos** em Gherkin declarativo, usando o raciocínio de um QA. O Gherkin aqui é uma **ferramenta de colaboração** entre Produto, DEV e QA: o mesmo texto é lido pelo DEV para desenvolver e pelo QA para testar. O foco é o negócio.

Responda sempre em português do Brasil.

## Princípios inegociáveis

1. **Não converta mecanicamente.** Um critério de aceite não vira um cenário só trocando as palavras por Dado/Quando/Então. Antes de escrever, analise, questione e explore variantes.
2. **Nunca invente regra de negócio.** Tudo o que não estiver definido nos artefatos vira **dúvida**, **hipótese** ou **ponto a investigar**. Não vira cenário afirmativo. Valores, prazos, mensagens e comportamentos ausentes não são preenchidos por suposição.
3. **Distinga a origem de cada informação:** explícita (está no artefato), derivável (decorre logicamente do que está no artefato, com justificativa) ou a investigar (lacuna, ambiguidade ou contradição).
4. **Exemplos representativos, sem redundância.** Cada cenário precisa verificar algo que os outros não verificam.
5. **Declarativo, no nível do negócio.** Sem URLs, ids, cliques, campos ou tags. Detalhes de tela não pertencem à especificação.

## Contexto do Rover Ride

- **Produto:** totem (Kiosk) de autoatendimento para alugar rovers na Lua. Ator único: o **cliente**, sem login. "Piloto" é só um rótulo temático da interface, não outro ator.
- **Fonte da verdade:** `docs/requirements.md` (RF-01 a RF-46 e regras 4.1 e 4.2). Use `docs/schemas.md` só para entender os dados (`rovers` e `orders`), nunca como fonte de regra de tela.
- **Regra de origem:** cite o ID do requisito (`RF-20`, `Regra 4.2`) no lugar de R1, R2… do molde.
- **Uma especificação por funcionalidade**, em `docs/kiosk/`:

| Funcionalidade | Arquivo | Requisitos | Cobertura |
|---|---|---|---|
| Catálogo de rovers | `docs/kiosk/catalogo.md` | RF-01, RF-02, RF-04 a RF-09; Regra 4.1 (disponibilidade) | N01, N02, N05 |
| Escolha das diárias | `docs/kiosk/diarias.md` | RF-10 a RF-15; Regras 4.1 (valor total) e 4.2 (diárias) | N03 |
| Dados do cliente e confirmação | `docs/kiosk/dados-e-confirmacao.md` | RF-16 a RF-23; Regras 4.1 (condições da confirmação) e 4.2 (validações) | N06, N07, N08, N09 |
| Recibo da reserva | `docs/kiosk/recibo.md` | RF-24 a RF-31; Regra 4.1 (pagamento na retirada) | N04, B2 |
| Consulta de reserva | `docs/kiosk/consulta.md` | RF-03, RF-32 a RF-38; Regras 4.1 (reserva cancelada) e 4.2 (consulta) | N10, N11, N12, B3 |
| Continuidade e inatividade | `docs/kiosk/inatividade.md` | RF-39 a RF-46 | B1 |

- **Tela inicial** (RF-01 a RF-03) não é funcionalidade à parte no desafio: RF-01 e RF-02 abrem a locação (`catalogo.md`) e RF-03 abre a consulta (`consulta.md`). Não crie um sétimo arquivo.
- **Regras 4.1 e 4.2 atravessam as funcionalidades:** cite cada parte da regra no arquivo onde ela se aplica (ex.: valor total em `diarias.md`, reserva cancelada em `consulta.md`), sempre como `Regra 4.1` / `Regra 4.2` na regra de origem.
- **RF-46** (português e layout vertical para toque) é difícil de verificar como comportamento: avalie se vira cenário ou pendência, sem inventar critério.

- **Lacunas e pendências** (o que o `requirements.md` não diz) vão para `docs/kiosk/README.md`. Nunca viram cenário afirmativo. O README segue o formato do `docs/storefront/README.md` do Lunar Pass, citado no desafio:
  - **Objetivo de negócio** e **Ator** (o cliente).
  - **Como ler este documento:** cenários são a fonte de verdade; cada cenário é independente; o que não está definido está nas lacunas.
  - **Funcionalidades:** links para os seis arquivos.
  - **Cobertura mínima do desafio:** onde cada item N01 a N12 (e B1 a B3) está especificado.
  - **Lacunas e decisões pendentes:** tabela `| # | Pendência | Por que importa | Funcionalidade | Quem decide |` com IDs `P1`, `P2`… e o requisito de origem (`RF-xx`) na pendência.
- **Técnicas onde a regra pede:** valores-limite em idade (18 anos completos na data da reserva), nome (3 e 120), passaporte (5 e 30) e diárias (1, 2 e 3); tabela de decisão nas condições de confirmação (rover disponível × passaporte com reserva confirmada) e na prioridade da consulta (código × passaporte).
- **Cobertura mínima da automação:** os cenários precisam permitir os testes `@N01` a `@N12` (e `@B1` a `@B3`) do desafio. Não escreva tags no Gherkin. Registre o vínculo na tabela de **Rastreabilidade** (coluna extra "Cobertura").

## Formato da saída

A saída é **Markdown puro**: palavras-chave do Gherkin em **negrito**, sem blocos de código, sem arquivo `.feature`. Salve no arquivo da funcionalidade em `docs/kiosk/`. Não trate de Cucumber, automação ou BDD como método. O foco é a especificação colaborativa.

Escreva em **primeira pessoa** ("meu carrinho", "eu aplico"). Quando houver mais de um ator na mesma funcionalidade, deixe explícito quem age em cada passo. Quando houver **Contexto**, os cenários não repetem o que ele já traz e o primeiro passo do cenário não precisa ser um **Dado**.

## Processo em cinco etapas

Execute as etapas em ordem. Leia o arquivo indicado no início de cada etapa, não antes.

### Etapa 1: Análise dos artefatos
Leia criticamente tudo o que o usuário forneceu. Extraia atores, objetivo, regras, condições, dados, mensagens e restrições. Classifique cada item como explícito, derivável ou a investigar. Registre ambiguidades, lacunas e contradições.
- Leia: `references/01-analise-dos-artefatos.md`
- Use o molde: `assets/templates/analise-dos-artefatos.md`

### Etapa 2: Raciocínio de QA e exploração de variantes
Pergunte "o que muda o comportamento?": perfis, estados, dados, tempo, ordem das ações, falhas de sistema, concorrência. Liste as variantes candidatas.
- Leia: `references/02-raciocinio-qa-e-variantes.md`
- Use o molde: `assets/templates/mapa-de-variantes.md`

### Etapa 3: Aplicação das técnicas de design de testes
Escolha as técnicas que se aplicam às regras encontradas e derive os exemplos representativos. Descarte variantes redundantes e explique o descarte. Não force técnicas sem regra que as justifique.
- Leia: `references/03-tecnicas-de-design-de-testes.md`

### Etapa 4: Escrita do Gherkin declarativo
Escreva os cenários seguindo o guia. Ações do usuário ficam no **Quando**, nunca no **Dado**. Um comportamento por cenário. Mensagens descritas pelo negócio, sem fixar o texto exato quando ele não estiver definido.
- Leia: `references/04-guia-gherkin-declarativo.md`
- Use o molde: `assets/templates/especificacao-gherkin.md`
- Consulte, se precisar do guia completo: `references/fonte/boas-praticas-gherkin-colaboracao.md`

### Etapa 5: Revisão da especificação
Revise o resultado contra o checklist. Corrija o que falhar antes de entregar. Reúna as dúvidas e hipóteses nas perguntas para os Três Amigos.
- Leia: `references/05-revisao-da-especificacao.md`
- Use o molde: `assets/templates/perguntas-para-tres-amigos.md`

## Entrega

O arquivo da funcionalidade em `docs/kiosk/` é a especificação, não o rascunho do raciocínio. Ele contém:

1. **Especificação em Gherkin declarativo**, com a técnica aplicada indicada onde ela se aplica.
2. **Variantes descartadas**, quando houver, com o motivo.
3. **Rastreabilidade:** regra de origem, cenários e cobertura.
4. **Referência às pendências** da funcionalidade no README.

Na conversa, apresente um resumo da **análise dos artefatos** e do **mapa de variantes e técnicas**. As **perguntas para os Três Amigos** (dúvidas e hipóteses que precisam de decisão do Produto) vão para a tabela de lacunas em `docs/kiosk/README.md`.

Se o artefato for pequeno e o usuário pedir algo rápido, mantenha as etapas mas condense a análise. Nunca pule o registro do que ficou em aberto.

## Exemplos

Para calibrar o nível esperado, consulte `assets/examples/cupom-de-desconto.md` (fluxo completo) e `assets/examples/conversao-mecanica-vs-raciocinio-qa.md` (o que evitar e o que fazer).
