---
name: token-economy
description: >-
  Disciplina de economia de tokens/cota para trabalho com agentes — cascata modelo ×
  effort por papel, orçamento de contexto, disciplina de cache e telemetria. Usar ao
  planejar uma missão multi-agente, escolher modelo/effort de um subagente, investigar
  consumo de cota ou calibrar a frota. Gatilhos: tokens, cota, custo, cascata, effort,
  modelo, cache, telemetria, "quanto vai custar", orçamento de contexto.
---

# Token economy — inteligência máxima onde há decisão crítica; cascata no resto

Skill interna (origem: plano 06 + auditoria 07 do mega-brain; fundamentos nos docs
oficiais Anthropic — effort, sub-agents, prompt caching, multi-agent research system).

## 1. A cascata (decida modelo+effort ANTES de delegar)
| Papel da tarefa | Modelo | Effort |
|---|---|---|
| Decisão crítica: arquitetura, decomposição, integração final | opus (fallback sonnet) | high–xhigh |
| Implementação (back/front/dados/integrações) | opus (sonnet no simples) | **high** — xhigh NÃO é padrão |
| Gates: QA, segurança, código financeiro | opus | high–xhigh (**não economize aqui**) |
| Rotina estruturada: infra, tokens/tema, docs, medição | sonnet | medium–high |
| Leitura/varredura/inventário (scout) | haiku | **low** |

Números que sustentam a cascata: lead forte + workers médios superou o modelo topo
sozinho em +90,2% (Anthropic); effort medium igualou resultado com −76% de tokens de
saída; multi-agente custa ~15× um chat — só compensa se os baratos forem baratos.

## 2. Orçamento de contexto (por delegação)
- **Ida (briefing):** referências cirúrgicas (`arquivo:linha`, nota específica) — nunca
  "leia o brain inteiro". Alvo: briefing ≤ ~1k tokens + os arquivos que o agente vai abrir.
- **Volta (retorno):** resumo destilado **≤ 1–2k tokens** (o que mudou · arquivos ·
  evidência · pendências). Nunca raciocínio bruto nem dump de arquivo.
- Skills em vez de agent.md gordo: procedimento repetido vira skill (dormente ≈ dezenas de
  tokens; corpo só carrega quando dispara; não invalida cache).

## 3. Disciplina de cache
- Cache de prompt: TTL ~5 min para sessão de subagente — agrupe delegações do mesmo agente.
- **Nunca troque model/effort no meio de sessão longa** (invalida 100% do cache); fork
  herda o cache do pai; `/clear` entre tarefas não relacionadas.

## 4. Telemetria (medir antes de mexer)
- `/usage` (breakdown por subagente/skill/MCP) · OTel `claude_code.token.usage`
  (`cacheRead/cacheCreation`, `query_source`, `agent.name`) · `/context` · `ccusage`.
- Baseline de 2–3 missões antes de recalibrar; comparar cota/missão antes×depois.
- Dono do número: agente `token-controller` (quando instalado).

## Anti-padrões (recusar)
"Tudo no modelo topo por garantia" · scout de leitura em xhigh · economizar no QA/segurança ·
reportar economia sem número antes×depois · rebaixar tier no meio da missão por pânico de cota.
