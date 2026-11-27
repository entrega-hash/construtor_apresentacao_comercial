# Templates de slide

Componentes React renderizados no servidor para os **45 arquétipos comerciais** da biblioteca. E02, P02 e F03 têm componentes próprios. Os outros códigos usam composições compartilhadas de capa, prova, galeria, comparação, grade, fluxo, mandala ou tabela conforme o arquétipo. O catálogo reconhece as 90 combinações de código e variante das fichas. X01–X03 ficam na catalogação das referências.

## Uso

```sh
pnpm --dir packages/templates install --frozen-lockfile
pnpm --dir packages/templates check
pnpm --dir packages/templates build
```

Importe `renderSlides` para gerar um documento HTML estático. Passe a lista ordenada de `Slide`, o título, o endereço de `slides.css` e as fontes locais, quando aplicável. Cada slide recebe copy, assets, tema, variante e contexto. O navegador precisa resolver os endereços a partir do documento renderizado.

Use os campos e limites das [fichas de arquétipo](../../knowledge/archetypes/README.md). Em A03, A06 e A08, envie os itens e valores em listas alinhadas. Em P06, envie a matriz de células por critério, na ordem dos planos. A composição mantém os preços recebidos. Conferência financeira e aprovação acontecem antes da exportação.

Cores, fontes e tratamento de retrato e logo vêm do tema. Fotos, provas e condições comerciais são fornecidas pelo caso. O pacote entrega HTML para o fluxo de rasterização do projeto.
