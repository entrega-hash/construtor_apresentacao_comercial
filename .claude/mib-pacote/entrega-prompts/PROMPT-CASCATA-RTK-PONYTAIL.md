# PROMPT — Cascata model×effort + RTK + Ponytail (replicação em outros projetos)

> **Origem:** aplicado e validado no `fss-entrega` em 2026-07-27 (remoção do Fable 5 → régua nova →
> instalação do RTK → Ponytail → correção da cascata de effort). Este prompt já embute as **armadilhas
> reais** que custaram retrabalho lá — não são hipotéticas.
>
> **Como usar:** cole o bloco abaixo inteiro no projeto de destino. Ele é auto-contido.

---

```
Você vai atualizar a frota local de agentes deste projeto para a régua vigente de modelos, e conectá-la
a duas ferramentas de economia de cota/contexto. Trabalho de política de agentes e documentação —
NÃO é para tocar código de produto.

## Antes de qualquer coisa: LEIA
CLAUDE.md, AGENTS.md, .claude/agents/ (todos), .claude/skills/, brain/ (se existir) e qualquer
documentação local dos agentes. Preserve customizações locais: guardrails, contexto do domínio,
comandos, paths, regras de produção/segurança/financeiro/RLS/deploy.

## Regras invioláveis
- NÃO commite, pushe, crie branch, PR ou issue sem ordem explícita.
- NÃO toque em código de produto.
- NÃO sobrescreva agente cegamente: Edit cirúrgico, lendo o arquivo inteiro antes.
- NÃO ative hook global de RTK sem aprovação explícita do operador.
- NÃO instale hooks Node/MCP do Ponytail em máquina que carrega segredos.
- Telemetria do RTK fica DESLIGADA, salvo ordem explícita.

## PARTE 1 — Política de modelos

Fable 5 sai da política por completo: nenhum `model: fable`, nem como fallback, nem como recomendação.
Se houver menção histórica em doc datado, NÃO apague a história — marque como superseded no topo e
preserve a pesquisa/fontes. Em doc operacional (playbook, checklist, tabela de cascata viva), atualize
de verdade.

**Modelo por papel** (adapte aos agentes que existirem):
- `opus`   → orquestração, decisão crítica, implementação pesada, segurança, dados, integrações, QA
- `sonnet` → rotina estruturada, documentação, design guiado, plataforma rotineira, telemetria/custos
- `haiku`  → scout / leitura / inventário / grep / mapeamento inicial

**Effort por papel — NÃO use xhigh universal.** (Aprendizado caro: xhigh em tudo fez uma correção
mecânica de documentação levar ~20 min. O ganho de qualidade não apareceu em tarefa mecânica; a
lentidão apareceu em todas.)
- `xhigh`  → orquestrador + TODOS os gates (QA, QA determinístico, segurança). Gate nunca rebaixa:
             economizar em verificação é onde economia vira bug.
- `high`   → implementadores (backend, frontend, dados, integrações, IA) e análise de produto
- `medium` → rotina estruturada (plataforma, design system, design review, documentador, telemetria).
             Suba pontualmente em tarefa fundacional (redesign de tokens, incidente de infra).
- `low`    → scout (leitura/varredura)

**Frontmatter alvo:**
```yaml
model: opus     # Opus 5
effort: xhigh
mode: ultracode                # metadado de política (NÃO é campo lido pelo runner)
workflows: true                # metadado de política (NÃO é campo lido pelo runner)
```

⚠️ **VERIFIQUE ANTES DE ESCREVER, não assuma:** na documentação oficial do Claude Code, os campos de
frontmatter reconhecidos são `name`, `description`, `tools`, `model`, `effort`, `color`,
`permissionMode`, `disallowedTools`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`,
`background`, `isolation`, `initialPrompt`. **`mode` e `workflows` NÃO são campos do runner** — são
ignorados em silêncio (não quebram nada, mas também não fazem nada). Se o operador quiser mantê-los,
escreva-os COM comentário dizendo que são metadado de política inerte. Nunca escreva comentário que dê
a entender que o runner obedece. NÃO adicione `permissionMode` por conta própria — é sensível a
segurança e não foi pedido.

⚠️ **Comentário não pode contradizer o valor ao lado.** Ex.: `effort: high  # xhigh só em migração de
produção` fica factualmente errado quando a régua muda. Varra também o CORPO dos agentes por frases
como "Opus, effort high" que passem a ser falsas.

## PARTE 2 — RTK (Rust Token Killer, https://github.com/rtk-ai/rtk)

Proxy de CLI em Rust que comprime saída de comando antes de entrar no contexto (60–90% menos tokens).

**Instalação — só com autorização explícita. Sem ela, apenas documente.**
Prefira o binário oficial da release COM verificação de checksum a canalizar `curl | sh`:
1. Liste os assets da release (`api.github.com/repos/rtk-ai/rtk/releases/latest`), baixe o binário do
   seu alvo + o `checksums.txt`, e CONFIRA o SHA-256 antes de instalar.
2. Coloque num diretório já no PATH. ⚠️ No Windows, confira que o diretório está no PATH **do
   Windows**, não só no do Git Bash — senão o binário fica invisível para a ferramenta PowerShell.
   Teste nos dois shells.
3. Telemetria: já é opt-in (desligada por padrão). Trave assim mesmo: `rtk telemetry disable` +
   `RTK_TELEMETRY_DISABLED=1`.
4. Config (⚠️ o caminho MUDA por SO — verifique, não presuma):
   - Windows: `%APPDATA%\rtk\config.toml`
   - Linux: `~/.config/rtk/config.toml`
   - macOS: `~/Library/Application Support/rtk/config.toml`
   ```toml
   [hooks]
   exclude_commands = ["curl", "playwright"]   # curl: resposta costuma ser parseada
                                               # playwright: harness visual precisa da saída íntegra
   [tee]
   enabled = true
   mode = "failures"    # guarda o RAW quando o comando falha — é isso que salva o diagnóstico
   ```
5. Hook automático: `rtk init -g` (Claude Code) · `rtk init --show` confere · `rtk init -g --uninstall`
   desfaz. **Faça backup do settings.json antes.**
   ⚠️ O classificador de segurança do Claude Code PODE BLOQUEAR esse comando (ele injeta um hook que
   reescreve todo comando de shell). Se bloquear, NÃO contorne editando settings.json na mão — pare e
   peça ao operador para rodar. Não é falha: é o guardrail funcionando.

**Comandos reais** (não invente): `rtk ls|read|smart|find|grep|diff` · `rtk git status|log|diff|add|commit|push|pull`
· `rtk gh pr|issue|run` · `rtk jest|vitest|playwright|pytest|go test|cargo test|rspec` ·
`rtk lint|tsc|next build|prettier|cargo build|cargo clippy|ruff check` · `rtk pnpm list|uv run|pip list|prisma generate`
· `rtk docker ps|docker logs|kubectl pods` · `rtk gain|discover|session|telemetry`

⚠️ **NÃO existe `rtk test <cmd>` genérico** — é por runner (`rtk vitest`, `rtk pytest`, `rtk jest`).
Alvos válidos de `--agent`: claude (default), cursor, windsurf, cline, kilocode, antigravity, kimi, pi,
hermes, droid.

⚠️ **O hook tem matcher `Bash`.** Se o ambiente tiver uma ferramenta PowerShell separada, ela NÃO é
interceptada — ali só há ganho chamando `rtk …` explicitamente. Registre essa distinção: *binário
visível* (todos os shells) ≠ *hook automático* (só Bash).

**Honestidade sobre o ganho:** meça, não prometa. Medido no projeto de origem: `git diff` caiu 77%
(234K → 54K chars). Mas `git status --short` economizou ZERO — output já compacto não tem gordura.
O ganho vem de comando VERBOSO (build, testes, logs, diff grande).

## PARTE 3 — Ponytail (https://github.com/DietrichGebert/ponytail)

Ruleset que força a solução mínima que funciona. Escada da preguiça (pare no 1º degrau que resolve):
1. Precisa existir? (YAGNI) 2. Já existe no codebase? (reuso) 3. A stdlib resolve? 4. Recurso nativo?
5. Dependência já instalada? 6. Uma linha? 7. Só então: mínimo viável.

Guarda-corpo do próprio Ponytail: *"lazy, not negligent"* — validação de fronteira de confiança,
tratamento de perda de dado, segurança e acessibilidade **nunca** entram na poda.

**Skills:** `ponytail`, `ponytail-review` (revisa o diff atual), `ponytail-audit` (audita o repo),
`ponytail-debt` (ledger de atalhos adiados), `ponytail-gain` (placar), `ponytail-help` (referência).

⚠️ **O plugin oficial instala hooks Node de ciclo de vida.** Em máquina com segredos de produção,
NÃO instale: escreva as skills localmente (só o prompt), com cabeçalho de procedência HONESTO. Se você
não baixou o upstream, o cabeçalho NÃO pode dizer "vendorizado de <commit>" — diga que é implementação
local inspirada no upstream (MIT), sem alegar fidelidade byte-a-byte que você não tem.

⚠️ `ponytail-gain` depende dos hooks para o placar automático. Sem eles, a skill deve medir à mão
(git diff --stat) e DIZER isso — skill que promete número medido inexistente é pior que skill nenhuma.

## PARTE 4 — Onde conectar

- **Orquestrador:** aplicar Ponytail ANTES de delegar código (se o briefing sai inchado, o especialista
  implementa inchado); mandar usar RTK em comando verboso; e o limite: Ponytail/RTK economizam
  CONTEXTO, nunca VALIDAÇÃO.
- **Implementadores:** Ponytail obrigatório em planejamento e implementação · nada de abstração/
  dependência/config "para depois" · reusar antes de escrever · deixar validação mínima EXECUTÁVEL
  para lógica não trivial · RTK em validação de output grande.
  Adapte o exemplo de reuso ao domínio de cada um — não cole o mesmo parágrafo N vezes.
- **QA e segurança (mensagem INVERTIDA):** Ponytail NÃO pode remover validação, segurança, a11y,
  tratamento de erro ou proteção contra perda de dados — se um diff "simplificado" tirou uma dessas,
  o gate REPROVA. RTK pode compactar log, mas **falha crítica exige evidência completa**: o artefato
  de um FAIL nunca pode ser saída compactada.

## PARTE 5 — Armadilhas que já custaram retrabalho (evite repetir)

1. **Nunca use `sed` com `\r`, `\c`, `\n` em caminho Windows.** `sed 's|x|%APPDATA%\rtk\config.toml|'`
   grava uma QUEBRA DE LINHA e o byte 0x0F literais, corrompendo o arquivo em silêncio. Use Edit,
   ou Python com substituição literal. **Confira com `cat -v`** — `grep` normal não mostra byte de
   controle.
2. **Frase quebrada entre linhas escapa do grep.** `**não está` / `instalado nesta máquina` em linhas
   diferentes não casa com grep por linha. Use busca multiline ao verificar remoção de texto.
3. **Se o estado mudar no meio da missão, a doc recém-escrita vira mentira.** (Lá: a autorização do RTK
   chegou depois que os agentes já tinham escrito "não está instalado".) Ao terminar, RE-VERIFIQUE o
   que a doc afirma contra a realidade e corrija.
4. **Subagente não enxerga as mensagens do usuário.** Se você repassar "o operador autorizou X", o
   classificador pode marcar o subagente por afirmar autorização sem fonte no transcript dele. Não é
   necessariamente falso-positivo: VERIFIQUE o fato com comando antes de aceitar o output.
5. **Não confie no relato do agente sobre o próprio trabalho** — confira o disco (`git status`,
   ler o arquivo, `--version`).

## Entrega final (responda curto)
1. Agentes atualizados: tabela `arquivo · model · effort · mode · workflows`.
2. Skills existentes vs criadas (confirme que `name:` == nome da pasta, senão a skill não carrega).
3. Onde Ponytail foi conectado · onde RTK foi documentado.
4. Hook RTK: apenas preparado, ou ativado (e por quem)?
5. Evidência de busca textual: `fable`, `ponytail`, `rtk`, `token-economy` nas pastas de política.
6. Pendências REAIS — inclusive o que você não conseguiu verificar.
```
