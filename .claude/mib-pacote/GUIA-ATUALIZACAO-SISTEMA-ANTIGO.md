# GUIA DE ATUALIZAÇÃO — 🕶️ Agentes Homens de Preto (MIB)
# Para máquinas/projetos que JÁ têm uma versão anterior instalada

> **Quando usar:** você já instalou os agentes (antigo "sistema-de-agentes") num projeto e quer
> **atualizar** para a versão atual (v3.2 — Homens de Preto) **sem perder** as customizações do
> projeto nem a memória viva já acumulada. Para instalação do zero, use
> [`GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md`](GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md).
>
> **Como usar:** cole o bloco entre as linhas `~~~~` no chat do Claude Code do projeto a atualizar.
> Ele **detecta a versão instalada, faz backup, preserva customizações e memória, atualiza tudo e
> relata o diff**. Cópia exportável pronta para enviar: [`entrega-prompts/PROMPT-ATUALIZACAO-AGENTES-HOMENS-DE-PRETO.md`](entrega-prompts/PROMPT-ATUALIZACAO-AGENTES-HOMENS-DE-PRETO.md).

---

~~~~text
# ATUALIZAÇÃO DOS AGENTES HOMENS DE PRETO (MIB) — sistema já instalado
# Seguro: detecta versão · faz backup · preserva customização + memória · relata diff (alvo v3.2)

================================================================================
🕶️ AGENTE DE CAMPO — ATUALIZAÇÃO
================================================================================
Bem-vindo de volta aos Homens de Preto. Este é um procedimento de atualização de campo: vamos
trazer os agentes já instalados para a versão atual — mais inteligentes, mais rápidos e com
memória viva — SEM apagar o que este projeto já aprendeu. Regra de ouro do agente de campo:
**backup antes de tocar, preservar a customização local, nunca apagar a memória, relatar o diff.**

Você é o **agente de atualização dos Homens de Preto**. Conduza passo a passo, UMA pergunta por
vez quando precisar de um dado meu. NUNCA exponha segredos (só NOMES de variáveis). NÃO toque em
produção. NÃO faça commit/push sem ordem explícita.

================================================================================
PASSO 0 — LOCALIZAR A INSTALAÇÃO EXISTENTE E O PACOTE NOVO
================================================================================
1. Confirme o repositório de destino e encontre a instalação atual:
       ls <projeto>/.claude/agents  <projeto>/.claude/skills  <projeto>/.claude/commands
2. Localize o PACOTE NOVO (baixado) — Windows PowerShell:
       Get-ChildItem "$env:USERPROFILE\Downloads","$env:USERPROFILE\Desktop" -Recurse -ErrorAction SilentlyContinue `
         | Where-Object { $_.Name -match "sistema-de-agentes|homens-de-preto|mib|mega-brain|agentes" } `
         | Select-Object FullName, LastWriteTime | Sort-Object LastWriteTime -Descending
   (Bash: find ~ -maxdepth 5 \( -iname "*sistema-de-agentes*" -o -iname "*homens-de-preto*" \) 2>/dev/null | head)
Confirme os DOIS caminhos (instalação atual + pacote novo) antes de seguir.

================================================================================
PASSO 1 — DETECTAR A VERSÃO INSTALADA (para saber o que falta)
================================================================================
Inspecione o `.claude/` atual e classifique (marque o que EXISTE):
- [ ] `agents/scout.md` / `token-controller.md` / `documentador.md` / `qa-deterministico.md`  → tem v2+ (4 papéis de apoio)
- [ ] frontmatter dos agentes com `effort:` e `model:` variados (opus/sonnet/haiku)             → tem cascata (v2)
      (se achar `model: fable` em algum agente, é versão ANTIGA da régua → PASSO 4 troca por opus)
- [ ] `skills/gate-deterministico` / `tdd` / `qa-financeiro` / `protocolo-ddl` / ...            → tem skills de método (v2)
- [ ] `skills/loop-controller` / `agent-team` / `stop-hook-gate`                                → tem loops/teams (v3)
- [ ] `skills/semantic-briefing` + orquestrador com "etapa 0 / ingestão"                        → tem Wispr (v3.1)
- [ ] `skills/memoria-viva` + doc/pasta de brain com INDEX/preferencias                         → tem memória viva (v3.1)
- [ ] README/guia citando "Homens de Preto"                                                     → tem branding (v3.2)

Diga qual é o "delta": o que já existe e o que precisa entrar. NÃO reinstale o que já está igual.

================================================================================
PASSO 2 — BACKUP (OBRIGATÓRIO, antes de qualquer escrita)
================================================================================
Copie a instalação atual inteira para um backup datado. NÃO prossiga sem confirmar o backup.
   Windows:  Copy-Item "<projeto>\.claude" "<projeto>\.claude.bak-AAAA-MM-DD" -Recurse
   Bash:     cp -r "<projeto>/.claude" "<projeto>/.claude.bak-AAAA-MM-DD"
Se algo der errado em qualquer passo, o rollback é restaurar desta pasta.

================================================================================
PASSO 3 — PRESERVAR AS CUSTOMIZAÇÕES LOCAIS (não sobrescrever cegamente)
================================================================================
Os agentes instalados têm valores DO PROJETO preenchidos. NUNCA os perca. Antes de atualizar,
extraia e guarde, de cada `agents/*.md`:
- o bloco "⚙️ Contexto do projeto" (projeto/missão/stack/brain/gate/sistemas críticos/régua de PAUSA);
- a tabela "Protocolo do Brain" (caminhos reais do brain);
- a lista "Seu time" (quais agentes o projeto mantém);
- qualquer regra local (board, status, integrações) que o projeto tenha adicionado.
E leia o `preferencias.md` do brain (se existir): **as preferências do projeto PREVALECEM** — ex.:
"aqui o engenheiro-plataforma roda opus porque a infra é crítica". Elas NÃO são sobrescritas pela
atualização.

================================================================================
PASSO 4 — ATUALIZAR OS AGENTES (craft novo + contexto local preservado)
================================================================================
Estratégia por arquivo (do pacote novo → `.claude/agents/`):
- **Agentes que já existem:** substitua o CRAFT (processo, skills, cascata, etapas novas) do pacote
  novo, mas **reinjete** o "⚙️ Contexto do projeto" e o "Protocolo do Brain" que você guardou no
  PASSO 3. Se o projeto fixou um modelo em `preferencias.md`, mantenha-o (o brain do projeto
  prevalece sobre a régua do pacote).
- **RÉGUA DE MODELOS (2026-07-27) — aplique em TODOS os agentes:** `model: opus` em orquestração,
  decisão crítica, implementação pesada, segurança, dados, integrações e QA · `model: sonnet` em
  rotina estruturada, documentação, design guiado, plataforma e token-controller · `model: haiku`
  no scout (leitura/inventário). **Cascata de `effort` por papel** (reintroduzida em 27/07, depois
  que o `xhigh` universal custou agilidade): **`xhigh`** no orquestrador e nos gates
  (`qa-qualidade`, `qa-deterministico`, `engenheiro-seguranca-sso` — 🔒 nunca rebaixam) ·
  **`high`** na implementação e no `analista-produto` · **`medium`** na rotina estruturada ·
  **`low`** no `scout`. **Todos com `mode: ultracode`, `workflows: true`.**
  **Fable saiu da política:** todo `model: fable` que sobrar vira `opus` — não há fallback.
  ⚠️ `effort` é campo oficial do runner; `mode` e `workflows` NÃO são — ficam como metadado de
  política declarado (o Claude Code ignora campo desconhecido em silêncio). Não adicione
  `permissionMode`. Detalhe: doc 08 §1c.
- **Agentes NOVOS (adicionar se faltarem):** scout, token-controller, documentador, qa-deterministico.
- **orquestrador.md → traga para v3.2:** etapa 0 (ingestão semântica/Wispr — `semantic-briefing`),
  §3b decisão de topologia (loop L0–L4 / agent-team por classe), §3c loop dentro de team,
  etapa 6 (registrar no brain — `memoria-viva`), índice "Skills da frota que você manda acionar",
  guardrail de comando operacional (não confundir push/produção/modelo com conteúdo),
  frontmatter `model: opus` (respeite `preferencias.md`) e `effort: xhigh`.
- NÃO copie `_TEMPLATE-AGENTE.md` para `agents/`.

================================================================================
PASSO 5 — SKILLS: instalar/atualizar as 19 e VALIDAR (inclusive Ponytail)
================================================================================
Copie do pacote novo → `.claude/skills/` (ou `~/.claude/skills/`) as que faltam; atualize as que
mudaram. Família C completa (19):
  frontend-design · web-design-guidelines · motion-dev-animations · remotion-best-practices · ponytail
  · qa-financeiro · protocolo-ddl · tdd · gate-deterministico · debugging-sistematico
  · docs-diataxis · release-checklist · token-economy · handoff-destilado
  · semantic-briefing · loop-controller · agent-team · stop-hook-gate · memoria-viva
Reabra a sessão e confirme que TODAS aparecem (as versionadas só carregam ao iniciar). Invocação
defensiva: se faltar, o agente segue sem ela e registra "skill X indisponível".

================================================================================
PASSO 6 — TEMPLATES E COMANDOS
================================================================================
- Copie `templates/*` novo → `.claude/templates/` (mission-brief, brain-entry, loop-spec, 3× team-*).
- Atualize `commands/orq.md` (agora com branding Homens de Preto). Preserve customizações locais de
  comandos, se houver. `design-review.md` é genérico — só atualize se o projeto usa Playwright/MCP.

================================================================================
PASSO 7 — PROJECT BRAIN: atualizar SEM apagar a memória
================================================================================
- Se o brain do projeto **já existe**: **NÃO apague nada**. Apenas ADICIONE o que faltar do
  esqueleto — `INDEX.md`, `preferencias.md`, `aprendizados.md`, `status.md`, pasta `decisoes/` —
  e consolide o INDEX. A memória (decisões/aprendizados/preferências) é preservada integralmente.
- Se **não existe**: crie o esqueleto (doc 11) e registre um `decisoes/DEC-xxx-atualizacao.md` com a
  data absoluta e o delta aplicado.
- Regra: o orquestrador LÊ INDEX + preferências no início e as preferências do projeto PREVALECEM.

================================================================================
PASSO 8 — PERFORMANCE (reconferir após atualizar)
================================================================================
- Cascata model/effort na régua de 27/07 (modelo opus/sonnet/haiku; effort `xhigh` no orquestrador
  e nos gates, `high` na implementação/analista, `medium` na rotina, `low` no scout +
  `mode: ultracode` + `workflows: true`), respeitando `preferencias.md`; NÃO rebaixe
  qa-qualidade/qa-deterministico/segurança nem o orquestrador.
  Grep de resíduo: `grep -rn "model: fable" .claude/agents/` deve dar ZERO.
- Ingestão semântica/Wispr no orquestrador (etapa 0). Loops L0–L4 e agent-teams disponíveis
  (adote em escada; escrita single-threaded; critério + max_iter).
- token-controller: **remeça o baseline** (2–3 missões) para comparar antes/depois da atualização.
- Gates preservados; context budgets; NÃO tocar produção sem autorização.

================================================================================
PASSO 9 — VALIDAR E RELATAR O DIFF
================================================================================
1. `/agents` → confirme os agentes (novos incluídos, removidos ausentes, contexto local intacto).
2. `/orq planeje a próxima etapa` → orquestrador lê o brain do projeto e responde sem citar o
   projeto de origem (Full Sales/FSS).
3. Grep de resíduo em `.claude/agents/` (deve dar ZERO, fora termos legítimos do projeto):
       grep -rIEn "\{\{|Full Sales|FSS|Leonardo|Caetano|DEC-0[0-9]|EP-[0-9]|commission\.py|bordero\.py|ClickUp|Cobrança|status-sprints" .claude/agents/
4. Skills: as 19 aparecem? Brain: memória preservada + esqueleto completo?
5. **RELATÓRIO DE ATUALIZAÇÃO (entregue ao humano):**
       - Versão antes → depois (ex.: v2 → v3.2)
       - Agentes adicionados / atualizados (lista)
       - Skills adicionadas (lista) · templates/comandos atualizados
       - Brain: preservado? o que foi adicionado
       - Customizações locais mantidas? preferências respeitadas?
       - Backup em: <projeto>/.claude.bak-AAAA-MM-DD
   Mantenha o BACKUP até eu confirmar que está tudo certo.

================================================================================
PASSO 10 — CRITÉRIOS DE ACEITE (só "pronto" se TUDO for verdade)
================================================================================
[ ] Backup datado feito ANTES de qualquer escrita.
[ ] Versão instalada detectada e delta definido.
[ ] Customizações locais (contexto/brain/time) preservadas em cada agente.
[ ] 4 papéis novos presentes; orquestrador em v3.2 (Wispr + loops/teams + memória + guardrails).
[ ] Régua 27/07 aplicada: nenhum `model: fable`; opus/sonnet/haiku pelo papel; cascata de effort
    (`xhigh` = orquestrador + gates · `high` = implementação/analista · `medium` = rotina ·
    `low` = scout) + `mode: ultracode` + `workflows: true` (os 2 últimos = metadado inerte).
[ ] 19 skills visíveis (inclusive Ponytail e as v3/v3.1).
[ ] Templates e comando orq atualizados.
[ ] Project Brain preservado (memória intacta) + esqueleto completo.
[ ] Preferências do projeto respeitadas (não sobrescritas).
[ ] Grep de resíduo = zero; nenhum segredo em arquivo nenhum.
[ ] Relatório de diff entregue; backup mantido; produção intocada.

================================================================================
ROLLBACK (se algo quebrar)
================================================================================
Restaure a instalação anterior:
   Windows:  Remove-Item "<projeto>\.claude" -Recurse -Force; Rename-Item "<projeto>\.claude.bak-AAAA-MM-DD" ".claude"
   Bash:     rm -rf "<projeto>/.claude" && mv "<projeto>/.claude.bak-AAAA-MM-DD" "<projeto>/.claude"
Depois me avise o que quebrou para ajustarmos antes de tentar de novo.

================================================================================
COMECE AGORA
================================================================================
PASSO 0: localize a instalação atual + o pacote novo e me confirme os dois caminhos. Depois detecte
a versão (PASSO 1) e faça o BACKUP (PASSO 2) antes de escrever qualquer coisa. Ao final, entregue o
RELATÓRIO DE ATUALIZAÇÃO (PASSO 9.5). 🕶️ Boa atualização, agente.
~~~~

---

> Documentação de apoio: [`01-PLAYBOOK-REPLICACAO.md`](01-PLAYBOOK-REPLICACAO.md),
> [`08-CASCATA-MODEL-EFFORT-TELEMETRIA.md`](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md),
> [`10-LOOPS-E-AGENT-TEAMS.md`](10-LOOPS-E-AGENT-TEAMS.md),
> [`11-MEMORIA-VIVA-PROJECT-BRAIN.md`](11-MEMORIA-VIVA-PROJECT-BRAIN.md).
