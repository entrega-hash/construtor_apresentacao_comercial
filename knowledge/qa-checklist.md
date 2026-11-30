# Checklist de qualidade

O QA compara roteiro, copy, briefing e marca com o resultado por slide e no deck. O relatório guarda o teste, o resultado e a evidência. No fluxo autônomo, aplique os gates internamente e corrija o que reprovar antes de exportar. No fluxo assistido, use o checkpoint solicitado.

## Antes de compor o deck

| Verificação | Resultado esperado |
|---|---|
| Insumos mínimos | Produto, entregáveis, modalidade comercial, autoridade, público, identidade e melhor evidência rastreável passam pelo [gate do framework](framework.md). |
| Escopo e ordem | O pitch principal tem seis blocos em ordem. Cada oferta alternativa vem depois de F03 e tem escopo e preço próprios. |
| Roteiro e copy | Objetivo por slide, código disponível para geração, variante válida, fatos referenciados, campos dentro da ficha e pactos registrados nas notas. |
| Números | Origem e cálculo para cada fato quantitativo. Preços e parcelas correspondem à versão da oferta. Desconto e totais conferidos na mesma base. |
| Propostas e faltas | Premissas comerciais de teste têm autorização e rótulo nos slides afetados. Amostras fictícias estão identificadas. Ativos provisórios ficam na revisão interna. |
| Marca | Brand Board com amostras E02, P02 e F03. Inferências, fontes substitutas e grafismos propostos aparecem para revisão. |
| Autorização | A missão define produção autônoma ou fluxo assistido, limites de custo e permissões. Os checkpoints da produção autônoma são internos. |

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
| Método e materialidade | O esquema explica relações entre etapas e cada imagem mostra uma ação, artefato ou tela que o closer pode indicar. |
| Entregável | Cada P02 tem um visual preenchido e adequado à entrega. Confira as informações e seu rótulo, quando ilustrativas. |
| Identidade e procedência | Compare com o Brand Board em fundo claro, escuro e sobre foto. Reprove qualquer placa de logo incompatível ou peça herdada de outra empresa. |
| Função no pitch | Conferir que o slide cumpre seu objetivo, guia o olhar para a ideia principal e funciona na posição relativa aos vizinhos. |

Corrija o slide e reexecute os testes afetados. Registre até três tentativas conforme o PRD. Se o problema persistir, mantenha `pending`, motivo e próxima ação. Cada imagem do PDF final precisa ter QA aprovado; resolva itens que impedem a exportação da sequência completa.

## No deck e na exportação

- Confira a ordem de páginas, os seis blocos, a posição de cada alternativa, o tempo planejado e a presença de notas e pactos. Procure oscilações de hierarquia, paleta, legibilidade e acabamento entre slides vizinhos.
- Cruze nomes, oferta, escopos, números e garantias repetidos. Confira ancoragem, pacto, tabela, justificativa e comparação nas telas e notas. Valide entrada, parcelas ou reserva e saldo conforme a modalidade. Se um slide foi regenerado, revalide os elementos relacionados antes de montar o PDF.
- Verifique um slide por página em 16:9, 4K na versão alta e 1080p na leve, PNGs individuais, roteiro do closer, Relatório de Pendências, Brand Kit e Deck JSON. A ordem e o conteúdo visível do PDF leve devem coincidir com a versão alta.
- Abra os PDFs exportados e confirme que todos os slides renderizados passaram na inspeção visual. Registre as evidências geradas e os limites das checagens automáticas.
- Na entrega autônoma, confira sócios com foto e prova visual, mercado, inferno, céu, riscos de fazer sozinho e da alternativa despreparada, Dúvidas?, Quanto vale?, Valor × Preço e âncora em dinheiro. Confira a posição do preço e do escopo no F01, a ausência do rótulo “tabela”, a razão em três passos e o comparativo em dois painéis.
- Compare inferno, céu e riscos com os gabaritos de Cenário no protocolo. Confira a lista à esquerda com cena à direita, a lista do céu sob a introdução e os seis hexágonos em volta do alerta. Cards genéricos nessas telas reprovam.
- Compare seis telas da marca com a referência oficial disponível e com outras empresas do mesmo lote. Confira silhueta da composição, fotografia, tipografia, fundos, densidade e posição dos elementos antes da exportação. Um lote composto apenas por variações de cor reprova.
- Confira as quatro primeiras telas em ordem. A capa mostra somente a empresa, a promessa tem três apoios, o mosaico usa a tela inteira e a trajetória tem lista com três fotos à direita. Onde faltarem fotos, valide o ícone e o rótulo de reposição. Reprove tramas quadriculadas no fundo.
- Confira a 100% os arquivos exportados que usam fundos escuros e gradientes. Procure linhas finas que atravessem áreas vazias, imagens e texto. Guia de composição e malha incorporada a um JPG também reprovam a exportação final. Se uma grade aparecer só no visualizador, compare a mesma página com a imagem extraída do PDF ou com os PNGs finais. Reabra o arquivo exato no aplicativo informado, com o mesmo zoom e modo de exibição do relato, antes de dar a ocorrência por resolvida. Se a grade variar com o zoom do PDF e sumir nos PNGs, ofereça uma apresentação local no navegador que use os mesmos PNGs.
- Avalie de 1 a 5 aderência ao framework, autoridade, clareza do GAP, lógica do método, desejo pelo produto, ancoragem, fechamento, fidelidade à marca, qualidade visual, consistência e legibilidade. A meta de calibração é média ≥ 4,5. Erros de texto, preço, prova e marca seguem os testes próprios.

- Confira o [roteiro do closer](roteiro-closer.md): SPIN e GAP, validação e pactos, ordem do preço e da condição, rota por decisores, objeções e formalização. Passe pelos dois formatos e cruze as falas com os slides e as condições da oferta.

[PRD Técnico, §§ 9–10 e 15](../docs/PRD-Tecnico.md) · [PRD Estrutural, § 14](../docs/PRD-Estrutural.md)
