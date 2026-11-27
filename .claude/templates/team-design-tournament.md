# Template — team-design-tournament (K propostas → escolha)

> Classe: **design/exploração**. Paraleliza a **geração de ideias**; a **escrita só depois** da
> escolha (single-threaded). Rege: [`agent-team`](../skills/agent-team/SKILL.md) ·
> doc [10 §3](../10-LOOPS-E-AGENT-TEAMS.md). Use quando o espaço de solução é amplo e vale explorar.

## Topologia
```
            ┌─ proposta A (abordagem 1) ─┐
briefing ───┼─ proposta B (abordagem 2) ─┼──► juiz/árbitro ──► escolha (+ merge do melhor)
            └─ proposta C (abordagem 3) ─┘    (opus)            → 1 dono implementa
```
- Cada gerador: propõe **abordagem distinta** (ex.: mínima/robusta/inovadora), **sem** escrever
  código de produção — só o desenho/spec. Devolve proposta destilada + trade-offs.
- Juiz: `opus`, critério explícito (custo, risco, reúso, prazo). Escolhe uma; pode **enxertar** o
  melhor das outras. **Implementação depois, por 1 dono** (nunca os geradores em paralelo).

## Preencher
```
Problema:            {{o que desenhar/decidir}}
Abordagens (1 por gerador):
  - {{mínima/YAGNI}} · {{robusta}} · {{inovadora}}   (lente ponytail ajuda na 1ª)
Critério de escolha:  {{custo · risco · reúso · prazo · reversibilidade}}
Juiz/árbitro:        {{orquestrador | arquiteto-backend | analista-produto}} (opus)
Depois da escolha:   1 implementador (single-threaded) · registra ADR (documentador + docs-diataxis)
max_iter:            1 rodada (não re-torneie sem motivo)
```

**Anti-pattern:** geradores escrevendo código de produção em paralelo · escolher sem critério
explícito · re-rodar torneio "por via das dúvidas".
