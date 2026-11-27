# 10 — Loops & Agent Teams (multiuso, genérico) — v3

> 🟢 **Plano APROVADO e DOCUMENTADO pelo Leonardo (2026-07-03) — camada v3 do pacote.**
> Genérico e **agnóstico de projeto**: nada aqui depende de Cobrança/CRM — tudo é ativado por
> **classe de tarefa** + **critério objetivo**, para valer em qualquer repo que adote o pacote.
> **Nada foi instalado/executado em projeto**; isto é a doc + skills + templates compartilháveis.
>
> **Fundamentos** (pesquisa 2026-07-03): padrões oficiais Anthropic (evaluator-optimizer,
> orchestrator-workers) · regra da Cognition (**leitura paraleliza, escrita single-threaded**) ·
> agent-as-judge que **executa** (diverge ~0,3% do humano vs ~31% de um LLM-juiz que só lê) ·
> Claude Code hooks (Stop-hook `exit 2` bloqueia; `stop_hook_active` evita loop infinito).
> Fontes no [§14](#14-fontes). Continua a [cascata (08)](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)
> e o [handoff/gates (09)](09-PROTOCOLO-HANDOFF-E-GATES.md).

---

## 0. Tese

Loop e agent team **não são features novas** — são a formalização, com **critério + teto +
medição**, de coisas que a frota já faz (auto-revisão, ciclo de QA, fan-out do orquestrador).
O ganho é **confiabilidade + economia**: parar de "achar que terminou" e parar de gastar token
onde um script resolve. Regra-mãe: **nenhum loop sem critério objetivo e sem teto de iteração.**

---

## 1. Taxonomia de loops (L0–L4)

| Loop | O que é | Dono | Gatilho | Teto padrão | Skill que o rege |
|---|---|---|---|---|---|
| **L0 · Auto-revisão** | Reflection de 1 passo no próprio diff | quem produz código | sempre, antes do handoff | **1** | `code-review`/`simplify` (built-in) |
| **L1 · Evaluator-Optimizer** | gera → outro avalia com critério → refina | implementador ↔ `qa-deterministico` | há critério de aceite **verificável** | **3** | [`loop-controller`](skills/loop-controller/SKILL.md) + [`gate-deterministico`](skills/gate-deterministico/SKILL.md) |
| **L2 · Gate determinístico (Stop-hook)** | script roda checagem; `exit 2` força continuar, `exit 0` libera | `qa-deterministico` + hook | DoD **executável** (build/teste/lint) | condição real + `stop_hook_active` | [`stop-hook-gate`](skills/stop-hook-gate/SKILL.md) |
| **L3 · Debugging sistemático** | reproduzir→isolar→diagnosticar→corrigir, 1 hipótese/vez | backend/qa | bug não cai no 1º fix | **3 fixes → trava de arquitetura** | [`debugging-sistematico`](skills/debugging-sistematico/SKILL.md) |
| **L4 · Plan-Act-Observe (ondas)** | orquestrador planeja → delega onda → observa → re-planeja | `orquestrador` | missão multi-passo com incerteza | DAG com **fan-in obrigatório** | [`loop-controller`](skills/loop-controller/SKILL.md) + [`handoff-destilado`](skills/handoff-destilado/SKILL.md) |

> **L0/L1/L3 já existem** hoje (auto-revisão, ciclo de QA, skill de debugging). **L2 (hook) e L4
> formalizado** são a novidade da v3.

---

## 2. Critérios de ativação / desativação

**LIGA loop** só quando as **3** são verdadeiras (skill `loop-controller`):
1. **Verificável** — existe sinal binário de sucesso (exit code, teste, schema, contagem).
2. **Refino agrega** — a 2ª passada costuma melhorar (não é acerto de primeira).
3. **Convergente** — o espaço de correção é finito e observável.

**NÃO liga (cai para passo único + revisão humana)** quando: critério subjetivo ("ficou bom?"),
tarefa de **escrita concorrente** entre agentes, ou custo do loop > custo do erro.

---

## 3. Agent Teams por classe de tarefa

A classe da tarefa decide a topologia — **não** o projeto. É o que torna o time genérico:

| Classe | Paraleliza? | Topologia | Escrita | Template |
|---|---|---|---|---|
| **Leitura / pesquisa / inventário** | ✅ | fan-out de `scout`s → síntese | nenhuma (seguro) | [`team-research-fanout`](templates/team-research-fanout.md) |
| **Revisão / auditoria** | ✅ | N revisores, **1 lente cada** → síntese | nenhuma (só leem) | [`team-review-adversarial`](templates/team-review-adversarial.md) |
| **Design / exploração** | parcial | K propostas paralelas → 1 escolhe/sintetiza | só **após** a escolha | [`team-design-tournament`](templates/team-design-tournament.md) |
| **Implementação** | ❌ | 1 implementador (single-threaded) | 1 dono por arquivo | — (não é team) |
| **Migração / DDL** | ❌ | 1 dono + PAUSA humana | serial, com backup | segue [`protocolo-ddl`](skills/protocolo-ddl/SKILL.md) |

> **Regra de ouro (Cognition):** múltiplas inteligências **lendo** em paralelo, mas a **escrita
> fica single-threaded**. É a linha que separa agent team útil de "telefone-sem-fio" frágil.

### 3c. Loops × Teams (comandar loop dentro de um team)
Loop e team **combinam**: um team roda em **loop de convergência** até o veredito da síntese passar.

```
  ┌──────────────── loop de convergência (max_iter no NÍVEL DO TEAM) ────────────────┐
  │  fan-out: N lentes revisam ─► sintetizador junta ─► PASS? ── sim ─► fim           │
  │                                        │                                          │
  │                                       não (bloqueios)                             │
  │                                        ▼                                          │
  │                          1 DONO corrige (single-threaded)                         │
  │                                        │                                          │
  └─── re-revisa SÓ as lentes afetadas ◄───┘   (estourou max_iter → PARA e reporta)   │
```

- **Quem comanda o loop:** o orquestrador **ou** o sintetizador (`qa-deterministico`).
- **`max_iter` no nível do team** (não por membro); típico 2.
- **Escrita single-threaded entre iterações:** a correção é de **1 dono**, nunca dos revisores em
  paralelo. Os revisores só **leem** e reavaliam.
- **Membro com loop interno:** cada membro pode rodar seu próprio L0/L3 (auto-revisão/debugging)
  antes de devolver o veredito — isso é local e não muda o `max_iter` do team.
- Vale para os 3 templates: revisão (converge até PASS), pesquisa (re-busca lacunas apontadas),
  design (re-propõe se nenhuma opção atinge o critério).
- **Ao convergir, registre o aprendizado** (por que precisou de N iterações; o que quebrou) na
  memória viva — doc [11](11-MEMORIA-VIVA-PROJECT-BRAIN.md).

---

## 4. Contratos de handoff (estende `handoff-destilado`)

- **Fan-out:** o orquestrador dá a **cada** membro um briefing cirúrgico + **a lente exclusiva**
  ("você só avalia segurança"). Membros **não conversam entre si** (evita não-determinismo de
  chat aberto estilo AutoGen).
- **Fan-in:** um sintetizador (`qa-deterministico` ou orquestrador) recebe **só os vereditos
  destilados** (≤1–2k tokens cada), nunca o raciocínio bruto.
- **Terminação garantida:** teto de iterações + critério de parada declarados **antes** de
  disparar o team (controle explícito, estilo state-machine — não conversa aberta).

---

## 5. Budgets de contexto/tokens por loop

| Papel no loop | Entrada | Saída |
|---|---|---|
| membro de team (revisor/scout) | briefing ≤1k + arquivos que abre | veredito **≤1–2k** |
| sintetizador | N vereditos destilados | decisão + próxima ação |
| **Stop-hook (command)** | — | **~0 tokens** (script, não LLM) |
| hook de verificação por prompt | contexto do check | **~10–20%** overhead |

> **Alavanca #1 de economia:** preferir **hook command (custo ~0)** a loop por LLM sempre que a
> checagem for scriptável. Loop caro só onde o julgamento exige modelo. (Detalhe de cache no
> [doc 08 §4](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md).)

---

## 6. Modelo/effort dentro de loops (estende a cascata do doc 08)

- **Membro de leitura/scout:** `haiku`. **Revisor com lente técnica estreita:** `sonnet`.
- **Sintetizador/juiz:** **`opus`** — o veredito é onde **não** se economiza (juiz que erra custa caro).
- **Implementador em L1:** `opus`.
- **Effort:** a cascata de 27/07 varia por papel — dentro do loop, **juiz/síntese e gates em
  `xhigh`** (nunca rebaixar), **implementador em `high`**, **revisor por checklist em `medium`**,
  **scout em `low`**. Escolha os dois (modelo e effort) **antes** de iniciar o loop.
- **NUNCA trocar model/effort no meio de um loop** (invalida 100% do cache).

---

## 7. Limites de iteração (trava anti-runaway)

- Todo loop declara **`max_iter`** + **degradação ao estourar**: estourou → **PARA e reporta**
  ao orquestrador/humano (nunca "tenta pra sempre").
- **3 fixes falhos no mesmo bug ⇒ trava de arquitetura** (skill `debugging-sistematico`).
- **Stop-hook:** obrigatório checar **`stop_hook_active`** + condição satisfazível — há bug real
  de loop infinito no Claude Code quando a condição nunca fecha. (skill `stop-hook-gate`.)

---

## 8. Gates determinísticos (o motor de parada de L1/L2)

O [`gate-deterministico`](skills/gate-deterministico/SKILL.md) traduz o DoD em comandos →
runId + artefato → PASS/FAIL binário. Dois níveis:
- **Manual (hoje):** o `qa-deterministico` roda o gate e reporta.
- **Hook (v3):** o mesmo checklist como **Stop-hook** (`exit 2` bloqueia, `exit 0` libera) — tira
  o "lembrar de verificar" do LLM. Recomendado para classes críticas de **qualquer** projeto
  (financeiro → [`qa-financeiro`](skills/qa-financeiro/SKILL.md), auth/segurança, migração →
  [`protocolo-ddl`](skills/protocolo-ddl/SKILL.md), release → [`release-checklist`](skills/release-checklist/SKILL.md)).

---

## 9. Métricas (o painel do `token-controller`)

Quatro números provam se o loop/team **paga**:
1. **Convergência:** iterações até PASS + **% de missões que estouram `max_iter`** (critério ruim ou problema de arquitetura).
2. **Custo do loop:** tokens/missão **com e sem** loop (OTel + `/usage`).
3. **Rendimento do team:** (bugs pegos pelo team − bugs pegos por revisor único) **por token gasto**.
4. **Qualidade do juiz:** taxa de **"falso done"** (aprovou, quebrou depois) — meta baixa, sustentada por gate que **executa**.

---

## 10. Templates de team topology (reusáveis, em [`templates/`](templates/))

Três moldes preenchíveis + o molde de loop:
- [`team-review-adversarial`](templates/team-review-adversarial.md) — N revisores × 1 lente → síntese.
- [`team-research-fanout`](templates/team-research-fanout.md) — M `scout`s por fonte → consolidação.
- [`team-design-tournament`](templates/team-design-tournament.md) — K propostas → escolha/merge.
- [`loop-spec`](templates/loop-spec.md) — declara `tipo (L0-L4) · critério · max_iter · budget ·
  degradação · model/effort` de qualquer loop.

---

## 11. Anti-patterns (recusar)

Loop **sem critério objetivo** · loop **sem teto** · **dois agentes escrevendo o mesmo arquivo em
paralelo** · **team conversacional aberto** (quem-fala-agora decidido por LLM) · **trocar
model/effort no meio do loop** · **Stop-hook sem `stop_hook_active`** · "agent team" para tarefa de
**escrita** · **medir economia sem baseline** antes/depois · sintetizador recebendo **raciocínio
bruto** em vez de veredito destilado.

---

## 12. Alinhamento com as skills existentes (o pente-fino do Léo)

Cada peça da v3 **encaixa** nas skills da v2 — nada duplica, tudo compõe:

| Skill v2 existente | Como os loops/teams a usam |
|---|---|
| [`handoff-destilado`](skills/handoff-destilado/SKILL.md) | **base** do fan-out/fan-in (§4); briefing na ida, veredito ≤1–2k na volta |
| [`token-economy`](skills/token-economy/SKILL.md) | budgets (§5), model/effort no loop (§6), disciplina de cache |
| [`gate-deterministico`](skills/gate-deterministico/SKILL.md) | **motor de parada** de L1/L2; vira Stop-hook (§8) |
| [`tdd`](skills/tdd/SKILL.md) | fecha L1 (teste falhando primeiro = critério objetivo do loop) |
| [`debugging-sistematico`](skills/debugging-sistematico/SKILL.md) | **É** o loop L3 (4 fases + trava de 3 fixes) |
| [`qa-financeiro`](skills/qa-financeiro/SKILL.md) | lente "correção financeira" em `team-review-adversarial`; checklist do Stop-hook em classe financeira |
| [`protocolo-ddl`](skills/protocolo-ddl/SKILL.md) | classe **migração** = single-threaded + PAUSA (§3); nunca vira team |
| [`release-checklist`](skills/release-checklist/SKILL.md) | smoke pós-deploy como gate L2 (Stop-hook de release) |
| [`docs-diataxis`](skills/docs-diataxis/SKILL.md) | o `documentador` registra o resultado do loop/team (quadrante how-to/referência) |
| [`ponytail`](skills/ponytail/) | antes de montar team, pergunta "precisa de loop/team?" (YAGNI — muitas tarefas são 1 passo) |

**Skills novas da v3** (3, versionadas): [`loop-controller`](skills/loop-controller/SKILL.md)
(ativação/teto/terminação), [`agent-team`](skills/agent-team/SKILL.md) (fan-out/lente/fan-in por
classe), [`stop-hook-gate`](skills/stop-hook-gate/SKILL.md) (gate como hook, com `stop_hook_active`).

---

## 13. Protocolo de adoção por projeto (escada segura)

Nada liga tudo de uma vez. Por projeto:
1. **Medir baseline** (2–3 missões — [doc 08 §3](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md)). Sem isso, não muda nada.
2. **Ligar L0/L1** (auto-revisão + evaluator-optimizer) — risco baixo, sem infra.
3. **Ligar L2 (Stop-hook)** numa classe crítica do projeto, com `stop_hook_active` + teto.
4. **Piloto de 1 team** na classe mais segura (revisão ou pesquisa), **isolado e medido**.
5. **Promover só o que os números pagarem** (métrica §9). Team que não bate revisor único por token, **não fica**.

---

## 14. Fontes

**Anthropic:** [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) ·
[Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) ·
[Claude Code — Hooks](https://code.claude.com/docs/en/hooks).
**Loops:** [Agentic Loops (Data Science Dojo, 2026)](https://datasciencedojo.com/blog/agentic-loops-explained-from-react-to-loop-engineering-2026-guide/) ·
[ReAct/Reflexion/ToT](https://servicesground.com/blog/agentic-reasoning-patterns/) ·
[AWS — Evaluator reflect-refine loop](https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-patterns/evaluator-reflect-refine-loop-patterns.html).
**Teams / single-vs-multi:** [Cognition — Don't Build Multi-Agents](https://cognition.com/blog/dont-build-multi-agents) ·
[Cognition — Multi-Agents Working](https://cognition.com/blog/multi-agents-working) ·
[AutoGen vs LangGraph](https://www.truefoundry.com/blog/autogen-vs-langgraph).
**Agent-as-judge:** [When AIs Judge AIs (arXiv 2508.02994)](https://arxiv.org/abs/2508.02994).
**Stop-hook / loop infinito:** [Stop hook — force completion](https://claudefa.st/blog/tools/hooks/stop-hook-task-enforcement) ·
[Claude Code Hooks 2026](https://www.morphllm.com/claude-code-hooks).

---

*v3 documentada em 2026-07-03. Só doc + skills + templates compartilháveis; nenhum projeto/`.claude`
externo tocado. Adoção por projeto sob go do Léo, começando por baseline (doc 08 §3).*
