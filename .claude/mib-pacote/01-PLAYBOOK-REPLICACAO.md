# 01 — Playbook de replicação (instalar o sistema de agentes em um novo projeto)

> Passo a passo para anexar este sistema de agentes + skills a **qualquer projeto novo**.
> Tempo estimado: ~20–40 min (a maior parte é preencher o **Contexto do projeto** de cada agente).

## Pré-requisitos
- **Claude Code** instalado e funcionando no repositório de destino.
- Um **brain/doc** mínimo do projeto destino (nem que seja um `README` + um doc de requisitos);
  os agentes são "brain-first" e apontam para ele.
- (Opcional, para as skills de UI) **Playwright MCP** e/ou MCP de assets de IA na sessão.

## Passo 1 — Copiar os arquivos para o `.claude/` do destino
Copie as três pastas deste pacote para `.claude/` do projeto novo:

```
sistema-de-agentes/agentes/*   →  <projeto-novo>/.claude/agents/
sistema-de-agentes/skills/*    →  <projeto-novo>/.claude/skills/
sistema-de-agentes/comandos/*  →  <projeto-novo>/.claude/commands/
```

- **Não copie** `_TEMPLATE-AGENTE.md` para `.claude/agents/` se não quiser que ele vire um
  agente selecionável (ele é só o molde — guarde-o como referência ou deixe; o `name` é
  `nome-do-agente`, inofensivo, mas o ideal é não levá-lo).
- As **skills vão verbatim** (já são genéricas). As licenças (`LICENSE`/`LICENSE.txt`) viajam junto.

## Passo 2 — Definir os parâmetros do projeto (uma vez)
Preencha a tabela-mestra abaixo. Esses valores alimentam o bloco **⚙️ Contexto do projeto**
de cada agente. Guarde-a no topo do `CLAUDE.md` do projeto novo (fonte única).

| Parâmetro | Exemplo (FSS) | Seu projeto |
|---|---|---|
| `{{PROJETO}}` | Super App Full Sales | … |
| `{{MISSAO_1_LINHA}}` | jornada do cliente sob SSO | … |
| `{{STACK}}` / `{{STACK_BACK}}` / `{{STACK_FRONT}}` / `{{STACK_DADOS}}` | NestJS · Next.js · Postgres/Prisma | … |
| `{{BRAIN_PATHS}}` | `prd/`, `backlog/`, `entregaveis/` | … |
| `{{FONTE_SPRINTS}}` | CSV/ClickUp | … |
| `{{TENANT_KEY}}` | `empresa_id` | … |
| `{{INVARIANTES}}` | saldo=extrato; 8 status; append-only | … |
| `{{SISTEMAS_CRITICOS}}` | motor financeiro da Cobrança | … |
| `{{GATE_ACEITE}}` | aceite do Caetano + DoD | … |
| `{{COFRE}}` | cofre de segredos / `.env` | … |

## Passo 3 — Preencher o `⚙️ Contexto do projeto` de cada agente
Abra cada `.claude/agents/*.md` e substitua os `{{...}}` pelos valores do Passo 2.
**Prioridade** (faça nesta ordem):
1. `orquestrador.md` — é quem roteia e tem mais parâmetros (time, fontes, gate, sistemas críticos).
2. `engenheiro-seguranca-sso.md` e `engenheiro-dados.md` — guardrails e dado crítico.
3. Os demais especialistas — stack e caminhos.
4. `qa-qualidade.md` — DoD e invariantes a blindar.

Veja o **checklist completo** em [`02-CHECKLIST-ADAPTACAO.md`](02-CHECKLIST-ADAPTACAO.md).

## Passo 4 — Enxugar o time (opcional)
Mantenha só os agentes que o projeto usa. Se o projeto **não** tem:
- IA/LLM → remova `engenheiro-ia.md` (e a skill `claude-api` da matriz).
- SSO/multi-sistema → simplifique ou remova `engenheiro-seguranca-sso.md`.
- UI rica/motion → remova `design-system.md`/`design-review.md` e as skills de design.
- Integrações externas → remova `engenheiro-integracoes.md`.

O **orquestrador**, **arquiteto-backend**, **engenheiro-dados** e **qa-qualidade** são o
núcleo mínimo recomendado. Os **4 papéis de apoio** 🆕 (`scout`, `token-controller`,
`documentador`, `qa-deterministico`) são opcionais mas recomendados — o `scout` em especial
paga o próprio custo (toda leitura/varredura sai do tier caro; ver [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)).

## Passo 4b — Conferir a cascata model×effort (régua de 2026-07-27)
Os frontmatters já vêm calibrados pela cascata ([doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) —
**política viva; se algo divergir, ele prevalece**):
`opus` na orquestração/decisão crítica/implementação pesada/segurança/dados/integrações/QA ·
`sonnet` na rotina estruturada, doc, design guiado, plataforma e `token-controller` ·
`haiku` no scout (leitura/inventário).
- **Effort por papel** (cascata reintroduzida em 2026-07-27, depois que o `xhigh` universal
  custou agilidade): **`xhigh`** no orquestrador e nos gates (`qa-qualidade`,
  `qa-deterministico`, `engenheiro-seguranca-sso` — 🔒 nunca rebaixam) · **`high`** na
  implementação (back/front/dados/integrações/IA) e no `analista-produto` · **`medium`** na
  rotina estruturada (plataforma, `design-system`, `design-review`, `documentador`,
  `token-controller`) · **`low`** no `scout`. Todos seguem com `mode: ultracode` e
  `workflows: true`.
- **Fable saiu da política:** se aparecer `model: fable` em algum arquivo, é resíduo de versão
  antiga — troque por `opus`. Não existe mais fallback (é opus direto).
- ⚠️ `effort` é campo **oficial** do runner e é lido de fato. `mode` e `workflows` **não são
  campos do runner** — são **metadado de política declarado** e o Claude Code ignora campo
  desconhecido em silêncio. Declare-os, mas não conte com efeito ([doc 08 §1c](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)).
- **Meça antes e depois** (baseline de 2–3 missões — runbook no doc 08 §3); não assuma a economia.
  As alavancas, por ordem de impacto: **roteamento** (leitura no `scout`) → **cascata de effort**
  (que devolve latência, não só cota) → **tier do modelo**. Meça **tempo** junto com tokens.
- Tudo reversível por frontmatter.

## Passo 4d — Memória viva (v3.1, recomendado)
O prompt de instalação **já cria um brain** — mantenha. Garanta que ele tenha **`INDEX.md` +
`preferencias.md` + `aprendizados.md`** (doc [11](11-MEMORIA-VIVA-PROJECT-BRAIN.md)). Daí o ciclo
roda sozinho: o orquestrador **lê no início** (INDEX + preferências) e **registra ao fim** de cada
missão/loop/conversa (skill `memoria-viva`, template `brain-entry`). **Preferências do projeto
sobrepõem o pacote** (ex.: "aqui o orquestrador roda `opus`"). Sem segredo no brain.

## Passo 4c — Loops & Agent Teams (v3, opcional/gradual)
Os loops/teams ([doc 10](10-LOOPS-E-AGENT-TEAMS.md)) já vêm no orquestrador + skills; **adote em
escada, por projeto** (nada liga tudo de uma vez): (1) baseline; (2) L0/L1 (auto-revisão +
evaluator-optimizer, sem infra); (3) L2 Stop-hook numa classe crítica (com `stop_hook_active` +
teto); (4) 1 pilot team na classe mais segura (revisão/pesquisa), isolado e medido; (5) promover
só o que os números pagarem. **Escrita sempre single-threaded.**

## Passo 5 — Conferir/instalar as skills (3 famílias)
> Guia detalhado e **verificado**: [`05-SKILLS-BUILTIN-E-APLICACAO.md`](05-SKILLS-BUILTIN-E-APLICACAO.md).

- **Família A (built-in)** — `code-review`, `simplify`, `verify`, `run`, `security-review`,
  `review`, `claude-api`, `deep-research`: **nada a instalar**, vêm com o Claude Code. Só confirme
  na lista de skills (`/` ou tool `Skill`).
- **Família C (versionadas)** — **19** viajam no pacote: 5 externas (front-end avançado +
  `ponytail`) **+ 9 internas** de método (QA financeiro, DDL, TDD, gate determinístico,
  debugging, docs/Diátaxis, release, token economy, handoff) **+ 4 v3** (`semantic-briefing`
  de ingestão de prompt, `loop-controller`, `agent-team`, `stop-hook-gate`) **+ 1 🆕v3.1**
  (`memoria-viva` — brain por projeto). Ou copie p/ `<projeto>/.claude/skills/`
  (Passo 1), **ou** instale uma vez no nível-usuário (`~/.claude/skills/`) p/ valerem em **todos**
  os seus projetos. Os moldes de [`templates/`](templates/) viajam junto (referência, não skill).
- **Família B (pessoais)** — `research`, `web-automation`, `computer-control`: já no
  `~/.claude/skills/` desta máquina. Em máquina nova, instalar. `research` é pessoal → em projeto
  de terceiro, use `deep-research`.

**Invocação é defensiva** — se uma skill não existe na sessão, os agentes seguem sem ela (não
inventam o resultado).

## Passo 6 — Validar
1. `/agents` no Claude Code → confirme que os agentes aparecem com os papéis certos.
2. Teste o roteamento: `/orq planeje a primeira sprint` → o orquestrador deve ler o brain do
   **novo** projeto e devolver plano + roteamento + DoD (sem citar o FSS).
3. Faça um grep por resíduo: nenhum `{{`, "Full Sales", "Leonardo", "Caetano", "DEC-0", "EP-0"
   deve sobrar nos agentes preenchidos (a não ser que seja o seu projeto). Ver
   [`02-CHECKLIST-ADAPTACAO.md`](02-CHECKLIST-ADAPTACAO.md) §Verificação.

## Passo 7 — Segurança (sempre)
- **Nunca** commitar segredo. As skills/agentes não contêm segredos; o `ponytail` cita só
  **nomes** de variáveis (no comentário de procedência) — sem valores.
- Se o projeto novo usa hooks/MCP de terceiros, repita a disciplina do `ponytail`: vendorize
  só o prompt, **não** instale hooks/Node/MCP que rodam código a cada sessão sem revisão (a
  máquina pode carregar segredos de produção).
