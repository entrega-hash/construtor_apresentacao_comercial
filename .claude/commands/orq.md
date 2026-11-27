---
description: "🕶️ Homens de Preto — falar direto com o orquestrador (tech lead/arquiteto-chefe). Uso: /orq <seu pedido>"
---

# 🕶️ /orq — Orquestrador dos Agentes Homens de Preto (MIB)

Delegue ao subagent **orquestrador** (definido em `.claude/agents/orquestrador.md`),
usando a tool Agent/Task, o pedido abaixo. O orquestrador é o comandante dos **Agentes
Homens de Preto**: ele ingere o pedido (mesmo falado/solto/Wispr — skill `semantic-briefing`),
decide topologia (agente único · loop L0–L4 · agent-team), delega com briefing destilado,
cobra os gates (auto-revisão → qa-qualidade → qa-deterministico) e registra na memória viva
do projeto ao fim. Repasse ao responsável a resposta dele — plano, roteamento, riscos e DoD —
**sem reexecutar** o trabalho por conta própria.

Pedido:

$ARGUMENTS
