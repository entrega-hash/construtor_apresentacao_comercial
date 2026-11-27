# 09 — Protocolo de handoff, orçamentos de contexto e gates determinísticos

> 🟢 **Implementação (2026-07-02) da F2/F3 do [plano aprovado (doc 06)](06-PLANO-FABLE5-PERFORMANCE-TOKENS.md)
> em nível de pacote** (templates/skills/docs — nenhum projeto tocado). Os contratos daqui
> estão embutidos no `orquestrador.md` (template de briefing + retorno) e nas skills
> `handoff-destilado`, `token-economy` e `gate-deterministico`.
>
> 🔗 **v3:** o handoff destilado é a **base do fan-out/fan-in dos agent teams** e os gates viram
> **Stop-hook (loop L2)** — ver [doc 10](10-LOOPS-E-AGENT-TEAMS.md) (skills `agent-team`,
> `stop-hook-gate`, `loop-controller`).

## 1. Handoff destilado (o contrato de ida e volta)

Subagentes são **stateless**; o orquestrador mantém o estado e costura os outputs. Todo
handoff segue a skill [`handoff-destilado`](skills/handoff-destilado/SKILL.md):

- **IDA (briefing ≤ ~1k tokens):** tarefa em 1 frase + escopo fechado (entra/não entra) +
  **referências cirúrgicas** (`arquivo:linha`, nota específica do brain — nunca "leia
  tudo") + NÃO-tocar + critério de pronto + formato do retorno.
- **VOLTA (retorno ≤ 1–2k tokens):** resultado direto · arquivos · **evidência**
  (referência ao artefato, não dump) · pendências · decisões tomadas no caminho.
  **Proibido:** raciocínio bruto, dump de arquivo, log inteiro colado.
- **Alimenta a memória viva:** o campo "aprendizado/decisão" do retorno destilado é o que o
  orquestrador/documentador gravam no brain ao fim (doc [11](11-MEMORIA-VIVA-PROJECT-BRAIN.md)).
- Briefing vago → o subagente **devolve pedindo escopo**, não adivinha.
- O briefing declara os arquivos de cada tarefa da onda — é o **mapa de colisão** do
  paralelismo (duas tarefas da mesma onda nunca tocam o mesmo arquivo).

## 2. Orçamentos de contexto (context budgets, por papel)

| Papel | Entrada (o que recebe) | Saída (o que devolve) |
|---|---|---|
| scout | pergunta + raízes de busca | ≤ 1–2k tokens (achados + `arquivo:linha`) |
| especialista implementador | briefing ≤1k + arquivos que ELE abre | retorno destilado ≤ 1–2k |
| qa-qualidade / qa-deterministico | diff + DoD + como testar | veredito + matriz/tabela + evidência |
| documentador | retorno destilado dos implementadores | doc + índices atualizados |
| orquestrador | estado integral da missão (só ele) | plano/decisões + integração |

Complementos de economia (skill [`token-economy`](skills/token-economy/SKILL.md)):
procedimento repetido vira **skill** (dormente ≈ dezenas de tokens), não parágrafo de
`agent.md`; memória por agente (campo `memory:`, opcional no template) evita releitura
integral do brain; disciplina de cache no [doc 08 §4](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md).

## 3. Gates determinísticos (o DoD que executa)

Cadeia de gates da frota (inalterada) + o carimbo executável novo:

```
implementador → /code-review no próprio diff
   → orquestrador → /code-review no diff consolidado (REPROVADO? volta)
      → qa-qualidade → desenha a matriz e explora bordas
         → qa-deterministico 🆕 → DoD vira comandos + runId + artefato → PASS/FAIL binário
            → aceite de negócio (humano — fora do carimbo)
```

- Protocolo completo na skill [`gate-deterministico`](skills/gate-deterministico/SKILL.md):
  cada item do DoD vira `comando + critério objetivo`; evidência em
  `evidencias/<runId>/`; FAIL em um item = FAIL geral; item humano = `MANUAL`, nunca
  carimbado pelo agente.
- **Hooks (onde o harness suportar):** o mesmo checklist roda como hook de conclusão
  (`TaskCompleted`): exit 0 libera, **exit 2 bloqueia** — o gate deixa de depender do LLM
  "lembrar". Recomendado para código financeiro/crítico. Script versionado, sem segredo.
- Fundamento: juiz que **executa** alinha ~90% com humano; que só lê o diff, 60–70%
  (Agent-as-a-Judge, arXiv 2508.02994 — via doc 06).

## 4. Paralelismo e artefatos (F3, documentado p/ adoção)
- **Ondas (DAG):** fan-out de tarefas independentes; a onda seguinte só entra após a
  anterior **verificada** (fan-in) — já era regra do orquestrador.
- **Worktree por tarefa/PR** quando houver mutação paralela de arquivos; o **diff é o
  handoff**, não a conversa (auto-commit/draft PR onde o projeto permitir).
- Agent teams / revisão multi-lente: **experimental** — piloto isolado, nunca em produção
  financeira (risco 6 do doc 06).

## 5. Cobertura dos gaps da auditoria 07 → onde cada um foi parar

| Gap (doc 07) | Coberto por |
|---|---|
| QA financeiro | skill [`qa-financeiro`](skills/qa-financeiro/SKILL.md) (qa-qualidade, qa-deterministico, backend, dados) |
| TDD / gate determinístico | skills [`tdd`](skills/tdd/SKILL.md) + [`gate-deterministico`](skills/gate-deterministico/SKILL.md) + agente **qa-deterministico** 🆕 |
| Debugging sistemático | skill [`debugging-sistematico`](skills/debugging-sistematico/SKILL.md) (backend, qa) |
| Documentação / Diátaxis | skill [`docs-diataxis`](skills/docs-diataxis/SKILL.md) + agente **documentador** 🆕 |
| Protocolo DDL/migração | skill [`protocolo-ddl`](skills/protocolo-ddl/SKILL.md) (engenheiro-dados) |
| Release/deploy | skill [`release-checklist`](skills/release-checklist/SKILL.md) (engenheiro-plataforma) |
| Economia de tokens / context engineering | skill [`token-economy`](skills/token-economy/SKILL.md) + agente **token-controller** 🆕 + [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) |
| Handoff entre agentes | skill [`handoff-destilado`](skills/handoff-destilado/SKILL.md) + contratos no `orquestrador.md` (§1–2 deste doc) |
| Scout (leitura barata) | agente **scout** 🆕 (haiku — ganho é roteamento, não skill) |
| Planejamento (brainstorming/writing-plans) | ⭐ segue **candidata externa** (superpowers) — orquestrador já cobre parcialmente com `ponytail` + briefing; adotar sob eval do `skill-creator` |

> As **candidatas externas** do doc 07 (superpowers, context-engineering-kit, diataxis do
> pfeff etc.) **continuam não instaladas** — as skills acima são **nossas**, escritas
> conforme a régua (doc 07 §1), inspiradas nos padrões pesquisados sem copiar conteúdo
> licenciado. Regra de ouro mantida: candidata externa só entra após eval do `skill-creator`.
