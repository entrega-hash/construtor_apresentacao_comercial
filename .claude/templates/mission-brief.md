# Template — mission-brief (contrato de missão)

> O artefato que o orquestrador produz ao **ingerir** uma missão (skill
> [`semantic-briefing`](../skills/semantic-briefing/SKILL.md)) antes de decompor. Preserva o raw,
> estrutura o entendimento e prova cobertura 100%. Vira os briefings destilados de cada agente/team
> ([`handoff-destilado`](../skills/handoff-destilado/SKILL.md)).

```
## RAW (verbatim — fonte de verdade, nunca reescrever)
> {{cole o prompt exatamente como veio, inclusive fluxo/repetição/correções}}

## Entendimento estruturado
- Intenção real (resultado desejado): {{...}}
- Escopo — ENTRA: {{...}}
- Escopo — NÃO entra: {{...}}
- Restrições/invariantes: {{segurança · financeiro · LGPD · multi-tenant · "só repo X"}}
- Detalhes obrigatórios (exatos): {{números · nomes · caminhos · versões · IDs}}
- Decisões já tomadas (não reabrir): {{ex.: modelo Opus · só Mega Brain}}
- Correções/retratações (último vence): {{o que foi cancelado, se houve}}

## Comandos operacionais (interpretados)
- Commit/push:   {{explícito? sim→o quê | AUSENTE→NÃO faz}}
- Código:        {{implementar | só planejar/documentar}}
- Escopo repo:   {{quais repos; "não tocar outros"}}
- Modelo/effort: {{o que foi pedido — respeitar; não impor Fable}}
- Ambiente:      {{prod? staging? default: não-produção}}
- Branch:        {{main? branch? default: não commita na main sem ordem}}

## Checklist de cobertura (trava "não perder detalhe")
- [ ] Cada segmento do RAW foi mapeado a uma caixa acima
- [ ] Nenhum número/nome/caminho dito ficou de fora
- [ ] Correções/retratações aplicadas (último vence)
- [ ] Comando operacional ≠ conteúdo (e vice-versa)

## Ambiguidades
- PERGUNTAR (bloqueia — crítico/irreversível): {{... ou "nenhuma"}}
- Default seguro assumido (baixo risco, marcado): {{"assumi X — ajuste se quiser" ou "nenhum"}}

## Plano de decomposição
- Topologia: {{1 agente | loop L0–L4 | agent-team + qual template}}
- Loops/teams: {{tipo · max_iter · critério de parada · escrita single-threaded}}
- Agentes/ordem (DAG + ondas): {{T1 ∥ T2 → T3 ...}}
- Gate/DoD: {{como se prova pronto}}
```

**Regra:** só decomponha/delegue depois que a **cobertura estiver 100%** e as perguntas críticas
(se houver) tiverem sido feitas. O raw viaja com a missão; os agentes recebem só o recorte deles.
