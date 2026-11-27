---
name: agent-team
description: >-
  Montar um time de agentes (fan-out → síntese) para uma tarefa, escolhendo a topologia pela
  CLASSE da tarefa e mantendo a escrita single-threaded. Usar quando várias perspectivas
  paralelas ajudam (revisão adversarial, pesquisa multi-fonte, torneio de design) e antes de
  paralelizar qualquer trabalho entre agentes. Gatilhos: agent team, revisão adversarial,
  fan-out, múltiplas lentes, paralelizar agentes, torneio de design, pesquisa multi-fonte.
---

# Agent Team — inteligência múltipla, escrita single-threaded

Skill interna (v3, doc [10](../../10-LOOPS-E-AGENT-TEAMS.md)). **Regra de ouro (Cognition):**
múltiplas inteligências **lendo** em paralelo, mas a **escrita fica single-threaded**. É a linha
que separa team útil de sistema frágil ("telefone-sem-fio").

## 1. A classe da tarefa decide a topologia (não o projeto)
| Classe | Paraleliza? | Topologia | Template |
|---|---|---|---|
| Leitura/pesquisa | ✅ | M `scout`s por fonte → consolida | [`team-research-fanout`](../../templates/team-research-fanout.md) |
| Revisão/auditoria | ✅ | N revisores, **1 lente cada** → síntese | [`team-review-adversarial`](../../templates/team-review-adversarial.md) |
| Design/exploração | parcial | K propostas → escolhe/merge | [`team-design-tournament`](../../templates/team-design-tournament.md) |
| **Implementação** | ❌ | **1 dono** (não é team) | — |
| **Migração/DDL** | ❌ | 1 dono + PAUSA | [`protocolo-ddl`](../protocolo-ddl/SKILL.md) |

## 2. Contrato do time (estende [`handoff-destilado`](../handoff-destilado/SKILL.md))
- **Fan-out:** cada membro recebe briefing cirúrgico + **uma lente exclusiva** ("você só avalia X").
  Membros **não conversam entre si** (evita não-determinismo de chat aberto).
- **Fan-in:** o sintetizador recebe **só vereditos destilados** (≤1–2k tokens cada), nunca
  raciocínio bruto. Junta e decide.
- **Terminação:** `max_iter` + critério de parada declarados **antes** de disparar (controle
  explícito, não conversa aberta).

## 3. Lentes típicas para revisão (escolha as que a tarefa pede)
correção/lógica · **financeiro** ([`qa-financeiro`](../qa-financeiro/SKILL.md)) · segurança
([`security-review`]) · regressão/E2E · performance · a11y ([`web-design-guidelines`](../web-design-guidelines/)).
Cada lente = 1 membro, barato (`sonnet·medium`); síntese no `opus`.

## 4. Model/effort (cascata, doc 08)
scout leitura = `haiku·low` · revisor lente estreita = `sonnet·medium` · **sintetizador/juiz =
`opus`** (veredito não economiza). Nunca troque tier no meio.

## 4b. Loop dentro do team (convergência)
Um team pode rodar em **loop L1**: fan-out → síntese → se há bloqueio, **1 dono corrige**
(single-threaded) → re-revisa só as lentes afetadas → repete até PASS ou **`max_iter` (nível do
team, típico 2)**. Quem comanda: orquestrador ou sintetizador. A correção entre voltas **nunca** é
paralela. Detalhe/diagrama: doc [10 §3c](../../10-LOOPS-E-AGENT-TEAMS.md); use com [`loop-controller`](../loop-controller/SKILL.md).

## 5. Quando NÃO montar team
Tarefa de **escrita** (implementação/migração) · critério subjetivo · quando 1 revisor + gate já
resolvem (YAGNI — [`ponytail`](../ponytail/)). Team só entra se o rendimento por token **pagar**
(métrica no [`token-controller`](../../agentes/token-controller.md)).

## Anti-padrões (recusar)
Dois agentes escrevendo o mesmo arquivo · team conversacional aberto (LLM escolhe quem fala) ·
membros compartilhando raciocínio bruto · team para tarefa de escrita · montar team sem baseline.
