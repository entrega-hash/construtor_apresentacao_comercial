# CLI local da Engine

O fluxo assistido local prepara, revisa, aprova e exporta um caso. Para produção editorial até PDF, siga o [protocolo de produção autônoma](../../knowledge/producao-autonoma.md) e a rota `prepare` → `deliver`. Use Chrome ou Edge e Python com PyMuPDF.

```powershell
pnpm install --frozen-lockfile
pnpm --dir packages/templates install --frozen-lockfile
pnpm --dir packages/templates build
python -m pip install -r packages/brand/requirements.txt

# Se você tem os insumos e ainda vai montar o briefing:
pnpm engine propose --case caminho/insumos.json --run runs/caso-proposta
# Abra proposta.md e complete runs/caso-proposta/caso.json com as decisões conferidas.

pnpm engine prepare --case runs/caso-proposta/caso.json --run runs/caso-revisao
# Abra revisao.md, confira a proposta e copie o digest indicado.
pnpm engine approve --run runs/caso-revisao --digest <digest> --by "Nome do operador"
pnpm engine build --run runs/caso-revisao --out runs/caso-exportado
```

## Entrada do caso

O JSON contém `documents`, com uma lista de objetos `{ id, path }`, e `briefing`, com os campos abaixo. Se o caso já tiver um briefing completo, passe seu caminho diretamente para `prepare`. Caminhos são locais, relativos ao JSON ou absolutos. Há ingestão de PDF com texto, DOCX, HTML, TXT, Markdown, CSV, TSV, JSON, VTT e SRT. A extração de PDF digitalizado depende de OCR prévio.

Adicione em cada seção, prova e entregável uma `referencia: { documento, trecho }` com um trecho literal de um dos documentos ingeridos. Se uma seção usa fontes diferentes, inclua `referencias` como objeto que associa cada campo à sua referência. O CLI confere se os trechos existem e registra a origem no roteiro.

| Campo | Dados |
|---|---|
| `empresa` | `nome`, `promessa`, `marcos` opcionais em `{ texto, referencia }` |
| `autoridade` | `nome`, `cargo` opcional, `credenciais` e `retrato` opcional |
| `provas` | Pelo menos três depoimentos distintos em `{ depoimento, atribuicao, referencia }`. Uma lista de três a seis marcos institucionais documentados pode ocupar esse trecho do roteiro. |
| `publico` | `descricao`, `dores` e, opcionalmente, `estadoIdeal` com uma resposta na ordem de cada dor |
| `metodo` | `nome`, `promessa` |
| `produto` | `nome`, `definicao`, `entregaveis`, cada qual com `nome`, `beneficio` e `detalhes` opcionais |
| `precos` | `nomeCondicao`, `regular` e `especial` |
| `marca` | `theme` do [pacote de templates](../templates/README.md), `logo` e `fontes` opcionais |

Informe cada valor em centavos. Uma opção à vista usa `{ totalCentavos, modalidade: "vista" }`. Uma opção parcelada usa `{ totalCentavos, modalidade: "parcelado", parcelas, parcelaCentavos, entradaCentavos? }`. A soma da entrada com as parcelas tem que coincidir com o total declarado. Para mensalidade e taxa inicial, use `{ modalidade: "recorrente", mensalCentavos, setupCentavos? }` nas duas condições. A ancoragem padrão recapitula qualitativamente o que está incluído.

## Proposta a partir dos insumos

`propose` aceita um JSON apenas com `documents` e, opcionalmente, seções de `briefing` já preenchidas. Preenche campos reconhecidos por rótulos e títulos quando encontra um único candidato e preserva as seções recebidas. Identifica trechos de apoio para os oito campos do briefing e lista alternativas se houver mais de um candidato.

A pasta da proposta contém `proposta.md`, com trechos e lacunas, e `caso.json`, com caminhos relativos à pasta de saída. Confira se cada trecho sustenta a oferta escolhida. Preços, provas comerciais, entregáveis e ativos de marca precisam ser selecionados com base nos insumos. Para obter o roteiro, passe o caso concluído para `prepare`.

A extração padrão roda localmente, por padrões de texto. Para transcrições e documentos com estrutura irregular, a opção abaixo envia o texto dos documentos selecionados ao Claude. Configure `ANTHROPIC_API_KEY` no ambiente. `ENGINE_BRIEF_MODEL` permite substituir o modelo previsto no PRD.

```powershell
pnpm engine propose --case caminho/insumos.json --run runs/caso-semantico --semantic --product "Nome do produto"
```

A resposta passa pelo schema Zod e pela conferência literal de cada trecho e valor. O programa registra fatos descartados no relatório, além de tokens e custo estimado em `uso.json`. Use a opção com insumos autorizados para processamento externo. Informe preço, condições e identidade visual no caso.

Para detalhar o roteiro, informe `metodo.pilares` com três a sete registros `{ nome, referencia }` e `precos.justificativa` com `{ texto, marcos, referencia }`. Cada entregável pode incluir `valorMercadoCentavos` e `referenciaValor`. A tabela de ancoragem é gerada quando há até dez entregáveis e todos têm valor documentado.

Para mostrar um print ou um mockup autorizado, inclua `material: { src, alt, referencia }` no entregável. Se já houver um Brand Board em PDF, indique seu caminho em `marca.brandBoard` para incluir o arquivo na versão aprovada e no pacote.

## Revisão e exportação

`prepare` grava `ingestao.json`, `briefing.json`, `roteiro.json` e `revisao.md`. O roteiro segue os seis blocos e registra a origem por slide. Quando houver lacunas, ajuste o JSON do caso e prepare uma nova execução.

`approve` vincula a decisão do operador ao digest da revisão. `build` confere a aprovação e os hashes dos insumos, logo e fontes antes de compor. A pasta de saída deve ser nova. A exportação confere a copy aprovada no PDF do navegador e inclui PDF em 4K, PDF leve em 1080p, PNGs individuais, roteiro do closer em PDF e Markdown, pendências, `deck.json` e `qa.json`.

Para revisar o deck completo quando os valores precisam de confirmação, deixe `precos` ausente, prepare com `pnpm engine prepare --case caminho/caso.json --run runs/revisao-interna --draft` e use `pnpm engine preview --run runs/revisao-interna --out runs/previa`. A prévia conferida traz uma marca de revisão em cada slide e o fechamento direciona à definição do escopo. Para liberar uma versão comercial, confirme `precos` nos insumos e prepare uma execução sem `--draft`.

### Roteiro comercial editorial

Para compor a apresentação completa, o agente pode escrever `roteiroEditorial` no caso, com `titulo`, `pendencias` e `slides`. Mantenha a identidade em `briefing.marca` e os insumos em `documents`. Cada slide recebe `bloco`, `arquetipo`, `layout`, `copy` com `titulo` e os demais textos, `fontes` com trechos literais e `fala` para o roteiro do closer. `pacto` é opcional. `titulos` e `detalhes` formam pares de cards. O roteiro usa os seis blocos comerciais em ordem e passa pela mesma conferência de fontes e exportação.

As composições são `hero`, `statement`, `split`, `cards`, `timeline`, `mockup`, `offer` e `people`. `visual` usa um ativo local em `{ src, alt }`, e `imagens` associa retratos aos itens de `people`. Cada entregável `P02` usa um ativo fornecido ou um mockup. Para `layout: "mockup"`, use `mockup: "documento"`, `"quadro"` ou `"tela"`, além de `copy.mockupTitulo` e `copy.mockupCampos`. O compositor identifica os mockups como ilustrativos.

Informe `arte` por slide para compor fundo e retrato em camadas. `fundo` e `recorte` recebem ativos locais em `{ src, alt }`. `motivo` admite `arcos`, `grade` e `eixo`. `variante` aplica a composição de `retrato`, `comparativo`, `colunas`, `lista`, `pilares`, `etapa` ou `condicoes`. Use `etapa` de 1 a 5 para indicar a posição no método. Nos mockups, `objeto` diferencia `parecer`, `peticao`, `precedentes`, `memorial` e `painel`. Os textos permanecem renderizados no HTML para a conferência da copy e os ativos entram na assinatura da revisão.

Para um mockup 3D, informe `arte.cena3d.imagem` e `arte.cena3d.superficie` com os quatro cantos normalizados entre 0 e 1, a partir do topo esquerdo e em sentido horário. O compositor aplica `copy.mockupTitulo` e `copy.mockupCampos` diretamente à folha ou tela. Na falta de uma amostra fornecida, escreva um caso fictício plausível com base no negócio e preencha os artefatos de trabalho. O mockup é identificado como exemplo fictício.

Para a entrega autônoma, prepare o roteiro editorial completo sem `--draft` e execute `pnpm engine deliver --run runs/roteiro --out runs/entrega`. A engine exige `roteiroEditorial.quadroComercial`, com `modo` (`documentado` ou `simulado`), `itens` em `{ nome, centavos }`, `tabela` e `naReuniao` em centavos e `hipotesePercentual`. Use `pagamentoTabela` em `{ entrada, parcelas, valorParcela }` quando houver parcelamento. A sequência é A01 → A02 → A03 (`pricing-table`) → A04 → F01 → F02 em duas ou três etapas → F03 (`rate-compare`). A engine cruza os itens com os títulos dos entregáveis, confere a soma, o parcelamento e a diferença de preços e exige que um cenário simulado esteja identificado nos slides comerciais.

Quando a fonte documentar uma âncora monetária única, use `modo: "documentado"` e `ancoraDireta` em centavos em lugar de `itens`. Informe o montante e a explicação em A03 e use A04 para confirmar aderência. A hipótese percentual é opcional nessa rota. Registre a data e a vigência das referências nos insumos e nas telas comerciais se forem históricos.

Quando a direção de arte usar a estrutura comercial Full Stack como base, informe `arte.referencia: "full-stack"` em A03, A04, F01, F02 e F03. A03 usa lista com linhas de guia e total destacado no rodapé. F01 coloca preço e forma de pagamento à esquerda e entregas à direita. F02 usa três telas com `arte.etapa` 1, 2 e 3 para revelar os custos e o desconto. F03 compara o preço regular e a condição aceleradora em dois painéis contrastantes. Todos os slides do gabarito usam as cores e fontes de `briefing.marca.theme` do cliente. Use `copy.parcela` e `copy.entrada` em F01 e F03 se a tabela tiver parcelamento. A engine confere a concordância entre os dois slides.

O comando `deliver` valida também a integridade de Empresa, Cenário, Dúvidas?, Quanto vale?, Valor × Preço, âncora monetária, preço regular, razão em três etapas e comparativo final. Use `roteiroEditorial.frameworkRigoroso: true` para antecipar essa validação no `prepare`. As rotas assistidas históricas ainda leem quadros comerciais de preço único ou de reserva.

Na produção integral, forneça `briefing.marca.direcaoArte` com o CSS local da marca. O arquivo entra no digest da revisão e carrega depois das composições-base. Use `arte.cenario` com `"inferno"` (C02), `"ceu"` (C06) e `"riscos"` (C04). Os três usam `arte.fundo` e `tom: "dark"`. Céu usa introdução em `copy.texto`; riscos exige seis títulos, seis ícones e a consequência em `copy.nota`. A composição comum fixa as posições. O CSS da marca define o acabamento.

As quatro primeiras telas usam `arte.abertura` em ordem `capa` (E01), `promessa` (E01), `mosaico` (E08) e `trajetoria` (E04). A capa usa só `copy.titulo`, igual a `briefing.marca.theme.brandName`. A promessa usa `arte.fundo` e três `copy.titulos`. Mosaico e trajetória recebem respectivamente sete e três itens em `arte.fotos`. Cada item tem `rotulo` e, quando disponível, `imagem: { src, alt }`. Um item com apenas o rótulo renderiza a posição reservada.

Para uma execução assistida documentada em que a reserva integra o preço, use `quadroComercial: { modo: "documentado", tabela, reserva }` em centavos. Use A03 para listar os componentes do valor, A04 para o pacto, F01 para o total, F02 para as três etapas de agendamento e F03 para comparar total e reserva. O sistema calcula o saldo e confere os valores exibidos.

O quadro de preço único `{ modo: "documentado", tabela, semCondicaoEspecial: true }` permanece disponível para leitura de execuções assistidas históricas. Na entrega autônoma integral, busque uma condição documentada ou obtenha autorização para uma simulação explicitamente identificada. Cada preço exibido exige uma fonte literal.

Informe `briefing.marca.logoFundoClaro` com a versão oficial transparente para slides claros. Os demais slides usam `briefing.marca.logo`. Para a visão geral do método, use `layout: "method-wheel"` com os títulos em `copy.titulos`, as descrições em `copy.detalhes` e o tema central em `copy.centro`. Em uma tela de foco, use `arte.etapa` para destacar o setor e `copy.texto` para explicá-lo. Use `"method-flow"` para etapas com ícones ligados por setas. Em focos e fluxos, `visual` mostra uma cena, tela ou documento vinculado à explicação. Nos mockups de entrega, `arte.demonstracao: true` usa `arte.objeto`, uma cena em `visual` e quatro `copy.mockupCampos` para compor um artefato preenchido, marcado como exemplo fictício.

Use `prepare --draft` e `preview` quando o material estiver pronto para revisão, mas houver divergência sobre a vigência de uma oferta. Toda moeda e todo percentual exibidos no roteiro editorial exigem valores correspondentes nos trechos de origem do próprio slide.

O comando de composição direta `pnpm engine render --slides caminho/slides.json --out runs/meu-render` continua disponível para testes com slides já preparados. Para escolher o navegador, use `--browser` ou `ENGINE_CHROME`. Para escolher o Python, use `ENGINE_PYTHON`.

## Script do closer

Use `roteiroCloser` no nível raiz do caso para exportar as três partes do [roteiro](../../knowledge/roteiro-closer.md) e o mapa de slides. O campo aceita um objeto ou um caminho relativo para o JSON. O objeto tem `contexto` e `etapas`. Cada etapa tem `fala`, `conducao` e, quando houver referência visual, `slides: [primeiro, último]`. As chaves são:

- Apresentação: `abertura`, `situacao`, `problema`, `implicacao`, `necessidade`, `gap`, `pitch`, `produto`, `ancoragem`.
- Fechamento Parte 1: `rota`, `regular`, `razao`, `condicao`.
- Fechamento Parte 2: `negociacao`, `objecoes`, `aceite`, `formalizacao`, `decisor`, `seguimento`.

O preparo verifica as etapas, os intervalos e a presença dos valores monetários no deck. Para revisar uma entrega existente sem renderizar o deck de novo, forneça como `--script` esse mesmo objeto em um JSON próprio:

```powershell
pnpm engine closer --deck runs/caso/entrega/deck.json --script runs/caso/roteiro-closer.json --out runs/caso/roteiro-conferido
```

O comando usa o PDF leve ao lado de `deck.json` e exporta o roteiro em PDF e Markdown. Entregas históricas que ainda usam o formato anterior continuam exportando o mapa de slides.

## Calibração

Execute `pnpm test` para conferir a extração, proveniência, pagamentos e os limites de liberação da calibração. Use o [manifesto do conjunto de referência](../../evals/golden.json) e a [rubrica](../../evals/rubric.md) para as avaliações. O comando `pnpm engine eval --corpus evals/golden.json --out evals/runs/<rodada>` registra o status dos casos e calcula as métricas a partir dos julgamentos vinculados ao PDF correspondente.
