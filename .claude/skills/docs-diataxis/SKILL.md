---
name: docs-diataxis
description: >-
  Escrever documentação técnica pelo framework Diátaxis — escolher o quadrante certo
  (tutorial × how-to × referência × explicação) antes de escrever, sem misturar, com doc
  viva e ADRs curtos. Usar ao criar/atualizar README, ADR, changelog, runbook, doc de
  módulo ou nota de brain. Gatilhos: documentar, README, ADR, runbook, changelog,
  "escreve a doc", doc do módulo, onboarding.
---

# Docs por Diátaxis — estrutura antes de estilo

Skill interna (origem: auditoria 07, gap "documentação/Diátaxis"). O framework
[Diátaxis](https://diataxis.fr) organiza TODA doc técnica em 4 quadrantes por **para que
o leitor veio**. Escolher errado é o defeito nº 1 de doc.

## Os 4 quadrantes (escolha UM antes de escrever)
| Quadrante | Leitor quer… | Forma | Exemplo |
|---|---|---|---|
| **Tutorial** | aprender fazendo (1ª vez) | passos que SEMPRE funcionam, do zero ao resultado | "seu primeiro deploy" |
| **How-to** | resolver UMA tarefa (já sabe o básico) | receita direta, pré-requisitos claros | "como adicionar um tenant" |
| **Referência** | consultar um fato | tabela/lista seca, completa, sem prosa | envs, rotas, comandos |
| **Explicação** | entender o porquê | prosa, contexto, trade-offs | "por que RLS por tenant" |

**Não misture.** Tutorial que explica teoria perde o iniciante; referência com narrativa
esconde o fato. Se o material pede dois quadrantes → **dois docs** (ou duas seções
claramente separadas) com links cruzados.

## Regras de doc viva
1. **Leia o código/diff antes de afirmar** — doc nunca descreve intenção, descreve o que é.
   Divergência código×doc → reporte ao dono, não "harmonize" inventando.
2. **Atualize o índice** que aponta pro doc (README/mapa) na mesma mudança.
3. **Datas absolutas** (2026-07-02, nunca "recentemente"); sem segredo; caminhos como
   `arquivo:linha` quando ajudarem.
4. Procure doc existente **antes** de criar (Grep) — atualizar > duplicar.

## ADR (decisão de arquitetura) — 1 página
```
# ADR-NNN — [decisão em uma frase]
Data · Status (proposto/aceito/substituído por ADR-MMM)
## Contexto  [o problema e as forças em jogo — 3-6 linhas]
## Decisão   [o que foi decidido, afirmativo]
## Consequências  [o que fica melhor, o que fica pior, o que vigiar]
```

## Anti-padrões (recusar)
Doc "geral" que tenta ser os 4 quadrantes · changelog vago ("melhorias e correções") ·
documentar código que você não leu · nota nova quando a antiga era só atualizar.
