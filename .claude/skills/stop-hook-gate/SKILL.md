---
name: stop-hook-gate
description: >-
  Transformar um gate determinístico em hook de parada (Stop/TaskCompleted) que bloqueia a
  conclusão até a checagem passar — com proteção contra loop infinito. Usar ao querer que o
  agente "não termine até build/teste/lint passar" sem depender de ele lembrar de verificar.
  Gatilhos: stop hook, TaskCompleted hook, "não deixar terminar até passar", gate automático,
  bloquear conclusão, exit 2, stop_hook_active.
---

# Stop-Hook Gate — o gate determinístico como trava de conclusão

Skill interna (v3, doc [10](../../10-LOOPS-E-AGENT-TEAMS.md)). Materializa o loop **L2**: o
[`gate-deterministico`](../gate-deterministico/SKILL.md) vira hook que **bloqueia** o fim da
tarefa até a checagem fechar. Custo: **hook command ≈ 0 token** (é script, não LLM).

## Como funciona (contrato do hook)
- O hook roda um **script de checagem** (build/teste/lint/smoke) na conclusão.
- **Falhou → `exit 2` (ou `decision: "block"`)** → o agente é forçado a continuar corrigindo.
- **Passou → `exit 0`** → libera a conclusão.
- A mensagem de bloqueio diz **o que falhou** (o agente precisa saber o que corrigir).

## ⚠️ Trava anti-loop-infinito (OBRIGATÓRIA)
- **Cheque `stop_hook_active`**: quando `true`, o agente já está em continuação forçada de um
  block anterior — **não bloqueie de novo pela mesma razão** (há bug real de loop infinito no
  Claude Code quando a condição nunca fecha).
- A condição precisa ser **satisfazível** (ex.: não exigir skill/arquivo que não existe na sessão).
- Combine com **`max_iter`** (loop-controller): estourou → deixa terminar **com veredito FAIL
  explícito**, não em loop.

## Quando usar (classes críticas de qualquer projeto)
- **Financeiro** → checklist [`qa-financeiro`](../qa-financeiro/SKILL.md) no script.
- **Migração/DDL** → conferência do [`protocolo-ddl`](../protocolo-ddl/SKILL.md).
- **Release** → smoke do [`release-checklist`](../release-checklist/SKILL.md).
- **Qualidade geral** → build + testes + lint verdes.

## Boas práticas
- Script **versionado** no projeto, **sem segredo** (lê do cofre por nome).
- Prefira **command hook** (0 token) a hook por prompt (~10–20% overhead) quando a checagem é
  scriptável.
- O hook **não substitui** o gate humano de aceite de negócio — carimba só o executável.

## Anti-padrões (recusar)
Stop-hook sem `stop_hook_active` · condição insatisfazível (loop eterno) · `exit 2` sem dizer o
que falhou · segredo no script · usar hook para julgar coisa subjetiva (isso é do juiz `opus`).
