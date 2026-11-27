---
name: handoff-destilado
description: >-
  Contrato de handoff entre agentes — briefing cirúrgico na ida (referências
  arquivo:linha, escopo fechado, NÃO-tocar, DoD) e retorno destilado na volta (resumo
  de 1–2k tokens com evidência, nunca raciocínio bruto). Usar SEMPRE ao delegar tarefa
  a um subagente ou ao reportar de volta ao orquestrador. Gatilhos: delegar, briefing,
  handoff, subagente, "passa pro agente", reporte, retorno, "resume pro orquestrador".
---

# Handoff destilado — o contrato de ida e volta entre agentes

Skill interna (origem: plano 06 §3.2 — "briefing destilado como contrato do
orquestrador"). Subagentes são stateless; **quem delega mantém o estado e costura os
outputs**. Este contrato evita context pollution e corta o maior desperdício de cota:
contexto integral na ida e raciocínio bruto na volta.

## IDA — briefing cirúrgico (quem delega escreve)
Obrigatório em toda delegação; alvo ≤ ~1k tokens:
```
## Tarefa
[uma frase; escopo fechado: o que ENTRA e o que NÃO entra]

## Contexto mínimo (referências, não conteúdo)
- [arquivo:linha ou nota do brain] — [o que extrair]
  (NUNCA "leia o brain/repo inteiro" — aponte exatamente onde)

## NÃO tocar
- [arquivo/módulo] — [por quê]

## Critério de pronto
[objetivo verificável + evidência esperada]

## Retorno esperado
Formato da VOLTA abaixo, ≤ 1–2k tokens.
```

## VOLTA — retorno destilado (quem executou escreve)
```
## [Agente] — [tarefa]
- Resultado: [1-3 frases, direto]
- O que mudou: [arquivos + 1 linha cada]
- Evidência: [saída de teste/comando/screenshot — referência, não dump]
- Skills carregadas: [nome (+ subcomando), ou "nenhuma"]
- Pendências/risco: [ou "nenhuma"]
- Decisões tomadas no caminho: [se houve escolha não prevista no briefing]
```
**Proibido na volta:** raciocínio bruto ("primeiro pensei em…"), dump de arquivo inteiro,
repetição do briefing, log completo colado (referencie o artefato).

## Regras
1. Delegou sem briefing = retrabalho. Recebeu briefing vago = **devolva pedindo escopo**,
   não adivinhe.
2. Quem delega **não re-executa** o trabalho do subagente — verifica pela evidência
   (gate), e reprova com bloqueios listados se ela não sustenta o "pronto".
3. Paralelismo: tarefas da mesma onda **não colidem em arquivo**; o handoff declara os
   arquivos de cada uma (é o mapa de colisão).
4. Segredo NUNCA viaja no briefing/retorno — referencie o cofre por nome.
