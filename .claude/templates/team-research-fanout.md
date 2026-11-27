# Template — team-research-fanout (pesquisa/leitura multi-fonte)

> Classe: **leitura/pesquisa/inventário**. Paraleliza com segurança (**nenhuma escrita**). Rege:
> [`agent-team`](../skills/agent-team/SKILL.md) · doc [10 §3](../10-LOOPS-E-AGENT-TEAMS.md).
> Use para varrer repo/docs/web por vários ângulos e consolidar.

## Topologia
```
            ┌─ scout 1 (fonte/ângulo A) ─┐
pergunta ───┼─ scout 2 (fonte/ângulo B) ─┼──► consolidador ──► briefing destilado
            └─ scout 3 (fonte/ângulo C) ─┘    (orquestrador)     (com fontes)
```
- Cada scout: `haiku·low`, **read-only**, um ângulo/fonte, devolve achados + `arquivo:linha`
  (ou URL) ≤1–2k tokens.
- Consolidador: `sonnet`/`opus` conforme a síntese; cruza, remove duplicata, aponta contradições.

## Preencher
```
Pergunta / objetivo:  {{o que responder}}
Ângulos (1 por scout):
  - {{por diretório/módulo}} · {{por palavra-chave}} · {{por histórico git}} · {{web/fonte externa}}
Critério de parada:   cobertura suficiente | max_iter: {{1–2 rodadas}}
Consolidador:         {{orquestrador | analista-produto}}
Saída:                briefing com fontes citadas (nada de dump bruto)
```

**Anti-pattern:** scout que edita algo · fonte sem citação · consolidar colando output cru dos scouts.
