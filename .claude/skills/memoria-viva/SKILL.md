---
name: memoria-viva
description: >-
  Manter a memória viva de um projeto — ler o brain no início e REGISTRAR ao final de cada missão,
  loop que convergiu ou conversa relevante (decisão, aprendizado, preferência mudada, status), de
  forma destilada, semântica e sem lixo/segredo. Usar ao fechar qualquer trabalho, ao mudar uma
  preferência do projeto, ou ao perceber um aprendizado/gotcha. Gatilhos: registrar no brain,
  memória viva, aprendizado, decisão, preferência do projeto, "anota isso no brain", fim de missão,
  atualizar status, não esquecer.
---

# Memória viva — ler o brain, registrar ao fim (sem perder contexto)

Skill interna (v3.1). Referência: doc [11](../../11-MEMORIA-VIVA-PROJECT-BRAIN.md). Sem a escrita,
o projeto esquece a cada sessão. **Ler é o começo; registrar é o que faltava.** O brain aqui é o
**do projeto instalado** (seus `{{BRAIN_PATHS}}`), nunca segredo, nunca log bruto.

## Ler (início) — barato
Leia o **INDEX** do brain + as notas relevantes (não o brain inteiro — performance). Inclui
**`preferencias.md`** (overrides do projeto). Delegue a varredura ao `scout` (haiku/low).
**O brain do projeto prevalece** sobre o pacote e sobre a memória.

## Registrar (fim) — obrigatório ao fechar missão/loop/conversa
Pergunte, e grave só o que responder "sim" (formato [`brain-entry`](../../templates/brain-entry.md)):
- **Decisão** tomada que não se reabre? → `decisoes/` (contexto → decisão → consequência).
- **Aprendizado/gotcha** (o que funcionou, o que quebrou)? → `aprendizados.md`.
- **Preferência** nova/alterada (modelo do orquestrador, agente ativo, convenção, teto)? →
  `preferencias.md` (senão some na conversa — o Léo pediu isso explicitamente).
- **Status** mudou (pronto/faltando/pendência)? → `status.md`.
- Atualize o **INDEX** (resumo de 1 linha + link). Data **absoluta** (2026-07-03), não "hoje".

## Como registrar (qualidade)
- **Destilado:** a conclusão, não o caminho. Curto. Linkado.
- **Consolidar, não empilhar:** já existe nota do tema? **Atualize-a**, não crie duplicata.
- **Semântico:** classifique (decisão/aprendizado/preferência/status) — o leitor futuro acha rápido.
- **Por quê, não só o quê:** registre a razão da escolha (é o que ajuda a próxima missão).

## NUNCA registrar
Segredo/credencial/token/PII · log bruto ou dump de arquivo · raciocínio verboso · duplicata ·
"lixo" de processo que não ajuda a próxima missão.

## Papéis
Orquestrador registra decisão/status/preferência; **documentador** é o dono operacional (INDEX +
resumos + ADR via `docs-diataxis`); `scout` lê barato; `token-controller` vigia o custo. Os demais
devolvem o aprendizado no retorno destilado (`handoff-destilado`), que vira entrada de brain.

## Anti-padrões (recusar)
Fechar missão sem registrar (contexto perdido) · reler o brain inteiro (desperdício) · gravar
segredo/log/PII · empilhar duplicata · mudar preferência só na conversa (some) · registro verboso.
