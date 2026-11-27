# 03 — Matriz agente → skill + roteamento genérico

> Como os **16 agentes** se conectam às skills e como o trabalho é roteado. Fiel ao original do
> FSS, mas sem missão específica. As skills marcadas **(versionada)** viajam no pacote
> ([`skills/`](skills/)); as demais são built-in do Claude Code ou de nível-usuário
> (invocação defensiva). **A origem de cada skill (built-in × usuário × versionada) e como
> deixá-la pronta em qualquer projeto está em [`05-SKILLS-BUILTIN-E-APLICACAO.md`](05-SKILLS-BUILTIN-E-APLICACAO.md)** — verificado contra a lista real da sessão.
>
> 🆕 **v2 (2026-07-02):** aplicada a **cascata model×effort** ([doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)),
> criados **4 agentes** (scout, token-controller, documentador, qa-deterministico) e **9 skills
> internas** que cobrem os gaps da [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md) — mapa
> gap→cobertura no [doc 09 §5](09-PROTOCOLO-HANDOFF-E-GATES.md).
>
> 🔴 **Régua atualizada em 2026-07-27:** a coluna `model·effort` abaixo segue a
> [política viva do doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md).
> **Modelo** (inalterado) — **opus** (orquestração, decisão crítica, implementação pesada,
> segurança, dados, integrações, QA) · **sonnet** (rotina estruturada, documentação, design
> guiado, plataforma, `token-controller`) · **haiku** (scout). **Fable saiu da política**:
> nenhum agente usa `model: fable`, nem como fallback — **isso segue valendo**.
>
> ↩️ **Cascata de EFFORT reintroduzida no mesmo dia (2026-07-27):** o `effort: xhigh` universal
> que valeu por poucas horas **custou agilidade** (tarefa mecânica lenta demais — ~20 min numa
> correção de documentação), então o effort voltou a variar por papel: **`xhigh`** no
> orquestrador e nos gates (`qa-qualidade`, `qa-deterministico`, `engenheiro-seguranca-sso` —
> 🔒 nunca rebaixam) · **`high`** na implementação e no trade-off de produto · **`medium`** na
> rotina estruturada (⬆️ suba em tarefa fundacional) · **`low`** no `scout`. **O `model:` de
> ninguém mudou.** Todos seguem declarando `mode: ultracode` e `workflows: true` (metadado de
> política — não são campos do runner; `effort` é oficial).

## Matriz agente → skill

| Agente | Skills declaradas | Tipo | model·effort ([08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)) |
|---|---|---|---|
| **orquestrador** | **`semantic-briefing`** 🆕v3, **`memoria-viva`** 🆕v3.1, `code-review`, `simplify`, `research`/`deep-research`, **`ponytail`**, **`handoff-destilado`** 🆕, **`token-economy`** 🆕, **`loop-controller`** 🆕v3, **`agent-team`** 🆕v3 | 7 **versionadas** + built-in | **opus**·xhigh |
| **arquiteto-backend** | `code-review`, `simplify`, `verify`, **`debugging-sistematico`** 🆕, **`tdd`** 🆕, **`qa-financeiro`** 🆕 | 3 **versionadas** + built-in | opus·high |
| **engenheiro-frontend** | `code-review`/`simplify`, `run`, `web-automation`, `design-review`, **`roteador-design`** 🆕 (→ impeccable · Emil · taste), **`frontend-design`**, **`web-design-guidelines`**, **`motion-dev-animations`**, **`remotion-best-practices`** | 5 **versionadas** + built-in (+ MCP de assets opcional) | opus·high |
| **engenheiro-dados** | `code-review`, `simplify`, `verify`, **`protocolo-ddl`** 🆕, **`qa-financeiro`** 🆕 | 2 **versionadas** + built-in | opus·high |
| **engenheiro-plataforma** | `code-review`, `verify`, `run`, **`release-checklist`** 🆕 | 1 **versionada** + built-in | sonnet·medium |
| **engenheiro-integracoes** | `code-review`, `simplify`, `verify`, `web-automation` | built-in | opus·high |
| **engenheiro-ia** | `claude-api`, `code-review`, `verify` | built-in | opus·high |
| **engenheiro-seguranca-sso** | **`security-review`** (âncora), `code-review`, `verify` | built-in | opus·**xhigh** 🔒 (nunca rebaixar) |
| **qa-qualidade** | `verify`, `run`, `web-automation`, `code-review`, **`tdd`** 🆕, **`gate-deterministico`** 🆕, **`qa-financeiro`** 🆕, **`roteador-design`** 🆕 (entrega de UI) | 4 **versionadas** + built-in | opus·**xhigh** 🔒 (nunca rebaixar) |
| **design-system** | **`roteador-design`** 🆕, **`frontend-design`**, **`web-design-guidelines`**, `run`/`web-automation`/`computer-control`, `code-review`/`simplify` | 3 **versionadas** + built-in | sonnet·medium (⬆️ em redesign de tokens) |
| **analista-produto** | `research`, `deep-research` | built-in | opus·high |
| **design-review** | Playwright/context7 MCP + **`roteador-design`** 🆕 (tool `Skill`: `impeccable audit`/`detect`, `review-animations`) | MCP + 1 **versionada** | sonnet·medium |
| **scout** 🆕 | (nenhuma pesada — retorno no formato `handoff-destilado`) | read-only | **haiku**·**low** |
| **qa-deterministico** 🆕 | **`gate-deterministico`**, **`stop-hook-gate`** 🆕v3, **`tdd`**, **`qa-financeiro`**, `verify`, `run` | 4 **versionadas** + built-in | opus·**xhigh** 🔒 (nunca rebaixar) |
| **documentador** 🆕 | **`docs-diataxis`**, **`memoria-viva`** 🆕v3.1 (dono operacional do brain) | 2 **versionadas** | sonnet·medium (⬆️ em ADR estruturante) |
| **token-controller** 🆕 | **`token-economy`**, **`handoff-destilado`**, `claude-api` | 2 **versionadas** + built-in | sonnet·medium |

## Skill → para quê → quem usa
> **Origem** (provada na sessão 2026-06-25): **A** = built-in do Claude Code (vem de fábrica) ·
> **B** = nível-usuário/pessoal (`~/.claude/skills/`) · **C** = versionada no pacote (`skills/`).
> Detalhe e "como aplicar" em [`05-SKILLS-BUILTIN-E-APLICACAO.md`](05-SKILLS-BUILTIN-E-APLICACAO.md).

| Skill | Para quê | Agentes | Origem |
|---|---|---|---|
| `code-review` | auto-revisão do diff (caça bug + smell) | todos que codam + orquestrador | **A** built-in |
| `simplify` | limpeza/reúso/altitude do diff | quem coda + orquestrador | **A** built-in |
| `verify` | confirmar que a mudança **funciona** rodando | back, dados, plataforma, integrações, ia, qa | **A** built-in |
| `run` | subir/rodar a app de verdade | frontend, plataforma, qa, design-system | **A** built-in |
| `security-review` | varredura de segurança das mudanças | segurança-sso | **A** built-in |
| `review` | revisão de Pull Request | orquestrador, qa | **A** built-in |
| `deep-research` | pesquisa multi-fonte verificada, com citações (genérica) | orquestrador, analista-produto | **A** built-in |
| `claude-api` | contrato/preço/modelos da API Claude | engenheiro-ia | **A** built-in |
| `research` | pesquisa profunda → briefing no brain (pessoal) | orquestrador, analista-produto | **B** usuário |
| `web-automation` | Playwright p/ E2E e portais sem API | frontend, integrações, qa, design-system | **B** usuário |
| `computer-control` | operar UI visual (quando preciso) | design-system | **B** usuário |
| **`frontend-design`** | direção de arte distinta (anti-"AI slop") | frontend, design-system | **C** ✅ `skills/` |
| **`web-design-guidelines`** | auditoria a11y/UX (Vercel, fetch em runtime) | frontend, design-system | **C** ✅ `skills/` |
| **`motion-dev-animations`** | codegen de animações Motion.dev | frontend | **C** ✅ `skills/` |
| **`remotion-best-practices`** | vídeo programático em React (Remotion) | frontend | **C** ✅ `skills/` |
| **`roteador-design`** 🆕 | escolhe a skill de design por classe de tarefa (1 primária + no máx. 1 secundária); marca/tokens do projeto > gosto da skill; subagente não entrevista | frontend, design-system, design-review, qa (UI); orquestrador manda acionar | **C** ✅ `skills/` |
| impeccable · Emil Kowalski · taste-skill 🆕 | craft de UI (`impeccable` polish/audit + `detect`), motion (Emil), landing/marketing (taste); só via `roteador-design` | via `roteador-design` | **B** usuário: `npx skills add <repo> -g -a claude-code --copy` (impeccable pela subpasta `.claude/skills/impeccable`) |
| **`ponytail`** | lente YAGNI em tempo de planejamento | orquestrador | **C** ✅ `skills/` |
| **`qa-financeiro`** 🆕 | checklist p/ diff que toca dinheiro (centavos, saldo=extrato, idempotência) | qa, qa-deterministico, backend, dados | **C** ✅ `skills/` |
| **`protocolo-ddl`** 🆕 | migração segura (expand-contract, PAUSA, rollback, nunca `db push`) | engenheiro-dados | **C** ✅ `skills/` |
| **`tdd`** 🆕 | red-green-refactor + verificação antes de concluir | qa, qa-deterministico, backend | **C** ✅ `skills/` |
| **`gate-deterministico`** 🆕 | DoD → comandos + runId + artefato → PASS/FAIL binário (e hooks) | qa-deterministico, qa | **C** ✅ `skills/` |
| **`debugging-sistematico`** 🆕 | causa-raiz em 4 fases; 3 fixes falhos → revisão de arquitetura | backend, qa | **C** ✅ `skills/` |
| **`docs-diataxis`** 🆕 | doc por quadrante (tutorial/how-to/referência/explicação) + ADR | documentador | **C** ✅ `skills/` |
| **`release-checklist`** 🆕 | pre-flight → deploy → smoke, com rollback escrito antes | engenheiro-plataforma | **C** ✅ `skills/` |
| **`token-economy`** 🆕 | cascata model×effort, budgets, cache, telemetria | orquestrador, token-controller | **C** ✅ `skills/` |
| **`handoff-destilado`** 🆕 | contrato de briefing (ida ≤1k) e retorno (volta ≤1–2k) | orquestrador + todos | **C** ✅ `skills/` |
| **`semantic-briefing`** 🆕v3 | ingerir prompt falado/Wispr sem perder detalhe (raw + extração + cobertura + perguntar vs default) | orquestrador | **C** ✅ `skills/` |
| **`memoria-viva`** 🆕v3.1 | ler brain no início + registrar ao fim (decisão/aprendizado/preferência/status); INDEX + resumos; sem lixo/segredo | orquestrador, documentador | **C** ✅ `skills/` |
| **`loop-controller`** 🆕v3 | ligar loop? qual tipo (L0–L4)? critério + `max_iter` + terminação | orquestrador | **C** ✅ `skills/` |
| **`agent-team`** 🆕v3 | montar time por classe (fan-out/lente/fan-in); escrita single-threaded | orquestrador | **C** ✅ `skills/` |
| **`stop-hook-gate`** 🆕v3 | gate determinístico como Stop-hook (`exit 2` + `stop_hook_active`) | qa-deterministico, plataforma | **C** ✅ `skills/` |

> ⚠️ `research` (B) é **pessoal** (grava no brain do Macedo). Em projeto de terceiro, a frota
> deve cair em `deep-research` (A, genérica). `web-automation`/`computer-control` (B) existem
> por estarem no user-scope desta máquina — numa máquina limpa, instalar antes.

## O padrão transversal: gate de auto-revisão
Toda a frota compartilha **uma disciplina de qualidade**, não só skills soltas:

```
implementador → /code-review (ou /simplify) no PRÓPRIO diff → corrige
      ↓
orquestrador → /code-review no diff CONSOLIDADO → REPROVADO? volta ao dono
      ↓
qa-qualidade → valida o DoD (testa de verdade: verify/run/web-automation)
      ↓
aceite de negócio → gate de pagamento
```

**Invocação defensiva** em toda skill: "só usa se aparecer na sessão; se não, segue sem ela e
não inventa o resultado". É o que torna o pacote portátil entre máquinas/projetos.

## Roteamento genérico (do trabalho ao agente)

| Natureza do trabalho | Agente(s) |
|---|---|
| Infra / deploy / CI / storage / cofre | `engenheiro-plataforma` (+ `segurança-sso` se identidade/segredos) |
| Backend / regra de negócio / motor de domínio | `arquiteto-backend` (+ `engenheiro-dados` se schema/RLS) |
| Schema / migration / RLS / performance de banco | `engenheiro-dados` |
| Tela / componente / dashboard / motion / 3D / vídeo | `engenheiro-frontend` (+ `design-system`; + `design-review` como gate de UI) |
| Marca / tokens / tema / acessibilidade | `design-system` |
| Integração externa / webhook / notificação | `engenheiro-integracoes` (+ `arquiteto-backend` p/ o contrato) |
| IA / LLM / RAG / guardrail / custo | `engenheiro-ia` (+ `integrações` p/ transporte) |
| SSO / RBAC / multi-tenant / segurança / dado crítico | `engenheiro-seguranca-sso` (**sempre** com `qa-qualidade`) |
| Regra ambígua / critério de aceite / conteúdo | `analista-produto` (primeiro) |
| Validação / DoD / "está pronto?" | `qa-qualidade` (último portão) |
| Planejar / decompor / coordenar / "por onde começo" | `orquestrador` (ponto de entrada) |
| Localizar / inventariar / varrer / "onde está X" (leitura) | `scout` 🆕 (haiku — nunca gaste um opus lendo) |
| Carimbo executável do DoD (PASS/FAIL com evidência) | `qa-deterministico` 🆕 (após o `qa-qualidade`) |
| Documentar ciclo / README / ADR / runbook | `documentador` 🆕 |
| Medir cota / calibrar cascata / auditar skill | `token-controller` 🆕 |
| Interpretar prompt falado/misturado/Wispr (ingestão) | **orquestrador** com `semantic-briefing` → [mission-brief](templates/mission-brief.md) |
| Refino iterativo / "até passar" / evaluator-optimizer | loop **L1/L2** (`loop-controller` + `gate-deterministico`) |
| Revisão por várias lentes / pesquisa ampla / torneio de design | **agent team** (`agent-team` + [`templates/`](templates/)) |
