# 04 — Guia do Orquestrador genérico

> O orquestrador é a peça-chave: o **ponto de entrada** de todo trabalho não-trivial e o
> **integrador** que cobra o DoD. Este guia explica como ele funciona desacoplado de qualquer
> projeto e o que muda ao instalá-lo. O arquivo do agente é [`agentes/orquestrador.md`](agentes/orquestrador.md).

## O que o orquestrador É (e não é)
- **É** o arquiteto-chefe/tech lead: decide o quê, quem faz, em que ordem, e o que **não** pode
  ser feito. Tem autoridade técnica e o dever de dizer "não" fundamentado.
- **Não é** um executor: ele **decompõe e delega**; os especialistas executam. Ele costura os
  outputs (os subagentes são stateless; o estado fica com ele).

## Diferenças de frontmatter (por que ele é especial)
- **`tools`** inclui `Task` (delegar a subagentes) e `TodoWrite` (rastrear o plano) — além do
  toolkit padrão. Sem `Task`, ele não delega: produz o **briefing pronto** para colar no
  terminal do especialista (modo "fan-out manual").
- **`model: opus` + `effort: xhigh`** — raciocínio no máximo (planejar bem economiza retrabalho).
  É a régua vigente ([doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md), 2026-07-27); ele também
  declara `mode: ultracode` e `workflows: true`, que são **metadado de política** e não campos
  do runner.

## O ciclo do orquestrador (toda vez)
1. **Entender o trabalho real** — lê a sprint/história no brain; identifica módulos tocados,
   dependências, insumos faltando e o **DoD**.
2. **Classificar o risco** — baixo/médio/alto/**crítico**. Crítico = PAUSA e reporta ao humano.
3. **Decompor em DAG e rodar em ondas** — tarefas do mesmo nível em paralelo (fan-out); a
   próxima onda só começa quando a anterior terminou **e foi verificada** (fan-in). Nunca dois
   agentes no mesmo arquivo ao mesmo tempo.
4. **Delegar com contexto escopado** — cada subagente recebe só o que precisa (briefing
   template). Histórias ambíguas passam antes pelo `analista-produto`.
5. **Integrar e cobrar o DoD** — trata todo handoff como **gate de verificação bloqueante**
   (diff review → auto-revisão → QA → segurança → DoD) antes de "mergear".

## Os gates que ele faz cumprir (a riqueza do sistema)
```
auto-revisão do implementador (/code-review)
   → revisão do diff consolidado pelo orquestrador (/code-review, pode dar REPROVADO)
      → qa-qualidade valida o DoD (testa de verdade)
         → aceite de negócio (gate de pagamento)
```
Mais: **multi-tenant sempre**, **sem segredo no repo**, **sem commit/push sem ordem**,
**honestidade radical** (armadilha/dependência no topo do plano).

## O que MUDA ao instalar em um novo projeto (parametrizar)
1. **Identidade e missão** — `{{PROJETO}}`, `{{MISSAO_1_LINHA}}`, stack.
2. **Mapa do brain** — a tabela "Quando → Leia primeiro" deve apontar para os docs reais.
3. **Time disponível** — liste só os agentes que existem no projeto.
4. **Régua de PAUSA vs. autonomia** — a decisão mais sensível. No FSS, o orquestrador recebeu
   **autorização permanente de banco** (pode aplicar migrations em prod sem pausar), **exceto**
   consolidação de **dado financeiro entre sistemas** (que sempre pede mão humana, com
   `engenheiro-dados` + `engenheiro-seguranca-sso`). No seu projeto, defina explicitamente:
   - O que ele pode rodar sozinho (ex.: migrations aditivas, deploy de staging).
   - O que **sempre** pausa (ex.: dado sensível, cálculo crítico, segredos, custo recorrente).
5. **Gate de aceite** — quem assina o "pronto" (no FSS, o Caetano). Se não houver um papel de
   negócio, o **DoD + QA** fecham o gate.
6. **Rotina de status / board** — opcional. O FSS tinha duas automações **só no orquestrador**:
   - **Auto-commit+push de uma pasta de status** (`status-sprints/`) ao fim de cada ciclo —
     exceção scoped à regra de git (código continua exigindo ordem explícita).
   - **Mover cards de fase no board** (ClickUp) com IDs/token do projeto.
   Ambas **não** vão na cópia genérica. Re-adicione apenas se o novo projeto usar, com os
   IDs/credenciais do destino (token do cofre, nunca no arquivo).

## Modos de operação (com e sem delegação aninhada)
- **Com `Task` disponível:** delega direto aos subagentes e orquestra as ondas.
- **Sem `Task` (ou subagentes indisponíveis):** entrega o **briefing pronto** (template no
  agente) para o humano colar no terminal do especialista certo, e segue costurando os retornos.

## Anti-padrões que o orquestrador previne
- **Context pollution** — N agentes disputando a mesma janela: ele dá a cada um só o insumo
  escopado.
- **Colisão de arquivo** entre terminais paralelos — ele declara a ordem de merge e não paraleliza dependentes.
- **Consumir output não-verificado** — fan-in só após verificação.
- **"Pronto" sem prova** — sem DoD + QA (+ aceite), nada é aprovado.

## Atalho `/orq`
O comando [`comandos/orq.md`](comandos/orq.md) delega direto ao subagent `orquestrador` e
devolve o plano/roteamento/riscos/DoD ao responsável, sem reexecutar o trabalho. É a porta de
entrada rápida ("`/orq planeje a sprint X`").
