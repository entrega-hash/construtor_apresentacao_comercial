# 11 — Memória viva & Brain por projeto (multiuso) — v3.1

> 🟢 **Fecha a ponta solta apontada pelo Léo (2026-07-03): memória viva por projeto.** Genérico e
> agnóstico. O pacote **já lê** o brain (Protocolo do Brain em todo agente); este doc formaliza o
> **lado da escrita** — registrar ao fim de cada missão/loop/conversa — + a **estrutura semântica**
> do brain + as **preferências mutáveis** do projeto + os **guardrails** e a **performance**.
> Rege a skill [`memoria-viva`](skills/memoria-viva/SKILL.md); artefato em [`templates/brain-entry.md`](templates/brain-entry.md).

## 0. Princípio

**Cada projeto é único e tem seu próprio brain — memória viva que aprende com o uso.** O sistema de
agentes **lê** o brain antes de agir e **escreve** no brain ao terminar. Sem a escrita, o projeto
"esquece" a cada sessão (perda de contexto). Com ela, o orquestrador melhora a cada missão.

> ⚠️ O brain de que este doc fala é o **do projeto onde o pacote foi instalado** (nos
> `{{BRAIN_PATHS}}` daquele projeto) — **não** este repositório mega-brain.

## 1. O ciclo (ler → agir → registrar)

```
  LER (início)         AGIR (missão/loop/team)        REGISTRAR (fim)
  brain relevante  ─►   semantic-briefing → plano  ─►  decisão? aprendizado?
  (scout/haiku;         → delega → gates → DoD         preferência mudou? status?
   INDEX, não tudo)                                     → grava entrada destilada
        ▲                                                        │
        └──────────────────── memória viva ─────────────────────┘
```
- **Ler:** no início, leia o **INDEX** do brain + só as notas relevantes (não o brain inteiro —
  performance; use o `scout` em haiku). Já coberto pelo **Protocolo do Brain** de cada agente.
- **Registrar:** ao **fim de cada missão, loop que convergiu, ou conversa relevante** com o
  orquestrador. É o que faltava — agora é obrigatório (skill `memoria-viva`).

## 2. Estrutura semântica do project-brain (canônica, mínima)

Dentro dos `{{BRAIN_PATHS}}` do projeto (respeitando o que já existir):

| Arquivo/pasta | O que guarda | Quem escreve |
|---|---|---|
| `INDEX.md` | índice + **resumo de 1 linha** por nota (a porta de entrada; performance) | documentador / orquestrador |
| `decisoes/` (DEC-*/ADR) | decisões que **não se reabrem** (contexto → decisão → consequência) | documentador (`docs-diataxis`) |
| `preferencias.md` | **preferências mutáveis do projeto** (ver §3) | orquestrador |
| `aprendizados.md` | armadilhas, gotchas, "o que funcionou / o que quebrou" | quem viveu + documentador |
| `status.md` | estado atual vivo (o que está pronto, o que falta) | orquestrador |
| `missoes/` (opcional) | resumo destilado do mission-brief + resultado, por missão | orquestrador |

> Se o projeto já tem brain próprio (ex.: `prd/`, `backlog/`, `status-sprints/`), **use-o** — só
> garanta que existam o **INDEX**, um lugar de **preferências** e um de **aprendizados**.

## 3. Preferências mutáveis — a memória que muda o próprio sistema

O Léo destacou: *"podemos mudar o orquestrador, uma preferência ou um agente enquanto o sistema
atua sobre um projeto."* Esse é o papel do **`preferencias.md`**: registra overrides **daquele
projeto**, e **o brain do projeto prevalece sobre o pacote**. Exemplos:
- "Neste projeto o `engenheiro-plataforma` roda **opus** (não sonnet), porque a infra aqui é
  crítica." → ganha do frontmatter (a régua do [doc 08](08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) é
  o padrão; o brain do projeto é o override).
- "Agente X desativado; agente Y é o dono de Z."
- "Convenção: PRs em português; não usar a skill W; teto de LLM = N."
- "Régua de PAUSA local: pode rodar migração aditiva sozinho; destrutiva sempre pergunta."

> **Regra:** o orquestrador **lê `preferencias.md` no início** (Protocolo do Brain) e **respeita**.
> Mudou uma preferência no meio do projeto? **Registre lá** — não fica só na conversa (senão some).

## 4. O que registrar × o que NUNCA registrar

**Registrar** (destilado, datado com data absoluta, linkado no INDEX): decisão tomada · aprendizado/
gotcha · preferência nova/alterada · mudança de status · pendência aberta · por que uma escolha foi
feita (não só o quê).

**NUNCA registrar:** segredo/credencial/token/PII · log bruto ou dump de arquivo · raciocínio
verboso (grave a **conclusão**, não o caminho) · duplicata do que já está no brain (atualize a nota
existente) · "lixo" de processo (o que não ajuda a próxima missão).

## 5. Performance (o brain não pode virar peso)

- **INDEX + resumos de 1 linha:** leia o índice primeiro; abra só a nota relevante. Nunca "reler o
  brain inteiro" (casa com [`token-economy`](skills/token-economy/SKILL.md) e o briefing destilado).
- **Entrada destilada:** cada registro é curto (o essencial), no formato [`brain-entry`](templates/brain-entry.md).
- **Consolidar, não empilhar:** aprendizado repetido vira uma nota melhor, não dez notas soltas.
- **Leitura barata:** delegue a varredura do brain ao `scout` (haiku).

## 6. Quem faz o quê

| Papel | No brain |
|---|---|
| **orquestrador** | lê INDEX + preferências no início; **registra** decisão/status/preferência ao fim de cada missão/loop/conversa; respeita `preferencias.md` |
| **documentador** | dono operacional: mantém INDEX + resumos, escreve ADR/aprendizado por `docs-diataxis`, evita duplicata |
| **scout** | leitura barata do brain (haiku) — traz o recorte relevante, não o todo |
| **token-controller** | vigia o custo de ler/escrever o brain; sinaliza se o INDEX/resumos não estão sendo usados |
| **demais agentes** | leem a nota do seu módulo (Protocolo do Brain); devolvem aprendizado destilado no retorno (`handoff-destilado`) |

## 7. Adoção por projeto

O prompt de instalação ([`GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md`](GUIA-INSTALACAO-PROMPT-AUTOLOCALIZACAO.md))
**já cria um brain** ao instalar — mantenha. Garanta que ele tenha **INDEX + preferências +
aprendizados**. Daí em diante o ciclo do §1 roda sozinho: ler no início, registrar no fim. Sem
segredo no brain (§4). É a memória viva que faz cada projeto ficar melhor a cada missão.

---

*v3.1 — 2026-07-03. Só doc + skill + template + amarrações no pacote; nenhum projeto/`.claude`
externo tocado. Formaliza a escrita do brain (a leitura já existia).*
