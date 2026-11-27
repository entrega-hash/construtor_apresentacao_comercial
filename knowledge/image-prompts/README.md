# Briefs e prompts de imagem

Use estes prompts a partir do storyboard, da copy e do Brand Board conferidos. Gere a camada visual que o slide pede. Use materiais oficiais do próprio cliente quando cumprirem a função.

## Dados do brief

Registre o slide ou bloco, elemento a gerar, objetivo do arquétipo, variante do layout, proporção, espaço reservado para a copy e elementos de contraste. Inclua a descrição de `BrandKit.imageStyle`, a paleta oficial e as duas a quatro referências de estilo aprovadas da vendedora quando disponíveis. Especifique resolução e variações no pedido ao provedor; fixe seed por bloco quando houver suporte e isso ajudar a manter coerência.

## Modelos de prompt

| Tipo | Instrução base |
|---|---|
| Fundo | “Crie um fundo 16:9 para o bloco {bloco}, com {grafismo da marca} e {papel de fundo}. Deixe {área da copy} limpa e pouco contrastada internamente. Concentre o detalhe visual em {área decorativa}. Aplique {paleta e estilo}.” |
| Hero | “Represente {conceito} com {objeto ou cena}, em {composição}, iluminação {iluminação} e grau de realismo {realismo}. Preserve espaço negativo em {lado}. Use {paleta} sem inserir palavras, números ou logos.” |
| Ícones | “Crie um conjunto coerente para {conceitos}. Use {traço, peso, terminação, cantos e preenchimento}. Mantenha silhuetas simples e consistentes, sem rótulos.” |
| Ilustração | “Mostre {conceito} por {metáfora ou composição}. Preserve áreas para rótulos em HTML. Use {paleta} e {grafismos}. Represente somente o conteúdo visual descrito.” Para fluxos comerciais e tabelas financeiras, mantenha relações, rótulos e valores controlados pela composição. |
| Mockup | “Mostre {artefato da entrega} em {situação de uso}, com áreas para {informações que precisam aparecer}, em {ângulo, material e luz}.” Use captura autorizada ou preencha o artefato na composição com uma amostra fictícia identificada. Escolha dispositivo somente quando fizer sentido para a entrega. |
| Slide inteiro | “Componha {conceito} em 16:9, usando literalmente {copy aprovada}, na área {posição}. Escreva somente essa copy e siga {estilo de marca}.” Reserve para Modo B, com até oito palavras, sem números de preço e com conferência de leitura. |

Para Modo A, o negativo pede ausência de texto, números, marca d'água, logotipos inventados, ruído atrás da copy e artefatos. Para Modo B, peça ausência de texto adicional, alterações ortográficas e caracteres espúrios.

## Roteamento e seleção

- Consulte [routing.json](routing.json) para o roteamento aprovado em PRD. IDs de modelo ficam no registro de configuração da futura engine e precisam ser validados na integração.
- Reuse fundos por bloco, em geral três a seis para o deck. Quando o brief pedir exploração, avalie duas a quatro variações conforme o PRD e as autorizações de custo do projeto.
- Compare propósito, espaço livre, aderência à marca, resolução e artefatos. Em caso de falha, ajuste o brief ou use o fallback. Para Modo B, qualquer divergência de texto leva ao híbrido.
- Fotos identificáveis, logos de terceiros, dados e prints vêm dos insumos. Trate recorte e cor preservando pessoa, marca e dados. Na falta de prova, escolha outra evidência verificável. Na falta de captura, crie uma demonstração preenchida para o caso e rotule-a. Evite dados privados desnecessários em pedidos a provedores.
- Confira roteiro, copy e Brand Board antes da geração, internamente no modo autônomo. Em cada brief, registre como a cena, a composição ou o mockup sustenta a fala. Use ativos do caso atual e cheque a origem no QA.

[Identidade e layout](../design-system.md) · [Checklist de QA](../qa-checklist.md) · [PRD Técnico, § 7](../../docs/PRD-Tecnico.md)
