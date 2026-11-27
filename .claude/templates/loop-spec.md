# Template — loop-spec (declaração de um loop)

> Preencha ANTES de iniciar qualquer loop. Sem os campos `critério` e `max_iter`, **não rode o
> loop** (anti-pattern). Rege: [`loop-controller`](../skills/loop-controller/SKILL.md) ·
> doc [10 §1–2](../10-LOOPS-E-AGENT-TEAMS.md).

```
## Loop — {{nome curto}}
Tipo:            {{L0 auto-revisão | L1 evaluator-optimizer | L2 stop-hook | L3 debugging | L4 ondas}}
Ligado porque:   {{as 3 condições — verificável? refino agrega? convergente?}}

Critério de parada (objetivo, binário):
  {{ex.: `pnpm test` exit 0 · lint 0 erro · schema valida · N==0 findings}}

max_iter:        {{L0=1 · L1=3 · L3=3 fixes · L2=condição real+stop_hook_active · L4=ondas}}
Degradação ao estourar:
  {{PARA e reporta ao orquestrador/humano — NUNCA "tenta pra sempre"}}

Model/effort:    {{implementador opus·high · juiz/síntese opus · scout haiku·low — NÃO trocar no meio}}
Budget:          {{entrada ≤1k briefing · saída/veredito ≤1–2k destilado}}
Dono / avaliador: {{quem gera ↔ quem avalia}}
Evidência:       {{runId + artefato onde? (para L1/L2)}}
```

**Checklist rápido:** critério objetivo ✅ · teto ✅ · progresso medível a cada volta ✅ ·
tier fixo no loop ✅ · YAGNI conferido (precisa mesmo de loop?) ✅.
