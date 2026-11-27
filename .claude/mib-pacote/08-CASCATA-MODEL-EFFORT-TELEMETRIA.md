# 08 — Cascata modelo × effort + telemetria (TABELA DE POLÍTICA VIVA)

> 🔴 **Régua vigente: 2026-07-27** (ordem direta do Leonardo). **Este doc é a política viva** —
> quando qualquer outro arquivo do pacote divergir dele, **este prevalece**.
> **Fable 5 saiu por completo da política:** não existe mais `model: fable` em agente nenhum —
> **nem como padrão, nem como fallback, nem como recomendação**. O [plano 06](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md)
> e a [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md) ficam como **registro histórico** (leia como
> arquivo, não como instrução); o que sobrevive deles é a **tese da cascata por papel**, não o tier.
>
> ↩️ **Revisão do mesmo dia (2026-07-27) — a cascata de EFFORT foi REINTRODUZIDA.** A régua saiu
> pela manhã com **`effort: xhigh` universal**; na prática isso **custou agilidade** (tarefa
> mecânica ficou lenta demais — uma correção de documentação levou ~20 min), e o Leonardo pediu
> *"reintroduzir a cascata de effort para voltarmos a agilidade"*. **O `model:` de cada agente
> NÃO mudou** — só o `effort:` voltou a variar por papel (tabelas §1b e §2). O `xhigh` universal
> vigorou por poucas horas e **não é mais política**.
>
> **Escopo do arquivo:** este pacote compartilhável do Mega Brain. Os `.claude/agents/` dos projetos
> adotam a régua quando o pacote é replicado, sob autorização (ver [§5](#5-como-replicar-nos-projetos)).
> **Tudo reversível:** modelo e effort são campos de frontmatter — trocar leva segundos.
>
> 🔗 **v3:** a cascata segue valendo **dentro de loops/teams** — ver [doc 10 §6](10-LOOPS-E-AGENT-TEAMS.md)
> (juiz/síntese no `opus`; scout/leitura no `haiku`; nunca trocar tier no meio de um loop).

## 1. A regra

> **Opus 5 onde há orquestração, decisão crítica, implementação pesada, segurança, dados,
> integrações e QA. Sonnet 5 na rotina estruturada. Haiku 4.5 só para ler.**
>
> **`effort` desce com a criticidade do papel — mas nunca nos gates:** `xhigh` no orquestrador e
> nos gates (QA, QA determinístico, segurança) · `high` na implementação e no trade-off de
> produto · `medium` na rotina estruturada · `low` na leitura. **Verificação nunca economiza.**

### 1b. O que vai em cada tier

**Modelo** (inalterado na revisão de 27/07):

| Tier | `model:` | Vai para |
|---|---|---|
| **Opus 5** | `opus` | orquestração · decisão crítica · implementação pesada · segurança · dados · integrações · QA |
| **Sonnet 5** | `sonnet` | rotina estruturada · documentação · design guiado · plataforma rotineira · `token-controller` |
| **Haiku 4.5** | `haiku` | scout: leitura, inventário, grep, mapeamento inicial |

**Effort** (cascata reintroduzida em 27/07 — é aqui que a agilidade voltou):

| `effort:` | Vai para | Justificativa |
|---|---|---|
| **`xhigh`** | orquestrador · gates (QA, QA determinístico, segurança) | Decisão/arquitetura no topo e verificação: errar aqui custa mais que o token economizado. 🔒 **nunca rebaixar** |
| **`high`** | implementação (back · front · dados · integrações · IA) · trade-off de produto | Precisa de raciocínio, mas não do teto |
| **`medium`** | rotina estruturada: plataforma rotineira · tokens/tema · review por checklist · redação · telemetria | O conteúdo vem do código/brain, não de raciocínio profundo. ⬆️ **suba pontualmente** em tarefa fundacional (redesign de tokens, incidente de infra) |
| **`low`** | scout: leitura · varredura · inventário | Caso de uso oficial do tier barato |

### 1c. Os 4 campos do frontmatter (e o que o runner realmente lê)

```yaml
model: opus          # opus | sonnet | haiku — pela tabela §2
effort: high         # campo OFICIAL do Claude Code (low|medium|high|xhigh|max) — lido de verdade
                     # o valor varia por papel: xhigh | high | medium | low — pela tabela §2
mode: ultracode      # METADADO DE POLÍTICA declarado — NÃO é campo do runner
workflows: true      # METADADO DE POLÍTICA declarado — NÃO é campo do runner
```

> ⚠️ **Honestidade sobre o runner** (verificado na doc oficial do Claude Code): o frontmatter
> reconhece `name`, `description`, `tools`, `model`, `effort`, `color`, `permissionMode`,
> `disallowedTools`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`,
> `isolation`, `initialPrompt`. **`mode` e `workflows` não estão nessa lista** — campos
> desconhecidos são **ignorados em silêncio** (não quebram nada, não geram erro). Eles entram
> por decisão do Leonardo como **declaração de política**, e é assim que devem ser lidos:
> **o runner não os obedece**. Não confunda `mode:` com `permissionMode:` — são coisas
> diferentes, e `permissionMode` **não** faz parte desta régua (não adicione).

## 2. A cascata aplicada (frontmatter de cada agente)

| Agente | `model:` | `effort:` | Racional |
|---|---|---|---|
| **orquestrador** | **opus** | **xhigh** | Orquestração: decisão errada aqui vira retrabalho no time inteiro |
| **qa-qualidade** | opus | **xhigh** 🔒 | QA: gate não economiza — rebaixar verificação é onde economia vira bug |
| **qa-deterministico** 🆕 | opus | **xhigh** 🔒 | QA: gate executável (PASS/FAIL com evidência) |
| **engenheiro-seguranca-sso** | opus | **xhigh** 🔒 | Segurança: verificação não economiza |
| **arquiteto-backend** | opus | high | Implementação pesada (motores de domínio) — raciocínio sim, teto não |
| **engenheiro-dados** | opus | high | Dados: schema/RLS/migração é crítico, mas o protocolo (`protocolo-ddl`) carrega o rigor |
| **engenheiro-frontend** | opus | high | Implementação pesada |
| **engenheiro-integracoes** | opus | high | Integrações: idempotência/retries |
| **engenheiro-ia** | opus | high | Implementação pesada + guardrails |
| **analista-produto** | opus | high | Trade-off de produto / critério de aceite |
| **engenheiro-plataforma** | **sonnet** | medium | Plataforma rotineira — ⬆️ suba em incidente de infra ou mudança fundacional de ambiente |
| **design-system** | **sonnet** | medium | Design guiado (tokens/tema) — ⬆️ suba em redesign de tokens/tema |
| **design-review** | sonnet | medium | Design guiado **por checklist**: o conteúdo vem do checklist, não do raciocínio |
| **documentador** 🆕 | sonnet | medium | Redação: o conteúdo vem do código/brain — ⬆️ suba em ADR estruturante |
| **token-controller** 🆕 | sonnet | medium | Rotina de medição/telemetria |
| **scout** 🆕 | **haiku** | **low** | Leitura/inventário — o tier barato da frota, em modelo E em effort |

> Além do `model:`/`effort:` da tabela, **todo** agente declara `mode: ultracode` e
> `workflows: true` (metadado de política — §1c).

**Regras de uso** (o orquestrador aplica ao delegar — skill `token-economy`):
- Leitura/varredura/inventário vai **sempre pro `scout`** (haiku·low) — nunca um especialista
  opus para "ler e resumir". **A maior economia da frota mora no roteamento**; a cascata de
  effort é a segunda alavanca (e a que devolve **agilidade** em tarefa mecânica).
- **Não rebaixe** `orquestrador`, `qa-qualidade`, `qa-deterministico` nem
  `engenheiro-seguranca-sso` — em modelo nem em effort. Os 🔒 são piso, não sugestão.
- **`medium` é padrão, não teto:** suba pontualmente quando a tarefa for **fundacional**
  (redesign de tokens, incidente de infra, ADR estruturante) — e diga que subiu.
- Em código financeiro/de segurança, monitorar `stop_reason` (uma recusa pode redirecionar
  silenciosamente o resultado).

## 3. Telemetria — runbook F0 (medir ANTES de recalibrar)

1. **Baseline:** rode 2–3 missões reais e registre cota/missão via:
   - `/usage` — breakdown por subagente/skill/MCP na sessão;
   - **OTel oficial** — `claude_code.token.usage` com `cacheRead/cacheCreation`,
     `query_source=main|subagent`, `agent.name` (exportável p/ Grafana);
   - `/context` (composição do contexto) e `ccusage` (comunitário, lê os JSONL locais).
2. **Aplique/ajuste a cascata** (frontmatter) e rode as mesmas missões.
3. **Compare cota/missão antes×depois.** Qualidade caiu em algum papel → **suba o effort um
   degrau** (medium → high → xhigh) e, se ainda faltar, o modelo (sonnet → opus); meça de novo.
   Dono do número: `token-controller`. **Nunca "ajuste" para baixo os quatro papéis 🔒.**
4. Com a régua de 27/07 há **três** alavancas, nesta ordem de impacto: **roteamento** (leitura
   pro `haiku`, briefing destilado, cache, contexto enxuto) → **cascata de effort** (que também
   devolve *latência*, não só cota — foi o motivo de ela voltar) → **tier do modelo**.
   Meça; não prometa percentual sem número antes×depois.
5. **Meça latência junto com cota.** O `xhigh` universal não estourou cota — estourou *tempo*
   (uma correção de documentação em ~20 min). Se o `token-controller` só olhar tokens, ele não
   enxerga o problema que originou esta cascata.

## 4. Disciplina de cache (custo invisível)
- Cache de prompt de subagente: **TTL ~5 min** → agrupe delegações do mesmo agente.
- **Nunca trocar `/model`/`/effort` no meio de sessão longa** (invalida 100% do cache).
- Fork herda o cache do pai; `/clear` entre tarefas não relacionadas.

## 5. Como replicar nos projetos (quando autorizado)
1. Copiar o pacote (playbook [01](01-PLAYBOOK-REPLICACAO.md), Passo 1) — os frontmatters
   já vão com a cascata.
2. Conferir que os frontmatters batem com a §2 — `model` (`opus`/`sonnet`/`haiku`) **e** `effort`
   (`xhigh`/`high`/`medium`/`low` por papel), mais `mode: ultracode` e `workflows: true`.
   **Nenhum `model: fable`** deve sobrar — se aparecer, é resíduo de versão antiga: troque por
   `opus`. **Nenhum agente fora dos 🔒 deve estar em `xhigh`** — se estiver, é resíduo da régua
   de poucas horas de 27/07: rebaixe pelo papel.
3. Rodar o baseline (§3) no projeto destino antes e depois — não assumir a economia, medir.
4. **Nada de troca em produção sem baseline.**

> Referências: doc oficial de sub-agents (model/effort por agente), prompt caching, multi-agent
> research system (+90,2%, ~15×), monitoring/OTel — links completos no
> [doc 06 §7](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md#7-fontes-internacionais-verificadas-2026-07-02)
> (**doc histórico** — as fontes valem, a régua de modelos dele não).
