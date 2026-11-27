# CLI local da Engine

A Fase 4 tem um fluxo local para preparar, revisar, aprovar e exportar um caso. Use Chrome ou Edge e Python com PyMuPDF.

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
| `empresa` | `nome`, `promessa` |
| `autoridade` | `nome`, `cargo` opcional, `credenciais` e `retrato` opcional |
| `provas` | Pelo menos três conteúdos distintos em `{ depoimento, atribuicao, referencia }` |
| `publico` | `descricao`, `dores` |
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

O comando de composição direta `pnpm engine render --slides caminho/slides.json --out runs/meu-render` continua disponível para testes com slides já preparados. Para escolher o navegador, use `--browser` ou `ENGINE_CHROME`. Para escolher o Python, use `ENGINE_PYTHON`.

## Calibração

Execute `pnpm test` para conferir a extração, proveniência, pagamentos e os limites de liberação da calibração. Use o [manifesto do conjunto de referência](../../evals/golden.json) e a [rubrica](../../evals/rubric.md) para as avaliações. O comando `pnpm engine eval --corpus evals/golden.json --out evals/runs/<rodada>` registra o status dos casos e calcula as métricas a partir dos julgamentos vinculados ao PDF correspondente.
