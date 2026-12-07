# Rover Ride — Modelo de Dados

## 1. Visão geral

O Rover Ride utiliza **PostgreSQL (Supabase)** para armazenar os dados do catálogo de rovers e das reservas.

| Entidade | Tabela | Finalidade |
| --- | --- | --- |
| **Rover** | `rovers` | Identificar cada rover da frota, suas características e o valor da diária. |
| **Reserva** | `orders` | Registrar o rover escolhido, os dados do cliente, as diárias, o valor e a situação da reserva. |

Os dados do cliente são registrados na própria reserva (colunas `customer_*`); não há uma entidade de clientes separada.

## 2. Diagrama entidade-relacionamento

```mermaid
erDiagram
    rovers ||--o{ orders : "possui reservas"

    rovers {
        uuid id PK
        text code UK
        text model
        numeric daily_rate
    }

    orders {
        uuid id PK
        text reservation_code UK
        uuid rover_id FK
        text customer_passport
        integer days_count
        numeric total_amount
        text status
    }
```

Uma reserva pertence a **um único rover**. Um rover pode ter diversas reservas no histórico, mas no máximo uma **confirmada** por vez.

## 3. Entidade Rover — `rovers`

Cada registro representa uma unidade individual da frota.

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `uuid` | Sim | Identificador interno do rover. |
| `code` | `text` | Sim | Código único do rover, como `RVR-001`. |
| `model` | `text` | Sim | Nome do modelo. |
| `seats` | `integer` | Sim | Quantidade de lugares. |
| `range_km` | `integer` | Sim | Autonomia em quilômetros. |
| `max_speed_kmh` | `integer` | Sim | Velocidade máxima em km/h. |
| `pressurized` | `boolean` | Sim | Indica se a cabine é pressurizada (`true`) ou aberta (`false`). |
| `daily_rate` | `numeric(12,2)` | Sim | Valor da diária em USD. |
| `description` | `text` | Sim | Descrição do rover; pode ser vazia. |
| `features` | `text[]` | Sim | Lista de características adicionais; pode ser vazia. |
| `image_url` | `text` | Não | Endereço da imagem do rover. |
| `created_at` | `timestamptz` | Sim | Data e hora do cadastro. |
| `updated_at` | `timestamptz` | Sim | Data e hora da última alteração. |

## 4. Entidade Reserva — `orders`

Cada registro representa a reserva de um rover por **1, 2 ou 3 diárias**.

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `uuid` | Sim | Identificador interno da reserva. |
| `reservation_code` | `text` | Sim | Código único da reserva, como `LR-7D2X5Q`. |
| `rover_id` | `uuid` | Sim | Rover reservado; relacionado a `rovers.id`. |
| `customer_name` | `text` | Sim | Nome completo do cliente. |
| `customer_email` | `text` | Sim | E-mail do cliente, armazenado em minúsculas. |
| `customer_passport` | `text` | Sim | Passaporte do cliente, armazenado em maiúsculas. |
| `customer_birth_date` | `date` | Sim | Data de nascimento do cliente. |
| `days_count` | `integer` | Sim | Quantidade de diárias. |
| `daily_rate` | `numeric(12,2)` | Sim | Preço da diária registrado no momento da reserva. |
| `total_amount` | `numeric(14,2)` | Sim | Valor total da reserva em USD. |
| `status` | `text` | Sim | Situação da reserva: `confirmed` ou `cancelled`. |
| `created_at` | `timestamptz` | Sim | Data e hora da reserva. |

## 5. Relacionamentos e restrições de integridade

### 5.1 Identificação e relacionamento

- `rovers.id` e `orders.id` são as **chaves primárias** de suas tabelas.
- `rovers.code` e `orders.reservation_code` são **únicos**.
- `orders.rover_id` é uma **chave estrangeira** para `rovers.id`: toda reserva pertence a exatamente um rover.
- Um rover com reservas vinculadas **não pode ser excluído**, mesmo que todas estejam canceladas.
- O código do rover é imutável e segue o padrão `RVR-` mais ao menos três dígitos. O código da reserva segue `LR-` mais seis caracteres alfanuméricos maiúsculos.

### 5.2 Limites e consistência dos dados

| Campo ou grupo | Regra |
| --- | --- |
| Rover: `model` | De **2 a 80 caracteres**. |
| Rover: `seats` | Pelo menos **1 lugar**. |
| Rover: `range_km`, `max_speed_kmh`, `daily_rate` | Valores **maiores que zero**. |
| Rover: `description` | Até **500 caracteres**. |
| Reserva: `customer_name` | De **3 a 120 caracteres**. |
| Reserva: `customer_email` | Formato válido de e-mail. |
| Reserva: `customer_passport` | De **5 a 30 caracteres**, em maiúsculas. |
| Reserva: `days_count` | Apenas **1, 2 ou 3**. |
| Reserva: `daily_rate`, `total_amount` | Valores **maiores que zero**; `total_amount = daily_rate × days_count`, arredondado a duas casas decimais. |
| Reserva: `status` | `confirmed` (valor inicial) ou `cancelled`. |

### 5.3 Exclusividade e disponibilidade

- Há **no máximo uma reserva `confirmed` para cada rover** e **no máximo uma para cada passaporte**. Reservas canceladas permanecem armazenadas e não ocupam o rover nem o passaporte.
- Um rover é considerado **disponível** quando não possui reserva confirmada. Essa disponibilidade é calculada a partir das reservas, e **não é uma coluna** da tabela `rovers`.
- O valor em `orders.daily_rate` preserva o preço contratado, mesmo que `rovers.daily_rate` seja alterado posteriormente.
- A reserva não registra datas de retirada, devolução ou expiração; `created_at` identifica quando ela foi realizada.
