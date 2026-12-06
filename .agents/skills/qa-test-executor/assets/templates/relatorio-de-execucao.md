# Relatório de execução

- **Cenário:** [nome ou identificação] [linha de Exemplos, se aplicável]
- **Status:** [Passou | Falhou | Bloqueado]
- **Data e hora de início:** [DD/MM/AAAA HH:MM, horário local]
- **Duração:** [tempo total]

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Dado | [pré-condição] | [estado] | [estado observado ou como foi estabelecido] | [ok ou não] |
| Então | [resultado 1] | [esperado] | [observado] | [atendido ou não] |
| E | [resultado 2] | [esperado] | [observado] | [atendido ou não] |

## Falhas ou bloqueios

[Descrição, etapa em que ocorreu, esperado versus observado. Escreva "Nenhum" quando o status for Passou.]

## Evidências

- `output/[cenario]/01-[descricao].png`
- `output/[cenario]/02-[descricao].png`

## Observações e limitações

[Ações de preparação realizadas e valores ou textos observados que o cenário não definia. Escreva "Nenhuma" quando não houver.]

## Massa deixada no banco

| Código da reserva | Rover | Passaporte | Situação |
|---|---|---|---|
| [LR-XXXXXX] | [modelo] | [passaporte] | [confirmada: apagar a linha em `orders` no Supabase] |

[Escreva "Nenhuma" quando a execução não confirmou reservas.]

## Encerramento do navegador

- **Aba fechada:** [sim | não]
- **Fechamento confirmado:** [sim | não, e como foi confirmado ou o erro ocorrido]
