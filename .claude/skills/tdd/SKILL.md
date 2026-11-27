---
name: tdd
description: >-
  Disciplina de test-driven development e verificação antes de concluir — escrever o
  teste que falha ANTES do código e nunca declarar "pronto" sem evidência de execução.
  Usar ao implementar motor de domínio, regra de negócio, fix de bug, ou quando o DoD
  exige testes. Gatilhos: TDD, "escreve o teste primeiro", red-green-refactor, "testes
  verdes", cobertura, "prova que funciona", fix de bug.
---

# TDD + verificação antes de concluir

Skill interna (origem: auditoria 07, gap "TDD/verification-before-completion" —
padrão adaptado da prática consolidada da comunidade, ex.: obra/superpowers).

## O ciclo (red → green → refactor)
1. **RED:** escreva o teste que expressa o comportamento desejado e **rode-o para vê-lo
   FALHAR**. Teste que nunca falhou não prova nada — se passou de primeira, o teste está
   errado ou o comportamento já existia.
2. **GREEN:** escreva o **mínimo** de código para o teste passar. Nada além.
3. **REFACTOR:** limpe com os testes verdes como rede. Rode tudo de novo.

## Para fix de bug (obrigatório)
- Primeiro **reproduza o bug num teste que falha** (prova que você entendeu a causa).
- Depois corrija. O teste vira a regressão permanente.
- Fix sem teste de reprodução = fix não verificado.

## Verificação antes de concluir ("testes verdes ≠ funciona")
Antes de declarar pronto, exiba **evidência de execução**, não intenção:
- [ ] Saída real da suíte (contagem passa/falha) — não "os testes devem passar".
- [ ] O caminho feliz rodado de verdade (via `verify`/`run` quando disponível).
- [ ] Os casos de borda do DoD cobertos por teste nomeado (aponte qual teste cobre qual item).
- [ ] Se algo NÃO foi verificado, **diga explicitamente** o que faltou e por quê.

## Anti-padrões (recusar)
Escrever teste depois só para "constar" · afrouxar assert até passar · `skip` silencioso ·
mockar a própria regra sob teste · declarar pronto com suite quebrada "em coisa não
relacionada" (investigue: é do seu diff?).
