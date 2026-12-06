# Rover Ride — Requisitos Funcionais

## 1. Visão geral

O **Rover Ride** é um totem de autoatendimento para locação de rovers na Lua. O **cliente** pode consultar a frota, reservar um rover por **1, 2 ou 3 diárias** e consultar uma reserva confirmada. O atendimento acontece diretamente no totem, sem login.

O cliente é o único ator de negócio. **Piloto** é apenas um termo temático da interface, usado em textos exibidos no totem (por exemplo, o rótulo **“Piloto”** no recibo e a mensagem de idade mínima); não representa outro ator nem outro conceito.

## 2. Jornadas do cliente

### 3.1 Reservar um rover

| Etapa | O que acontece |
| --- | --- |
| **1. Início** | O cliente escolhe **“Quero alugar um Rover”**. |
| **2. Escolha do rover** | Visualiza a frota, identifica os modelos disponíveis e seleciona um deles. |
| **3. Diárias** | Consulta as características do rover, escolhe entre 1 e 3 diárias e confere o total. |
| **4. Seus dados** | Informa nome completo, e-mail, passaporte e data de nascimento. |
| **5. Confirmação** | O sistema valida as condições da reserva e apresenta o recibo com o código de identificação. |

O cliente pode voltar às etapas anteriores antes de confirmar a reserva.

### 3.2 Consultar uma reserva

| Etapa | O que acontece |
| --- | --- |
| **1. Início** | O cliente escolhe **“Consultar minha reserva”**. |
| **2. Identificação** | Informa o passaporte ou o código da reserva. |
| **3. Resultado** | Se houver uma reserva confirmada correspondente, o sistema apresenta seu recibo. Caso contrário, informa que nenhuma reserva foi encontrada. |
| **4. Encerramento** | O cliente pode realizar uma nova busca ou concluir o atendimento. |

## 3. Requisitos funcionais

### 3.1 Tela inicial

| ID | Comportamento esperado |
| --- | --- |
| RF-01 | Apresentar a identidade **Rover Ride**, uma imagem de destaque e o slogan **“A Lua é grande demais para ir a pé.”** |
| RF-02 | Permitir iniciar a locação pela ação **“Quero alugar um Rover”**. |
| RF-03 | Permitir acessar a consulta pela ação **“Consultar minha reserva”**. |

### 3.2 Catálogo de rovers

| ID | Comportamento esperado |
| --- | --- |
| RF-04 | Exibir todos os rovers cadastrados em uma lista, sem divisão por categorias. |
| RF-05 | Apresentar os rovers em ordem crescente de valor da diária; em caso de empate, ordenar pelo código do rover. |
| RF-06 | Exibir foto ou ilustração, nome do modelo, número de lugares e autonomia de cada rover. |
| RF-07 | Mostrar o valor da diária e permitir selecionar apenas rovers disponíveis. |
| RF-08 | Manter rovers indisponíveis visíveis no catálogo, identificados como **“Indisponível”**, sem preço e sem possibilidade de seleção. |
| RF-09 | Informar quando não houver rovers cadastrados. |

### 3.3 Escolha das diárias

| ID | Comportamento esperado |
| --- | --- |
| RF-10 | Apresentar foto, modelo, descrição e ficha técnica do rover selecionado: lugares, autonomia, tipo de cabine e velocidade máxima. |
| RF-11 | Permitir escolher **1, 2 ou 3 diárias**, apresentando o total correspondente a cada opção. |
| RF-12 | Considerar **1 diária** como escolha inicial quando nenhuma opção válida tiver sido definida. |
| RF-13 | Atualizar o resumo financeiro conforme a quantidade selecionada. |
| RF-14 | Permitir voltar ao catálogo ou continuar para o preenchimento dos dados. |
| RF-15 | Informar quando o rover não existir ou não estiver mais disponível, oferecendo retorno ao catálogo ou ao início. |

### 3.4 Identificação do cliente e confirmação

| ID | Comportamento esperado |
| --- | --- |
| RF-16 | Apresentar o resumo da locação antes da confirmação: rover, quantidade de diárias, valor por diária e total. |
| RF-17 | Solicitar **nome completo, e-mail, passaporte e data de nascimento**, todos obrigatórios. |
| RF-18 | Apresentar a data de nascimento no formato **DD/MM/AAAA** e o passaporte em letras maiúsculas. |
| RF-19 | Validar os dados informados, indicar os campos incorretos e permitir sua correção sem perder os demais dados. |
| RF-20 | Exigir que o cliente tenha **18 anos completos ou mais** na data da reserva. |
| RF-21 | Confirmar a reserva apenas se o rover estiver disponível e o passaporte não possuir outra reserva confirmada. |
| RF-22 | Impedir confirmações duplicadas enquanto a solicitação estiver sendo processada. |
| RF-23 | Em caso de impedimento, apresentar uma mensagem explicativa e manter os dados preenchidos. |
| RF-24 | Após a confirmação, apresentar o recibo diretamente no totem. |

### 3.5 Recibo da reserva

| ID | Comportamento esperado |
| --- | --- |
| RF-25 | Exibir a mensagem **“Reserva confirmada!”** e um recibo visual inspirado em tickets de impressora térmica. |
| RF-26 | Apresentar a data e hora da reserva, o código de confirmação e a identificação do rover. |
| RF-27 | Mostrar quantidade de diárias, valor unitário, valor total e a informação **“Pagamento na retirada”**. |
| RF-28 | Identificar o cliente por nome e passaporte, sob o rótulo temático **“Piloto”**; **não exibir** e-mail nem data de nascimento. |
| RF-29 | Orientar o cliente a apresentar o código da reserva no momento da retirada. |
| RF-30 | Permitir concluir o atendimento e retornar ao início. |
| RF-31 | Encerrar automaticamente a exibição do recibo após **60 segundos**, retornando à tela inicial. |

### 3.6 Consulta de reserva

| ID | Comportamento esperado |
| --- | --- |
| RF-32 | Permitir pesquisar uma reserva pelo **passaporte** ou pelo **código da reserva**. |
| RF-33 | Exigir o preenchimento do campo de busca antes da consulta. |
| RF-34 | Considerar apenas correspondências **exatas**, desconsiderando diferenças entre maiúsculas/minúsculas e espaços no início ou fim do texto. |
| RF-35 | Localizar **somente reservas confirmadas**; reservas canceladas não aparecem na consulta. |
| RF-36 | Ao encontrar uma reserva, apresentar o mesmo conteúdo de recibo usado na confirmação, com o título **“Sua reserva”**. |
| RF-37 | Quando não houver correspondência, apresentar **“Nenhuma reserva encontrada”**. |
| RF-38 | Permitir uma nova busca ou o encerramento do atendimento. |

### 3.7 Continuidade e encerramento do atendimento

| ID | Comportamento esperado |
| --- | --- |
| RF-39 | Apresentar as quatro etapas da reserva: **Rover**, **Diárias**, **Seus dados** e **Recibo**, indicando o progresso. |
| RF-40 | Disponibilizar a opção **“Recomeçar”** durante a navegação, exceto na exibição do recibo. |
| RF-41 | Após **75 segundos sem interação**, perguntar **“Ainda está aí?”** e iniciar uma contagem de **15 segundos**. |
| RF-42 | Permitir que o cliente retome o atendimento durante a contagem ou recomece imediatamente. |
| RF-43 | Sem resposta, retornar ao início e descartar os dados ainda não confirmados. |
| RF-44 | Não aplicar a contagem de inatividade à tela inicial; no recibo, aplicar a contagem própria de 60 segundos. |
| RF-45 | Em caso de erro que impeça a continuidade, explicar o problema e oferecer opções para tentar novamente ou voltar ao início. |
| RF-46 | Apresentar a experiência em **português brasileiro** e em layout vertical, adequado ao uso por toque. |

## 4. Regras de negócio e validações

### 4.1 Condições da locação

- Cada rover corresponde a **uma unidade individual**. Um rover e um passaporte podem estar associados a várias reservas históricas, mas a **no máximo uma reserva confirmada por vez**.
- A reserva é feita para **1, 2 ou 3 diárias**, sem datas de retirada ou devolução e **sem expiração automática**. A data registrada é a data de realização da reserva.
- **Valor total = diária do rover × número de diárias**, com duas casas decimais e valores em **USD**. A diária registrada na confirmação permanece vinculada à reserva, mesmo que o preço do rover seja alterado depois.
- O pagamento acontece **na retirada do rover**; a reserva não envolve cobrança pelo totem.
- A situação da reserva pode ser **`confirmed`** (confirmada) ou **`cancelled`** (cancelada). Uma reserva cancelada permanece no histórico, mas deixa de ocupar o rover e o passaporte e não é localizada na consulta do cliente.
- A confirmação considera a disponibilidade no momento de registrar a reserva. Se o rover já tiver sido reservado ou o passaporte tiver outra reserva confirmada, a operação é recusada.

### 4.2 Validações dos dados do cliente

| Dado | Condição para a reserva |
| --- | --- |
| Nome completo | Obrigatório, de **3 a 120 caracteres**. |
| E-mail | Obrigatório, com formato válido. |
| Passaporte | Obrigatório, de **5 a 30 caracteres**, tratado em letras maiúsculas. |
| Data de nascimento | Obrigatória, válida e compatível com idade mínima de **18 anos completos** na data da reserva. |
| Diárias | Apenas **1, 2 ou 3**. |

Na consulta, o cliente informa o **passaporte completo** ou o **código da reserva**. A correspondência deve ser exata, sem diferenciar maiúsculas e minúsculas ou considerar espaços nas extremidades. Se o termo puder corresponder a ambos, o código da reserva tem prioridade. Apenas reservas confirmadas são retornadas.
