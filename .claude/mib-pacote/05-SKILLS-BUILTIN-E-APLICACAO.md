# 05 — Skills built-in do Claude Code + aplicação local

> **Onde cada skill vive e como deixá-la pronta em qualquer projeto.** Este guia foi
> **verificado na sessão de 2026-06-25** contra a lista real de skills do Claude Code (tool
> `Skill`) e contra o filesystem (`~/.claude/skills/` e os `.claude/skills/` dos projetos) —
> não é suposição. O que não deu para provar está marcado **"referenciada/esperada"**.

## TL;DR — as 3 famílias de skill
A confusão que este guia resolve: **nem toda skill que os agentes citam é built-in.** Existem
**três origens** distintas, com formas diferentes de "aplicar localmente":

| Família | Onde mora | Vale em… | Precisa instalar? |
|---|---|---|---|
| **A. Built-in do Claude Code** | core/bundle do próprio Claude Code | **todo** projeto, automático | ❌ não — já vem |
| **B. Nível-usuário (pessoais)** | `C:\Users\lkcma\.claude\skills\` | todo projeto **deste usuário/máquina** | ✅ já instaladas (uma vez) |
| **C. Versionadas no projeto** | `<projeto>\.claude\skills\` | **só** o projeto que as carrega | ✅ copiar por projeto **ou** subir p/ nível-usuário |

> 🔬 **Como foi provado:** na lista de skills desta sessão aparecem `code-review`, `simplify`,
> `verify`, `run`, `security-review`, `review`, `claude-api`, `deep-research` (família A) e as
> pessoais `research`/`web-automation`/`computer-control` (família B, confirmadas em
> `~/.claude/skills/`). **NÃO** aparecem `frontend-design`, `web-design-guidelines`,
> `motion-dev-animations`, `remotion-best-practices`, `ponytail` — porque são família C e só
> carregam do `.claude/skills/` de um projeto. Esta sessão (mega-brain) não as tem ativas.

---

## A. Built-in do Claude Code (✅ provadas nesta sessão — zero instalação)
Vêm com o Claude Code; estão disponíveis em **qualquer** projeto sem copiar nada. São o
coração da disciplina de qualidade da frota (revisão de código, validação, segurança, pesquisa).

| Skill | Objetivo | Quando usar | Como acionar | Agentes que dependem |
|---|---|---|---|---|
| **`code-review`** ⭐ | Revisa o **diff atual** atrás de bug de correção + reúso/simplificação/eficiência. Níveis de esforço low/medium (poucos achados de alta confiança) → high/max (cobertura ampla) → **ultra** (revisão multi-agente na nuvem). | **Gate de auto-revisão**: todo agente que escreve código roda no próprio diff antes do QA. | `/code-review` (opcional `--comment` p/ comentar no PR, `--fix` p/ aplicar) | orquestrador + todos que codam |
| **`simplify`** | Só **qualidade**: reúso, simplificação, eficiência, altitude — e **aplica** as correções. Não caça bug (use `code-review` p/ isso). | Limpeza de diff antes do gate. | `/simplify` | orquestrador, back, dados, frontend, integrações, design-system |
| **`verify`** | Confirma que a mudança **faz o que devia**, rodando a app e observando o comportamento. | Validar fix/feature antes de declarar pronto. | `/verify` | back, dados, plataforma, integrações, ia, qa |
| **`run`** | Sobe e dirige a app do projeto p/ **ver** a mudança rodando (incl. screenshot). | UI/UX e motion **só se validam VENDO**. | `/run` | frontend, plataforma, qa, design-system |
| **`security-review`** ⭐ | Revisão de **segurança** das mudanças pendentes na branch. | Skill-âncora do `engenheiro-seguranca-sso`; toda mudança em auth/RLS/segredo/multi-tenant. | `/security-review` | engenheiro-seguranca-sso |
| **`review`** | Revisa um **Pull Request**. | Revisão formal de PR. | `/review` | orquestrador, qa |
| **`claude-api`** ⭐ | Referência da **API Claude/Anthropic SDK**: model ids, preços, params, streaming, tool use, caching, migração. | **Ler ANTES** de mexer em código que cite Claude/Anthropic ou decidir modelo/preço — nunca responder de memória. | Skill `claude-api` | engenheiro-ia |
| **`deep-research`** | Harness de pesquisa profunda: fan-out de buscas, leitura de fontes, verificação adversarial, relatório **com citações**. | Pesquisa multi-fonte verificada (genérica, portável). | Skill `deep-research` | orquestrador, analista-produto |
| `init` | Inicializa um `CLAUDE.md` documentando o codebase. | Bootstrap de um repo novo. | `/init` | (setup) |
| `loop`, `schedule`, `update-config`, `keybindings-help`, `fewer-permission-prompts` | Operação do próprio Claude Code (rotinas, settings, atalhos). | Ops do harness, não da frota. | `/…` | — |

**Aplicação local da família A:** nada a fazer. Se aparecem na lista de skills, estão prontas
em qualquer projeto. Só **confirme** (ver §Checklist).

---

## B. Nível-usuário / pessoais (✅ instaladas em `~/.claude/skills/` — uma vez, valem p/ tudo)
Estão em `C:\Users\lkcma\.claude\skills\` — **escopo de usuário**, então já valem para **todos
os projetos desta máquina**. A frota cita três delas como se fossem genéricas; na verdade são
**pessoais** (do ecossistema Hermes/Macedo):

| Skill | Objetivo | Como aciona a frota usa | ⚠️ Ressalva de portabilidade |
|---|---|---|---|
| **`research`** | Pesquisa autônoma profunda e **escreve briefing no brain do Macedo**, com fontes. | orquestrador, analista-produto (pesquisa de verdade técnica). | É **pessoal**: grava no brain do Macedo. Em projeto de cliente/limpo, prefira **`deep-research`** (família A, genérica). |
| **`web-automation`** | Playwright (Node) p/ automatizar navegador: login, formulário, extrair dados, screenshot por breakpoint. | frontend, integrações, qa, design-system (motor do loop de design-review). | Existe por estar no user-scope **desta** máquina; numa máquina limpa precisa ser instalada. |
| **`computer-control`** | Controla a GUI do Windows (print+visão, mouse, teclado). | design-system (operar app visual). | Idem — user-scope local; não é core do Claude Code. |

> Também moram aí (Hermes/Macedo, **não usadas pela frota de dev**): `agenda`, `comms`,
> `content-studio`, `daily-queue`, `mission-control`, `quick-capture`, `scheduler`,
> `second-brain`, `self-ops`, `system-admin`, `tech-radar`, `watcher`.

**Aplicação local da família B:** já feita (estão no user-scope). Para **outra máquina/usuário**,
copiar a pasta da skill p/ o `~/.claude/skills/` de lá. Lembrar que `research` é pessoal —
para uso genérico, a frota deve cair em `deep-research`.

---

## C. Versionadas no projeto (as front-end avançadas — o ponto do Patrão)
Vivem em `<projeto>\.claude\skills\` e **só carregam no projeto que as contém**. O pacote
`sistema-de-agentes/skills/` traz **17**: as **5 ricas externas** originais (tabela abaixo),
**9 internas** (2026-07-02) para os gaps da [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md)
— `qa-financeiro`, `protocolo-ddl`, `tdd`, `gate-deterministico`, `debugging-sistematico`,
`docs-diataxis`, `release-checklist`, `token-economy`, `handoff-destilado` — **+ 3 🆕v3**
(2026-07-03) de loops/teams: `loop-controller`, `agent-team`, `stop-hook-gate` (doc [10](10-LOOPS-E-AGENT-TEAMS.md);
autoria própria, sem licença externa; quem usa cada uma na [matriz 03](03-MATRIZ-AGENTE-SKILL.md)).
As 5 externas:

| Skill | Objetivo | Agentes | Licença |
|---|---|---|---|
| **`frontend-design`** | Direção de arte distinta (anti-"AI slop"): tipografia/paleta deliberadas, "gaste a ousadia num lugar só". Senta por cima dos tokens. | frontend, design-system | Apache 2.0 |
| **`web-design-guidelines`** | Auditoria a11y/UX **sempre-fresca** (busca as ~80 regras Vercel em runtime): foco, forms, motion-safety, performance. | frontend, design-system | Vercel |
| **`motion-dev-animations`** | **Codegen** de animações Motion.dev/TS com defaults sãos (spring 300–400/damping 20, reduced-motion, CLS≈0). | frontend | MIT |
| **`remotion-best-practices`** | Conhecimento de domínio do **Remotion** (vídeo em React): 37 regras por tema (transitions, timing, 3D, fonts, captions…). | frontend | Remotion |
| **`ponytail`** | Lente YAGNI/minimalismo em tempo de planejamento (escada de 7 degraus); nunca simplifica segurança/validação/a11y. | orquestrador | MIT |

> Relacionadas mas **não são skills**: `design-review` e `design-review-principles` são
> **comandos** (`comandos/`) que acionam o agente `design-review` (Playwright/MCP). A automação
> de navegador por trás é a família B (`web-automation`).

### Aplicação local da família C — duas estratégias
**Opção 1 — por projeto (isolado, recomendado p/ cliente):**
copie as pastas para o `.claude/skills/` do projeto. É o que o playbook já manda.
```
sistema-de-agentes/skills/*  →  <projeto-novo>/.claude/skills/
```

**Opção 2 — uma vez, p/ TODO projeto desta máquina (o que o Patrão pediu):**
instale as 5 no **nível-usuário**, junto das pessoais. Aí qualquer projeto seu já nasce com
elas, sem copiar toda vez:
```bash
# instala as 5 versionadas no escopo de usuario (uma vez)
cp -r "C:/Users/lkcma/OneDrive/Desktop/Projetos/fss-entrega/mega-brain/sistema-de-agentes/skills/"* \
      "C:/Users/lkcma/.claude/skills/"
```
> Trade-off: a Opção 2 deixa as skills de UI/Remotion ativas em **todos** os projetos (mais
> conveniente). A Opção 1 mantém cada projeto auto-contido e versionado no próprio repo (melhor
> p/ entregar a cliente/terceiro). **Para o uso do Patrão (replicar nos próprios projetos), a
> Opção 2 é a mais prática.** As duas convivem — se a skill existir nos dois escopos, o projeto
> (mais específico) vence.

---

## Checklist — validar disponibilidade antes de rodar num projeto novo
1. **Listar o que a sessão enxerga:** abra o tool `Skill` (ou digite `/`) e confira se aparecem
   as família-A (`code-review`, `simplify`, `verify`, `run`, `security-review`, `review`,
   `claude-api`, `deep-research`).
2. **Família C (14):** confirme as 5 externas (`frontend-design`, `web-design-guidelines`,
   `motion-dev-animations`, `remotion-best-practices`, `ponytail`) **e as 9 internas** 🆕
   (`qa-financeiro`, `protocolo-ddl`, `tdd`, `gate-deterministico`, `debugging-sistematico`,
   `docs-diataxis`, `release-checklist`, `token-economy`, `handoff-destilado`) na lista. Se
   **não** aparecem, aplique a Opção 1 ou 2 acima e reabra a sessão.
3. **Pessoais (família B):** se o projeto precisa de `web-automation`/`computer-control`/
   `research`, confirme que estão no `~/.claude/skills/` da máquina. Para `research` em projeto
   de terceiro, prefira `deep-research`.
4. **Invocação defensiva sempre:** os agentes só chamam a skill **se ela aparecer na sessão**;
   se faltar, seguem sem ela e **não inventam** o resultado (registram "skill X indisponível").
5. **Grep de sanidade** (no `.claude/skills/` do destino):
   ```
   ls .claude/skills/   # deve listar as 5 versionadas se usou a Opção 1
   ```

## Pendências / limites do que foi provado
- **Provado nesta sessão:** quais skills estão **disponíveis** (lista do tool `Skill`) e onde
  moram as de usuário (`~/.claude/skills/`).
- **Não distinguível pelo filesystem:** se `claude-api`/`deep-research` são *core* puro ou
  *plugin embutido* do Claude Code (não há pasta `~/.claude/plugins`). Operacionalmente **dá no
  mesmo** — estão disponíveis em qualquer sessão sem ação. Marcado como built-in (família A).
- **Específico da máquina:** a família B existe porque o Hermes/Macedo já instalou no
  user-scope **deste PC**. Em outra máquina, **referenciada/esperada** até instalar.
