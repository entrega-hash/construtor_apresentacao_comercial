# Checklist de qualidade

O QA compara roteiro, copy, briefing e marca com o resultado por slide e no deck. O relatório guarda o teste, o resultado e a evidência. Use o checkpoint para decidir propostas e lacunas antes de gerar o deck inteiro.

## Antes de aprovar o roteiro

| Verificação | Resultado esperado |
|---|---|
| Insumos mínimos | Produto, entregáveis, regular e condição especial com pagamento, bio, três provas, público e identidade passam pelo [gate do framework](framework.md). |
| Escopo e ordem | O pitch principal tem seis blocos em ordem. Cada oferta alternativa vem depois de F03 e tem escopo e preço próprios. |
| Roteiro e copy | Objetivo por slide, código disponível para geração, variante válida, fatos referenciados, campos dentro da ficha e pactos registrados nas notas. |
| Números | Origem e cálculo para cada fato quantitativo. Preços e parcelas correspondem à versão da oferta. Desconto e totais conferidos na mesma base. |
| Propostas e faltas | Rótulos em método ou ancoragem propostos e placeholders visíveis para ativos em falta. Relatório indica o que depende do operador e o slide afetado. |
| Marca | Brand Board com amostras E02, P02 e F03. Inferências, fontes substitutas e grafismos propostos aparecem para revisão. |
| Autorização | Operador aprova storyboard, copy e Brand Board da versão que seguirá para direção de arte e geração do deck. |

Faixas de slides, tempo projetado e razão 3,5×–6× entre total ancorado e preço de tabela são referências para revisão. Dados de oferta incoerentes, falta de insumo mínimo e prova fabricada exigem correção antes da aprovação.

## Por slide renderizado

| Verificação | Método e critério |
|---|---|
| Conteúdo no modo híbrido | Comparar texto do DOM com a copy aprovada. Checar rótulos, acentos, cifras e unidades. |
| Texto no Modo B | Fazer leitura do PNG e comparar integralmente com a copy. Em qualquer divergência, usar modo híbrido. |
| Layout | Conferir área segura, cortes e transbordo por medidas do DOM. Checar tamanho mínimo definido pelo template e fonte efetivamente carregada. |
| Contraste | Medir o texto contra o fundo sob a caixa. Exigir ao menos 4,5:1 para corpo e 3:1 para títulos, conforme o PRD. |
| Preços e cálculos | Revalidar origem, versão, moeda, total, entradas, parcelas e descontos. Revalidar a natureza hipotética ou projetada quando for o caso. |
| Marca | Conferir cores aprovadas, fontes, versão de logo, tamanho, área de proteção e usos proibidos. Comparar visualmente com o Brand Board. |
| Imagens | Comprovar origem de pessoas, prints, marcas e provas. Confirmar que as peças pertencem à empresa ou foram produzidas para a oferta atual. Verificar nitidez, artefatos, texto espúrio, recortes e adequação ao brief. |
| Função no pitch | Conferir que o slide cumpre seu objetivo, guia o olhar para a ideia principal e funciona na posição relativa aos vizinhos. |

Corrija o slide e reexecute os testes afetados. Registre até três tentativas conforme o PRD. Se o problema persistir, mantenha `pending`, motivo e próxima ação. Cada imagem do PDF final precisa ter QA aprovado; resolva itens que impedem a exportação da sequência completa.

## No deck e na exportação

- Confira a ordem de páginas, os seis blocos, a posição de cada alternativa, o tempo planejado e a presença de notas e pactos. Procure oscilações de hierarquia, paleta, legibilidade e acabamento entre slides vizinhos.
- Cruze nomes, oferta, escopos, números e garantias repetidos. Se um slide foi regenerado, revalide os elementos relacionados antes de montar o PDF.
- Verifique um slide por página em 16:9, 4K na versão alta e 1080p na leve, PNGs individuais, roteiro do closer, Relatório de Pendências, Brand Kit e Deck JSON. A ordem e o conteúdo visível do PDF leve devem coincidir com a versão alta.
- Avalie de 1 a 5 aderência ao framework, autoridade, clareza do GAP, lógica do método, desejo pelo produto, ancoragem, fechamento, fidelidade à marca, qualidade visual, consistência e legibilidade. A meta de calibração é média ≥ 4,5. Erros de texto, preço, prova e marca seguem os testes próprios.

[PRD Técnico, §§ 9–10 e 15](../docs/PRD-Tecnico.md) · [PRD Estrutural, § 14](../docs/PRD-Estrutural.md)
