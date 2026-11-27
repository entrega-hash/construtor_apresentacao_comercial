# 00 — Mapeamento factual do sistema de agentes do FSS Entrega (fonte)

> Inventário **100% factual** do sistema de agentes/skills do projeto-fonte **FSS
> Entrega** (`C:\Users\lkcma\OneDrive\Desktop\Projetos\fss-entrega\.claude\`), lido em
> **2026-06-25**. É a base da qual a área replicável ([`agentes/`](agentes/),
> [`skills/`](skills/), [`comandos/`](comandos/)) foi derivada. Aqui registramos o que
> existe **no original**, para nada se perder na adaptação.

## Estrutura no projeto-fonte (`.claude/`)
- `agents/` — **12 arquivos de agente** + 3 docs de apoio (`README.md`, `MATRIZ-SPRINTS-AGENTES.md`, `TRIAGEM-2026-06-10.md`).
- `skills/` — **5 skills** (59 arquivos no total).
- `commands/` — **3 comandos** (`orq.md`, `design-review.md`, `design-review-principles.md`).

A frota "oficial" é descrita como **11 agentes** (orquestrador + 10 especialistas); o
12º (`design-review`) foi **instalado em 2026-06-22** (de `OneRedOak/claude-code-workflows`)
como gate de UI opcional, fora dos 11.

## Os 12 agentes (frontmatter real)

| Agente | model | nº tools | Papel (1 linha) |
|---|---|---|---|
| **orquestrador** ⭐ | opus | 11 (+`Task`,`TodoWrite`) | Arquiteto-chefe/tech lead; ponto de entrada, decompõe, delega, cobra DoD |
| **arquiteto-backend** | opus | 9 | NestJS/TS/Prisma/BullMQ; motores de domínio (Pontos, Plano, OTE…) |
| **engenheiro-frontend** | opus | 10 (+`mcp__higgsfield`) | Next.js/React/Tailwind; motion/3D; Remotion; assets por IA |
| **engenheiro-dados** | opus | 9 | PostgreSQL/Prisma; schema, migrations, RLS, FTS, migração de dados |
| **engenheiro-plataforma** | opus | 9 | Monorepo, CI/CD, OVHcloud/Docker, MinIO, Redis, cofre, observabilidade |
| **engenheiro-integracoes** | opus | 9 | n8n, Z-API/WhatsApp, ZapSign, Coda, Google/Zoom, SMTP, webhooks idempotentes |
| **engenheiro-ia** | opus | 9 | Agente de IA (Claude), RAG, guardrails anti-alucinação, teto de custo |
| **engenheiro-seguranca-sso** | opus | 9 | Keycloak/OIDC, Traefik, RBAC 6-dim, multi-tenant, OWASP/LGPD |
| **qa-qualidade** | opus | 9 | QA; valida o DoD (gate de aceite/pagamento) |
| **design-system** | opus | 9 | Brandbook → tokens/Tailwind, temas, WCAG, estética 8-bit |
| **analista-produto** | opus | 8 (sem `Bash`) | Requisito→tarefa, regra de negócio, critérios de aceite, no-code |
| **design-review** 🆕 | sonnet | 40 (Playwright/MCP) | QA de design via Playwright (importado; genérico/portável) |

**Toolkit padrão (9 tools):** `Read, Glob, Grep, Edit, Write, Bash, WebSearch, WebFetch, Skill`.
Variações: `analista-produto` sem `Bash`; `orquestrador` +`Task`+`TodoWrite`;
`engenheiro-frontend` +`mcp__higgsfield`; `design-review` é o outlier (sonnet, suíte
Playwright + context7 MCP, sem `Skill`).

### Esqueleto comum (11 dos 12, exceto design-review)
`Frontmatter (name/description PT com "USE para…/NÃO use…/Frases-gatilho")` →
`## 🧠 Protocolo do Brain (LEIA PRIMEIRO)` → `## O que você domina / Stack e padrões` →
`## Regras de ouro (memorize)` → `## O que você NUNCA faz` → `## Processo` →
`## Output ao concluir` → `## 🧰 Skills & auto-revisão` → `## Modo operacional`.

### Padrão "Skills & auto-revisão" (a riqueza transversal)
Cada agente declara 2–4 skills (**invocação defensiva**: "só usa se disponível na sessão;
não inventa o resultado") + um **🔒 Gate de auto-revisão OBRIGATÓRIO** antes do handoff ao
`qa-qualidade`: quem produz código roda `/code-review` (ou `/simplify`) no próprio diff,
corrige, e entrega dizendo o que achou/ajustou. **Não substitui** o QA nem o DoD.

**Cadeia de gate (cascata de qualidade):** implementador (auto-revisão `/code-review`) →
**orquestrador** (revisão do diff consolidado) → **qa-qualidade** (DoD) → **aceite de
negócio** (gate de pagamento).

### Mapa skill → agente (declarado no README da frota)
| Skill | Para quê | Agentes |
|---|---|---|
| `code-review`, `simplify` | auto-revisão do próprio diff | todos que escrevem código |
| `verify`, `run`, `web-automation`, `computer-control` | validar que a UI/app **roda** | frontend, qa, design-system |
| `frontend-design`, `web-design-guidelines`, `motion-dev-animations` | direção de arte / a11y / motion | frontend, design-system |
| `design-review`, `design-review-principles` | QA de design (Playwright) + checklist S-Tier | frontend, qa |
| `security-review` | varredura de segurança das mudanças | segurança-sso |
| `research`, `deep-research` | pesquisa multi-fonte com fontes citadas | orquestrador, analista-produto |
| `claude-api` | contrato/preço/modelos da API Claude | engenheiro-ia |
| `ponytail` | lente YAGNI em tempo de planejamento | orquestrador |

> ⚠️ **Nota factual:** dessas skills, **apenas 5 estão versionadas no projeto** (`.claude/skills/`):
> `frontend-design`, `motion-dev-animations`, `ponytail`, `remotion-best-practices`,
> `web-design-guidelines`. As demais (`code-review`, `simplify`, `verify`, `run`,
> `web-automation`, `computer-control`, `security-review`, `research`, `deep-research`,
> `claude-api`, `design-review`) são **skills/commands de nível usuário ou built-in do
> Claude Code** — referenciadas pelos agentes mas **não presentes** na pasta do projeto.
> Por isso a invocação é **defensiva**. Ao replicar, garanta as 5 versionadas (copiadas
> aqui) e confirme a disponibilidade das demais na sessão de destino.

## As 5 skills versionadas (copiadas verbatim em [`skills/`](skills/))

| Skill | nº arquivos | Origem declarada | Licença | Genérica? |
|---|---|---|---|---|
| **frontend-design** | 2 | (estilo Anthropic; não nomeada) | Apache 2.0 (`LICENSE.txt`) | Sim |
| **motion-dev-animations** | 14 | `author: Motion Dev Standards` | MIT (`LICENSE`, © 2025 199 Biotechnologies) | Sim |
| **ponytail** | 1 | DietrichGebert/ponytail v4.8.0 (vendorizado) | MIT (frontmatter) | Sim* |
| **remotion-best-practices** | 41 | conteúdo Remotion (não declarada) | não declarada | Sim |
| **web-design-guidelines** | 1 | `author: vercel` | não declarada | Sim |

\* `ponytail`: conteúdo genérico (filosofia YAGNI/minimalismo). É a **única skill com
referência ao FSS** — num comentário de **procedência/segurança** que registra: foi
vendorizado **só como prompt** (hooks Node/MCP/pi-extension **removidos** por decisão de
segurança, pois a máquina carrega segredos de produção), cita `CLAUDE.md §4` e **nomes** de
variáveis de segredo (sem valores). Esse comentário foi **preservado** na cópia por ser
documentação de hardening reutilizável; ao replicar, é seguro mantê-lo ou genericizá-lo.

**Conteúdo das skills (resumo factual):**
- **frontend-design** — direção de arte distinta e não-templada (estética, tipografia,
  layout, copy, processo de 2 passadas, anti-"AI slop").
- **motion-dev-animations** — codegen de animações Motion.dev (120fps, GPU, reduced-motion);
  inclui `examples/`, `reference/`, `schema/`, `scripts/validate_motion_config.py`, `templates/`.
- **ponytail** — persona "lazy senior dev" que força a solução mínima (escada de 7 degraus),
  com carve-out: nunca simplifica segurança/validação/error-handling/acessibilidade.
- **remotion-best-practices** — base de conhecimento Remotion (vídeo em React); 37 regras em
  `rules/` + 3 componentes `.tsx` em `rules/assets/`.
- **web-design-guidelines** — skill de **revisão** (Vercel): faz fetch das Web Interface
  Guidelines em runtime e audita UI no formato `file:line`.

## Os 3 comandos (em [`comandos/`](comandos/))
- **orq.md** — atalho `/orq <pedido>` que delega ao subagent `orquestrador`. **Acoplado**
  (citava "Leonardo"); adaptado na cópia para "o responsável".
- **design-review.md** — `/design-review` da branch atual (injeta `git diff` e aciona o
  agente design-review). Genérico.
- **design-review-principles.md** — checklist S-Tier (Stripe/Airbnb/Linear). 100% genérico.

## Acoplamentos ao FSS que foram removidos/parametrizados na cópia
Caminhos do brain (`prd/`, `backlog/`, `sprints/`, `entregaveis/`, `status-sprints/`,
`mega-brain/`); nomes próprios (**Leonardo**, **Caetano**); códigos de decisão (DEC-039/041/
042/032/029/025/026/027/023, RISCO-003/004/012, RNF-008); épicos (EP-01…EP-24); módulos e
missões (Pontos, Plano, OTE, **Cobrança** `commission.py`/`bordero.py`, Acesso, call-render,
Agente de IA, SSO/EP-23); marca (`#D82641`/`#111626`/`#1D488E`; Nocken/Archivo Black/
Montserrat); stack ratificada; invariantes (8 status, 14 ações proibidas, RBAC 6-dim,
saldo=extrato); **ClickUp** (team `30935834`, lista `901327414491`, 6 cards-fase, `CLICKUP_TOKEN`);
auto-push de `status-sprints/`; os blocos "estado atual do repositório".

> **Inconsistência factual observada na fonte:** os blocos "estado atual do repo" divergem
> por data entre agentes (de 17/06 dizem ~607 testes / `db push`; o orquestrador de 25/06 diz
> ~1186 testes / migrations versionadas). Por isso a cópia **não** carrega esse bloco nos
> agentes — vira o campo `⚙️ Contexto do projeto` (fonte única por projeto, sem defasagem).
