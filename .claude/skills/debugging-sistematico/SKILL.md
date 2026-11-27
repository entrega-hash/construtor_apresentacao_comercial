---
name: debugging-sistematico
description: >-
  Protocolo de debugging por causa-raiz em 4 fases — reproduzir, isolar, diagnosticar,
  corrigir com regressão — uma hipótese por vez. Usar quando um bug não cai no primeiro
  fix, quando o comportamento é intermitente, ou antes de "tentar outra coisa" pela
  terceira vez. Gatilhos: bug, debugar, causa-raiz, intermitente, flaky, "não
  reproduz", "tentei de tudo", regressão misteriosa.
---

# Debugging sistemático — causa-raiz em 4 fases

Skill interna (origem: auditoria 07, gap "systematic-debugging" — padrão adaptado da
prática consolidada da comunidade, ex.: obra/superpowers). Regra-mãe: **entender ANTES
de mexer** — fix sem causa-raiz é aposta.

## Fase 1 — Reproduzir (sem isso, pare)
- Monte a **menor reprodução determinística** possível (teste, script, curl).
- Não reproduz? Colete evidência (logs, input real, estado) até reproduzir. **Não** aplique
  fix em bug que você não consegue ver falhar.

## Fase 2 — Isolar
- Corte o espaço pela metade a cada passo (bissecção: por commit `git bisect`, por camada
  front/back/banco, por dado).
- **Uma hipótese por vez**, com predição explícita: "se a causa é X, então ao fazer Y
  veremos Z". Teste. Registrou o resultado → próxima.
- Leia a mensagem de erro **inteira** (e a causa aninhada). O óbvio primeiro: versão,
  cache, env, timezone, async não-aguardado.

## Fase 3 — Diagnosticar (causa-raiz, não sintoma)
- Pergunte "por quê" até chegar à causa que, corrigida, **impede a classe inteira** do bug
  (5 whys informal).
- Explique a causa em 2 frases. Se não consegue explicar, você ainda não achou.

## Fase 4 — Corrigir com regressão
- Escreva o **teste que falha** com a causa (skill `tdd`), aplique o fix mínimo, verde,
  rode a suíte inteira.
- Documente no output: causa-raiz · por que o fix resolve a classe · risco residual.

## Trava de arquitetura (regra dura)
**3 fixes falhos no mesmo bug ⇒ PARE.** O problema provavelmente é de desenho, não de
código. Escale ao orquestrador/arquiteto com o histórico de hipóteses testadas — não
tente o 4º remendo.

## Anti-padrões (recusar)
Mudar 3 coisas de uma vez · "funcionou não sei por quê" (não fechou: explique) · silenciar
o erro (`catch` mudo, `skip`) · fix que só move o sintoma de lugar.
