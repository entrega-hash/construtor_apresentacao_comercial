# Template — brain-entry (registro na memória viva)

> O molde do registro ao **fim de missão/loop/conversa** (skill [`memoria-viva`](../skills/memoria-viva/SKILL.md),
> doc [11](../11-MEMORIA-VIVA-PROJECT-BRAIN.md)). Destilado, datado (absoluto), sem segredo/log.
> Grave no arquivo certo do brain e **atualize o `INDEX.md`** (resumo de 1 linha + link).

## Decisão → `decisoes/DEC-NNN.md` (ou ADR)
```
# DEC-NNN — {{decisão em 1 frase}}   ·   {{2026-07-03}}
Contexto: {{o problema/forças — 2-3 linhas}}
Decisão:  {{o que foi decidido, afirmativo}}
Consequência: {{o que muda; o que vigiar}}
```

## Aprendizado → `aprendizados.md` (append)
```
- {{2026-07-03}} · {{tema}}: {{o que funcionou / o que quebrou e por quê}} → {{o que fazer da próxima}}
```

## Preferência do projeto → `preferencias.md` (o brain prevalece sobre o pacote)
```
- {{2026-07-03}} · {{ex.: orquestrador roda `opus` neste projeto (não fable)}}
- {{ex.: agente X desativado · convenção Y · teto de LLM = N · régua de PAUSA local}}
```

## Status → `status.md` (substitui o estado vivo)
```
Atual ({{2026-07-03}}): {{pronto: ... | falta: ... | pendência/risco: ...}}
```

## Entrada no índice → `INDEX.md`
```
- [{{título}}]({{caminho}}) — {{resumo de 1 linha}}   ({{2026-07-03}})
```

**Checklist:** destilado (conclusão, não caminho) ✅ · classificado (decisão/aprendizado/
preferência/status) ✅ · sem segredo/log/PII ✅ · sem duplicata (atualizou a nota existente?) ✅ ·
INDEX atualizado ✅ · data absoluta ✅.
