# 🕶️ Agentes Homens de Preto (MIB) — sistema de agentes replicável

> **Nome oficial:** **Agentes Homens de Preto** (inspirado em *Men in Black* / MIB) — decisão de
> Leonardo, **2026-07-03** (madrugada). **Alias técnico / pasta:** `sistema-de-agentes/` — mantido
> para compatibilidade (caminhos, git e replicação não mudam). "Agentes Homens de Preto", "MIB" e
> "sistema-de-agentes" referem-se ao **mesmo** sistema. O prompt de instalação
> ([`GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md`](GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md)) abre com a
> introdução temática dos Homens de Preto.

> 📦 **Instalar ou atualizar** (dois prompts prontos):
> **Instalação do zero** → [`GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md`](GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md) ·
> **Atualizar sistema antigo** (backup + preserva memória) → [`GUIA-ATUALIZACAO-SISTEMA-ANTIGO.md`](GUIA-ATUALIZACAO-SISTEMA-ANTIGO.md).
> Cópias exportáveis (prontas para enviar/colar) em [`entrega-prompts/`](entrega-prompts/).


> **Cópia desacoplada e parametrizável** do sistema de agentes + skills do projeto **FSS
> Entrega**, pronta para **anexar a qualquer projeto novo**. Preserva toda a riqueza
> (**16 agentes, 19 skills versionadas, 6 templates**, 3 comandos, o padrão de
> auto-revisão e os gates de qualidade) **sem** a missão específica do FSS. Criado em **2026-06-25**.
>
> 🔴 **Régua de modelos vigente — 2026-07-27** (ordem do Leonardo): **Opus 5** (`opus`) em
> orquestração, decisão crítica, implementação pesada, segurança, dados, integrações e QA ·
> **Sonnet 5** (`sonnet`) em rotina estruturada, documentação, design guiado, plataforma e
> `token-controller` · **Haiku 4.5** (`haiku`) no scout (leitura/inventário). **Todos** em
> `effort: xhigh`, `mode: ultracode`, `workflows: true`. **Fable 5 saiu por completo da política**
> — não existe `model: fable` em agente nenhum, nem como fallback. Política viva:
> [`08-CASCATA-MODEL-EFFORT-TELEMETRIA.md`](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) (prevalece
> sobre qualquer outro arquivo do pacote); [`06`](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md) e
> [`07`](07-AUDITORIA-SKILLS-2026-07-02.md) ficam como **registro histórico**.
> *(Honestidade: `effort` é campo oficial do frontmatter do Claude Code; `mode` e `workflows` não
> são — entram como metadado de política declarado e o runner os ignora em silêncio.)*

> 🆕 **v2 (2026-07-02) — cascata model×effort + tokens IMPLEMENTADA neste pacote** (docs 06→09):
> cascata **model×effort** nos frontmatters, **4 agentes novos**
> (scout, token-controller, documentador, qa-deterministico), **9 skills internas** cobrindo
> os gaps da auditoria (QA financeiro, DDL, TDD, gate determinístico, debugging, docs/Diátaxis,
> release, token economy, handoff), contrato de **handoff destilado** e **gates determinísticos**.
> **Escopo: só este pacote** — os `.claude/` dos projetos NÃO foram tocados; adotam via
> replicação (Playbook), sob autorização. Tudo reversível por frontmatter.
> *(Os tiers desta v2 foram substituídos pela régua de 27/07 acima.)*

> 🧭 **Como nasceu:** mapeamos o `.claude/` do FSS Entrega (factual, ver
> [`00-MAPEAMENTO-FSS-ENTREGA.md`](00-MAPEAMENTO-FSS-ENTREGA.md)), copiamos **verbatim** o que
> já é genérico (skills e o agente `design-review`), e **genericizamos** os agentes acoplados —
> trocando a missão do FSS por placeholders `{{...}}` + um bloco **⚙️ Contexto do projeto** em
> cada um. O orquestrador, que concentrava o acoplamento (ClickUp, status-sprints, DEC-*), foi
> redesenhado para ser neutro.

## O que tem aqui

| Pasta/arquivo | O que é |
|---|---|
| [`agentes/`](agentes/) | **16 agentes** desacoplados (12 originais + 4 🆕) + `_TEMPLATE-AGENTE.md` (molde p/ novos) |
| [`skills/`](skills/) | **19 skills versionadas** — 5 externas verbatim + 9 internas (gaps) + 4 v3 (`semantic-briefing`, loops/teams) + 1 🆕v3.1 (`memoria-viva`) |
| [`templates/`](templates/) | **6 moldes** — `mission-brief` (ingestão) + `brain-entry` 🆕v3.1 + loop-spec + 3 teams |
| [`comandos/`](comandos/) | **3 comandos** (`orq` adaptado, `design-review`, `design-review-principles`) |
| [`00-MAPEAMENTO-FSS-ENTREGA.md`](00-MAPEAMENTO-FSS-ENTREGA.md) | inventário factual da **fonte** (o que existe no FSS) |
| [`01-PLAYBOOK-REPLICACAO.md`](01-PLAYBOOK-REPLICACAO.md) | passo a passo p/ instalar num projeto novo |
| [`02-CHECKLIST-ADAPTACAO.md`](02-CHECKLIST-ADAPTACAO.md) | o que parametrizar (placeholders + decisões) |
| [`03-MATRIZ-AGENTE-SKILL.md`](03-MATRIZ-AGENTE-SKILL.md) | matriz agente→skill + roteamento genérico |
| [`04-GUIA-ORQUESTRADOR-GENERICO.md`](04-GUIA-ORQUESTRADOR-GENERICO.md) | como o orquestrador funciona desacoplado |
| [`05-SKILLS-BUILTIN-E-APLICACAO.md`](05-SKILLS-BUILTIN-E-APLICACAO.md) | **origem de cada skill (built-in × usuário × versionada) + como deixá-la pronta em qualquer projeto** (verificado na sessão) |
| [`06-PLANO-FABLE5-PERFORMANCE-TOKENS.md`](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md) | ⛔ **HISTÓRICO — superseded em 2026-07-27.** Plano de 02/07 (briefing destilado, skills, memória, gates por hook) cuja **régua de modelos caiu**: o tier Fable 5 saiu da política. Ler como arquivo, não como instrução |
| [`07-AUDITORIA-SKILLS-2026-07-02.md`](07-AUDITORIA-SKILLS-2026-07-02.md) | 🔍 **Auditoria de skills (pente-fino)** — régua oficial, diagnóstico, matriz de gaps e prioridades (gaps **cobertos na v2** → ver doc 09 §5). ⛔ A coluna "modelo sugerido" é histórica — vale o doc 08 |
| [`08-CASCATA-MODEL-EFFORT-TELEMETRIA.md`](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) | 🔴 **POLÍTICA VIVA (27/07)** — cascata model×effort por agente (modelo opus/sonnet/haiku + effort `xhigh` nos gates e no orquestrador · `high` na implementação · `medium` na rotina · `low` no scout), o que o runner de fato lê, runbook de telemetria (baseline → ajustar → medir), disciplina de cache e como replicar |
| [`09-PROTOCOLO-HANDOFF-E-GATES.md`](09-PROTOCOLO-HANDOFF-E-GATES.md) | 🆕 **Handoff destilado** (contrato ida/volta), **context budgets** por papel, **gates determinísticos** (runId/artefato/hooks) e o mapa **gap da auditoria → cobertura** |
| [`10-LOOPS-E-AGENT-TEAMS.md`](10-LOOPS-E-AGENT-TEAMS.md) | 🆕v3 **Loops & Agent Teams (multiuso)** — taxonomia L0–L4, critérios de ativação, teams por classe de tarefa, budgets, limites, gates via Stop-hook, métricas, anti-patterns, alinhamento com as skills e protocolo de adoção |
| [`11-MEMORIA-VIVA-PROJECT-BRAIN.md`](11-MEMORIA-VIVA-PROJECT-BRAIN.md) | 🆕v3.1 **Memória viva & brain por projeto** — ciclo ler→agir→registrar, estrutura semântica do project-brain, **preferências mutáveis** (o brain do projeto prevalece), o que (não) registrar, performance (INDEX+resumos) |

## Os 16 agentes (com a cascata model×effort — [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md))

| Agente | Papel | model·effort |
|---|---|---|
| **orquestrador** ⭐ | arquiteto-chefe/tech lead; ponto de entrada, decompõe, delega, cobra DoD | **opus**·xhigh |
| **arquiteto-backend** | módulos/serviços, contratos REST, motores de domínio | opus·xhigh |
| **engenheiro-frontend** | UI/portais, dashboards, motion/3D, Remotion | opus·xhigh |
| **engenheiro-dados** | schema, migrations, RLS multi-tenant, FTS, migração | opus·xhigh |
| **engenheiro-plataforma** | monorepo, CI/CD, containers, storage, cache, cofre | sonnet·xhigh |
| **engenheiro-integracoes** | webhooks idempotentes, automação, notificações | opus·xhigh |
| **engenheiro-ia** | LLM/RAG, guardrails anti-alucinação, teto de custo | opus·xhigh |
| **engenheiro-seguranca-sso** | SSO/OIDC, RBAC, multi-tenant, OWASP/LGPD | opus·**xhigh** (nunca rebaixar) |
| **qa-qualidade** | estratégia de teste, E2E, regressão, valida o DoD | opus·**xhigh** (nunca rebaixar) |
| **design-system** | brandbook→tokens, temas, WCAG | sonnet·xhigh |
| **analista-produto** | requisito→tarefa, regra de negócio, critérios de aceite | opus·xhigh |
| **design-review** | QA de design via Playwright (genérico/portável) | sonnet·xhigh |
| **scout** 🆕 | leitura barata: localizar, grep, inventariar, resumo destilado | **haiku**·xhigh |
| **qa-deterministico** 🆕 | carimbo executável do DoD (runId + artefato + PASS/FAIL) | opus·xhigh |
| **documentador** 🆕 | README/ADR/changelog/runbook por Diátaxis | sonnet·xhigh |
| **token-controller** 🆕 | telemetria de cota, calibração da cascata, disciplina de cache | sonnet·xhigh |

> Todos os agentes declaram ainda `mode: ultracode` e `workflows: true` — **metadado de política**,
> não campos do runner ([doc 08 §1c](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)).

> Núcleo mínimo recomendado: **orquestrador + arquiteto-backend + engenheiro-dados +
> qa-qualidade** (+ **scout**, que paga o próprio custo). Os demais entram conforme o
> projeto (UI, IA, integrações, SSO, docs, telemetria).

## As 14 skills versionadas
**5 externas** (verbatim, com licença): `frontend-design` (Apache 2.0) · `motion-dev-animations`
(MIT) · `ponytail` (MIT) · `remotion-best-practices` (Remotion) · `web-design-guidelines` (Vercel).
**9 internas** (autoria própria, cobrem os gaps da [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md)):
`qa-financeiro` · `protocolo-ddl` · `tdd` · `gate-deterministico` · `debugging-sistematico` ·
`docs-diataxis` · `release-checklist` · `token-economy` · `handoff-destilado`.
**4 v3**: `semantic-briefing` (ingestão de prompt falado/Wispr) · `loop-controller` · `agent-team` ·
`stop-hook-gate` (loops/teams — doc [10](10-LOOPS-E-AGENT-TEAMS.md)). **1 🆕v3.1**: `memoria-viva`
(brain por projeto — doc [11](11-MEMORIA-VIVA-PROJECT-BRAIN.md)). Quem usa cada uma:
[`03-MATRIZ-AGENTE-SKILL.md`](03-MATRIZ-AGENTE-SKILL.md).

## Começar rápido
1. Leia o [Playbook](01-PLAYBOOK-REPLICACAO.md) (instalar).
2. Copie `agentes/`, `skills/`, `comandos/` para o `.claude/` do projeto novo.
3. Preencha os `{{...}}` com o [Checklist](02-CHECKLIST-ADAPTACAO.md).
4. `/agents` p/ conferir · `/orq planeje a primeira sprint` p/ testar o roteamento.

## Princípios preservados (a riqueza)
- **Brain-first** — todo agente lê a doc do projeto antes de agir; o brain prevalece.
- **Skills com invocação defensiva** — só usa a skill se ela aparecer na sessão; nunca inventa.
- **Gate de auto-revisão** — quem coda roda `/code-review` no próprio diff antes do QA.
- **Cascata de gates** — auto-revisão → orquestrador → QA (DoD) → aceite de negócio.
- **Guardrails** — multi-tenant sempre, sem segredo no repo, sem commit/push sem ordem, PAUSA
  em sistema crítico, honestidade radical.

> ⚠️ **Sem segredos.** Nenhum arquivo aqui contém credencial. O `ponytail/SKILL.md` cita só
> **nomes** de variáveis de segredo (comentário de procedência), sem valores.
