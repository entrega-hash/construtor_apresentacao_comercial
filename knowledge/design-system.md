# Identidade visual e composição

A apresentação usa a marca da empresa vendedora. As referências da Fase 1 dão parâmetros de hierarquia, ritmo e acabamento. A engine aplica a marca aprovada a todos os templates. Na ancoragem, no preço de tabela e no comparativo da condição especial, preserve a função, a ordem e a hierarquia demonstradas no exemplar. Desenhe os slides e produza os ativos para a oferta e para a marca da vendedora.

## Dos insumos ao Brand Kit

| Domínio | Origem e resultado |
|---|---|
| Logotipos | Parta do vetor original quando disponível. Preserve proporção e área de proteção. Prepare as versões oficiais com transparência aplicáveis a fundo claro, escuro, monocromático, símbolo e marca d'água. Confira a aplicação em cada fundo real do deck. Registre usos proibidos, tamanho mínimo e origem. |
| Cores | Extraia paleta oficial do manual. Atribua os papéis `bg`, `bgAlt`, `accent`, `accentAlt`, `text`, `textMuted`, `price`, `danger` e `success`. Valide o contraste dos pares usados. Registre tons derivados e propostas no Brand Board. |
| Tipografia | Use famílias e pesos oficiais de título, corpo e números. Carregue arquivos de fonte no render. Registre família desejada, substituta e motivo quando a oficial faltar. Defina escala de título, subtítulo, corpo, número e legenda. |
| Grafismos | Reuse formas e texturas autorizadas pela marca. Registre a origem e marque como proposta o grafismo derivado de uma identidade fraca. |
| Ícones | Mantenha um sistema coerente de traço, preenchimento, peso e cantos. Use o mesmo ícone para conceitos equivalentes. |
| Imagem e mockup | Descreva iluminação, enquadramento, temperatura, realismo e referências de estilo. Use as imagens da própria marca. Encaixe prints reais fornecidos em molduras coerentes com o Brand Kit. |
| Componentes | Tematize cards, selos, tabelas de preço, números em destaque, fundos, divisores e marca d'água com os papéis acima. |

Manual da marca tem prioridade. Site, redes e materiais em uso complementam o manual. Sem manual, infira a identidade a partir do logo e das fontes de marca fornecidas, marque `BrandKit.inferred` e registre origem e substituições no relatório. No fluxo assistido, apresente a proposta de marca no checkpoint. Na produção, use os elementos oficiais que forem verificáveis e confira a solução com as amostras renderizadas.

Armazene o Brand Kit por empresa com suas origens. Ajustes de um deck ficam em `deckOverrides` e aparecem no checkpoint. O **Brand Board** mostra versões do logo, paleta e papéis, tipografia, grafismos, ícones, estilo de imagem, um mockup e três amostras de aplicação **E02, P02 e F03**.

## Layout dos slides

- Defina direção de arte e linguagens de imagem e composição a partir da empresa e da oferta. Verifique a procedência de fundos, fotos, ilustrações, mockups e slides. Exclua do deck peças produzidas para outros clientes. A biblioteca de referências informa o script, o framework e os critérios de design. Um deck autorizado da própria empresa também pode fornecer layouts e ativos. Extraia as mídias e vetores originais, identifique a oferta de origem e adapte apenas o que representa a oferta atual.

- Use canvas 1920×1080 em CSS e render final 3840×2160. A apresentação leve usa 1920×1080. Trabalhe em 16:9 nos dois casos.
- Use a variante da ficha do arquétipo e aplique os tokens do Brand Kit. O template recebe copy, assets, tema e variante. Margens e áreas seguras são regras do template.
- Em cada slide, deixe a informação de maior peso reconhecível pela hierarquia. Use espaço livre ao redor de títulos, números e comparações. Oriente texto e provas na direção de leitura.
- Ilustre a relação entre as partes do método. Use uma mandala ou roda para frentes conectadas e um fluxo com setas para dependências sequenciais. Na tela de foco, destaque o setor correspondente na mesma mandala e mostre o que a etapa produz ou como ela acontece. Combine a explicação do slide e a fala do closer com elementos visíveis na cena, tela ou documento.
- Em séries como hub/pilar ou tabela de construção progressiva, preserve alinhamento e estrutura para que a mudança seja visível. Entre funções diferentes, alterne layout conforme a evidência e o ritmo.
- Em cada entrega, monte um exemplo preenchido no formato adequado ao uso real. Uma matriz mostra as comparações, um caderno divide as informações em seções e um painel mostra histórico e providências. Identifique conteúdo fictício como ilustrativo.
- Prepare fundos reutilizáveis por bloco. Mantenha contraste da copy e coerência entre slides mesmo quando a variante muda. Fotos reais e prints precisam permanecer reconhecíveis e com conteúdo relevante legível.
- Renderize texto em HTML/CSS no modo híbrido. Na composição, teste quebra e tamanho mínimo definidos pelo template. Se o conteúdo exceder a área, devolva para edição ou escolha outra variante.
- Modo B é opcional para até oito palavras e sem números de preço. Compare a leitura do PNG com a copy exata e volte ao modo híbrido quando houver divergência. O HTML de composição só serve para renderização.

[Protocolo de imagem](image-prompts/README.md) · [Checklist de QA](qa-checklist.md) · [PRD Técnico, §§ 2, 7A e 8](../docs/PRD-Tecnico.md)
