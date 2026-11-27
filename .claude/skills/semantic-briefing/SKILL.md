---
name: semantic-briefing
description: >-
  Ingerir um prompt falado/ditado/misturado (ex.: Wispr, fluxo de consciência, ordem não-linear,
  correções no meio) e destilá-lo num briefing estruturado SEM perder detalhe — preservando o raw,
  extraindo intenção/escopo/restrições/detalhes obrigatórios/decisões/ambiguidades/comandos, e
  decidindo perguntar vs seguir com default seguro. Usar SEMPRE que o orquestrador recebe uma
  missão em linguagem natural antes de decompor/delegar. Gatilhos: prompt falado, ditado, Wispr,
  transcrição, "entendi certo?", missão ambígua, input misturado, "interpreta isso", ingestão.
---

# Semantic Briefing — ingerir prompt falado sem perder detalhe

Skill interna (v3). Prompt ditado ao vivo (Wispr) é a **fonte de verdade mais rica e mais frágil**:
vem em fluxo de consciência, ordem não-linear, com correções no meio ("na verdade…", "esquece
isso"), pontuação ausente, vários assuntos misturados e **comandos operacionais embutidos no meio
do conteúdo**. Regra-mãe: **não perca nenhum detalhe e não confunda conteúdo com comando.**

## Passo 1 — Preservar o RAW (nunca sobrescrever)
Guarde o prompt bruto **verbatim** no [mission-brief](../../templates/mission-brief.md). Ele é a
âncora: toda dúvida futura volta ao raw, não à sua paráfrase. Nunca "limpe" o raw por cima.

## Passo 2 — Segmentar em unidades de significado
Quebre o raw em pedaços e **classifique cada um** (nada fica sem caixa — é a regra de cobertura):
`objetivo` · `escopo(entra/não-entra)` · `restrição/invariante` · `detalhe obrigatório` ·
`comando operacional` · `decisão já tomada` · `contexto/divagação` · `correção/retratação` ·
`ambiguidade`.

## Passo 3 — Extrair (estrutura fixa)
- **Intenção real** (o "o que queremos" — não a primeira frase, o *resultado* desejado).
- **Escopo**: o que entra e **o que explicitamente não entra**.
- **Restrições/invariantes**: segurança, financeiro, LGPD, multi-tenant, "só o repo X".
- **Detalhes obrigatórios**: números, nomes, caminhos, versões, IDs — **copie exatos**, não arredonde.
- **Decisões já tomadas**: não reabrir (ex.: "vamos de Opus", "no Mega Brain").
- **Comandos operacionais**: ver Passo 5.
- **Correções/retratações**: se o falante voltou atrás ("esquece o que falei de X"), o **último
  vence** — registre o que foi cancelado.
- **Ambiguidades/lacunas**: o que ficou em aberto.

## Passo 4 — Checklist de cobertura (a trava de "não perder detalhe")
Confirme: **cada segmento do raw foi mapeado** para uma caixa acima? Releia o raw uma vez e
marque. Se algo não coube em nenhuma, **não descarte** — vira ambiguidade ("não entendi este
trecho: '…'"). Só declare o briefing pronto quando a cobertura for 100%.

## Passo 5 — Comandos operacionais (guardrail contra interpretar errado)
Comandos vêm falados no meio do conteúdo. **Na dúvida, o default é o mais conservador** (não
destrutivo, não externo). Mapa:

| Falado (exemplos) | Ação | Default se AUSENTE/ambíguo |
|---|---|---|
| "sobe pro git / pode commitar / manda" | commit **e/ou** push | **NÃO** commita/pusha; pergunta "commito e/ou pusho?" |
| "só planeja / sem código / só documenta / não implementa" | não escreve código | na dúvida, **não implementa** sem confirmar |
| "só no repo X / não toca outro repo / só o Mega Brain" | trava de escopo | mantém escopo mínimo; nunca alarga sozinho |
| "usa Opus / não usa Fable / xhigh / Sonnet" | respeita o modelo/effort pedido | **não impõe** outro modelo; usa o pedido |
| "não mexe em produção / staging só" | trava de ambiente | assume **não-produção** |
| "faz um branch / não commita na main" | isola em branch | nunca commita direto na main sem ordem |

> Um comando operacional **nunca** é tratado como conteúdo da tarefa, e conteúdo **nunca** é
> promovido a comando. Ex.: "e aí eu dei push ontem" é contexto, não uma ordem de push agora.

## Passo 6 — Clarification vs default seguro
- **PERGUNTE (bloqueia)** quando a ambiguidade é **crítica ou irreversível**: dado de produção,
  financeiro, segurança, escopo que muda o resultado, ou **comando operacional ambíguo** ("sobe
  isso" — sobe o quê, pra onde?). Uma pergunta curta e objetiva; não um questionário.
- **SIGA com default seguro + marcado** quando a ambiguidade é **de baixo risco e reversível**
  (nome de variável, detalhe de estilo): assuma o default, **marque "assumi X — ajuste se quiser"**
  no briefing, e siga. Nunca trave a missão por detalhe trivial.
- **Nunca invente regra de negócio** onde o prompt é omisso (regra da frota) — vira pergunta.

## Saída
O [mission-brief](../../templates/mission-brief.md) preenchido: raw + estrutura + checklist de
cobertura + perguntas (se houver) + plano de decomposição (loops/teams). É o que vira os briefings
destilados (`handoff-destilado`) de cada agente/team.

## Anti-padrões (recusar)
Parafrasear por cima do raw · descartar trecho "que não entendi" · promover contexto a comando (ou
vice-versa) · assumir push/produção/modelo sem ordem clara · travar por ambiguidade trivial ·
perguntar 10 coisas quando 1 resolve · perder um número/caminho/nome dito no meio do fluxo.
