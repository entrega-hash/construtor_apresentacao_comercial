# PRD Estrutural — Construtor de Apresentações Comerciais

> Versão 1.0 · 26/11/2026 · Status: rascunho para validação
> Documento irmão: [PRD-Tecnico.md](PRD-Tecnico.md)

> Atualização operacional · 27/11/2026. O checkpoint humano descrito neste PRD é parte do fluxo assistido. Para o agente de produção, valem o [protocolo autônomo](../knowledge/producao-autonoma.md) e os gates internos ali definidos.

---

## 1. Visão geral

### 1.1 O que é
Um sistema que recebe insumos profundos sobre um negócio (transcrições de reunião, mapas mentais, sites, redes sociais, lista de produtos, ofertas e entregáveis) e entrega, de forma autônoma, uma **apresentação comercial de produto High Ticket** pronta para ser usada pelo closer na **Etapa 3 — Pitch** do processo de vendas.

A apresentação segue 100% o framework proprietário:

**EMPRESA → CENÁRIO → MÉTODO → PRODUTO → ANCORAGEM → FECHAMENTO**

### 1.2 Por que existe
Hoje cada apresentação de nível "Full Sales" exige estrategista, copywriter e designer, e leva dias. O sistema precisa entregar o **mesmo nível de qualidade de copy e design** das apresentações de referência (pasta `Apresentações de Exemplo/`) em minutos, com consistência e sem depender de talento individual.

### 1.3 O que NÃO é
- Não é um gerador de PowerPoint. LLMs geram PPTX com design ruim. **A saída é um PDF onde cada slide é uma imagem em alta resolução.**
- Não conduz a reunião, não faz o questionário SPIN e não executa o fechamento (quedas, armas, objeções). Ele produz o **material visual** que sustenta o pitch e prepara o fechamento.
- Não inventa provas. Números, cases, depoimentos, prints e fotos de pessoas reais vêm somente dos insumos.

### 1.4 Objetivo de sucesso
Um closer experiente, ao ver o PDF gerado ao lado de uma apresentação de referência, não consegue dizer qual foi feita por humano, e apresenta sem precisar reescrever copy.

---

### 1.5 Terminologia (usada em todo o projeto)
| Termo | Quem é |
|---|---|
| **Empresa vendedora** | A empresa dona do produto apresentado. É ela que vai vender a solução, e é a autoridade dela e dos sócios dela que o deck vende. É de quem vêm os insumos. |
| **Lead** | A pessoa que assiste à apresentação na reunião e decide a compra. |
| **Closer** | O vendedor da empresa vendedora que conduz a reunião e apresenta o deck. |
| **Operador** | Quem usa o sistema para gerar o deck (hoje, o time interno). |

---

## 2. Contexto: onde a apresentação vive no processo de vendas

O processo de reunião (POP-054) tem 5 etapas com timing:

| Etapa | Fim aproximado | Papel |
|---|---|---|
| 1. Introdução (quebra-gelo, rapport, marketing pessoal) | 2–3 min | Fora do deck |
| 2. Questionário SPIN (constrói o GAP) | 20–22 min | Fora do deck |
| **3. Pitch** (apresentação sequencial com pactos) | **40–42 min** | **Deck: Empresa → Cenário → Método → Produto** |
| **4. Ancoragem** (valor ≠ preço) | **45–47 min** | **Deck: Ancoragem** |
| **5. Fechamento** | 1h00–1h10 | **Deck: Fechamento** (preço, condição, justificativa) + script fora do deck |

Implicações para o agente:
- O deck precisa ser **apresentável em ~20 min de pitch + ~5 min de ancoragem**. Ritmo rápido: muitos slides de pouco texto, não poucos slides densos.
- Cada transição de bloco tem um **pacto** que o closer fala (ex.: "Concorda com esse panorama que passei até aqui?"). O agente escreve esses pactos nas **notas do closer**.
- O bloco Produto deve facilitar a pergunta "De todas as áreas, qual você colocaria em 1º, 2º e 3º?" e o pacto final "De 0 a 10, qual a necessidade…".
- A ancoragem segue a lógica "primeiro o quanto vale, depois o preço" (metáfora do apartamento de R$ 1 milhão).
- O fechamento precisa dar ao closer o **preço regular**, a **justificativa da condição especial** e a **condição especial** — o script de fechamento (POP-055/564) opera em cima desses slides.

---

## 3. Usuários

| Persona | Necessidade |
|---|---|
| **Operador interno (estrategista/gestor FSS)** — fase atual | Alimentar insumos de um cliente, revisar o roteiro, aprovar e baixar o PDF. Estressar o agente até a qualidade ficar 100%. |
| **Cliente FSS / time comercial do cliente** — fase futura (frontend) | Gerar apresentações dos próprios produtos sem saber design ou copy. |
| **Closer** (consumidor final do output) | Apresentar o deck com fluidez, apoiado pelo roteiro com pactos. |

---

## 4. Princípios inegociáveis do agente

1. **Framework é lei.** Ordem dos blocos fixa. Nenhum bloco pode ser omitido. A quantidade de slides por bloco varia; a ordem não.
2. **Uma apresentação = um produto.** Se o usuário fornecer dois produtos (ex.: produto principal + downsell), o agente pode **unificar** em um deck, com o downsell entrando **depois** do fechamento do principal, com sua própria mini-ancoragem e preço (padrão do deck Full Stack). Nunca mistura dois produtos no mesmo pitch.
3. **Zero fabricação.** O agente nunca inventa números de faturamento, cases, depoimentos, nomes de clientes, prints, logos de terceiros nem fotos de pessoas reais. Quando faltar material, cria um **placeholder visível e elegante** ("PRINT REAL DO ENTREGÁVEL") e registra no **Relatório de Pendências**.
4. **Pessoas reais só com foto real.** Sócios da empresa vendedora e clientes dela aparecem apenas com fotos fornecidas (o sistema pode recortar, tratar cor e integrar ao layout). Nunca gerar rosto de IA representando alguém real.
5. **Preços sempre recebidos.** O agente nunca define preço de tabela nem preço de condição especial. Valores de ancoragem (valor de mercado de cada entregável) também vêm do usuário; se ausentes, o agente propõe e marca como **"PROPOSTA — APROVAR"**.
6. **Texto 100% exato.** Valores em R$, nomes, acentos e números não podem ter erro. A forma de renderizar o texto deve garantir isso (ver PRD Técnico, seção de renderização).
7. **Qualidade nível referência.** Todo slide passa por QA antes de entrar no PDF.
8. **Humano no controle.** Existe um checkpoint obrigatório de aprovação do roteiro (storyboard + copy) e do Brand Board antes da geração visual do deck inteiro, pois imagem custa caro e a estratégia é o que mais importa.
9. **A marca da empresa vendedora é lei.** O deck é criado na identidade visual dela (manual da marca, logo, paleta, tipografia, elementos gráficos). As referências da Full Sales ditam estrutura e nível de qualidade, nunca cores ou fontes. Ver seção 10.

---

## 5. Insumos (entrada)

### 5.1 Tipos aceitos
| Insumo | Formatos | Uso principal |
|---|---|---|
| Transcrições de reunião com o cliente | .txt, .md, .docx, .pdf, .vtt/.srt, colar texto | Dores, GAP, linguagem do cliente, método, diferenciais |
| Mapas mentais do negócio | imagem (.png/.jpg), .pdf, .xmind, texto | Estrutura do método, pilares, entregáveis |
| Site e landing pages | URL | Posicionamento, promessa, provas públicas, identidade visual |
| Redes sociais | URL (Instagram, YouTube, LinkedIn) | Autoridade, números públicos, tom de voz, fotos |
| Lista de produtos e ofertas | texto, planilha, .pdf | Produto-alvo, entregáveis, bônus, garantias |
| **Preços** (obrigatório) | formulário estruturado | Preço de tabela, condição especial, parcelamento, à vista, setup/mensalidade |
| Valores de mercado por entregável | formulário estruturado | Ancoragem |
| **Manual da marca e identidade visual** (obrigatório) | brandbook (.pdf/imagens), logos (SVG/PDF/AI/EPS/PNG), fontes (OTF/TTF/WOFF), materiais existentes | Identidade visual do deck inteiro (ver seção 10) |
| Fotos | sócios, sede, eventos, bastidores | Bloco Empresa, materialidade |
| Prints de prova | faturamento, dashboards, depoimentos, WhatsApp | Prova social e materialidade |
| Mockups/prints de entregáveis | área de membros, app, plataforma | Materialidade no bloco Produto |

### 5.2 Insumos mínimos para gerar (gate)
O sistema bloqueia a geração e pede complemento se faltar:
- Produto-alvo definido + lista de entregáveis
- Preço de tabela + condição especial + formas de pagamento
- Ao menos 1 sócio/autoridade com bio
- Ao menos 3 provas (números, cases ou depoimentos)
- Público-alvo e dores principais (podem ser extraídos das transcrições)
- Identidade visual: logo da empresa vendedora + manual da marca **ou**, na falta do manual, site/redes de onde a identidade possa ser inferida

### 5.3 Análise de lacunas
Após ler tudo, o agente gera uma lista de **perguntas objetivas** para o que falta ou está ambíguo (ex.: "O case da Clínica X tem números de antes e depois?"). O operador responde no próprio sistema e a resposta vira insumo.

---

## 6. Saída (output)

Cada geração entrega um **pacote**:

| Arquivo | Descrição |
|---|---|
| **Apresentação.pdf (alta)** | 1 slide por página, imagem 3840×2160 (16:9, 4K). Arquivo principal. |
| **Apresentação-leve.pdf** | Mesmo conteúdo em 1920×1080 comprimido, para envio por WhatsApp/e-mail. |
| **Slides PNG** | Cada slide como imagem individual (para trocar ordem em outras ferramentas, se necessário). |
| **Roteiro do Closer.pdf** | Por slide: objetivo, fala sugerida, pacto (quando houver), tempo estimado, objeção que o slide previne. |
| **Relatório de Pendências** | Placeholders a substituir (prints reais, fotos), valores marcados como proposta, insumos fracos. |
| **Brand Kit da apresentação** | Brand Board (PDF) + logos tratados, paleta, fontes, grafismos vetoriais, ícones e mockups gerados — reutilizável nos próximos decks da mesma empresa. |
| **Deck JSON** | Estrutura completa (roteiro, copy, prompts, assets) para reedição e regeneração parcial. |

Formato: 16:9, sempre. O PDF não tem texto selecionável — é intencional (apresentação = imagem).

---

## 7. O framework em detalhe (regras por bloco)

Os números de slides abaixo são faixas observadas nas apresentações de referência (decks de produto principal com 60–110 slides). O agente ajusta pela profundidade dos insumos e pela complexidade do produto.

### 7.1 Bloco 1 — EMPRESA (autoridade) · 6–15 slides
**Objetivo:** vender para o lead a autoridade da **empresa vendedora** — a empresa dona do produto, que vai vender a solução — e dos **sócios dela**. O lead só compra se confiar em quem está vendendo.
**De quem é a autoridade:** sempre da empresa vendedora (sua história, seus sócios, seus números, os resultados dos clientes dela). Nunca da Full Sales nem do lead. Os estudos de caso são de clientes da empresa vendedora.
**Conteúdo obrigatório:**
- Capa com promessa ("Apresentação de uma oportunidade de [transformação] para ter [benefício 1], [benefício 2] e [benefício 3]")
- Bio de cada sócio relevante: nome em destaque + 4–7 credenciais com números (faturamento gerado, anos, pessoas treinadas, formações, parcerias)
- Prova numérica (prints de resultados, antes → depois)
- Trajetória e marcos (crescimento, sede, eventos, mídia)
- Prova social (logos de clientes, mosaico de depoimentos)
- Estudos de caso: estrutura fixa **"ESTUDO DE CASO #N · Empresa – segmento · CASE: [resultado com número e prazo] · O QUE FEZ: [2–3 ações ligadas ao método]"**

**Regras de copy:** números sempre em destaque tipográfico; credenciais concretas, nunca adjetivos vagos ("referência no mercado" ✗ → "+10.000 vendedores treinados" ✓).

### 7.2 Bloco 2 — CENÁRIO (o problema e a urgência) · 5–10 slides
**Objetivo:** materializar o GAP: onde o mercado/lead está, para onde quer ir, e o custo de ficar parado.
**Slides típicos:**
- Cenário do mercado hoje (lista de 6–10 dores do segmento do cliente final)
- Paraíso × Inferno (estado ideal vs. realidade)
- Referência externa / tendência (mercado americano, ondas tecnológicas, estudos com fonte)
- **Riscos de fazer sozinho** (grade de 6–8 riscos com ícones)
- Armadilha da alternativa (ex.: "contratar alguém sem capacitação", "deixar tudo nas costas do gerente")
- Solução — "Ilha Sagrada" (o caminho certo, ainda sem nomear o produto)
- **"Quanto valeria pro seu negócio tudo isso?"** (grade de benefícios do estado futuro + pergunta)
- Frase/metáfora de impacto (opcional: "sapo na panela", "Cresça, encolha ou desapareça")

**Pacto de saída (notas):** "Concorda com esse panorama que passei até aqui?"

### 7.3 Bloco 3 — MÉTODO (o mecanismo único) · 8–25 slides
**Objetivo:** mostrar que existe um sistema proprietário e lógico que resolve o GAP.
**Estrutura:**
- Abertura do método (nome + promessa)
- **Mandala / hub de pilares** (visão geral: 4–7 pilares em diagrama)
- Para cada pilar: **hub com o pilar destacado** → 1–3 slides de detalhe (benefício, como funciona, prova)
- Diagramas de processo/funil quando o método for sequencial
- Simulação numérica opcional (empilhamento de otimização, calculadora de resultado)

**Regras:** se o cliente não tem um método nomeado, o agente **estrutura** um a partir do que o cliente já faz (processos, etapas, entregáveis), propõe nome e pilares e marca como "PROPOSTA — APROVAR". Nunca cria um método desconectado da entrega real.
**Pactos (notas):** "Fez sentido tudo isso?" · "De todas as áreas, qual você colocaria em 1º, 2º e 3º?" · "De 0 a 10, quanto isso pode melhorar seu negócio?"

### 7.4 Bloco 4 — PRODUTO (a oferta) · 12–30 slides
**Objetivo:** apresentar o produto como o veículo que implementa o método, entregável por entregável.
**Estrutura:**
- Abertura: "No que consiste o [Produto] (ciclo de X meses)" + **4 pontos que definem o programa**
- **1 slide por entregável**: título forte + benefício (não característica) + materialidade (print/mockup real ou placeholder) + "Valor de mercado: R$" opcional
- Bônus com selo e valor de mercado
- Jornada/cronograma (como será sua jornada, fases)
- **Último entregável = cereja do bolo** (o mais desejável, apresentado com mais impacto visual: evento, imersão, acesso exclusivo)
- Garantia (se houver)
- Slide **"Dúvidas?"**

**Regras de roteiro (script):** ir em cada entregável de forma objetiva, reforçar onde o lead vê mais necessidade, não demorar em nenhum.
**Pacto final (notas):** "Gostou? Utilizaria? De 0 a 10, qual a necessidade? … Tirando a parte dos valores, posso te considerar um novo cliente?"

### 7.5 Bloco 5 — ANCORAGEM (valor antes do preço) · 3–8 slides
**Objetivo:** fazer o lead perceber que o produto vale muito mais do que vai custar.

O agente escolhe **1 estratégia principal + até 1 de apoio** entre os 6 tipos, de acordo com o produto e os insumos:

| Tipo | Mecânica | Quando usar | Slides gerados |
|---|---|---|---|
| **Âncora Alta** | Apresenta primeiro uma opção/valor muito alto; o resto parece barato | Existe uma versão premium real, ou o valor somado é muito superior ao preço | "Quanto vale?" → valor alto em destaque → preço |
| **Âncora Baixa** | Começa com valor de entrada baixo e escala escopo e custo | Produtos modulares, setup + mensalidade, upsell progressivo | Entrada → módulos adicionados → total |
| **Preço Cheio vs. Desconto** | Preço original riscado ao lado do promocional | Existe preço de tabela e condição especial (quase sempre no Fechamento) | Preço regular → justificativa → preço com regular riscado |
| **Preços Escalonados** | Planos Básico / Intermediário / Premium; extremos empurram para o alvo | Produto com planos (ex.: Professional / Business / Enterprise) | Comparativo de planos → destaque no plano-alvo |
| **Combos e Pacotes** | Soma dos itens avulsos vs. valor do pacote | Produto com muitos entregáveis e bônus com valor de mercado | "Valor × Preço" → lista de itens com valores → **Total recebido = R$** |
| **Benchmark Externo** | Preço de concorrentes, médias de mercado ou custo de fazer internamente | Há referência pública ou custo de montar sozinho (salários, ferramentas) | Tabela comparativa → custo de montar sozinho → produto |

**Apoios opcionais:** custo de oportunidade por case ("Para X, estar fora custaria R$ Y/mês"), ROI/break-even ("1 venda paga o investimento"), pergunta de desconto hipotético ("Se você pudesse ter 60% de desconto… seria cliente hoje?").

**Regras:**
- Sempre abrir com a lógica "primeiro o quanto vale, depois o preço".
- Os valores da ancoragem são do usuário (ou propostas marcadas). O agente valida coerência: total ancorado tipicamente **3,5×–6× o preço de tabela** nos exemplos de referência; fora disso, alerta.
- A ancoragem resume a oferta (relembra cada item) — é recapitulação, não conteúdo novo.

### 7.6 Bloco 6 — FECHAMENTO (preço e condição) · 4–10 slides
**Objetivo:** apresentar o preço e dar ao closer a estrutura que o script de fechamento usa.
**Estrutura padrão:**
1. **Preço regular / de tabela** (valor total + formas de pagamento)
2. **Justificativa da condição especial** — padrão de referência: "Economia Comercial, Administrativa e Financeira" (decisão em 1 dia × 30/60 dias, custos C.A.F. repassados ao cliente), em sequência de 2–3 slides de construção
3. **Condição especial** com preço regular riscado (nome configurável: "Valor Protagonista", "Valor Acelerador de Resultado", "Valor Oportunidade" ou o nome do cliente)
4. Garantia / reversão de risco (se houver)
5. **[Opcional] Downsell unificado:** abertura do produto alternativo → mini-ancoragem → preço regular → condição especial

**Regras:** o agente usa exatamente os preços recebidos; parcelas calculadas devem bater (validação matemática obrigatória).

### 7.7 Encerramento
Slide final com a marca (opcional). Nenhum CTA de "compre agora" — o fechamento é conduzido pelo closer.

---

## 8. Biblioteca de arquétipos de slide (v0)

Cada slide do deck é uma instância de um **arquétipo**: um tipo de slide com função, fórmula de copy, limites de texto, layout e tipo de imagem definidos. A biblioteca é o coração da consistência. Versão inicial (será refinada na Fase 1 pela engenharia reversa dos 577 slides de referência):

| Código | Arquétipo | Bloco |
|---|---|---|
| E01 | Capa-Promessa | Empresa |
| E02 | Bio do Sócio | Empresa |
| E03 | Prova Numérica (prints/antes→depois) | Empresa |
| E04 | Trajetória & Mídia | Empresa |
| E05 | Parede de Clientes / Depoimentos | Empresa |
| E06 | Estudo de Caso | Empresa |
| E07 | Estrutura / Sede / Bastidores | Empresa |
| C01 | Cenário do Mercado Hoje | Cenário |
| C02 | Paraíso × Inferno | Cenário |
| C03 | Referência / Tendência Externa | Cenário |
| C04 | Riscos de Fazer Sozinho | Cenário |
| C05 | Armadilha da Alternativa | Cenário |
| C06 | Solução (Ilha Sagrada) | Cenário |
| C07 | Quanto Valeria Tudo Isso? | Cenário |
| C08 | Frase de Impacto / Metáfora | Cenário (ou qualquer) |
| M01 | Abertura do Método | Método |
| M02 | Mandala / Hub de Pilares | Método |
| M03 | Hub com Pilar Destacado | Método |
| M04 | Detalhe do Pilar | Método |
| M05 | Diagrama de Processo / Funil | Método |
| M06 | Hoje × Depois | Método |
| M07 | Simulação Numérica | Método |
| P01 | Abertura do Produto (4 pontos) | Produto |
| P02 | Entregável | Produto |
| P03 | O Que Você Vai Receber (grade) | Produto |
| P04 | Bônus | Produto |
| P05 | Jornada / Cronograma | Produto |
| P06 | Comparativo de Planos | Produto |
| P07 | Cereja do Bolo | Produto |
| P08 | Garantia | Produto / Fechamento |
| P09 | Dúvidas? | Produto |
| A01 | Quanto Vale? | Ancoragem |
| A02 | Valor × Preço | Ancoragem |
| A03 | Tabela de Valor (Total Recebido) | Ancoragem |
| A04 | Desconto Hipotético | Ancoragem |
| A05 | Custo de Oportunidade por Case | Ancoragem |
| A06 | Benchmark de Mercado / Custo de Montar Sozinho | Ancoragem |
| A07 | ROI / Break-even | Ancoragem |
| A08 | Escada de Escopo (Âncora Baixa) | Ancoragem |
| F01 | Preço Regular | Fechamento |
| F02 | Justificativa da Condição (Economia C.A.F.) | Fechamento |
| F03 | Condição Especial (preço riscado) | Fechamento |
| F04 | Abertura de Downsell | Fechamento (opcional) |
| F05 | Encerramento | Fechamento |

Cada arquétipo tem especificação completa (ver PRD Técnico, `knowledge/archetypes/`): objetivo, campos de copy com limite de caracteres, variações de layout, regras de imagem, exemplos reais de referência.

---

## 9. Padrões de copy

- **Idioma:** português do Brasil, tom de autoridade consultiva, direto, sem jargão de IA ("revolucione", "potencialize", "no cenário atual" ✗).
- **Títulos em caixa alta** curtos (até ~10 palavras); subtítulo explica o benefício.
- **Bullets:** máximo 6–8 por slide; cada bullet ≤ 12 palavras; começa com verbo ou resultado.
- **Números sempre concretos** e destacados ("de 650 mil para 2,2 milhões em 75 dias").
- **Benefício > característica** em entregáveis ("Nós treinamos por você o seu time de vendas" + "RESULTADO: aumento de conversão de 20 a 55%").
- **Linguagem do cliente:** reaproveitar termos e dores literais das transcrições.
- **Uma ideia por slide.** Se precisar de dois parágrafos, vira dois slides.
- **Notas do closer** em fala natural, com os pactos do script nas transições.

---

## 10. Identidade visual e padrões de design

### 10.1 Regra-mãe: a apresentação veste a marca da empresa vendedora
A apresentação é criada **na identidade visual da empresa vendedora**. O operador envia o manual da marca (e demais insumos visuais) e o deck segue essa identidade: logo, paleta, tipografia, elementos gráficos, estilo de imagem e tom visual.

As apresentações de referência ensinam **estrutura, ritmo, hierarquia e nível de acabamento** — não cores nem fontes. Ninguém deve olhar o deck de uma clínica e ver a cara da Full Sales.

### 10.2 Insumos de identidade visual
| Insumo | Prioridade | O que o agente extrai |
|---|---|---|
| **Manual da marca / brandbook** (PDF, imagens) | Principal | Logo e versões, área de proteção, usos proibidos, paleta oficial (HEX/RGB/CMYK), tipografia, grafismos, padrões, estilo fotográfico, tom de voz |
| **Arquivos de logo** (SVG, PDF, AI, EPS, PNG) | Obrigatório | Logo principal, versões (horizontal, vertical, símbolo, monocromática, negativa) |
| **Arquivos de fonte** (OTF/TTF/WOFF) | Recomendado | Fontes oficiais para usar no render |
| **Site** | Complementar / substituto | Cores e fontes em uso real, logo, imagens, estilo de interface |
| **Redes sociais** (Instagram etc.) | Complementar | Estilo de imagem, grafismos recorrentes, tratamento de fotos |
| **Materiais existentes** (apresentações, posts, peças) | Complementar | Padrões de layout que a marca já usa |

Se não houver manual, o agente reconstrói a identidade a partir de site, redes e logo, e marca o Brand Kit como **"IDENTIDADE INFERIDA — APROVAR"**.

### 10.3 O que o agente produz a partir da marca (Brand Kit da apresentação)
1. **Logos extraídos e tratados:** versões em vetor (vetorizando quando só houver bitmap), versões para fundo claro e escuro, símbolo isolado para marca d'água.
2. **Paleta com papéis definidos:** fundo principal, fundo alternativo, cor de destaque, destaque secundário, texto principal, texto secundário, cor de números/preços, cor de alerta (riscos, "inferno"), cor de sucesso (resultado, "paraíso") — todas derivadas da paleta oficial, com contraste validado para projeção.
3. **Hierarquia tipográfica:** fonte de título, fonte de corpo, fonte de números de destaque; escala de tamanhos, pesos, caixa (alta/baixa), espaçamento entre letras. Usa as fontes oficiais; se não estiverem disponíveis, escolhe a equivalente mais próxima e registra a substituição.
4. **Elementos gráficos da marca:** grafismos, formas, padrões, texturas e recortes do manual, recriados em vetor para uso em fundos, faixas e molduras.
5. **Biblioteca de ícones** no estilo da marca (traço, preenchimento, cantos, peso).
6. **Estilo de imagem:** direção fotográfica e de ilustração coerente com a marca (iluminação, temperatura de cor, grau de realismo, nível de sofisticação) aplicada a todas as imagens geradas.
7. **Mockups da marca:** dispositivos e superfícies (notebook, celular, tablet, cartões, materiais) exibindo prints e peças da empresa vendedora.
8. **Componentes de slide tematizados:** cabeçalho, rodapé, marca d'água, cartões, selos (BÔNUS, CASE), tabelas de preço, preço riscado, números gigantes — todos na linguagem visual da marca.
9. **Brand Board:** uma prancha-resumo com tudo acima + 3 slides de amostra, apresentada ao operador para aprovação **antes** de gerar o deck inteiro.

### 10.4 Regras de aplicação
- Respeitar área de proteção, tamanho mínimo e usos proibidos do logo definidos no manual.
- Cores fora da paleta só como variações (tons/sombras) da paleta oficial.
- Se a marca for clara (fundo branco), o deck pode ser claro; o "padrão escuro premium" das referências só vale quando combina com a marca.
- Quando a marca for fraca ou pobre em elementos, o agente **eleva** a identidade (cria grafismos, texturas e tratamentos derivados) sem contradizê-la, e marca as criações como proposta.

### 10.5 Padrões de design (estrutura herdada das referências)
- **Formato 16:9**, renderizado em 4K.
- **Hierarquia:** no máximo 3 níveis tipográficos por slide; títulos curtos e fortes; números gigantes em destaque.
- **Elementos recorrentes:** logo em marca d'água, faixa de cabeçalho com a marca, fundos com grafismos sutis da marca, cartões de destaque, ícones consistentes.
- **Imagens geradas** cinematográficas e conceituais, no estilo da marca — nunca banco de imagens genérico.
- **Materialidade:** prints reais em mockups de dispositivo com sombra e perspectiva.
- **Consistência:** mesmo estilo de ícones, mesma paleta e mesma família de imagens do início ao fim.
- **Legibilidade de projeção:** contraste mínimo WCAG AA; corpo de texto nunca menor que ~24 px em 1920×1080.
- **Respiro:** margens de segurança de 5% e grid de 12 colunas.

---

## 11. Funcionalidades do sistema

### 11.1 Núcleo (Engine) — fases 1 a 5
| # | Funcionalidade | Descrição |
|---|---|---|
| F1 | Ingestão de insumos | Upload de arquivos, colar texto, URLs (site/redes), formulário de preços e valores |
| F2 | Leitura e extração | Converte tudo em texto/imagem analisável; raspa site e redes |
| F3 | Briefing estruturado | Consolida empresa, sócios, provas, público, dores, GAP, método, produto, entregáveis, bônus, preços |
| F4 | Gate e perguntas de lacuna | Bloqueia se faltar o mínimo; gera perguntas objetivas |
| F5 | Estratégia | Big idea, ângulo, escolha da ancoragem, nome/estrutura do método, identidade visual |
| F6 | Storyboard | Sequência de slides por bloco com arquétipo, objetivo e pacto |
| F7 | Copy | Texto de cada slide + notas do closer |
| F8 | **Checkpoint de aprovação** | Operador revisa e edita roteiro e copy; aprova |
| F9 | Extração de identidade visual | Lê manual da marca, logos, fontes, site e redes; extrai/vetoriza logos, define paleta com papéis, hierarquia tipográfica, grafismos, ícones, estilo de imagem e mockups; gera o Brand Board para aprovação (seção 10) |
| F9b | Direção de arte | Aplica o Brand Kit aprovado: guia de estilo do deck + prompts de imagem por slide |
| F10 | Geração de imagens | Roteamento entre fal.ai / Recraft / Higgsfield; variações; seleção |
| F11 | Composição e renderização | Monta cada slide e renderiza PNG 4K |
| F12 | QA automático | Fidelidade de texto, transbordo, contraste, consistência, coerência de preço; autocorreção |
| F13 | Exportação | PDF alta, PDF leve, PNGs, Roteiro do Closer, Pendências, JSON |
| F14 | Edição pós-geração | Editar copy de um slide, trocar imagem, trocar arquétipo, reordenar, regenerar só o que mudou |
| F15 | Unificação de decks | Juntar produto principal + downsell em um PDF |

### 11.2 Sistema (frontend) — fase 6
| # | Funcionalidade |
|---|---|
| S1 | Login, organizações e permissões |
| S2 | Cadastro de Negócios (clientes) com brand kit e acervo de insumos reaproveitável |
| S3 | Cadastro de Produtos por negócio (com preços e entregáveis) |
| S4 | Wizard de nova apresentação (insumos → lacunas → roteiro → aprovação → geração) |
| S5 | Editor de roteiro (lista de slides, edição de copy inline, drag-and-drop de ordem) |
| S6 | Visualizador de slides com comentário e regenerar por slide |
| S7 | Progresso em tempo real da geração |
| S8 | Histórico de versões e download dos pacotes |
| S9 | Painel de custo por geração (tokens e imagens) |

---

## 12. Fluxo do usuário (visão de produto)

```
[1] Criar/abrir Negócio ──► [2] Subir insumos + preços ──► [3] Sistema lê e monta Briefing
        │                                                          │
        │                                              [4] Perguntas de lacuna? ──sim──► operador responde
        │                                                          │não
        ▼                                                          ▼
                                                      [5] Estratégia + Storyboard + Copy
                                                          ∥ (em paralelo) Extração da marca → Brand Board
                                                                   │
                                                      [6] CHECKPOINT: operador revisa/edita/aprova
                                                          roteiro + copy + Brand Board
                                                                   │
                                                      [7] Direção de arte + imagens + render
                                                                   │
                                                      [8] QA automático (corrige sozinho)
                                                                   │
                                                      [9] Preview → ajustes por slide → Exportar pacote
```

---

## 13. Roadmap por fases

| Fase | Nome | Entregável | Critério de saída |
|---|---|---|---|
| **0** | PRDs | Este documento + PRD Técnico | Aprovados pelo dono do projeto |
| **1** | Engenharia reversa | Catálogo dos 577 slides de referência classificados; biblioteca de arquétipos v1 com specs completas; renders de referência por arquétipo | Todo slide de referência mapeado a um arquétipo |
| **2** | Especificação do agente | Base de conhecimento (`knowledge/`): framework, arquétipos, regras de copy, ancoragem, design system, prompts de imagem, checklist de QA | Revisão linha a linha aprovada |
| **3** | Identidade visual, design system e templates | Extrator de marca (manual → Brand Kit + Brand Board) + templates de cada arquétipo parametrizados pelo Brand Kit + biblioteca de prompts de imagem com testes nos provedores habilitados | Mesmos slides renderizados em 3+ marcas diferentes, cada um fiel ao manual da marca e no nível de acabamento da referência em revisão cega |
| **4** | Engine (CLI) | Pipeline completo rodando localmente: insumos → PDF | Gera deck completo sem intervenção além do checkpoint |
| **5** | Estresse e calibração | Conjunto de avaliação (golden set), rubrica de qualidade, rodadas de iteração com casos reais | Nota média ≥ meta na rubrica; ≥ 90% dos slides aprovados sem edição |
| **6** | Sistema (frontend) | App web multiusuário sobre a mesma engine | Usuário externo gera um deck sozinho |

A Fase 6 só começa quando a Fase 5 atingir o critério de saída.

---

## 14. Métricas de qualidade

| Métrica | Meta inicial |
|---|---|
| Slides aprovados sem edição de copy | ≥ 90% |
| Slides aprovados sem regeneração visual | ≥ 85% |
| Erros de texto renderizado (acentos, números, R$) | 0 |
| Erros de cálculo de preço/parcela | 0 |
| Fabricação de prova detectada | 0 |
| Violações do manual da marca (logo, cor, fonte) | 0 |
| Nota da rubrica de qualidade (1–5) vs. referência | ≥ 4,5 |
| Tempo de geração (após aprovação do roteiro) | ≤ 30 min para ~80 slides |
| Custo por deck | Medido na Fase 5; meta definida depois |

**Rubrica de avaliação (por deck):** aderência ao framework · força da autoridade · clareza do GAP · lógica do método · desejo pelo produto · força da ancoragem · coerência do fechamento · fidelidade à marca da empresa vendedora · qualidade visual · consistência visual · legibilidade de projeção.

---

## 15. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Texto errado dentro de imagem gerada | Texto renderizado por composição tipográfica, não pelo modelo de imagem (ver PRD Técnico) + QA de leitura |
| Deck "com cara de Full Sales" em vez da marca da empresa vendedora | Regra 9 + Brand Kit obrigatório + checagem de aderência à marca no QA |
| Manual da marca incompleto ou marca pobre em elementos | Inferência a partir de site/redes + elevação controlada da identidade, marcada como proposta no Brand Board |
| Fontes oficiais indisponíveis (licença) | Upload das fontes pelo operador; senão, equivalente mais próxima registrada no Brand Board |
| Visual inconsistente entre slides | Brand kit do produto + guia de estilo + seed/estilo fixo por provedor + QA de consistência |
| Copy genérica ("cara de IA") | Base de conhecimento com exemplos reais, lista de termos proibidos, uso da linguagem literal das transcrições |
| Fabricação de provas | Regra de proveniência: todo número no deck precisa apontar para um trecho de insumo; senão vira pendência |
| Insumos fracos | Gate de mínimo + perguntas de lacuna |
| Custo alto de imagens | Geração só após aprovação do roteiro; reuso de fundos e elementos entre slides do mesmo bloco |
| Dependência de um provedor de imagem | Camada de abstração com roteamento e fallback entre fal.ai, Recraft e Higgsfield |

---

## 16. Glossário

- **GAP:** distância entre onde o lead está e onde quer chegar (números e objetivos qualitativos).
- **Pacto:** confirmação verbal do lead durante o pitch.
- **Ilha Sagrada:** o cenário de solução ideal apresentado antes de nomear o produto.
- **Mandala:** diagrama dos pilares do método.
- **Materialidade:** prova visual de que o entregável existe (print, mockup).
- **Ancoragem:** demonstrar o valor antes de mostrar o preço.
- **Condição especial / Valor Protagonista:** preço com desconto para decisão no ato.
- **C.A.F.:** custos Comerciais, Administrativos e Financeiros economizados pela decisão imediata.
- **Downsell:** produto alternativo de menor valor oferecido após o principal.
- **Arquétipo:** tipo padronizado de slide da biblioteca.
- **Brand Kit:** identidade visual da empresa vendedora traduzida para a apresentação (logos, paleta com papéis, tipografia, grafismos, ícones, estilo de imagem, mockups, componentes).
- **Brand Board:** prancha-resumo do Brand Kit com slides de amostra, aprovada pelo operador antes da geração.
- **Engine:** núcleo do sistema que executa o pipeline, independente da interface.
