# Briefs de imagem

`buildImageBrief` aplica as rotas de [routing.json](../../knowledge/image-prompts/routing.json) à direção visual aprovada. Retorna o prompt, o negativo, a proporção, os provedores elegíveis e o fallback. Para slide inteiro, aplica o limite de oito palavras, exige conferência da copy e indica a volta ao modo híbrido em caso de divergência.

Os provedores de imagem são opcionais. Passe `availableProviders` para limitar as rotas aos provedores disponíveis na execução. Uma lista vazia mantém ativos locais e o modo híbrido. Para remoção de fundo, mantém o original. A omissão do campo preserva o comportamento de planejamento com todas as rotas configuradas.

A preparação do brief é local. Quando um provedor estiver habilitado, valide o resultado da geração antes de usá-lo. Use referências e ativos aprovados pela empresa.
