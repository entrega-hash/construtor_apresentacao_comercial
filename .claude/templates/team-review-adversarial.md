# Template — team-review-adversarial (revisão por N lentes)

> Classe: **revisão/auditoria**. Paraleliza (só leem; **nenhuma escrita**). Rege:
> [`agent-team`](../skills/agent-team/SKILL.md) · doc [10 §3–4](../10-LOOPS-E-AGENT-TEAMS.md).
> Use quando um artefato precisa ser checado por **perspectivas distintas** antes de aprovar.

## Topologia
```
                    ┌─ revisor A (lente 1) ─┐
artefato (1 dono) ──┼─ revisor B (lente 2) ─┼──► sintetizador ──► veredito único
   (single-thread)  └─ revisor C (lente 3) ─┘   (qa-deterministico)   PASS/FAIL
```
- Cada revisor: `sonnet·medium`, **1 lente exclusiva**, briefing cirúrgico, **não conversa** com
  os outros. Devolve veredito destilado ≤1–2k tokens.
- Sintetizador: `opus`. **PASS só se todas as lentes passarem**; qualquer FAIL volta ao **dono**
  (single-threaded) com os bloqueios.

## Preencher
```
Artefato revisado:  {{diff/PR/módulo}}
Dono (corrige):     {{1 agente — nunca os revisores editam}}
Lentes (1 por revisor):
  - {{correção/lógica}}
  - {{financeiro → skill qa-financeiro}}   (se toca dinheiro)
  - {{segurança → security-review}}         (se toca auth/RBAC/segredo)
  - {{regressão/E2E}} · {{performance}} · {{a11y → web-design-guidelines}}
Critério de parada:  todos PASS  |  max_iter: {{2}}
Sintetizador:        qa-deterministico (opus)
Métrica (token-controller): bugs pegos pelo team − revisor único, por token
```

**Anti-pattern:** revisor que edita o artefato · lentes duplicadas · síntese lendo raciocínio bruto.
