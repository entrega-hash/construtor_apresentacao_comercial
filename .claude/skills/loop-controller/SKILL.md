---
name: loop-controller
description: >-
  Decidir SE uma tarefa deve rodar em loop, qual tipo (L0–L4), com que critério de parada,
  teto de iteração e degradação — antes de iniciar qualquer ciclo iterativo de agente. Usar ao
  planejar refino iterativo, evaluator-optimizer, ciclos de correção, ondas de orquestração ou
  quando algo "vai tentar de novo até dar certo". Gatilhos: loop, iterar, refinar, "até passar",
  evaluator-optimizer, retry, ondas, "quantas vezes tentar", max_iter.
---

# Loop Controller — ligar loop com critério, teto e terminação

Skill interna (v3, doc [10](../../10-LOOPS-E-AGENT-TEAMS.md)). Regra-mãe: **nenhum loop sem
critério objetivo E teto de iteração.** Loop sem os dois é anti-pattern.

## 1. Ligar o loop? (as 3 condições — todas verdadeiras)
1. **Verificável** — há sinal binário de sucesso (exit code, teste, schema, contagem).
2. **Refino agrega** — a 2ª passada costuma melhorar (não é acerto de primeira).
3. **Convergente** — o espaço de correção é finito e observável.
Faltou uma? → **passo único + revisão humana** (não faça loop).

## 2. Escolher o tipo (taxonomia L0–L4)
| Tipo | Quando | Teto |
|---|---|---|
| **L0** auto-revisão | sempre, antes do handoff | 1 |
| **L1** evaluator-optimizer | critério de aceite verificável | 3 |
| **L2** gate/Stop-hook | DoD executável (build/teste/lint) | condição real + `stop_hook_active` ([`stop-hook-gate`](../stop-hook-gate/SKILL.md)) |
| **L3** debugging | bug não cai no 1º fix | 3 fixes → arquitetura ([`debugging-sistematico`](../debugging-sistematico/SKILL.md)) |
| **L4** plan-act-observe | missão multi-passo incerta | ondas com fan-in |

## 3. Declarar o loop (use o template [`loop-spec`](../../templates/loop-spec.md))
`tipo · critério de parada objetivo · max_iter · degradação ao estourar · model/effort · budget`.

## 4. Terminação (trava anti-runaway)
- **Estourou `max_iter` → PARA e reporta** (nunca "tenta pra sempre").
- Progresso tem que ser **mensurável a cada volta** (menos falhas, mais testes verdes). Se duas
  iterações não melhoram nada → pare e escale (provável problema de desenho).
- **Não trocar model/effort no meio do loop** (invalida cache — [token-economy](../token-economy/SKILL.md)).

## 5. YAGNI primeiro
Antes de montar loop/team, pergunte (lente [`ponytail`](../ponytail/)): **isso precisa de loop?**
Muitas tarefas são 1 passo + gate. Loop é para refino real, não para "por garantia".

## Anti-padrões (recusar)
Loop sem critério · sem teto · sem medir progresso · trocar tier no meio · loop onde bastava 1
passada + verificação.
