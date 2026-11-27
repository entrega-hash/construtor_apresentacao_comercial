# 02 — Checklist de adaptação (o que parametrizar por projeto)

> Lista fechada dos pontos a trocar ao instalar o sistema em um novo projeto. Tudo o que
> **não** está aqui é craft reutilizável e pode ficar como está. Marque cada item ao concluir.

## A. Placeholders `{{...}}` (busca-e-substitui)
Estão em **todos** os agentes (exceto `design-review.md`, que é genérico). Substitua:

- [ ] `{{PROJETO}}` — nome do projeto (aparece em todos).
- [ ] `{{MISSAO_1_LINHA}}` — missão em uma frase (orquestrador).
- [ ] `{{STACK}}`, `{{STACK_BACK}}`, `{{STACK_FRONT}}`, `{{STACK_DADOS}}` — stacks.
- [ ] `{{BRAIN_PATHS}}` — onde fica a doc/fonte de verdade.
- [ ] `{{FONTE_SPRINTS}}`, `{{PLANO_DE_EXECUCAO}}`, `{{PRD_E_BACKLOG}}`, `{{DOC_NFR}}`,
      `{{DOC_MODELO_DADOS}}`, `{{DOC_DESIGN}}`, `{{DOC_ACEITE}}`, `{{DOC_AMBIGUIDADES}}` — caminhos do brain.
- [ ] `{{TENANT_KEY}}` — chave de isolamento multi-tenant (ou "N/A" se mono-tenant).
- [ ] `{{INVARIANTES}}` — regras que nunca se quebram no domínio.
- [ ] `{{SISTEMAS_CRITICOS}}` — o que exige PAUSA antes de tocar.
- [ ] `{{GATE_ACEITE}}` / `{{DOD}}` / `{{GATE}}` — quem aceita e o DoD.
- [ ] `{{COFRE}}` — onde vivem os segredos.
- [ ] `{{LAYOUT}}`, `{{LOCAL_DB}}`, `{{LOCAL_WEB}}`, `{{LOCAL_UI}}`, `{{ARQUIVOS_INFRA}}` — onde está o código.
- [ ] `{{LLM}}`, `{{FONTES_RAG}}`, `{{TETO_LLM}}`, `{{CANAIS}}` — só no `engenheiro-ia`.
- [ ] `{{IDP}}`, `{{GATEWAY}}`, `{{RBAC}}`, `{{ACOES_PROIBIDAS}}` — só no `engenheiro-seguranca-sso`.
- [ ] `{{INTEGRACOES}}`, `{{PROVEDORES}}`, `{{RISCOS_CANAL}}` — só no `engenheiro-integracoes`.
- [ ] `{{BRANDBOOK}}`, `{{CORES}}`, `{{FONTES}}`, `{{TEMAS}}` — só no `design-system`.
- [ ] `{{TOPOLOGIA}}`, `{{CICD}}`, `{{ISOLAMENTO}}` — só no `engenheiro-plataforma`.
- [ ] `{{COMO_TESTAR}}`, `{{BREAKPOINTS}}` — só no `qa-qualidade`.
- [ ] `{{PLANO_COTA}}`, `{{ONDE_MEDE}}` — só no `token-controller` 🆕.
- [ ] `{{CONVENCOES_DOC}}` — só no `documentador` 🆕.
- [ ] `{{PASTA_EVIDENCIAS}}` (+ `{{DOD}}`/`{{COMO_TESTAR}}`) — só no `qa-deterministico` 🆕.

### C-bis. Loops & Agent Teams (v3 — [doc 10](10-LOOPS-E-AGENT-TEAMS.md))
- [ ] **Genérico, nada a preencher** para funcionar: as skills `loop-controller`/`agent-team`/
      `stop-hook-gate` e os `templates/` são agnósticos de projeto (ativam por classe de tarefa).
- [ ] **Stop-hook (L2)** é o único item que exige config no destino: crie o script de checagem
      (build/teste/lint), registre o hook e **cheque `stop_hook_active`** + `max_iter`. Sem segredo
      no script. Adote só depois do baseline (Passo 4c do playbook).
- [ ] `{{MCP_ASSETS_IA}}` — só no `engenheiro-frontend` (ou "não usado").

## B. Decisões por projeto (julgamento, não busca-e-substitui)
- [ ] **Régua de PAUSA vs. autonomia** (orquestrador §Limites): no FSS o orquestrador tem
      autorização permanente de banco **exceto** dado financeiro entre sistemas. Defina a sua:
      o que pode rodar sozinho e o que **sempre** pede mão humana.
- [ ] **Cadeia de gate**: confirme quem é o "aceite de negócio" (no FSS é o Caetano). Se não
      houver, o DoD + QA já fecham o gate.
- [ ] **Invariantes de domínio**: troque os exemplos do FSS (8 status, 14 ações proibidas,
      saldo=extrato) pelos invariantes reais do seu domínio (ou remova se não se aplicam).
- [ ] **Rotina de status** (orquestrador §Modo operacional): se o projeto versiona status numa
      pasta dedicada e quer auto-commit dela, replique a regra; senão, remova esse parágrafo.
- [ ] **Integração com board** (ex.: ClickUp/Jira): o FSS tinha IDs de ClickUp hardcoded **só
      no orquestrador**. **Não** existem na cópia — re-adicione apenas se o novo projeto usar,
      com os IDs/tokens do destino (token sempre do cofre, nunca no arquivo).

## C. Toolkit e modelo (frontmatter)
- [ ] **`model` + `effort` (régua de 2026-07-27 — [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md),
      política viva)**: os frontmatters já vêm calibrados — **opus** em orquestração/decisão
      crítica/implementação pesada/segurança/dados/integrações/QA · **sonnet** em rotina
      estruturada, documentação, design guiado, plataforma e `token-controller` · **haiku** no
      scout (leitura/inventário). **Effort por papel** (cascata reintroduzida em 2026-07-27):
      **`xhigh`** no orquestrador + gates (`qa-qualidade`, `qa-deterministico`,
      `engenheiro-seguranca-sso` — 🔒 nunca rebaixam) · **`high`** na implementação e no
      `analista-produto` · **`medium`** na rotina estruturada · **`low`** no `scout`.
      Confira que **não sobrou nenhum `model: fable`** (Fable saiu da política; sem fallback —
      é `opus` direto) nem nenhum `effort: xhigh` fora dos 🔒 (resíduo da régua de poucas horas).
      **Meça antes/depois** (doc 08 §3) — não assuma a economia.
- [ ] **`mode: ultracode` + `workflows: true`**: declarados em todos os agentes como **metadado
      de política**. ⚠️ **Não são campos do runner** (o frontmatter oficial lê `name`,
      `description`, `tools`, `model`, `effort`, `color`, `permissionMode`, `disallowedTools`,
      `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `isolation`,
      `initialPrompt`) — campo desconhecido é ignorado em silêncio. Mantenha-os por política,
      sabendo que são inertes. **Não** adicione `permissionMode` "para compensar" — é outro
      campo, com outro significado, e é sensível a segurança.
- [ ] **`tools`**: o toolkit padrão (9 tools) serve à maioria. Reveja:
      - `engenheiro-frontend` referencia `mcp__higgsfield` no texto — **só** mantenha a tool no
        frontmatter se o MCP existir no destino; senão remova-a (o agente segue sem ela).
      - `orquestrador` precisa de `Task`+`TodoWrite` para delegar/rastrear — mantenha.
      - `analista-produto` não tem `Bash` de propósito (não roda código) — mantenha assim.
      - `design-review` tem a suíte Playwright/context7 — só funciona com esses MCPs na sessão.

## D. Skills
> **Guia completo de origem e aplicação local:** [`05-SKILLS-BUILTIN-E-APLICACAO.md`](05-SKILLS-BUILTIN-E-APLICACAO.md)
> (3 famílias: **A** built-in · **B** nível-usuário · **C** versionada). Resumo aqui:

- [ ] **Família C — 5 skills versionadas** (`frontend-design`, `web-design-guidelines`,
      `motion-dev-animations`, `remotion-best-practices`, `ponytail`): vão **verbatim**. Escolha a
      estratégia de instalação:
      - **Opção 1 (por projeto):** copie `skills/*` p/ `<projeto>/.claude/skills/`.
      - **Opção 2 (uma vez, p/ todos os seus projetos):** copie p/ `~/.claude/skills/` (user-scope).
- [ ] **Família A — built-in** (`code-review`, `simplify`, `verify`, `run`, `security-review`,
      `review`, `claude-api`, `deep-research`): **nada a instalar** — vêm com o Claude Code. Só
      confirme que aparecem na lista de skills da sessão.
- [ ] **Família B — nível-usuário/pessoais** (`research`, `web-automation`, `computer-control`):
      confirme que estão em `~/.claude/skills/`. ⚠️ `research` grava no brain pessoal — em projeto
      de terceiro, use `deep-research` (A). Em máquina nova, instalar antes.
- [ ] `ponytail/SKILL.md`: comentário de procedência cita `CLAUDE.md §4` e **nomes** de segredos
      (sem valores). **Opcional:** genericizar ou manter (hardening válido). Nunca apontar p/
      `latest`/branch móvel nem reintroduzir hooks/MCP sem revisão.
- [ ] **Invocação defensiva sempre:** se uma skill faltar na sessão, o agente segue sem ela e
      **não inventa** o resultado.

## E. Comandos
- [ ] `orq.md` — já adaptado ("o responsável" no lugar de "Leonardo"). Sem mais ajuste.
- [ ] `design-review.md` — referencia `../context/design-principles.md` e `../context/style-guide.md`.
      Crie esses arquivos no destino **ou** ajuste os caminhos (ou use o
      `design-review-principles.md` deste pacote como base).

## Verificação final (grep de resíduo)
Depois de preencher, rode no `.claude/agents/` do destino e garanta **zero** resultado
(exceto onde o termo de fato pertence ao seu projeto):

```
grep -rIEn "\{\{|Full Sales|FSS|Leonardo|Caetano|DEC-0[0-9]|EP-[0-9]|commission\.py|bordero\.py|ClickUp|Cobrança|status-sprints" .claude/agents/
```

- `{{...}}` restante = parâmetro esquecido.
- `design-review.md` legitimamente não tem placeholders (é genérico) — ok.
- O `ponytail/SKILL.md` pode aparecer no grep de skills por causa do comentário de procedência — é esperado.
