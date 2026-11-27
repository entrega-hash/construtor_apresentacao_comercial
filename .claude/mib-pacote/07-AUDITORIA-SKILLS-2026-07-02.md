# 07 — Auditoria de Skills da Frota (pente-fino) — 2026-07-02

> ## ⛔ AVISO DE OBSOLESCÊNCIA (2026-07-27) — a **política de modelos** citada aqui está SUPERSEDED
>
> Esta auditoria é **datada de 2026-07-02** e **segue válida como diagnóstico de skills** (régua de
> skill, gaps por papel, candidatas, fontes). O que caducou é a **política de modelos** que ela
> antecipava: por ordem direta do Leonardo (2026-07-27), **Fable 5 saiu por completo da política do
> FSS** — não há mais `model: fable` em agente nenhum (nem padrão, nem fallback, nem recomendação).
>
> **Régua vigente:** **Opus 5** (`opus`) = orquestração, decisão crítica, implementação pesada,
> segurança, dados, integrações, QA · **Sonnet 5** (`sonnet`) = rotina estruturada, documentação,
> design guiado, plataforma rotineira, `token-controller` · **Haiku 4.5** (`haiku`) = scout /
> leitura / inventário / grep / mapeamento inicial. **Effort por papel** (cascata reintroduzida
> ainda em 27/07, depois que o `xhigh` universal custou agilidade): **`xhigh`** no orquestrador e
> nos gates (QA, QA determinístico, segurança — 🔒 nunca rebaixam) · **`high`** na implementação e
> no `analista-produto` · **`medium`** na rotina estruturada · **`low`** no `scout`. Todos com
> `mode: ultracode`, `workflows: true` — *`effort` é campo oficial do runner do Claude Code; `mode`
> e `workflows` **não são campos do runner**, entram como **metadado de política declarado** e são
> ignorados em silêncio.* Política viva: [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md).
>
> A coluna **"Modelo sugerido"** das matrizes §3.1/§3.2 fica **congelada como leitura de 2026-07-02**
> (as duas células que citavam Fable trazem a régua nova ao lado). As referências ao
> [plano Fable 5 (doc 06)](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md) apontam para um documento
> igualmente **superseded**, mantido como registro histórico.

> 🔍 **Auditoria inicial pedida pelo Léo (2026-07-02):** *"buscar em repositórios de skills as
> principais skills para cada agente… ver se todas as melhores skills estão em seus respectivos
> agentes, se os agentes conseguem utilizá-las de forma inteligente, se as skills estão
> implementadas de forma inteligente."*
>
> ✅ **ATUALIZAÇÃO (2026-07-02):** Léo autorizou e os **gaps foram COBERTOS em nível de pacote**
> — 9 skills internas de autoria própria + 4 agentes novos no `sistema-de-agentes/` (mapa
> gap→cobertura no [doc 09 §5](09-PROTOCOLO-HANDOFF-E-GATES.md)). As **candidatas externas**
> (superpowers, context-engineering-kit etc.) **seguem NÃO instaladas** — regra de ouro mantida:
> só entram após eval do `skill-creator`. Nenhum repo de projeto foi tocado.
>
> *(Texto original da auditoria abaixo, preservado como registro do diagnóstico.)* Pré-passo do
> [plano Fable 5 / economia de tokens (doc 06)](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md) — skills
> enxutas **são** economia de token (progressive disclosure descarrega o `agent.md`).
>
> **Método:** (1) inventário interno — 12 agentes ([03](03-MATRIZ-AGENTE-SKILL.md)) + 3 famílias
> de skills ([05](05-SKILLS-BUILTIN-E-APLICACAO.md)); (2) pesquisa internacional (fontes primárias
> Anthropic + comunidade, acesso 2026-07-02), fontes no fim. Sem segredos.

---

## 1. A régua da auditoria (best practices oficiais de skill)

Toda skill (nossa ou candidata) é medida contra isto (docs oficiais Anthropic Agent Skills):

1. **A `description` é o ÚNICO gate de roteamento.** Só ela (nível-1, ~100 tokens) está no
   contexto no startup. Deve ter **o que faz + QUANDO usar + termos-gatilho**, 3ª pessoa, ≤ **1024
   chars**. Description vaga = skill **invisível**.
2. **Corpo enxuto:** SKILL.md ≤ **500 linhas / ~5k tokens**. No Claude Code o corpo fica no
   contexto o resto da sessão — cada linha é custo recorrente. Referência longa → arquivos nível-3.
3. **Progressive disclosure (3 níveis):** metadata sempre → corpo quando dispara → `references/`
   `scripts/` só sob demanda. Referências a **1 nível** de profundidade do SKILL.md.
4. **Liberdade proporcional à fragilidade:** operação frágil/destrutiva → **script determinístico**
   (baixa liberdade); tarefa aberta (ex.: review) → instruções (alta liberdade). Prefira **script
   a código gerado** para o repetível.
5. **Não reinventar built-in** (`code-review`, `simplify`, `verify`, `run`, `security-review`).
6. **Anti-padrões:** nomes genéricos (`helper`/`utils`), descriptions sobrepostas (disputam
   roteamento), info sensível ao tempo, caminhos Windows, "opções demais", skill que "empurra" p/
   o modelo em vez de resolver.

> **Instrumento recomendado:** [`anthropics/skill-creator`](https://github.com/anthropics/skills) —
> automatiza eval (should-trigger / should-not-trigger), benchmark com/sem skill (pass-rate ×
> tokens/tempo) e A/B entre versões. **É o medidor** para provar se nossas skills são acionáveis e
> não-inchadas (candidato P1).

---

## 2. Diagnóstico do que temos hoje

### 2.1 Veredito por família (contra a régua)

| Família | Exemplos | Veredito |
|---|---|---|
| **A — built-in Claude Code** | `code-review`, `simplify`, `verify`, `run`, `security-review`, `review`, `claude-api`, `deep-research` | 🟢 **Sólido.** Enxutas, acionáveis, mantidas pela Anthropic. Cobrem review, validação, segurança e pesquisa sem esforço nosso. |
| **B — pessoais (`~/.claude/skills/`)** | `web-automation`, `computer-control`, `research` | 🟡 **Funcionam, mas com ressalva de portabilidade.** `research` **grava no brain do Macedo** (pessoal) — em projeto de terceiro, cair em `deep-research`. Numa máquina limpa, B não existe até instalar. |
| **C — versionadas (`skills/`)** | `frontend-design`, `web-design-guidelines`, `motion-dev-animations`, `remotion-best-practices`, `ponytail` | 🟢 **Boa qualidade e bem-focadas**, mas **concentradas em frontend/UI**. Cobrem lindamente o `engenheiro-frontend`/`design-system` e deixam **back, dados, QA, plataforma, segurança, docs praticamente sem skill versionada** (dependem só das built-in genéricas). |

### 2.2 Pontos fortes (manter)
- **O gate de auto-revisão** (implementador `/code-review` → orquestrador `/code-review`
  consolidado → `qa-qualidade` valida DoD) é **exatamente** o padrão `requesting/receiving-code-review`
  da comunidade (superpowers). Disciplina no estado da arte.
- **Invocação defensiva** ("só usa se aparecer na sessão; não inventa resultado") torna o pacote
  portátil — correto.
- **Frontend é o mais bem servido** do ecossistema (4 skills ricas + built-ins).

### 2.3 Fraquezas encontradas (o pente-fino)
1. **Cobertura desbalanceada:** 4 das 5 skills versionadas são de UI. **Papéis sem skill
   dedicada de método:** `qa-qualidade` (só built-ins genéricas), `arquiteto-backend`,
   `engenheiro-dados`, `engenheiro-plataforma`, `engenheiro-seguranca`, e **não há papel/skill de
   documentação**.
2. **`ponytail` subutilizada:** hoje só o orquestrador a declara; a lente YAGNI serve todo
   implementador em tempo de planejamento.
3. **Sem skill de método para o QA determinístico** (o Léo citou "QA determinístico" como novo
   papel): temos `verify`/`run`, mas não um **gate determinístico** (runId + artefato + PASS/FAIL)
   nem TDD/systematic-debugging formalizados como skill.
4. **Sem skill de documentação** (framework Diátaxis / documentation-writer) — o `documentador`
   novo nasceria sem ferramenta.
5. **Economia de token não é skill nem papel:** o roteamento Haiku/Sonnet/Opus e a telemetria
   (doc 06) não têm dono — daí o novo `token-controller`.
6. **Risco de sobreposição** se adotarmos skills externas de code-review/security sem cuidado:
   já temos os built-ins — **não duplicar** (régua §5).

---

## 3. Matriz agente → skills (atual + novos papéis propostos)

> Legenda: ✅ tem hoje · 🕳️ **gap** (deveria ter, não tem) · ⭐ candidata externa (não instalar
> ainda). "Modelo sugerido" antecipa a cascata do [doc 06](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md).
>
> ⛔ **A coluna "Modelo sugerido" abaixo é a leitura de 2026-07-02 e está SUPERSEDED** pela régua de
> 2026-07-27 (Opus 5 / Sonnet 5 / Haiku 4.5 + cascata de effort `xhigh`/`high`/`medium`/`low` por
> papel — ver aviso no topo). Fica preservada como registro; o tier "Fable 5" **deixou de existir**.

### 3.1 Agentes atuais (12)

| Agente | Skills que deveria ter | Tem hoje ✅ | Gaps 🕳️ / candidatas ⭐ | Modelo sugerido |
|---|---|---|---|---|
| **orquestrador** | planejar, decompor, YAGNI, pesquisa, review consolidado | `code-review`, `simplify`, `deep-research`, `ponytail` ✅ | ⭐`brainstorming`, ⭐`writing-plans`, ⭐`subagent-driven-development`, ⭐`multi-agent-patterns` (superpowers / context-engineering-kit) | ~~**Fable 5** high–xhigh~~ *(02/07)* → **Opus 5** `xhigh` (régua 27/07) |
| **analista-produto** | brainstorming, pesquisa, redação de spec | `research`/`deep-research` ✅ | ⭐`brainstorming`, ⭐`doc-coauthoring` (oficial) | ~~Fable 5 / Opus high~~ *(02/07)* → **Opus 5** `xhigh` (régua 27/07) |
| **arquiteto-backend** | review, verify, debugging sistemático | `code-review`, `simplify`, `verify` ✅ | ⭐`systematic-debugging` (superpowers), ⭐`mcp-builder` (se construir MCP) | Opus 4.8 high |
| **engenheiro-dados** | review, verify | `code-review`, `simplify`, `verify` ✅ | ⭐ skill versionada de **protocolo DDL/migração** (nossa, a extrair — doc 06 F2) | Opus 4.8 high |
| **engenheiro-frontend** | design, a11y, motion, vídeo, e2e visual | `frontend-design`, `web-design-guidelines`, `motion-dev-animations`, `remotion-best-practices`, `run`, `web-automation`, `code-review` ✅ | (bem servido) ⭐`playwright-skill` só se faltar `web-automation` | Opus 4.8 (Sonnet 5 no simples) high |
| **engenheiro-plataforma** | run, verify, CI verde | `code-review`, `verify`, `run` ✅ | ⭐`gh-fix-ci` (openai, enxuta), ⭐ devops (Jeffallan) — avaliar | Sonnet 5 / Opus high |
| **engenheiro-integracoes** | review, verify, browser | `code-review`, `simplify`, `verify`, `web-automation` ✅ | — (coberto) | Opus 4.8 high |
| **engenheiro-ia** | contrato da API, review, verify | `claude-api`, `code-review`, `verify` ✅ | ⭐`mcp-builder` (oficial) se expor tools | Opus 4.8 high |
| **engenheiro-seguranca(-sso)** | security-review, review, verify | `security-review`, `code-review`, `verify` ✅ | ⭐`claude-code-security-review` (GitHub Action oficial, p/ PR) — complementa, não duplica | Opus 4.8 high–xhigh |
| **qa-qualidade** | verify, run, e2e, gate de DoD | `verify`, `run`, `web-automation`, `code-review` ✅ | 🕳️ **TDD + gate determinístico** → ⭐`test-driven-development`, ⭐`verification-before-completion` (superpowers), ⭐`webapp-testing` (oficial), ⭐ quality-gate determinístico (levnikolaevich) | Opus 4.8 high–xhigh |
| **design-system** | design, a11y, operar UI | `frontend-design`, `web-design-guidelines`, `run`/`web-automation`/`computer-control`, `simplify` ✅ | (coberto) | Sonnet 5 / Opus high |
| **design-review** | (comando → Playwright/MCP) | usa MCP, não `Skill` ✅ | — | Sonnet 5 medium |

### 3.2 Papéis NOVOS propostos (pelo Léo + pela pesquisa)

| Novo agente | Papel | Skills que deveria ter | Existe? | Modelo sugerido |
|---|---|---|---|---|
| **scout** | Inventário/grep/busca read-only (varredura de repo, leitura de brain) | conjunto **mínimo** de leitura; **nenhuma skill pesada** | 🕳️ papel a criar — ganho é **roteamento** (Haiku/low), não skill. Espelha o agente `Explore` nativo | **Haiku 4.5** low |
| **token-controller** | Dono da economia de tokens: telemetria (`/usage`, OTel), disciplina de cache, roteamento de modelo/effort | ⭐`context-engineering`, ⭐`multi-agent-patterns` (context-engineering-kit); hooks + OTel (não é skill pura) | 🕳️ criar — é **papel + hooks + medição** (doc 06 §4) | Sonnet 5 low–medium |
| **documentador** | Documentação técnica (README, ADR, changelog, docs de módulo) | ⭐`diataxis` (pfeff), ⭐`documentation-writer` (awesome-copilot), ⭐`doc-coauthoring` (oficial) | 🕳️ criar — hoje **não há papel nem skill de docs** | Sonnet 5 / Haiku low–medium |
| **qa-determinístico** | Gate de qualidade que **executa** (runId + artefato + PASS/FAIL), não opina | ⭐ quality-gate determinístico (levnikolaevich), ⭐`test-driven-development` + ⭐`verification-before-completion` (superpowers), `verify`/`run` ✅; **hook `TaskCompleted`** | 🕳️ pode ser evolução do `qa-qualidade` OU papel separado. Evidência: juiz que **executa** alinha ~90% com humano | Opus 4.8 high |

---

## 4. Skills candidatas por prioridade (NÃO instalar ainda)

> Todas verificadas na pesquisa 2026-07-02 (repos existem; fontes no fim). Adoção sob autorização.

**Benchmarks de qualidade (imitar o formato):**
[`obra/superpowers`](https://github.com/obra/superpowers) (skills de engenharia enxutas) e
[`NeoLabHQ/context-engineering-kit`](https://github.com/NeoLabHQ/context-engineering-kit) (padrões
multi-agente/token). Ambos batem com a filosofia já escrita no nosso CLAUDE.md.

| Prio | Skill/candidata | Fonte | Para qual agente | Por quê |
|---|---|---|---|---|
| **P0** | **Cascata `model:`/`effort:`** (não é skill — é config de frontmatter) | doc oficial sub-agents | todos | Maior ganho de cota; base do doc 06 |
| **P0** | **`skill-creator`** (instrumento de medição) | anthropics/skills | (meta / token-controller) | Sem medir, não se prova se skill é acionável/inchada |
| **P1** | `test-driven-development` + `verification-before-completion` | superpowers | qa-qualidade / qa-determinístico | Fecha "testes verdes ≠ funciona"; gate por evidência |
| **P1** | quality-gate determinístico (runId + artefato) | levnikolaevich/claude-code-skills | qa-determinístico | Determinismo real no DoD |
| **P1** | `systematic-debugging` | superpowers | arquiteto-backend, qa | Causa-raiz em 4 fases; revisão arquitetural após 3 fixes |
| **P1** | `brainstorming` + `writing-plans` | superpowers | orquestrador, analista-produto | Refino socrático + plano em tarefas de 2–5 min |
| **P1** | `diataxis` **ou** `documentation-writer` | pfeff / awesome-copilot | documentador | Docs por framework (estrutura, não estilo livre) |
| **P2** | `context-engineering` + `multi-agent-patterns` | context-engineering-kit | orquestrador, token-controller | Progressive disclosure, isolamento de contexto anti-"context rot" |
| **P2** | `gh-fix-ci` | openai (via VoltAgent) | engenheiro-plataforma | Loop de CI verde do DoD |
| **P2** | `claude-code-security-review` (GH Action) | anthropics (oficial) | engenheiro-seguranca | Review de segurança em PR (complementa o built-in) |
| **P2** | `mcp-builder` / `webapp-testing` (oficiais) | anthropics/skills | engenheiro-ia / qa | Se construir MCP / testar web via Playwright |
| **—** | **Skills NOSSAS a extrair** (doc 06 F2) | interno | dados, seguranca, design-system, release | Checklist QA financeiro · protocolo DDL/PAUSA · identidade visual · release. Migram de `agent.md` gordo → skill enxuta (economia de token) |

**Evitar (inchados/promocionais):** toolkits "135 agents / 337 skills" (rohitg00, alirezarezvani)
e forks-clones de awesome-lists — minerar item isolado, **nunca adotar em bloco**.
**Já coberto internamente:** browser (`web-automation`), review/simplify/segurança
(`code-review`,`simplify`,`security-review`), verificação (`verify`,`run`), pesquisa
(`research`,`deep-research`) — **não duplicar**.

---

## 5. Prioridades e próximos passos (sob autorização)

1. **P0 — medir antes de mexer:** ligar telemetria (doc 06 F0) + adotar `skill-creator` como
   instrumento de auditoria; rodar eval nas 5 skills versionadas atuais (são acionáveis? inchadas?).
2. **P0 — cascata de modelo/effort:** aplicar `model:`/`effort:` por papel (é config; maior ganho
   de cota; reversível).
3. **P1 — cobrir os buracos de método:** QA (TDD + gate determinístico), debugging sistemático,
   planejamento (orquestrador), documentação (novo `documentador`).
4. **P1 — criar os papéis novos:** `scout` (Haiku), `token-controller`, `documentador`,
   `qa-determinístico` — com `model:`/`effort:` desde o nascimento.
5. **P2 — extrair skills nossas** (QA financeiro, DDL, identidade visual, release) de `agent.md`
   gordo para skills enxutas (economia de token direta).
6. **Contínuo:** re-rodar o benchmark do `skill-creator` a cada skill nova; medir cota/missão
   antes×depois (OTel).

> **Regra de ouro da adoção:** cada skill candidata passa pela régua (§1) e por um eval do
> `skill-creator` **antes** de entrar na frota. Skill que não é acionável (description fraca) ou
> que duplica built-in **não entra**. Uma skill inchada custa contexto em toda sessão — o oposto
> do objetivo de economia de tokens.

---

## 6. Fontes (verificadas 2026-07-02)

**Oficiais:** [anthropics/skills](https://github.com/anthropics/skills) (skill-creator, mcp-builder,
webapp-testing, claude-api) · [Agent Skills — overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) · [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · [Extend Claude with skills](https://code.claude.com/docs/en/skills) · [Code Review](https://code.claude.com/docs/en/code-review) · [claude-code-security-review](https://github.com/anthropics/claude-code-security-review).
**Comunidade (benchmark de qualidade):** [obra/superpowers](https://github.com/obra/superpowers) · [NeoLabHQ/context-engineering-kit](https://github.com/NeoLabHQ/context-engineering-kit) · [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) · [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills).
**Por papel:** [lackeyjb/playwright-skill](https://github.com/lackeyjb/playwright-skill) · [levnikolaevich/claude-code-skills](https://github.com/levnikolaevich/claude-code-skills) (gate determinístico) · [pfeff/claude-skills → diataxis](https://github.com/pfeff/claude-skills) · [github/awesome-copilot → documentation-writer](https://github.com/github/awesome-copilot) · [l-mb/python-refactoring-skills](https://github.com/l-mb/python-refactoring-skills).

**Ressalva de honestidade:** contagens de "stars" na web são de terceiros e não confiáveis — não
reportadas como fato. Os repositórios e skills listados **existem e foram verificados** por
busca/fetch em 2026-07-02. No repo oficial **não há** skill de primeira-parte dedicada a
"planning", "git/PR" ou "debugging" — vivem como bundled/built-in do Claude Code ou como skills
da comunidade (superpowers). Não inventei nomes de skill.

---

*Auditoria produzida em 2026-07-02 (inventário interno + pesquisa internacional). Relatório e
matriz — nada implementado. Alimenta o [plano Fable 5 / economia de tokens (doc 06)](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md)
— **hoje superseded (27/07), mantido como histórico**; a execução esperava o go do Léo.*
