# Massa de teste (Rover Ride)

A massa é preparada **direto no PostgreSQL via Kysely** (`playwright/support/db.ts`) e **limpa pelo próprio teste**. Não prepare estado navegando a UI quando a função de banco já cobre o **Dado**.

## Tabelas (`docs/schemas.md`)

| Tabela | Campos que a massa usa | Regras que importam |
|---|---|---|
| `rovers` | `code`, `model`, `seats`, `range_km`, `max_speed_kmh`, `pressurized`, `daily_rate`, `description`, `features`, `image_url` | `code` único, `RVR-` + 3 dígitos ou mais e imutável; `model` de 2 a 80; valores numéricos > 0; `description` até 500; `features` pode ser `[]` |
| `orders` | `reservation_code`, `rover_id`, `customer_name`, `customer_email`, `customer_passport`, `customer_birth_date`, `days_count`, `daily_rate`, `total_amount`, `status` | `reservation_code` único, `LR-` + 6 alfanuméricos maiúsculos; e-mail em minúsculas; passaporte em maiúsculas; `days_count` 1 a 3; `total_amount = daily_rate × days_count`; `status` `confirmed` ou `cancelled` |

**No máximo uma reserva `confirmed` por rover e por passaporte.** Disponibilidade não é coluna: um rover está indisponível quando tem reserva `confirmed`.

## Funções esperadas em `db.ts`

Crie só as que um cenário precisar, no padrão do `db.ts` do Lunar Pass (`cleanMission`, `cleanAndInsertMission`…), agrupadas por `// ---- rovers ----` e `// ---- orders ----`. Proposta:

| Função | Uso |
|---|---|
| `cleanRover(rover)` | Apaga as `orders` do rover e depois o rover, pelo `code` (a FK impede apagar rover com reservas) |
| `cleanAndInsertRover(rover)` | Limpa e insere o rover próprio do teste; devolve o `id` |
| `insertRover(rover)` | Insert puro |
| `insertOrder(order)` | Reserva `confirmed` (rover indisponível, passaporte ocupado) ou `cancelled` (N11) |
| `deleteOrdersByPassport(passport, roverCodes)` | Limpa reservas de um passaporte fixado pelo cenário, só nos rovers de teste informados |

Tipos `Rover` e `Order` em `types.ts`. Conexão por `process.env.DATABASE_URL`, com erro claro quando faltar.

## Isolamento

1. **Dados exclusivos por teste.** Passaporte, e-mail e código de reserva via Faker, direto no spec. Rover de teste com código exclusivo (padrão `RVR-` + três dígitos ou mais), procurando antes os códigos já usados.
2. **Estado conhecido antes de agir e massa apagada ao terminar:** `cleanRover` / `cleanAndInsertRover` no Arrange, como no Lunar Pass, e a limpeza ao fim do próprio teste, mesmo quando ele falha, conforme `docs/arquitetura.md`. Enquanto o teste roda, a massa dele aparece no catálogo: leve isso em conta em qualquer asserção sobre o catálogo inteiro.
3. **Nunca reserve um rover do seed** (`RVR-001`… dos 10 iniciais) sem desfazer a reserva no fim. Prefira rover próprio. Nunca altere nem apague rovers do seed.
4. **Catálogo compartilhado:** siga a estratégia registrada em `docs/arquitetura.md` (ponto 1 de "Decisões de arquitetura" em `SKILL.md`).
5. **Concorrência (N09):** "outra pessoa reserva o rover enquanto eu preencho" = inserir a reserva `confirmed` pelo banco **depois** de abrir o formulário e **antes** de confirmar.
6. Dados válidos para as regras que não estão em teste: nome de 3 a 120, passaporte de 5 a 30, e-mail válido, 18 anos ou mais.

## Datas e idade

- `birthDateForAge(age)` em `helpers.ts`: data de nascimento para quem completa `age` anos **hoje**, calculada com a mesma referência de "hoje" que o app usa para validar a idade (ponto 2 de "Decisões de arquitetura" em `SKILL.md`).
- Um dia a menos que 18 anos (N06): nascido em `birthDateForAge(18)` + 1 dia.
- Exibição na tela: DD/MM/AAAA (RF-18). Formate com um helper, não no spec.

## Faker

- Use para dados que não estão em teste: nome, e-mail, passaporte, código de reserva.
- Passaporte gerado já em maiúsculas e de 5 a 30 caracteres.
- Valores-limite (nome com 3 e 120, passaporte com 5 e 30) são **montados com o tamanho exato** (ex.: `'A'.repeat(120)`), não sorteados.

## Credenciais e conexão

- A connection string vem do `.env` / ambiente. **Não copie para a skill, resumo ou novos arquivos.**
- Nunca altere o `Pool`, SSL, host ou a connection string.
