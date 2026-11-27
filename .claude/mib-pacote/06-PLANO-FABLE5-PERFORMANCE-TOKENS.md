# 06 — Plano aprovado: Fable 5 + performance + economia de tokens

> # ⛔ OBSOLETO — POLÍTICA **SUPERSEDED EM 2026-07-27**
>
> **Este plano NÃO é mais a política vigente.** Por ordem direta do Leonardo (2026-07-27),
> **Fable 5 saiu por completo da política de modelos do FSS** — não existe mais `model: fable`
> em nenhum agente: **nem como padrão, nem como fallback, nem como recomendação.**
>
> **Régua vigente (2026-07-27):**
> - **Opus 5** (`model: opus`) — orquestração, decisão crítica, implementação pesada, segurança,
>   dados, integrações, QA.
> - **Sonnet 5** (`model: sonnet`) — rotina estruturada, documentação, design guiado, plataforma
>   rotineira, `token-controller`.
> - **Haiku 4.5** (`model: haiku`) — scout / leitura / inventário / grep / mapeamento inicial.
> - **TODOS** os agentes com `effort: xhigh`, `mode: ultracode`, `workflows: true`.
>   *(Honestidade sobre o runner: `effort` é campo oficial do frontmatter do Claude Code e é lido
>   de fato; `mode` e `workflows` **não são campos do runner** — entram como **metadado de política
>   declarado** e o runner ignora campos desconhecidos em silêncio.)*
>
> **Por que o documento continua aqui:** ele é o **registro histórico** da decisão de 2026-07-02 e
> da pesquisa que a embasou (comparativo Fable 5 × Opus 4.8, riscos institucionais/LGPD, fontes
> primárias Anthropic + independentes acessadas em 02/07). O corpo abaixo está **preservado na
> íntegra** e deve ser lido como **arquivo**, não como instrução.
>
> **O que sobrevive da análise** (e segue valendo): a tese da **cascata model×effort por papel**
> (não rodar leitura no tier de arquitetura), o **briefing destilado**, **skills em vez de
> `agent.md` gordo**, os **gates determinísticos por hook** e a disciplina de **medir cota
> antes×depois**. **O que caiu:** tudo que trata Fable 5 como topo da cascata, como fallback, como
> janela grátis ou como alvo de calibração.

> 🟢 **Plano APROVADO pelo Leonardo (2026-07-02)** — auditoria de skills
> ([`07`](07-AUDITORIA-SKILLS-2026-07-02.md)) feita como pré-passo sancionado.
>
> ✅ **ATUALIZAÇÃO (2026-07-02, mesma data):** Léo autorizou e a **F1/F2 foi IMPLEMENTADA em
> nível de pacote** — **somente** no `sistema-de-agentes/` do Mega Brain (nenhum `.claude/`
> de projeto tocado): cascata model×effort nos frontmatters ([doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)),
> 4 agentes novos, 9 skills internas (gaps da auditoria), handoff destilado + gates
> determinísticos ([doc 09](09-PROTOCOLO-HANDOFF-E-GATES.md)), `memory:` documentado no template.
> **Pendente:** F0 (telemetria/baseline) e F3 (hooks/workflows) **nos projetos**, na replicação
> — sob go do Léo por projeto.
>
> Fonte: análise profunda com pesquisa internacional (fontes primárias Anthropic + independentes,
> acesso 2026-07-02) — registrada no fim. Este doc é o snapshot decisório; o detalhe de pesquisa
> vive nas fontes citadas.

---

## 0. Tese central (o achado que motiva o plano)

**Nossa disciplina de processo já é estado da arte** (dono único por arquivo, QA gates, brain
como memória em arquivos, worktrees por PR — convergente com o que Anthropic e comunidade
documentam como best practice). **O que ficou para trás é a política de modelo/effort:** a
regra atual *"Opus 4.8 + effort xhigh é o padrão; não rebaixar para economizar"* faz **todo**
agente — do scout de leitura ao arquiteto — rodar no tier máximo. Isso contradiz a recomendação
oficial da Anthropic e a prática dela própria.

> No plano **Max**, o custo não é dólar — é **cota** (janela de 5h + tetos semanais), consumida
> mais rápido por modelo maior, effort maior e conversa longa. Economizar cota = **rodar mais
> missões por semana**.

---

## 1. Fable 5 — fatos verificados (fontes primárias, 2026-07-02)

| Dimensão | Fable 5 | Opus 4.8 | Delta |
|---|---|---|---|
| Preço API | $10/$50 MTok | $5/$25 | **2× mais caro** |
| Contexto / saída | 1M / 128k | 1M / 128k | igual |
| SWE-bench Pro | **80,3%** | 69,2% | **+11 pts** |
| Thinking | adaptive, 5 níveis de effort | igual (desde 4.7) | — |

- **Fable 5 = Mythos 5 com classificadores de segurança** (tier acima da classe Opus). Lançado
  09/06 → bloqueado por export controls 18 dias → reativado 01/07. **Incluído nos planos Max
  (até 50% dos limites semanais) só até 7 de julho**; depois vira usage credits (pago à parte).
- **Refusals com fallback**: classificadores podem recusar e redirecionar para Opus 4.8 (<5%,
  segundo Anthropic; independentes reportam falsos positivos).
- **Retenção obrigatória de 30 dias** (sem zero-retention) — relevante p/ LGPD (prompts com dado
  de cliente Full Sales).
- **Tokenizer novo (~30% mais tokens** pro mesmo texto) — custo efetivo em cota maior que o nominal.
- Willison: custo variou **7,4×** entre effort `low` e `max` na mesma tarefa.

**O que muda p/ nós:** menos loops de correção nas tarefas difíceis (loop é o maior queimador de
cota) — Fable 5 **economiza ao errar menos**, não ao cobrar menos; e viabiliza uma **cascata real
de 4 tiers** (Haiku → Sonnet 5 → Opus 4.8 → Fable 5) em vez de "tudo no topo".
**O que NÃO muda:** o gargalo real é **revisão/validação** (atenção humana); e Fable como executor
universal seria **~2,6× a cota** por tarefa (2× preço × ~1,3× tokens).

---

## 2. Números oficiais que quantificam o desperdício atual

- **Lead Opus + subagentes Sonnet** superou Opus sozinho em **+90,2%** (sistema multi-agente da
  Anthropic). Doc oficial do Claude Code: *"Sonnet resolve a maioria do coding; reserve Opus p/
  decisões arquiteturais; subagentes simples → `model: haiku`"*. Caso de uso documentado de
  `effort: low` = **"subagentes"**.
- **Multi-agente custa ~15× os tokens de um chat**; só compensa se os agentes baratos forem
  baratos **de verdade**.
- **Effort é a alavanca nº 1:** Opus em `medium` igualou o melhor Sonnet usando **−76% de tokens
  de saída**. Rodamos *scout de leitura* em xhigh.
- **Cache:** cada subagente novo = prefixo novo, **TTL 5 min** (o 1h do Max vale só p/ a conversa
  principal). Trocar modelo/effort no meio da sessão **invalida 100% do cache**.

---

## 3. Arquitetura proposta (evolução, não revolução)

### 3.1 Cascata modelo × effort por papel — **a mudança de maior impacto**

| Papel | Modelo | Effort | Racional |
|---|---|---|---|
| **Orquestrador / arquitetura / decomposição** | **Fable 5** | high–xhigh | Inteligência extra vira menos retrabalho a jusante |
| **analista-produto / decisões de produto** | Fable 5 ou Opus 4.8 | high | Raciocínio de trade-off |
| **Implementadores (back/front/ia)** | Opus 4.8 (Sonnet 5 no simples) | **high** (não xhigh) | Doc oficial: high = sweet spot |
| **QA adversarial / segurança em código crítico** | Opus 4.8 | high–xhigh | Verificação é onde **não** se economiza |
| **Scouts, inventário, grep, leitura de brain, docs** | **Haiku 4.5 / Sonnet 5** | **low** | Caso de uso documentado de `low` |

Implementação: campos **`model:` e `effort:`** no frontmatter de cada `.claude/agents/*.md` —
recurso nativo, zero engenharia, reversível em segundos. A regra atual seria reescrita:
*"Inteligência máxima onde há decisão crítica; cascata documentada nos demais."*

### 3.2 Demais alavancas (ordem de menor esforço → maior)
- **Briefing destilado** em vez de "todo agente relê o brain": o orquestrador passa referências
  cirúrgicas (`arquivo:linha`, nota específica) e o subagente devolve **1–2k tokens destilados**,
  nunca o raciocínio bruto.
- **Skills em vez de `agent.md` gordos:** procedimentos repetidos (checklist QA financeiro,
  protocolo DDL/PAUSA, identidade visual, release) migram p/ **Agent Skills** com progressive
  disclosure (~20–50 tokens dormentes; carregam só quando disparadas; **não invalidam cache**).
  → **É o elo com a [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md).**
- **Memória nativa por agente** (campo `memory:`): diretório persistente entre sessões — formaliza
  "brain-first + alimentar depois" sem releitura integral.
- **Gates determinísticos via hooks:** hook `TaskCompleted` (exit 2 bloqueia) em código financeiro
  — QA deixa de depender do LLM "lembrar". Evidência: juiz que **executa** o código alinha ~90%
  com humano vs 60–70% do que só lê o diff.
- **Paralelismo/artefatos:** background subagents + worktrees com auto-commit/draft PR (o diff é o
  handoff, não a conversa); **fork** herda o cache do pai; nunca trocar `/model`|`/effort` no meio
  de sessão longa; `/clear` entre tarefas não-relacionadas.

---

## 4. Economia estimada e onde medir

**Estimativa qualitativa honesta** (ancorada nos números oficiais, não é promessa): cascata de
effort (−76% no nível medium) + modelo menor em scouts (Haiku ≈ 1/5 do Opus) + briefing destilado
+ skills → **redução plausível de 40–60% da cota por missão orquestrada**, com qualidade
preservada nos pontos críticos (QA/arquitetura seguem no topo).

**Medir ANTES de mudar:** `/usage` (breakdown por subagente/skill/MCP) · **OTel oficial**
(`claude_code.token.usage` com `cacheRead/cacheCreation`, `query_source=main|subagent`,
`agent.name`) · `/context` · `ccusage` (comunitário, nos JSONL locais).

---

## 5. Plano por fases (proposto — nada executado)

- **F0 · urgente até 07/07:** ligar telemetria + medir baseline de 2–3 missões reais; atualizar
  Claude Code nas máquinas; usar a **janela grátis do Fable 5 (expira 07/jul)** p/ calibrar
  Fable-no-orquestrador vs Opus com dados nossos, de graça.
- **F1 · Semana 1:** `model:`/`effort:` por papel (tabela 3.1) no `templates/AGENTES-BASE.md` +
  agentes dos repos; reescrever a regra do "tudo no topo"; medir de novo.
- **F2 · Semanas 2–3:** briefing destilado como contrato do orquestrador; **extrair 3–4 skills**
  (QA financeiro, protocolo DDL, identidade visual, release) — guiado pela [auditoria 07](07-AUDITORIA-SKILLS-2026-07-02.md); campo `memory:`.
- **F3 · Semana 4+:** hooks `TaskCompleted` como gate de QA; workflows determinísticos; piloto de
  agent teams em revisão multi-lente.
- **Contínuo:** comparar cota/missão antes×depois via OTel; ajustar a cascata onde a qualidade cair.

---

## 6. Riscos

1. **Fable 5 é instável institucionalmente** (18 dias fora do ar em jun) → cascata com Opus 4.8
   como fallback é **obrigatória**.
2. **Refusals silenciosos** podem redirecionar p/ Opus sem avisar → em cobrança/segurança,
   monitorar `stop_reason`.
3. **LGPD:** retenção de 30 dias no Fable 5 → atenção ao dado de cliente em prompt.
4. **Cascata mal calibrada degrada qualidade** → mitigação: gates determinísticos + QA no tier
   alto + rollback por agente (é campo de frontmatter, reversível).
5. **Custo do Fable pós-07/jul** vira usage credits → sem medição, "máximo em tudo" com Fable ≈
   2,6× a cota atual.
6. **Agent teams** é experimental → piloto isolado, nunca em produção financeira.

---

## 7. Fontes (internacionais, verificadas 2026-07-02)

**Anthropic (primárias):** [Announcement Fable 5/Mythos 5](https://www.anthropic.com/news/claude-fable-5-mythos-5) · [Redeploying Fable 5](https://www.anthropic.com/news/redeploying-fable-5) · [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) · [Effort](https://platform.claude.com/docs/en/build-with-claude/effort) · [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) · [Sub-agents](https://code.claude.com/docs/en/sub-agents) · [Costs](https://code.claude.com/docs/en/costs) · [OTel monitoring](https://code.claude.com/docs/en/monitoring-usage) · [Multi-agent research system (+90,2%, 15×)](https://www.anthropic.com/engineering/multi-agent-research-system) · [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) · [Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills) · [Max plan](https://support.claude.com/en/articles/11049741-what-is-the-max-plan).
**Independentes:** [Simon Willison — Fable 5](https://simonwillison.net/2026/Jun/9/claude-fable-5/) · [Zvi Mowshowitz — capabilities](https://thezvi.substack.com/p/claude-fable-5-and-mythos-5-capabilities) · [Cognition — Don't Build Multi-Agents](https://cognition.com/blog/dont-build-multi-agents) · [Agent-as-a-Judge, arXiv 2508.02994](https://arxiv.org/abs/2508.02994).
**Interna:** tech-radar de 02/07 (janela grátis até 07/jul; Sonnet 5 default no Claude Code).

**Não-verificáveis (transparência):** Terminal-bench/ARC-AGI do Fable 5 (não publicados); caps
semanais exatos do Max por tier; SWE-bench Verified 95% só em fonte secundária.

---

*Plano aprovado e armazenado em 2026-07-02. Executar por fases, sob go do Léo, começando pela
telemetria (F0) e pela auditoria de skills ([07](07-AUDITORIA-SKILLS-2026-07-02.md)). Nada
implementado até aqui.*
