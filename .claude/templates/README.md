# Templates de Loops & Agent Teams (v3)

Moldes **preenchíveis e genéricos** para o orquestrador montar loops e times sem improviso.
Referência canônica: [`../10-LOOPS-E-AGENT-TEAMS.md`](../10-LOOPS-E-AGENT-TEAMS.md).

| Template | Classe de tarefa | Escrita | Skill que rege |
|---|---|---|---|
| [`mission-brief.md`](mission-brief.md) | ingestão de missão (prompt falado/Wispr) | — | [`semantic-briefing`](../skills/semantic-briefing/SKILL.md) |
| [`brain-entry.md`](brain-entry.md) | registro na memória viva (fim de missão/loop) | brain do projeto | [`memoria-viva`](../skills/memoria-viva/SKILL.md) |
| [`loop-spec.md`](loop-spec.md) | qualquer loop (L0–L4) | — | [`loop-controller`](../skills/loop-controller/SKILL.md) |
| [`team-review-adversarial.md`](team-review-adversarial.md) | revisão/auditoria | nenhuma (só leem) | [`agent-team`](../skills/agent-team/SKILL.md) |
| [`team-research-fanout.md`](team-research-fanout.md) | leitura/pesquisa | nenhuma | [`agent-team`](../skills/agent-team/SKILL.md) |
| [`team-design-tournament.md`](team-design-tournament.md) | design/exploração | só após a escolha | [`agent-team`](../skills/agent-team/SKILL.md) |

**Regra de ouro:** inteligência múltipla **lendo** em paralelo; **escrita single-threaded**.
Todo template declara `max_iter`, critério de parada, budget e model/effort **antes** de disparar.
