# Codebook de arquétipos v1 (Fase 1)

**v1, consolidada na T6.** As regras calibradas no C1 com 59 slides do FSAI foram aplicadas aos 476 slides restantes. Veja o [catálogo dos 535 slides visíveis](../references/catalogo-slides.md) e as [fichas da biblioteca](README.md). A base é o [PRD Estrutural](../../docs/PRD-Estrutural.md) (§4, §7, §8 e §9) e o mapa local dos Scripts (`knowledge/references/mapa-script-deck.md`).

## 0. Nota de generalização
- Um arquétipo descreve a **função do slide no pitch** para qualquer empresa vendedora: o que o slide faz o lead sentir, pensar ou aceitar. Não descreve a Full Sales.
- Cores, fontes, verde/vermelho, glow, hexágonos e logotipos da FSS **não são sinais de arquétipo**. Mencionar cor só vale como sinal funcional genérico, por exemplo "código cromático de alerta" para dor ou risco.
- Números, nomes e valores citados nos exemplos são das referências. Servem para reconhecer padrões e nunca entram em decks de clientes.

## 1. Enums

### 1.1 `bloco`
| Valor | Função no pitch |
|---|---|
| EMPRESA | Autoridade da empresa vendedora e dos sócios: capa, bios, provas, cases. |
| CENARIO | Problema, GAP e urgência do mercado do lead, além do caminho certo ainda sem nome comercial. |
| METODO | Mecanismo proprietário: nome, pilares, como funciona. |
| PRODUTO | A oferta comercial: o que o cliente recebe, entregável por entregável. |
| ANCORAGEM | Valor percebido antes do preço, recapitulando a oferta. |
| FECHAMENTO | Preço de tabela, justificativa, condição especial, downsell e encerramento. |
| FORA | Slide estrutural ou fora do framework: divisor, abertura de reunião, agenda, material sem função de venda. |

### 1.2 `pitch`
- `principal`: slides do produto principal. É o valor padrão.
- `downsell-1`, `downsell-2`…: todos os slides de um produto alternativo apresentado **depois** da condição especial do principal, a partir do F04 inclusive. A numeração segue a ordem de aparição.

### 1.3 `confianca`
| Valor | Critério objetivo |
|---|---|
| `alta` | O título ou o texto declara a função, ou a forma canônica é inequívoca (bio com nome e credenciais, "Riscos de fazer sozinho", "Dúvidas?"), e só um código cabe depois de aplicar o "não confundir". |
| `media` | Dois códigos são plausíveis e a escolha saiu de uma regra deste codebook, ou a função foi inferida pela vizinhança (sem título, texto só na imagem), ou o código é um candidato estrutural. Explique em `obs` qual seria a alternativa. |
| `baixa` | A função não é clara nem com regra e vizinhança, nenhum código cabe bem ou o slide tem três ou mais leituras. `obs` deve trazer a dúvida. Esses slides vão para a revisão do dono. |

## 2. Esquema fixo do CSV
Arquivo `referencias/classificacao/<deck>.csv`, em UTF-8, com vírgula como separador e **todos os campos entre aspas**. Cabeçalho exato:

```
id,deck,pos,pitch,bloco,arquetipo,variante_layout,confianca,texto_em_imagem,tipos_imagem,titulo_resumido,obs
```

| Campo | Regra |
|---|---|
| `id` | `<deck>-sNNN`, igual ao `fsai.json` (posição original; ocultos pulados). Uma linha por slide visível, na ordem do JSON. |
| `deck` | Sigla do deck (`apt`, `fsai`, `vx`, `enx`, `fullstack`). |
| `pos` | Inteiro igual ao `pos` do JSON. |
| `pitch` | Enum 1.2. |
| `bloco` | Enum 1.1. É a **posição** do slide na sequência (ver regra R7). |
| `arquetipo` | Um código deste codebook. Exatamente um. |
| `variante_layout` | Descritor curto, minúsculo, com hífens. `+` separa regiões, `\|` separa metades num split e `-esq`, `-dir`, `-topo`, `-rodape` ou `-centro` indica posição. Exemplos: `foto-esq+nome+bullets-dir`, `grade-3x2-cards-icones`, `numero-gigante-centro`. É preliminar: o diretor de arte formaliza depois. |
| `confianca` | `alta`, `media` ou `baixa`, sem acento. |
| `texto_em_imagem` | `s` ou `n` (regra R6). |
| `tipos_imagem` | Um ou mais de `fundo\|hero\|icone\|foto-real\|mockup\|print\|grafico\|nenhum`, separados por `\|`. `nenhum` vai sozinho. |
| `titulo_resumido` | Até 60 caracteres: o título do slide ou, se não houver, uma descrição curta. |
| `obs` | Até 120 caracteres. É obrigatório quando a confiança é `media` ou `baixa`, quando o slide tem dupla função (`+CÓDIGO`) e quando há inconsistência de valor. Nos demais casos use `-`. |

**Definições de `tipos_imagem`**
- `fundo`: imagem ou textura de fundo perceptível que compõe a cena (circuitos, partículas, foto desfocada). Cor chapada e degradê simples não contam.
- `hero`: imagem de destaque ilustrativa (render 3D, objeto, ícone gigante, mão, robô) que não é foto de pessoa real nem print.
- `icone`: ícones ou pictogramas pequenos e médios, inclusive repetidos em grade. Também logotipos pequenos de terceiros.
- `foto-real`: fotografia de pessoas, lugares ou eventos reais, inclusive pessoas reais numa videochamada.
- `mockup`: dispositivo ou objeto (notebook, celular, tablet, card, livro) emoldurando um conteúdo.
- `print`: captura real de tela, planilha, documento, CRM ou conversa. Pode vir dentro de um mockup; nesse caso marque os dois.
- `grafico`: gráfico de dados, ou diagrama/tabela/mandala desenhados como arte.
- `nenhum`: só texto e formas simples.

## 3. Regras de decisão

**R1. Um slide, um código.** Cada slide recebe exatamente um código principal.

**R2. A função vence a forma.** Pergunte "o que este slide faz no pitch?" antes de olhar o layout. Exemplos:
- Grade de logos de terceiros que não são clientes, mostrada como tendência, é C03, não E05.
- Lista numerada dentro de um pilar é M04, não M05.
- Número de valor de mercado dentro de um entregável é P02, não A03.

**R3. Sequências**
- Hub repetido com um pilar destacado é **M03** a cada repetição. O primeiro hub completo sem destaque é **M02**. Um hub sem destaque no fim do método, ou com bullets por pilar, também é **M02** (recapitulação).
- Construção do C.A.F. em vários slides: **cada** slide é **F02**.
- A tabela de valor construída em vários slides (itens entrando aos poucos) é **A03** em cada um.
- O P01 pode ocupar 2 slides: revelação do produto (nome + definição) e "No que consiste / 4 pontos". Os dois são **P01**.
- Estudo de caso em vários slides (abertura do case + prints) é **E06** em cada um.
- Paraíso × Inferno em 2 slides: o slide de dores continua **C01** se for a lista de dores do mercado. O slide seguinte, que espelha item a item o estado ideal, é **C02**. Anote o par em `obs`.

**R4. Downsell**
- O downsell só existe **depois** da condição especial (F03) do principal e é **outro produto**, com outro nome e outro escopo.
- O primeiro slide do downsell é **F04**, com `pitch=downsell-1` e `bloco=PRODUTO`. Os seguintes usam o código pela função (P02, A03, F01, F03…), com o mesmo `pitch` e o `bloco` pela posição. Numere os próximos produtos alternativos pela ordem de abertura.
- Uma segunda condição de preço do **mesmo** produto (queda, "Valor Acelerado") **não** é downsell: é F03 com `pitch=principal` e "2ª condição" em `obs`.

**R5. Slide com duas funções.** O código principal é o da função dominante: a que ocupa o título ou a maior área ou hierarquia tipográfica. A função secundária vai em `obs` como `+CÓDIGO (descrição)`. Exemplo: fsai-s060 é A03 com `+A04` (desconto hipotético no rodapé).

**R6. Texto dentro da imagem**
- Marque `texto_em_imagem=s` quando a **copy do slide** (título, rótulo, número, frase, legenda de diagrama ou tabela) está rasterizada e não existe como caixa de texto.
- Sinais: o texto aparece no render mas não em `textos` da extração, ou `text_in_image_suspect=true`, que é só um indício.
- Não contam:
  - logotipos e wordmarks;
  - o conteúdo nativo de prints e mockups autênticos (planilha, CRM, WhatsApp), que é prova ou materialidade e não copy;
  - exceção: callouts, setas ou rótulos desenhados por cima da imagem contam.
- A classificação usa o texto lido no render, venha de onde vier.

**R7. Fronteiras entre blocos**
- **Contiguidade.** Os blocos aparecem em ordem fixa e em faixas contínuas. Um slide entre dois slides do mesmo bloco pertence a esse bloco; só FORA pode interromper uma faixa. Códigos de função transversal (E06 reusado no método, C08, P08) recebem o `bloco` da posição.
- **EMPRESA → CENARIO:** o primeiro slide cujo sujeito é o mercado, o lead ou uma tendência, e não a empresa vendedora.
- **CENARIO → METODO:** o primeiro slide que apresenta o mecanismo **proprietário** da vendedora, por exemplo pelo anúncio formal do método, pela mandala ou pelo funil com a solução inserida. Uma menção ao nome dentro de um contraste de cenários pode continuar em CENARIO (s013). Solução genérica sem nome próprio é C06.
- **METODO → PRODUTO:** o primeiro slide que nomeia o produto comercial ou fala do que o cliente **recebe** (entregáveis, formatos, frequência, acesso). O método explica **como funciona**; o produto lista **o que se recebe**.
- **PRODUTO → ANCORAGEM:** o primeiro slide sobre "valor", depois de P09 ou do último entregável. Um valor de mercado dentro de um entregável continua P02.
- **ANCORAGEM → FECHAMENTO:** o primeiro slide com o **preço a pagar** (tabela). Soma de valores e total recebido é ANCORAGEM. Preço de tabela e condição é FECHAMENTO, mesmo se o rótulo disser "valor".
- **FORA:** divisores e slides sem função de venda. Um divisor que também revela o produto (nome + definição) é P01, não X01.

**R8. Código novo.** Use um código candidato só quando nenhum código aprovado cabe pela função. Na dúvida, use o código aprovado mais próximo com `confianca=media` e descreva em `obs`. Não crie códigos no CSV: códigos fora deste codebook são inválidos.

**R9. Procedimento por slide.** Siga esta ordem:
1. Defina o `pitch`.
2. Defina o `bloco` (R7).
3. Liste os candidatos do bloco pelos sinais.
4. Aplique o "não confundir com".
5. Se houver duas funções, aplique R5.
6. Preencha variante, imagem, texto em imagem e confiança.

## 4. Códigos

Formato: **Função** (1–2 linhas) · **Sinais** (o que se vê) · **Não confundir com** · **fsai** (exemplos).

### EMPRESA

**E01 · Capa-Promessa**
- Função: abre o deck, apresenta empresa ou produto e, idealmente, a promessa ("oportunidade de [transformação] para ter [benefícios]").
- Sinais: primeira posição do pitch, ou primeira depois de um FORA; logo em destaque; pouco texto; frase-promessa, quando houver.
- Não confundir com:
  - slide final só com logo → F05;
  - divisor no meio do deck com nome de seção → X01;
  - revelação do produto no meio do deck → P01.
- fsai: s001 (capa só com logo, sem promessa).

**E02 · Bio do Sócio**
- Função: autoridade individual de um sócio ou especialista da empresa vendedora.
- Sinais: foto de **uma** pessoa; nome em destaque; 3–8 credenciais (anos, faturamento, pessoas treinadas, formações, parcerias).
- Não confundir com:
  - mosaico de fotos dos sócios sem credenciais → E08;
  - pessoa cliente com resultado → E06 ou E05;
  - equipe ou time → E07.
- fsai: s002, s005, s007.

**E03 · Prova Numérica**
- Função: prova do resultado **da própria empresa vendedora** ou dos sócios com número concreto (vendas, faturamento, crescimento, ROI).
- Sinais: R$ ou % em destaque; print de planilha, dashboard ou gerenciador; setas ou círculos; "de X para Y"; período.
- Não confundir com:
  - número de um cliente nomeado → E06;
  - número de mercado ou de estudo → C03;
  - credenciais em lista ao lado da foto → E02;
  - valores de oferta → A ou F.
- fsai: s003, s004.

**E04 · Trajetória & Mídia**
- Função: marcos da empresa no tempo (fundação, crescimento, sede nova, eventos, aparições em mídia, prêmios).
- Sinais: anos e datas da empresa; linha do tempo; logos de veículos; capa de matéria; prêmio ou placa com legenda; evento com nome.
- Não confundir com:
  - mosaico sem marco, data nem legenda → E08;
  - linha do tempo do mercado → C03;
  - sede ou bastidores sem eixo temporal → E07.
- fsai: sem instância no fsai.

**E05 · Parede de Clientes / Depoimentos**
- Função: prova social em volume ("muita gente confia").
- Sinais: grade de logos de **clientes**; mosaico de prints de depoimento ou WhatsApp; vários rostos de clientes; "quem já confia".
- Não confundir com:
  - logos de empresas que não são clientes, usadas como tendência → C03;
  - um único cliente com número e ações → E06.
- fsai: sem instância no fsai.

**E06 · Estudo de Caso**
- Função: um cliente da vendedora, com resultado numérico, prazo e o que fez (ligado ao método).
- Sinais: "ESTUDO DE CASO #N", "CASE:", "O QUE FEZ:"; nome e segmento do cliente; antes → depois. Pode aparecer reusado no método (bloco da posição, R7).
- Não confundir com:
  - resultado da própria vendedora → E03;
  - depoimento sem número → E05;
  - custo de oportunidade calculado sobre um case → A05.
- fsai: sem instância no fsai.

**E07 · Estrutura / Sede / Bastidores**
- Função: materialidade operacional da empresa (sede, escritórios, equipe, estúdio, operação acontecendo).
- Sinais: fotos do espaço físico ou do time; "nossa estrutura", "nosso time", números de equipe.
- Não confundir com:
  - vida pessoal e conquistas dos sócios → E08;
  - palco ou evento datado como marco → E04.
- fsai: sem instância no fsai.

**E08 · Mosaico de Conquistas dos Sócios** (aprovado no C1)
- Função: autoridade por status e vivência dos sócios (palcos, viagens, bens, encontros com referências, bastidores pessoais), sem números nem marcos datados.
- Sinais: grade ou mosaico de 4 ou mais fotos reais dos sócios; título do tipo "conquistas", "nossa vida", ou nenhum texto; logo depois das bios.
- Não confundir com:
  - E04, se as fotos têm data, marco ou veículo de mídia como eixo;
  - E07, se o sujeito é a empresa (sede, time);
  - E05, se as pessoas são clientes.
- Justificativa: o fsai dedica 2 slides a essa função e nenhum v0 cobre status pessoal. Forçar E04 transformaria E04 em código genérico.
- fsai: s006, s008.

### CENARIO

**C01 · Cenário do Mercado Hoje**
- Função: materializa a dor atual do segmento do lead.
- Sinais: "cenário atual", "hoje", "empresas sem X"; 4–10 bullets de problemas; ícone ou código cromático de alerta.
- Não confundir com:
  - contraste explícito com o ideal no mesmo slide → C02;
  - riscos de tentar resolver → C04;
  - dado externo com fonte → C03.
- fsai: s012.

**C02 · Paraíso × Inferno**
- Função: contrasta a realidade com o estado ideal e torna o GAP visível.
- Sinais: duas colunas (com × sem, inferno × paraíso), ou um slide que espelha item a item a lista de dores imediatamente anterior (R3).
- Não confundir com:
  - antes × depois com o método nomeado → M06;
  - benefícios futuros + pergunta de valor → C07;
  - ingredientes do caminho certo → C06.
- fsai: s013 (metade "paraíso" do par s012/s013).

**C03 · Referência / Tendência Externa**
- Função: uma autoridade externa confirma a urgência (estudo, grandes empresas, outro país, ondas tecnológicas).
- Sinais: "fonte:"; gráfico de mercado; anos históricos; logos de empresas famosas que **não** são clientes; "as maiores empresas já…".
- Não confundir com:
  - logos de clientes → E05;
  - dores sem referência externa → C01;
  - número da própria vendedora → E03.
- fsai: s009, s010, s011.

**C04 · Riscos de Fazer Sozinho**
- Função: mostra o que dá errado se o lead tentar resolver sem a vendedora.
- Sinais: "riscos"; 6–8 itens com ícones em grade ou radial; alerta.
- Não confundir com:
  - uma alternativa específica e suas falhas → C05;
  - dores atuais → C01.
- fsai: s014.

**C05 · Armadilha da Alternativa**
- Função: desmonta **uma** alternativa concreta que o lead consideraria (contratar alguém, ferramenta genérica, delegar ao gerente).
- Sinais: o título nomeia a alternativa; lista de falhas; moldura de erro ou "x".
- Não confundir com: grade de riscos genéricos → C04.
- fsai: s015.

**C06 · Solução (Ilha Sagrada)**
- Função: apresenta o caminho certo como fórmula ou ingredientes, ainda **sem** o nome comercial do produto nem os pilares proprietários.
- Sinais: soma ou interseção de componentes (A + B + C); "o que funciona é…"; "não há nada mais…".
- Não confundir com:
  - método nomeado com pilares → M01 ou M02;
  - frase sem estrutura → C08;
  - contraste → C02.
- fsai: s016.

**C07 · Quanto Valeria Tudo Isso?**
- Função: grade de benefícios do estado futuro fechada com a pergunta de valor. Carrega o pacto de saída do cenário.
- Sinais: "quanto valeria…", "não seria perfeito?", "depois de…"; 4–8 benefícios em cards.
- Não confundir com:
  - "Quanto vale?" sobre o produto, depois de P09 → A01;
  - contraste → C02.
- fsai: s017.

**C08 · Frase de Impacto / Metáfora**
- Função: uma ideia de efeito (frase, metáfora, provocação) que marca a virada. Aparece em qualquer bloco; o bloco é o da posição.
- Sinais: até cerca de 25 palavras; sem bullets; imagem hero forte.
- Não confundir com:
  - divisor só com o nome da seção → X01;
  - fórmula da solução → C06;
  - capa → E01.
- fsai: s018.

### METODO

**M01 · Abertura do Método**
- Função: apresenta o nome do método proprietário e a promessa, antes de mostrar os pilares.
- Sinais: nome do método em destaque; "conheça o método"; sem diagrama de pilares.
- Não confundir com:
  - hub com pilares → M02;
  - nome do produto comercial → P01;
  - divisor sem promessa → X01.
- fsai: sem instância no fsai (o método abre direto com M05, s019).

**M02 · Mandala / Hub de Pilares**
- Função: visão geral do método em 4–7 pilares, sem destaque individual. Também serve de recapitulação no fim do método (com ou sem bullets por pilar). É o lugar do pacto "1º, 2º e 3º".
- Sinais: diagrama radial, hexagonal ou em roda; nome do método no centro; pilares numerados.
- Não confundir com: o mesmo hub com um pilar destacado → M03.
- fsai: s020 (abertura), s041 (recap com bullets por pilar).

**M03 · Hub com Pilar Destacado**
- Função: navegação. Repete o hub com um pilar realçado e anuncia o detalhe desse pilar.
- Sinais: o mesmo diagrama do M02 com brilho, cor ou zoom em **um** segmento; quase sem texto novo.
- Não confundir com: hub sem destaque → M02 (R3).
- fsai: s021, s025, s030, s033, s036, s038.

**M04 · Detalhe do Pilar**
- Função: explica um pilar (como funciona, benefício, materialidade).
- Sinais:
  - vem depois de um M03;
  - cabeçalho, rodapé ou título com o nome do pilar;
  - lista, cards ou passos;
  - print ou mockup do mecanismo.
- Não confundir com:
  - algo que o cliente **recebe** como item da oferta, depois do P01 → P02;
  - fluxo do método inteiro → M05.
- Passos internos de um pilar continuam M04, mesmo numerados.
- fsai: s023, s024, s026, s027, s028, s029, s031, s032, s034, s035, s037, s039, s040.

**M05 · Diagrama de Processo / Funil**
- Função: mostra o método inteiro como fluxo, ou o funil do lead com a solução da vendedora inserida.
- Sinais: caixas e setas da entrada à entrega; etapas sequenciais; funil.
- Não confundir com:
  - passos de um único pilar → M04;
  - fases no tempo do contrato → P05.
- fsai: s019.

**M06 · Hoje × Depois**
- Função: compara o antes e o depois do lead com o método aplicado.
- Sinais: duas colunas "hoje" × "com [método]"; métricas antes e depois.
- Não confundir com: contraste genérico do mercado, sem método → C02.
- fsai: sem instância no fsai.

**M07 · Simulação Numérica**
- Função: calcula o ganho do método (empilhamento de otimizações, calculadora).
- Sinais: tabela ou cascata de números com operações; "se você aumentar X%…".
- Não confundir com:
  - retorno sobre o **preço** do produto → A07;
  - estudo externo → C03.
- fsai: sem instância no fsai.

### PRODUTO

**P01 · Abertura do Produto (4 pontos)**
- Função: revela o produto comercial e define o programa ("No que consiste o [Produto]" + 4 pontos). Pode ocupar 2 slides (R3).
- Sinais: nome ou logo do produto; "no que consiste"; "4 pontos que definem"; duração do ciclo.
- Não confundir com:
  - um entregável isolado → P02;
  - grade de todos os entregáveis → P03;
  - divisor sem definição → X01.
- fsai: s042 (revelação), s043 (4 pontos).

**P02 · Entregável**
- Função: um entregável por slide (título forte + benefício + materialidade + valor de mercado opcional).
- Sinais: nome do entregável; 1–5 bullets ou um parágrafo; print, mockup ou foto; "Valor de mercado: R$", quando houver.
- Não confundir com:
  - entregável marcado como bônus → P04;
  - último entregável com tratamento de impacto → P07;
  - explicação do mecanismo dentro de um pilar → M04.
- Abertura de um grupo de entregáveis (macro-entregável com sub-itens) também é P02.
- fsai: s044, s047, s048, s049, s050, s051, s053, s054, s055, s056.

**P03 · O Que Você Vai Receber (grade)**
- Função: visão de todos os entregáveis num slide, **sem** valores.
- Sinais: grade ou lista de todos os itens; "o que você vai receber".
- Não confundir com:
  - a mesma lista com valores e total → A03;
  - 4 pontos que definem → P01.
- fsai: sem instância no fsai.

**P04 · Bônus**
- Função: item extra marcado como bônus, geralmente com selo e valor.
- Sinais: "BÔNUS", selo, "presente", "grátis".
- Não confundir com: entregável regular → P02.
- fsai: sem instância no fsai.

**P05 · Jornada / Cronograma**
- Função: mostra como será a jornada do cliente no tempo (fases, meses, marcos do contrato).
- Sinais: linha do tempo com meses ou semanas; "sua jornada"; fases numeradas da entrega.
- Não confundir com:
  - processo do método → M05;
  - onboarding como item da oferta → P02.
- fsai: sem instância no fsai.

**P06 · Comparativo de Planos**
- Função: planos ou versões lado a lado, com os extremos empurrando para o plano-alvo.
- Sinais: 2–4 colunas de planos com checks; destaque no plano-alvo.
- Não confundir com:
  - preço único de tabela → F01;
  - condição especial → F03.
- fsai: sem instância no fsai.

**P07 · Cereja do Bolo**
- Função: o último entregável, o mais desejável, apresentado com mais impacto (evento, imersão, acesso exclusivo).
- Sinais: posição final entre os entregáveis **e** tratamento visual maior (foto de evento, título maior, "e não para por aí", "exclusivo").
- Não confundir com: o último P02 sem destaque. A posição sozinha não basta.
- fsai: sem instância no fsai (o último entregável, s056, é P02 comum).

**P08 · Garantia**
- Função: reversão de risco.
- Sinais: selo; "garantia de X dias"; "devolvemos".
- O bloco é o da posição: antes de P09 é PRODUTO; depois do preço é FECHAMENTO.
- fsai: sem instância no fsai.

**P09 · Dúvidas?**
- Função: pausa para perguntas e lugar dos pactos finais do produto ("Utilizaria?", "de 0 a 10", "posso te considerar cliente?").
- Sinais: "Dúvidas?" ou "Ficou alguma dúvida?" isolado; ponto de interrogação gráfico.
- Não confundir com: "Quanto vale?" → A01.
- fsai: s057.

### ANCORAGEM

**A01 · Quanto Vale?**
- Função: abre a ancoragem com a lógica "primeiro o quanto vale".
- Sinais: "Quanto vale?" isolado, sem números.
- Não confundir com:
  - "quanto valeria tudo isso", com benefícios, no cenário → C07;
  - metáfora valor × preço → A02.
- fsai: s058.

**A02 · Valor × Preço**
- Função: separa valor (o que se recebe) de preço (o que se paga).
- Sinais: "VALOR × PREÇO"; "quanto vale" × "quanto você paga"; metáfora, como a do apartamento.
- Não confundir com: a lista de itens com valores → A03.
- fsai: s059.

**A03 · Tabela de Valor (Total Recebido)**
- Função: recapitula cada item com seu valor de mercado e soma (tipo Combos e Pacotes).
- Sinais: lista de entregáveis com R$ por item; "Total recebido = R$"; linhas pontilhadas.
- Não confundir com:
  - a grade sem valores → P03;
  - preço de tabela → F01.
- fsai: s060.

**A04 · Desconto Hipotético**
- Função: pergunta de compromisso ("Se você pudesse ter X% de desconto… seria cliente hoje?").
- Sinais: percentual hipotético; valor resultante; pergunta direta.
- Não confundir com: condição especial real → F03. Quando vem embutido na tabela, é função secundária (R5).
- fsai: s060 como função secundária (código principal A03).

**A05 · Custo de Oportunidade por Case**
- Função: o quanto o lead perde por mês ou ano sem a solução, calculado sobre um case.
- Sinais: "para X, estar fora custaria R$ Y/mês"; case + cálculo.
- Não confundir com:
  - o case em si → E06;
  - retorno sobre o preço → A07.
- fsai: sem instância no fsai.

**A06 · Benchmark de Mercado / Custo de Montar Sozinho**
- Função: compara com o preço de concorrentes ou com o custo de montar internamente (salários, ferramentas).
- Sinais: tabela de custos internos; "contratar um X custa R$"; concorrentes.
- Não confundir com: riscos de fazer sozinho, sem valores → C04.
- fsai: sem instância no fsai.

**A07 · ROI / Break-even**
- Função: mostra que o investimento se paga (1 venda paga; valor por sócio por dia).
- Sinais: "se paga com"; "R$ X por dia"; cálculo de retorno sobre o preço.
- Não confundir com: simulação de ganho do método, sem preço → M07.
- fsai: sem instância no fsai.

**A08 · Escada de Escopo (Âncora Baixa)**
- Função: começa com uma entrada baixa e soma módulos até o total.
- Sinais: degraus ou blocos que se acumulam; "+ módulo"; subtotal progressivo.
- Não confundir com: a tabela completa de uma vez → A03.
- fsai: sem instância no fsai.

### FECHAMENTO

**F01 · Preço Regular**
- Função: apresenta o preço de tabela e as formas de pagamento. Pode trazer a recapitulação dos itens ao lado.
- Sinais: "preço", "investimento", "valor de tabela"; R$ do preço; parcelas, setup e mensalidade.
- O rótulo pode ser "valor": vale o número ser o preço a pagar (R7).
- Não confundir com:
  - soma de valores de mercado → A03;
  - preço com a condição especial → F03.
- fsai: s061.

**F02 · Justificativa da Condição (Economia C.A.F.)**
- Função: explica por que existe uma condição especial (decidir hoje economiza custos comerciais, administrativos e financeiros, repassados ao cliente). Pode ocupar 2–3 slides (R3).
- Sinais: "economia", "decisão hoje", custos listados, "repassamos".
- Não confundir com: o slide com o preço da condição → F03.
- fsai: sem instância no fsai (a justificativa fica só na fala do closer).

**F03 · Condição Especial**
- Função: mostra o preço da condição com o regular riscado ou lado a lado. O nome é configurável ("Valor Protagonista", "Valor Acelerado"…).
- Sinais: dois preços; o regular riscado ou em painel secundário; nome da condição; asterisco; parcelas.
- Uma segunda queda de preço do mesmo produto é F03 com "2ª condição" em `obs` (R4).
- Não confundir com:
  - preço único → F01;
  - desconto hipotético → A04;
  - produto alternativo → F04.
- fsai: s062, s063 (2ª condição).

**F04 · Abertura de Downsell**
- Função: abre o produto alternativo depois do fechamento do principal.
- Sinais: novo nome de produto depois de um F03; "outra opção", "versão", "imersão"; o primeiro slide com `pitch=downsell-1`.
- Não confundir com: uma queda de preço do mesmo produto → F03.
- fsai: sem instância no fsai.

**F05 · Encerramento**
- Função: fecha o deck com a marca ou um agradecimento, sem preço e sem CTA.
- Sinais: último slide; logo; "obrigado"; contatos.
- Não confundir com: capa → E01.
- fsai: sem instância no fsai.

### FORA (códigos novos v0.9 — candidatos)
Justificativa comum: o PRD não tem códigos para slides estruturais, e a classificação em massa precisa de um destino objetivo para eles em vez de forçar um código de venda. Nenhum aparece no fsai.

**X01 · Divisor de Seção** (novo v0.9 — candidato)
- Função: separa blocos ou subseções e só anuncia o nome da seção.
- Sinais: nome de bloco ou seção ("Método", "Nossa empresa", "Parte 2"); sem promessa, sem lista, sem dados.
- Não confundir com:
  - revelação do produto com definição → P01;
  - abertura do método com promessa → M01;
  - frase de efeito → C08.
- fsai: sem instância no fsai.

**X02 · Abertura de Reunião / Agenda** (novo v0.9 — candidato)
- Função: conduz a reunião, não o pitch (agenda, objetivo da call, regras, "3 intenções", boas-vindas ao lead).
- Sinais: "agenda", "objetivo desta reunião", tópicos da call, nome do lead.
- Não confundir com: capa do deck → E01.
- fsai: sem instância no fsai.

**X03 · Fora do Framework (outro)** (novo v0.9 — candidato)
- Função: o slide não serve a nenhum bloco (mapa mental do cliente feito na call, funil de indicação ou embaixadores fora da oferta, vídeo solto, slide em branco, rascunho).
- Sinais: conteúdo sem relação com a venda do produto do deck.
- `obs` é obrigatório e descreve o que é. Programa de indicação oferecido como item da oferta é P02 ou P04, não X03.
- fsai: sem instância no fsai.

## 5. Calibração fsai (resumo)

| Bloco | Faixa de ids | Nº |
|---|---|---|
| EMPRESA | s001–s008 | 8 |
| CENARIO | s009–s018 | 10 |
| METODO | s019–s041 | 22 |
| PRODUTO | s042–s057 | 13 |
| ANCORAGEM | s058–s060 | 3 |
| FECHAMENTO | s061–s063 | 3 |
| FORA | nenhum | 0 |

- Ancoragem do fsai: Combos e Pacotes (A03, total recebido) como principal, com Desconto Hipotético (A04) de apoio.
- Fechamento: F01 → F03 → F03 (2ª condição), sem F02 em slide.
- [CSV de calibração FSAI](../references/fsai-calibracao.csv) com 59 linhas, na ordem original. Os quatro slides ocultos (s022, s045, s046 e s052) foram excluídos. A cópia operacional está em `referencias/classificacao/fsai.csv`.
- O C1 aprovou E08 (s006 e s008) e confirmou C02 em s013 e C08 em s018. X01, X02 e X03 seguem como candidatos sem ocorrência no piloto.
- A referência apresenta um valor divergente para a integração com CRM (s047 × s060/s061), uma grafia monetária irregular nas duas tabelas e um cabeçalho de CRM reaproveitado no slide de operação humana (s037). As observações do CSV registram essas ocorrências.
- Conferência do CSV: 59 IDs na ordem da extração, quatro ocultos excluídos, 12 campos por linha, códigos e campos categóricos válidos, 55 classificações de confiança alta e quatro de confiança média.

## 6. Histórico
- v0 (PRD §8): 44 códigos.
- v0.9 (2026-11-26, T5): definições, sinais e regras de decisão. Candidatos apresentados: E08, X01, X02 e X03.
- v1 (2026-11-26, T6) — classificação dos cinco decks, fichas por arquétipo e exemplares locais. E08 adotado. X01–X03 seguem como candidatos estruturais para catalogação.
