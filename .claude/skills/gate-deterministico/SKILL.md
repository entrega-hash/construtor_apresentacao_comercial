---
name: gate-deterministico
description: >-
  Gate de qualidade determinístico — transforma o DoD em comandos executáveis com runId,
  artefato de evidência e veredito PASS/FAIL binário, sem opinião. Usar como último
  portão antes de declarar sprint/feature pronta, ou para montar hooks que bloqueiam
  conclusão. Gatilhos: gate, carimbo, DoD executável, PASS/FAIL, evidência, runId,
  "prova executada", hook de qualidade.
---

# Gate determinístico — veredito por evidência executada

Skill interna (origem: auditoria 07, gap "gate determinístico"). Fundamento: juiz que
**executa** o código alinha ~90% com avaliador humano; juiz que só lê o diff, 60–70%.
Logo: **nada de aprovar por leitura**.

## Protocolo
1. **Traduzir o DoD em tabela executável.** Cada item vira:
   `item → comando → critério objetivo de PASS (exit code / string esperada / artefato)`.
   Item que não é executável (ex.: "aceite de negócio", "ficou bonito") é marcado
   **MANUAL** e fica explicitamente FORA do carimbo.
2. **runId único** por execução: `YYYYMMDD-HHmm-<slug>`. Toda evidência vai para
   `<pasta-de-evidências>/<runId>/` (saída de teste, log, screenshot, build output).
3. **Executar tudo, sempre.** Não pule item "óbvio". Ordem: build → lint/type →
   unit → integration → E2E/smoke → checagens específicas do DoD.
4. **Veredito binário.** Qualquer FAIL ⇒ veredito geral FAIL. Sem "quase", sem "passa se".
   Teste intermitente = FAIL + anotação de flakiness (nunca re-rodar até passar e calar).
5. **Relatório**: tabela item × comando × resultado × artefato + lista MANUAL + donos
   dos FAILs.

## Como virar hook (onde o harness suportar)
O mesmo checklist pode rodar como **hook de conclusão de tarefa** (ex.: `TaskCompleted`):
script que executa os comandos e **retorna exit 2 para bloquear** a conclusão quando um
item falha (exit 0 libera). Assim o gate deixa de depender do LLM "lembrar" de verificar.
Recomendado para código financeiro/crítico. Manter o script versionado junto ao projeto
e SEM segredos.

## Anti-padrões (recusar)
Aprovar por leitura de diff · evidência "colada de memória" (sem runId) · re-execução
seletiva até passar · misturar no carimbo itens manuais de negócio.
