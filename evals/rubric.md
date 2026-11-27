# Rubrica de calibração

Abra o PDF de referência e a apresentação gerada lado a lado. Use o roteiro, o Brand Board e os insumos autorizados para conferir fatos, ativos e valores. Compare cada slide gerado à sua função no pitch e registre os ajustes solicitados.

Avalie cada critério de 1 a 5. Dê **1** quando falha no requisito, **2** quando exige revisão ampla, **3** quando é utilizável após ajustes, **4** quando precisa de ajustes pontuais e **5** quando está pronto para uso no nível da referência.

| Campo | O que avaliar |
|---|---|
| `framework` | Presença e encadeamento dos seis blocos do pitch |
| `autoridade` | Credenciais concretas, atribuição correta e provas pertinentes |
| `gap` | Clareza da situação atual, do cenário desejado e do custo de adiar |
| `metodo` | Lógica do mecanismo e relação com os problemas do público |
| `produto` | Benefícios, materialidade e ligação dos entregáveis com o método |
| `ancoragem` | Valor percebido antes do preço e coerência dos valores com as fontes |
| `fechamento` | Preços, pagamento, justificativa e pactos do closer |
| `marca` | Logo, cores, tipografia e tratamento de ativos conforme o Brand Board |
| `qualidadeVisual` | Hierarquia, composição e acabamento |
| `consistencia` | Continuidade visual e editorial no conjunto |
| `legibilidade` | Facilidade de leitura em projeção |

Registre `semEdicao` e `semRegeneracao` como quantidades de slides do pacote original. Em `erros`, conte ocorrências de texto, preço, provas e marca. Copie o digest do PDF gerado no relatório para vincular o julgamento à versão avaliada.

```json
{
  "avaliador": "",
  "digest": "",
  "notas": {
    "framework": null, "autoridade": null, "gap": null, "metodo": null,
    "produto": null, "ancoragem": null, "fechamento": null, "marca": null,
    "qualidadeVisual": null, "consistencia": null, "legibilidade": null
  },
  "semEdicao": null,
  "semRegeneracao": null,
  "erros": { "texto": null, "preco": null, "provas": null, "marca": null }
}
```

Salve os julgamentos em `casos/avaliacoes/` e indique cada arquivo no manifesto. Execute `pnpm engine eval --corpus evals/golden.json --out evals/runs/<rodada>`. Uma versão nova do PDF exige um julgamento vinculado ao digest novo. O relatório distingue casos avaliados, pacotes pendentes e referências ausentes.

O catálogo local da Fase 1 traz a classificação dos cinco decks originais. Para pontuar uma reconstrução, gere um pacote próprio a partir de um caso estruturado. O PDF de referência serve de comparação visual durante a revisão.
