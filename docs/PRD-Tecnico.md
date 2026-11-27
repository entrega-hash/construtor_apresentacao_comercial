# PRD Técnico — Construtor de Apresentações Comerciais

> Versão 1.0 · 26/11/2026 · Status: rascunho para validação
> Documento irmão: [PRD-Estrutural.md](PRD-Estrutural.md) (leia primeiro — define O QUE; este define COMO)
> Público: LLM desenvolvedora (no-code/low-code) e desenvolvedores humanos. Siga as decisões aqui; não troque stack sem registrar um ADR (seção 16).

> Atualização operacional · 27/11/2026. O checkpoint humano descrito neste PRD é parte do fluxo assistido. A produção editorial autônoma usa o [protocolo atual](../knowledge/producao-autonoma.md) e a [rota direta da CLI](../packages/engine/README.md#roteiro-comercial-editorial).

---

## 1. Resumo da arquitetura

O sistema tem **três camadas** desacopladas:

1. **Engine** (núcleo) — biblioteca TypeScript que executa o pipeline inteiro: insumos → briefing → roteiro → copy → imagens → render → QA → PDF. Roda como **CLI** nas fases 1–5 e como **Worker** na fase 6. É a mesma base de código nos dois casos.
2. **Knowledge** — base de conhecimento versionada em arquivos (framework, arquétipos, regras de copy, ancoragem, design system, prompts). É o "cérebro" do agente; muda muito durante o estresse, por isso fica fora do código.
3. **App** (fase 6) — frontend web + backend gerenciado (Supabase) que enfileira jobs para o Worker.

```
                    ┌──────────────────────────── FASE 6 ────────────────────────────┐
                    │  Web App (React/Vite)  ──►  Supabase (Auth, Postgres, Storage,  │
                    │                              Realtime, Edge Functions)          │
                    └───────────────────────────────┬────────────────────────────────┘
                                                    │ jobs (fila no Postgres)
                                                    ▼
 ┌──────────────── FASES 1–5 ────────────────┐   ┌──────────── Worker (container) ─────────────┐
 │ CLI local:  pnpm engine run <caso>        │   │  mesma Engine + Playwright/Chromium          │
 └───────────────────┬───────────────────────┘   └───────────────────┬─────────────────────────┘
                     └──────────────────┬────────────────────────────┘
                                        ▼
                ┌──────────────────────── ENGINE ─────────────────────────┐
                │ ingest → brief → gaps → strategy → storyboard → copy     │
                │ → [CHECKPOINT humano] → artdirection → images → compose  │
                │ → render → qa(loop) → export                             │
                └───┬──────────────┬──────────────┬──────────────┬────────┘
                    ▼              ▼              ▼              ▼
              Claude API      fal.ai API     Recraft API    Higgsfield API
              (texto+visão)   (imagem)       (vetor/ícone)  (cinemático)
                    ▲
              knowledge/ (markdown + JSON versionados, carregados com prompt caching)
```

---

## 2. Decisão central: como produzir slides-imagem com design bom e texto exato

**Requisito:** saída = PDF de imagens em alta resolução. PPTX está descartado.

**Problema:** modelos de imagem geram visual excelente, mas erram texto longo em português (acentos, "R$ 328.000,00", listas de 8 bullets). Em apresentação de vendas, um preço errado é inaceitável.

**Decisão (ADR-001, aprovada em 26/11/2026): Composição Híbrida como padrão.**

| Camada do slide | Quem produz | Por quê |
|---|---|---|
| Fundo, cenas, objetos 3D, texturas, ilustrações | Modelos de imagem (fal.ai / Recraft / Higgsfield) | Onde a IA de imagem é superior |
| Ícones e elementos vetoriais | Recraft (vetor/SVG) | Consistência de estilo e nitidez |
| Fotos reais (sócios, prints, logos) | Insumos do usuário, tratados (recorte, cor, mockup) | Zero fabricação |
| **Todo o texto** (títulos, bullets, números, preços) | **HTML/CSS renderizado por navegador headless** | Tipografia perfeita, 100% exata |
| Composição final | Template do arquétipo (HTML/CSS) | Grid, hierarquia, consistência |

O slide final é um **PNG 3840×2160** — uma imagem, como pedido. O HTML é só o "molde" que vira imagem; ele nunca é entregue.

**Modo B (opcional, por slide): Slide Inteiro por IA.** Para slides com pouquíssimo texto (≤ 8 palavras, sem números de preço) — capa, frases de impacto, "Quanto vale?", "Dúvidas?" — o sistema pode gerar o slide inteiro com um modelo forte em tipografia. Obrigatório: verificação de leitura (seção 9) e fallback automático para o Modo A se o texto lido divergir.

Configuração por arquétipo: `renderMode: "hybrid" | "full_image" | "auto"`.

---

## 3. Stack

| Camada | Tecnologia | Observação |
|---|---|---|
| Linguagem | **TypeScript** (Node.js 22 LTS) em todo o projeto | Uma linguagem só; melhor suporte de LLMs no-code |
| Monorepo | **pnpm workspaces** + Turborepo | |
| Validação de dados | **Zod** | Schemas únicos compartilhados entre engine, worker e app |
| LLM | **Claude API** via SDK oficial `@anthropic-ai/sdk` | Nunca usar fetch cru ou shims compatíveis com OpenAI |
| Modelo | **`claude-opus-5-5`** em todas as etapas (configurável por etapa) | Ver seção 6 |
| Imagem | **fal.ai** (`@fal-ai/client`), **Recraft API** (REST), **Higgsfield API** | Atrás de uma interface `ImageProvider` |
| Render | **Playwright** + Chromium headless | HTML → PNG 4K |
| Templates de slide | **React + Tailwind CSS**, renderizados no servidor (`react-dom/server`) | Cada arquétipo = 1 componente |
| Fontes | **Fontes da marca da empresa vendedora** (enviadas ou Google Fonts), sempre **hospedadas localmente** | Nunca depender de CDN no render; ver seção 7A |
| Tratamento de imagem | **sharp** | Recorte, redimensionamento, compressão, color grading leve |
| Remoção de fundo | fal.ai (modelo de background removal) | Fotos de sócios |
| PDF | **pdf-lib** | Uma página 16:9 por slide, imagem embutida |
| Leitura de PDF/DOCX | PDF direto ao Claude (bloco `document`); **mammoth** para DOCX | |
| Mapas mentais | Imagem/PDF → visão do Claude; `.xmind` → unzip + JSON | |
| Raspagem de site | **Firecrawl API** (markdown + screenshots + branding) | |
| Redes sociais | **Apify** (actors de Instagram/YouTube) | Opcional; só dados públicos |
| Transcrição de áudio/vídeo | **Deepgram** ou **AssemblyAI** (pt-BR) | Opcional; insumos normalmente já chegam transcritos |
| Backend (fase 6) | **Supabase**: Auth, Postgres, Storage, Realtime, Edge Functions | |
| Fila de jobs | Tabela `jobs` no Postgres + `SELECT … FOR UPDATE SKIP LOCKED` (ou extensão **pgmq**) | Sem vendor extra |
| Worker (fase 6) | Container Docker (Node + Playwright) em **Railway** ou **Fly.io** | Edge Functions não servem: tempo limite e sem Chromium |
| Frontend (fase 6) | **React + Vite + TypeScript + Tailwind + shadcn/ui** | Padrão que ferramentas no-code geram bem |
| Observabilidade | **Sentry** (erros) + tabela `usage_events` (custo) + logs estruturados (pino) | |
| Testes | **Vitest** (unitário), golden set + rubrica (avaliação de qualidade) | |

---

## 4. Estrutura do repositório

```
/
├─ docs/                         PRDs, ADRs
├─ knowledge/                    CÉREBRO DO AGENTE (versionado, editável sem código)
│  ├─ framework.md               processo de vendas + regras dos 6 blocos
│  ├─ copy-rules.md              tom, limites, termos proibidos, fórmulas
│  ├─ anchoring.md               6 tipos de ancoragem + matriz de escolha
│  ├─ closing.md                 justificativas de condição especial, nomes, validações
│  ├─ design-system.md           princípios visuais, grid, tipografia, cor
│  ├─ archetypes/                1 arquivo por arquétipo (E01.md … F05.md + .json spec)
│  ├─ image-prompts/             guias por provedor e por estilo
│  ├─ qa-checklist.md
│  └─ references/                excertos e renders das apresentações de referência
├─ packages/
│  ├─ schemas/                   Zod: Briefing, Storyboard, SlideSpec, BrandKit, Job…
│  ├─ engine/                    pipeline (etapas da seção 5)
│  │  ├─ stages/                 ingest, brief, gaps, strategy, storyboard, copy,
│  │  │                          artdirection, images, compose, render, qa, export
│  │  ├─ llm/                    cliente Claude, carregamento de knowledge, prompts
│  │  ├─ providers/              image providers (fal, recraft, higgsfield) + roteador
│  │  ├─ render/                 Playwright, fontes, sharp
│  │  └─ storage/                adaptador local (CLI) e Supabase (worker)
│  ├─ templates/                 componentes React por arquétipo + temas
│  └─ cli/                       comando `engine`
├─ apps/
│  ├─ worker/                    (fase 6) consome fila, chama engine
│  └─ web/                       (fase 6) frontend
├─ evals/
│  ├─ golden/                    casos de teste (insumos + deck de referência)
│  ├─ rubric.md
│  └─ runs/                      resultados das rodadas
├─ casos/                        (local, fora do git) insumos de clientes reais
└─ Apresentações de Exemplo/, Scripts/   material de referência original
```

---

## 5. Pipeline da Engine (etapa por etapa)

Cada etapa: **entrada tipada → saída tipada (Zod) → persistida**. Toda etapa é **idempotente e retomável** (se cair, recomeça da última etapa concluída). Saídas ficam em `runs/<id>/<etapa>.json` (CLI) ou na tabela `stage_outputs` (worker).

| # | Etapa | Entrada | Saída | Executor |
|---|---|---|---|---|
| 1 | `ingest` | arquivos, URLs, formulários | `SourceDoc[]` (texto normalizado, imagens, metadados, id de origem) | parsers + Firecrawl/Apify + Claude visão para imagens |
| 1b | `brand` (paralelo a 2–6) | manual da marca, logos, fontes, site, redes, materiais | `BrandKit` + assets de marca + **Brand Board** (PDF + 3 slides de amostra) | ver seção 7A |
| 2 | `brief` | `SourceDoc[]` | `Briefing` (com `sourceRefs` em cada fato) | Claude, structured output |
| 3 | `gaps` | `Briefing` | `GapReport` (bloqueios + perguntas) | regras determinísticas + Claude |
| 4 | `strategy` | `Briefing` | `Strategy` (big idea, ângulo, método estruturado, ancoragem escolhida, direção de identidade) | Claude, esforço alto |
| 5 | `storyboard` | `Briefing`, `Strategy`, knowledge | `Storyboard` (lista ordenada de `SlidePlan` com arquétipo, objetivo, pacto) | Claude |
| 6 | `copy` | `Storyboard`, `Briefing` | `SlideCopy[]` + `closerNotes` | Claude, por bloco (6 chamadas em paralelo) |
| 7 | **`checkpoint`** | roteiro, copy e Brand Board | aprovação/edições do operador (inclusive ajustes de paleta, fontes e estilo) | humano (CLI: abre arquivo para editar; app: editor) |
| 8 | `artdirection` | aprovado + `BrandKit` aprovado | guia de estilo do deck + `ImageBrief` por slide (prompts já com estilo da marca) | Claude |
| 9 | `images` | `ImageBrief[]` | `Asset[]` (N variações, escolhida a melhor) | roteador de provedores + Claude visão para escolher |
| 10 | `compose` | `SlideCopy`, `Asset`, `BrandKit` | HTML por slide | templates React |
| 11 | `render` | HTML | PNG 3840×2160 | Playwright |
| 12 | `qa` | PNG + `SlideSpec` | `QAReport`; se falhar → corrige e volta a 10/9 (máx. 3 tentativas) | checagens determinísticas + Claude visão |
| 13 | `export` | PNGs aprovados | PDF alta, PDF leve, Roteiro do Closer, Pendências, JSON | pdf-lib + templates |

**Regeneração parcial:** editar um slide reexecuta só 10→13 para aquele slide (ou 9→13 se a imagem mudar). Editar o storyboard reexecuta 6→13 apenas para os slides afetados.

---

## 6. Uso do Claude (regras para implementação)

Superfície: **Messages API** com orquestração em código (o pipeline é um workflow determinístico; não é um agente de loop aberto). SDK: `@anthropic-ai/sdk`.

| Item | Decisão |
|---|---|
| Modelo | `claude-opus-5-5` em todas as etapas. Configurável por etapa em `engine.config.ts` para testes de custo na Fase 5 |
| Raciocínio | `thinking: { type: "adaptive" }` |
| Esforço (`output_config.effort`) | **`medium` é o padrão do Opus 5.5 — sempre definir explicitamente.** `high` para `strategy`, `storyboard` e `copy`; `medium` para `brief`, `artdirection` e `qa`; `low` para classificações simples |
| Saída estruturada | **Structured outputs** (`output_config.format` com JSON Schema derivado do Zod, ou helper de parse do SDK). Não usar `tool_choice` forçado (`any`/`tool`): retorna 400 no Opus 5.5 |
| Streaming | Usar streaming (`.stream()` + `.finalMessage()`) em toda chamada com saída longa; `max_tokens` ~64000 nessas chamadas |
| Prompt caching | O `system` carrega a `knowledge/` relevante da etapa (estável) com `cache_control`; conteúdo variável (insumos do caso) vem depois. Nada de timestamps no prefixo |
| Insumos grandes | PDFs como bloco `document`; arquivos reutilizados entre etapas via **Files API** (`client.files`) |
| Visão | QA e escolha de imagem enviam o PNG renderizado (reduzido a 1920×1080) como bloco `image` |
| Recusas | Tratar `stop_reason === "refusal"`; habilitar fallback do lado do servidor (`betas: ["server-side-fallback-2026-07-01"]`, `fallbacks: "default"`) |
| Proibido | `temperature`/`top_p`/`top_k`, `budget_tokens`, prefill de assistente — retornam 400 nos modelos atuais |
| Erros | Cadeia de exceções tipadas do SDK (rate limit → retry com backoff; 4xx → falha da etapa com mensagem) |
| Custo | Registrar `usage` de cada chamada em `usage_events` (tokens de entrada, saída, cache, etapa, job) |

**Preço de referência (Opus 5.5):** US$ 4 / 1M tokens de entrada, US$ 20 / 1M de saída, leitura de cache US$ 0,20 / 1M.

**Montagem de prompt por etapa:** `system` = papel + regras da etapa + arquivos de `knowledge/` daquela etapa + exemplos de referência; `user` = dados do caso (JSONs das etapas anteriores) + instrução. Os prompts ficam em `packages/engine/llm/prompts/<etapa>.md` (versionados) — nunca hardcoded em string no meio do código.

**Regra de proveniência (anti-fabricação):** o schema `Briefing` exige `sourceRefs` (id do `SourceDoc` + trecho) em todo número, case, depoimento e credencial. A etapa `copy` só pode usar fatos que existam no `Briefing`. A etapa `qa` cruza números do slide com o `Briefing`; número sem origem = falha.

---

## 7A. Extração de identidade visual (etapa `brand`)

**Regra:** o deck é criado na identidade visual da **empresa vendedora** (PRD Estrutural §10). Os decks de referência da Full Sales informam estrutura e acabamento, nunca cores ou fontes.

### 7A.1 Sub-etapas
| # | Sub-etapa | Como |
|---|---|---|
| 1 | **Ler o manual da marca** | PDF rasterizado página a página (pdf.js/mupdf → PNG) + texto extraído; Claude visão lê cada página e preenche um `BrandManualExtract` (logo e versões, área de proteção, usos proibidos, paleta com códigos, tipografia, grafismos, estilo de foto/ilustração, tom). Também extrai imagens embutidas do PDF (logos, grafismos, fotos) |
| 2 | **Complementar com site e redes** | Firecrawl (screenshot + extração de branding: cores, fontes, logo) e Apify (posts recentes do Instagram); Claude visão resume padrões visuais em uso real |
| 3 | **Tratar logos** | Preferir vetor original (SVG/PDF/AI/EPS → SVG com Inkscape CLI ou mupdf); se só houver bitmap, **vetorizar** (Recraft vectorize; fallback potrace) e limpar com SVGO. Gerar versões: cor, branca (negativo), preta, símbolo isolado, marca d'água (opacidade) |
| 4 | **Definir paleta com papéis** | Cores oficiais do manual (fonte da verdade) + extração por clusterização (k-means em sharp/node-vibrant) dos logos e peças para confirmar. Claude atribui papéis (`bg`, `bgAlt`, `accent`, `accentAlt`, `text`, `textMuted`, `price`, `danger`, `success`) e gera tons derivados; validação automática de contraste WCAG entre cada par texto/fundo usado nos templates |
| 5 | **Tipografia** | Fontes enviadas (OTF/TTF/WOFF) instaladas no render; se o manual citar uma Google Font, baixar e hospedar localmente; se a fonte for proprietária e não enviada, escolher a equivalente mais próxima (Claude visão compara amostras) e registrar a substituição. Definir escala: título, subtítulo, corpo, número gigante, legenda — pesos, caixa e tracking |
| 6 | **Grafismos e elementos** | Recriar em SVG os grafismos/padrões do manual (Recraft em modo vetor com referência de estilo + limpeza manual por código); gerar texturas de fundo coerentes (fal.ai) |
| 7 | **Ícones** | Gerar conjunto base (~40 ícones de negócio recorrentes: dinheiro, tempo, equipe, crescimento, risco, alvo…) no estilo da marca via Recraft (vetor, estilo fixo) — reutilizado em todos os decks da mesma empresa |
| 8 | **Estilo de imagem** | Claude define `imageStyle` (descrição, iluminação, temperatura, realismo, prompt negativo) + escolhe 2–4 imagens de referência de estilo (da marca) para anexar a todo prompt |
| 9 | **Mockups** | Templates de mockup (notebook, celular, tablet) com moldura/cor ajustadas à paleta; prints reais encaixados com perspectiva via sharp/Playwright |
| 10 | **Componentes tematizados** | Tokens do `BrandKit` → CSS variables consumidas por todos os templates (cabeçalho, rodapé, marca d'água, cartões, selos, tabelas de preço, preço riscado) |
| 11 | **Brand Board** | Página-resumo renderizada (logos, paleta com papéis e HEX, tipografia, grafismos, ícones, estilo de imagem, mockup) + 3 slides de amostra (E02, P02, F03) com a marca aplicada → PDF para o checkpoint |

### 7A.2 Regras
- O manual é a fonte da verdade; site/redes só complementam ou substituem quando não há manual (`BrandKit.inferred = true` → "IDENTIDADE INFERIDA — APROVAR").
- Usos proibidos do logo viram restrições checadas no QA (fundo mínimo, área de proteção, tamanho mínimo, sem distorção, sem recolorir fora das versões oficiais).
- O `BrandKit` é salvo por **empresa** (não por deck) e reaproveitado; um deck pode ter ajustes próprios (`deckOverrides`).
- Se a marca for fraca, criações derivadas (grafismos, tons extras) são marcadas `proposed: true` no Brand Board.

### 7A.3 Ferramentas adicionais
| Necessidade | Ferramenta |
|---|---|
| Rasterizar PDF do manual / extrair imagens embutidas | `mupdf` (bindings Node) ou `pdfjs-dist` |
| Converter AI/EPS/PDF de logo para SVG | Inkscape CLI (no container do worker) |
| Vetorizar bitmap | Recraft (vectorize) → fallback `potrace` |
| Otimizar SVG | `svgo` |
| Extração de cores | `sharp` + `node-vibrant` (ou k-means próprio) |
| Contraste | `wcag-contrast` / cálculo próprio |
| Fontes | arquivos locais + `fontkit` para ler métricas e nomes |

---

## 7. Geração de imagens

### 7.1 Interface
```ts
interface ImageProvider {
  id: "fal" | "recraft" | "higgsfield";
  generate(req: ImageRequest): Promise<ImageResult[]>;   // N variações
  capabilities: { vector: boolean; textRendering: boolean; maxRes: [number, number]; styleRef: boolean };
}
```
`ImageRequest`: prompt, prompt negativo, proporção (16:9 para fundo; 1:1 / 4:5 para objetos), resolução, referências de estilo (imagens), paleta, seed, número de variações.

### 7.2 Roteamento (configurável em `knowledge/image-prompts/routing.json`)
| Tipo de asset | Provedor preferido | Fallback |
|---|---|---|
| Fundo de slide (texturas, gradientes, linhas, cenas abstratas) | fal.ai | Recraft |
| Cena cinematográfica / objeto hero 3D (foguete, pirâmide, troféu) | Higgsfield | fal.ai |
| Ícones e conjuntos de ícones | Recraft (vetor) | fal.ai |
| Ilustrações e diagramas estilizados | Recraft | fal.ai |
| Slide inteiro (Modo B) | modelo com melhor tipografia disponível no fal.ai ou Recraft | Modo A |
| Remoção de fundo de foto | fal.ai | — |

Os IDs de modelo de cada provedor ficam em um **registry de configuração**, não no código, pois mudam com frequência.

### 7.3 Consistência visual
- `BrandKit.imageStyle`: descrição de estilo **derivada da marca da empresa vendedora** + 2–4 imagens de referência de estilo da própria marca + paleta oficial, anexados a **todo** prompt do deck.
- Seed fixa por bloco quando o provedor suportar.
- Reuso: fundos são gerados por **bloco** (3–6 fundos para o deck inteiro), não por slide.
- Seleção: gerar 2–4 variações; Claude visão escolhe pela rubrica (aderência ao brief, consistência com o deck, espaço livre para o texto do template, ausência de artefatos/texto espúrio).

### 7.4 Fase de desenvolvimento
Durante as fases 1–3, a exploração de estilos pode usar os conectores MCP (fal.ai, Recraft, Higgsfield) dentro do Claude Code. Quando habilitados, os provedores são integrados à Engine por APIs diretas. O pipeline também funciona sem provedores de imagem, compondo em HTML/CSS com os ativos locais aprovados. Se o roteiro pedir geração indisponível, aplique o fallback do template e sinalize o ativo ausente para revisão. Nas fotos, preserve o original quando a remoção de fundo estiver indisponível.

---

## 8. Templates e renderização

- Cada arquétipo = componente React em `packages/templates/archetypes/<Código>.tsx`, recebendo `{ copy, assets, theme, layoutVariant }`.
- **Canvas fixo de 1920×1080 px** em CSS; render com `deviceScaleFactor: 2` → PNG **3840×2160**.
- Tema = CSS variables geradas do `BrandKit` (`--color-bg`, `--color-accent`, `--font-display`, `--font-body`, escalas tipográficas, raio, brilho, sombras).
- Templates **não têm cores nem fontes fixas**: tudo vem dos tokens do `BrandKit` (seção 7A). Trocar o `BrandKit` troca a identidade do deck inteiro.
- Fontes `@font-face` com arquivos locais (fontes da marca); o render espera `document.fonts.ready` antes do screenshot.
- Cada template declara **limites de texto** por campo (caracteres, linhas) e o tamanho mínimo de fonte; o compose ajusta (quebra, reduz até o mínimo) e, se não couber, devolve erro para a etapa `copy` encurtar.
- Variações de layout por arquétipo (ex.: E02 foto à esquerda/direita) evitam monotonia; a etapa `storyboard` escolhe a variação.
- Playwright: uma instância de browser por job, páginas em paralelo (concorrência 4–8).

---

## 9. QA automático

Checagens por slide (falha → autocorreção, até 3 tentativas; depois vira pendência):

| Checagem | Tipo | Como |
|---|---|---|
| Transbordo de texto | Determinística | No Playwright: `scrollHeight > clientHeight` / caixas fora da área segura |
| Tamanho mínimo de fonte | Determinística | Estilos calculados no DOM |
| Contraste | Determinística | Razão WCAG entre cor do texto e amostra média do fundo sob a caixa de texto (≥ 4,5:1 corpo; ≥ 3:1 títulos) |
| Fidelidade de texto (Modo B) | Visão | Claude lê o PNG e compara com a copy esperada; qualquer divergência → Modo A |
| Proveniência de números | Determinística | Todo número/valor do slide existe no `Briefing` ou nos preços recebidos |
| Matemática de preço | Determinística | Parcelas × valor = total; descontos coerentes; total ancorado vs. preço (alerta fora de 3,5×–6×) |
| Qualidade visual | Visão | Rubrica: hierarquia, respiro, artefatos de IA, mãos/rostos deformados, texto espúrio na imagem gerada, consistência com slides vizinhos |
| Aderência ao arquétipo | Visão | O slide cumpre o objetivo declarado no `SlidePlan` |
| Fidelidade à marca | Determinística + visão | Cores usadas ∈ paleta do `BrandKit` (± tolerância); fontes = fontes do kit; logo só em versões oficiais, com área de proteção e tamanho mínimo; Claude visão confere se o slide "parece" a marca (comparando com o Brand Board) |

QA de deck (após todos os slides): sequência dos 6 blocos completa, nenhum bloco vazio, pactos presentes nas notas, consistência de paleta entre slides (histograma de cor), contagem de slides dentro das faixas.

---

## 10. Exportação

- **PDF alta:** página 1920×1080 pt, imagem PNG 4K (ou JPEG qualidade 95 se o arquivo passar de ~150 MB).
- **PDF leve:** imagens 1920×1080 JPEG qualidade 80; alvo < 25 MB.
- **Roteiro do Closer:** PDF gerado por template HTML (miniatura do slide + objetivo + fala + pacto + tempo).
- **Pendências:** Markdown/PDF com lista de placeholders e propostas a aprovar, com o número do slide.
- **Deck JSON:** `DeckPackage` completo (schemas da seção 11).
- Nomenclatura: `<negocio>-<produto>-v<versao>-<data>.pdf`.

---

## 11. Schemas principais (Zod — resumo)

```ts
SourceDoc   { id, kind: "transcript"|"mindmap"|"site"|"social"|"products"|"pricing"|"brand"|"photo"|"proof"|"other",
              title, text?, imageUrl?, url?, meta }

Fact        { value: string, sourceRefs: { docId: string, excerpt: string }[] }

Briefing    { company: { name, segment, story: Fact[], milestones: Fact[], structure: Fact[] },
              partners: { name, role, photoAssetId?, credentials: Fact[] }[],
              proofs: { kind: "number"|"case"|"testimonial"|"media"|"client_logo", ...Fact, assetIds? }[],
              cases: { company, segment, before?, after?, timeframe?, whatTheyDid: string[], sourceRefs }[],
              audience: { icp, pains: Fact[], desires: Fact[], objections: Fact[], vocabulary: string[] },
              market: { trends: Fact[], risksDoingAlone: Fact[] },
              method?: { name?, pillars: { name, description, deliverableIds }[], proposed: boolean },
              product: { name, promise, cycle?, definingPoints: string[],
                         deliverables: { id, name, description, benefit, marketValue?, marketValueProposed: boolean,
                                         materialityAssetIds? , isBonus: boolean }[],
                         guarantee? },
              pricing: { listPrice, specialPrice, specialPriceLabel, paymentOptions: {...}[], setup?, monthly?, tiers? },
              downsell?: { ...product, pricing },
              brand: { logoAssetId?, colors?, fonts?, styleNotes? } }

Strategy    { bigIdea, angle, gapNarrative, anchoring: { primary: AnchorType, support?: AnchorType, rationale },
              closingJustification: "caf_economy"|"custom", identityDirection, methodStructure }

AnchorType  = "high_anchor"|"low_anchor"|"list_vs_sale"|"tiered"|"bundling"|"market_benchmark"

SlidePlan   { id, order, block: "empresa"|"cenario"|"metodo"|"produto"|"ancoragem"|"fechamento",
              archetype: string /* ex. "E02" */, layoutVariant, objective, pact?, factRefs: string[],
              renderMode: "hybrid"|"full_image"|"auto" }

SlideCopy   { slideId, fields: Record<string,string|string[]>, closerNotes: { talk, pact?, timeSec, objectionPrevented? } }

BrandKit    { businessId, inferred: boolean, sourceRefs,
              logos: { primary, negative, mono, symbol, watermark, clearSpace, minSizePx, forbiddenUses: string[] },  // assetIds SVG
              palette: { official: { name, hex, rgb?, cmyk? }[],
                         roles: { bg, bgAlt, accent, accentAlt, text, textMuted, price, danger, success },
                         derived: { hex, from, proposed: boolean }[] },
              typography: { display: FontSpec, body: FontSpec, numbers: FontSpec, substitutions: { wanted, used, reason }[],
                            scale: { title, subtitle, body, bigNumber, caption } },   // px em canvas 1920×1080
              graphics: { assetId, kind: "pattern"|"shape"|"texture"|"divider", proposed: boolean }[],
              icons: { setId, style, assetIds },
              imageStyle: { description, lighting, colorTemperature, realism, negative, referenceAssetIds },
              mockups: { kind: "laptop"|"phone"|"tablet"|"card", templateId }[],
              components: { header, footer, watermark: boolean, cardStyle, badgeStyle, priceTableStyle },
              voice?: string,
              boardExportId, approvedAt? }
FontSpec    { family, files: assetId[], weights: number[], letterSpacing?, case?: "upper"|"normal" }

ImageBrief  { slideId?, scope: "slide"|"block_background"|"icon_set"|"hero", prompt, negative, aspect, provider?, variations }

Asset       { id, kind: "generated"|"upload"|"processed", provider?, model?, prompt?, url, width, height, approved }

QAReport    { slideId, checks: { name, pass, detail }[], attempts, status: "pass"|"fixed"|"pending" }

DeckPackage { deckId, version, briefing, strategy, storyboard, copy, brandKit, assets, qa, exports }
```

---

## 12. Banco de dados (Supabase / Postgres) — fase 6

Todas as tabelas com `id uuid pk`, `created_at`, `updated_at`; RLS por `org_id`.

| Tabela | Colunas principais |
|---|---|
| `orgs` | name, plan |
| `profiles` | user_id (auth.users), org_id, role (`owner`/`operator`/`viewer`) |
| `businesses` | org_id, name, segment, notes |
| `brand_kits` | business_id, version, kit jsonb (schema `BrandKit`), inferred, status (`draft`/`approved`), approved_by, approved_at |
| `brand_assets` | brand_kit_id, kind (`logo`/`font`/`graphic`/`icon`/`mockup`/`style_ref`/`manual_page`), variant, storage_path, format (svg/png/otf…), meta jsonb |
| `products` | business_id, name, kind (`main`/`downsell`), pricing jsonb, deliverables jsonb |
| `sources` | business_id, product_id?, kind, title, storage_path?, url?, extracted_text, meta jsonb, status |
| `decks` | business_id, product_ids uuid[], title, current_version, status (`draft`/`awaiting_approval`/`generating`/`ready`/`failed`) |
| `deck_versions` | deck_id, version, briefing jsonb, strategy jsonb, storyboard jsonb, brand_kit_id, brand_overrides jsonb, approved_by, approved_at |
| `slides` | deck_version_id, order, block, archetype, layout_variant, copy jsonb, closer_notes jsonb, image_briefs jsonb, asset_ids uuid[], render_path, qa jsonb, status |
| `assets` | org_id, kind, provider, model, prompt, storage_path, width, height, meta jsonb |
| `gap_questions` | deck_id, question, answer, status |
| `jobs` | deck_version_id, type (`full`/`stage`/`slide`), stage, payload jsonb, status (`queued`/`running`/`done`/`failed`), attempts, locked_at, worker_id, error |
| `job_events` | job_id, stage, message, progress (0–100) — alimenta Realtime |
| `exports` | deck_version_id, kind (`pdf_high`/`pdf_light`/`script`/`pending`/`json`/`png_zip`), storage_path |
| `usage_events` | job_id, provider, model, stage, input_tokens, output_tokens, cache_read_tokens, images, cost_usd |
| `knowledge_versions` | hash, notes, active — registra qual versão da `knowledge/` gerou cada deck |

**Storage buckets:** `sources` (privado), `brand` (privado — manuais, logos, fontes, grafismos), `assets` (privado), `renders` (privado), `exports` (privado, URLs assinadas com validade).

---

## 13. API (fase 6)

Edge Functions (leves; nada de processamento pesado):

| Método | Rota | Ação |
|---|---|---|
| POST | `/decks` | cria deck (business, produto(s)) |
| POST | `/decks/:id/sources` | registra insumo (upload já feito no Storage ou URL) |
| POST | `/decks/:id/run` | enfileira job `full` até o checkpoint |
| POST | `/decks/:id/answers` | responde perguntas de lacuna |
| PATCH | `/slides/:id` | edita copy/arquétipo/ordem |
| POST | `/decks/:id/approve` | aprova roteiro → enfileira geração visual |
| POST | `/slides/:id/regenerate` | job `slide` (copy, imagem ou render) |
| POST | `/decks/:id/export` | gera pacote |
| GET | `/decks/:id` | estado + slides + exports |

Progresso: o frontend assina `job_events` via Supabase Realtime.

---

## 14. CLI (fases 1–5)

O [CLI local](../packages/engine/README.md) implementa `propose` para sugerir um briefing a partir de padrões nos insumos e `prepare`, `approve` e `build` para casos com briefing estruturado e evidências locais. O comando `render` continua disponível para composições de teste. A sequência abaixo descreve o pipeline planejado.

```
pnpm engine ingest   casos/<cliente>/            # lê insumos/ e gera runs/<id>/ingest.json
pnpm engine brand    casos/<cliente>/            # manual + logos + fontes → BrandKit + Brand Board
pnpm engine brief    runs/<id>
pnpm engine plan     runs/<id>                   # gaps + strategy + storyboard + copy
#   → abre runs/<id>/review.md para edição/aprovação (checkpoint)
pnpm engine build    runs/<id>                   # artdirection → images → render → qa → export
pnpm engine slide    runs/<id> --slide 23 --redo copy|image|render
pnpm engine eval     evals/golden/<caso>         # roda e pontua contra a rubrica
pnpm engine run      casos/<cliente>/ --auto-approve   # ponta a ponta (só para testes)
```

Estrutura de um caso: `casos/<cliente>/insumos/*`, `casos/<cliente>/precos.json`, `casos/<cliente>/marca/` (`manual.pdf`, `logos/`, `fontes/`, `materiais/`), `casos/<cliente>/fotos/*`.

---

## 15. Avaliação e estresse (Fase 5)

- **Golden set:** os 5 decks de referência viram casos de teste — reconstruímos os insumos que os originaram (bios, cases, entregáveis, preços) e comparamos o deck gerado com o original. Somar 2–3 casos reais de clientes novos.
- **Golden set de marca:** além dos casos de conteúdo, 3+ marcas com manuais bem diferentes (clara/escura, serifada/sans, sóbria/vibrante) para validar a extração de identidade.
- **Rubrica** (`evals/rubric.md`, 11 critérios do PRD Estrutural §14, nota 1–5): avaliada por humano e por Claude como juiz (com o deck de referência ao lado). Acompanhar a correlação entre juiz e humano.
- **Regressão:** cada mudança em `knowledge/` ou prompts roda o golden set; o resultado fica em `evals/runs/<data>/` com nota por critério e custo.
- **Critério de saída da Fase 5:** ver PRD Estrutural §13.

---

## 16. Registro de decisões (ADRs)

| ADR | Decisão | Status |
|---|---|---|
| 001 | Composição híbrida (IA de imagem para visual, HTML/CSS para texto) → PNG 4K → PDF. Modo B (slide inteiro por IA) só para slides de pouco texto, com verificação | **Aprovado (26/11/2026)** |
| 002 | TypeScript em todo o sistema; Engine como biblioteca reutilizada por CLI e Worker | Proposto |
| 003 | Pipeline orquestrado em código (Messages API), não agente de loop aberto | Proposto |
| 004 | `knowledge/` em arquivos versionados, fora do código e do banco | Proposto |
| 005 | Supabase + Worker em container (Railway/Fly); fila no Postgres | Proposto |
| 006 | Checkpoint humano obrigatório entre copy e geração visual (inclui aprovação do Brand Board) | Proposto |
| 007 | Deck sempre na identidade visual da empresa vendedora; templates 100% tokenizados pelo `BrandKit`, salvo por empresa e reutilizável | **Aprovado (26/11/2026)** |

Novas decisões: criar `docs/adr/NNN-titulo.md` (contexto, decisão, consequências).

---

## 17. Variáveis de ambiente

```
ANTHROPIC_API_KEY=
FAL_KEY=
RECRAFT_API_KEY=
HIGGSFIELD_API_KEY=
FIRECRAWL_API_KEY=
APIFY_TOKEN=                 # opcional
DEEPGRAM_API_KEY=            # opcional
SUPABASE_URL=                # fase 6
SUPABASE_SERVICE_ROLE_KEY=   # fase 6, só no worker
SENTRY_DSN=
ENGINE_STORAGE=local|supabase
ENGINE_CONCURRENCY_RENDER=6
ENGINE_CONCURRENCY_IMAGES=4
```
Nunca commitar `.env`. Chaves de provedores ficam só no worker/CLI, nunca no frontend.

---

## 18. Segurança e privacidade

- Insumos de clientes são confidenciais: buckets privados, URLs assinadas, RLS por organização.
- `casos/` fica fora do git (`.gitignore`).
- Logs não registram conteúdo de insumos, só ids e métricas.
- Raspagem limitada a dados públicos; respeitar termos dos sites.
- Retenção: política configurável por organização para apagar insumos após N dias.

---

## 19. Estimativa de custo por deck (a validar na Fase 5)

Deck de ~80 slides:
- **Claude:** ~0,8–1,5M tokens de entrada (com boa parte em cache) + ~150–250k de saída → **≈ US$ 6–12**
- **Imagens:** ~25–45 assets × 2–4 variações → **≈ US$ 3–15** (depende dos modelos escolhidos)
- **Render/infra:** desprezível por deck
- **Total estimado:** **US$ 10–30 por deck**. Medir com `usage_events` e otimizar depois (cache, menos variações, modelo menor em etapas simples, se a qualidade se mantiver).

---

## 20. Instruções para a LLM desenvolvedora

1. **Leia o PRD Estrutural inteiro antes de codar.** As regras de negócio estão lá.
2. **Ordem de construção:** `schemas` → `engine/storage` (local) → `ingest` → `brand` (Brand Kit + Brand Board) → `brief` → `gaps` → `strategy` → `storyboard` → `copy` → CLI com checkpoint → `templates` (3 arquétipos primeiro: E02, P02, F03) → `render` → `images` → `qa` → `export` → resto dos arquétipos → `evals` → (fase 6) Supabase → worker → web.
3. **Não pule o checkpoint humano** nem a regra de proveniência. São requisitos de produto, não detalhes.
4. **Não gere texto dentro de imagens** fora do Modo B com verificação.
5. **Não hardcode prompts nem conhecimento** no código; carregue de `knowledge/` e `llm/prompts/`.
6. **Toda saída de LLM passa por validação Zod**; se falhar, retentar com a mensagem de erro (máx. 2 vezes).
7. **Use o SDK oficial da Anthropic** e os parâmetros da seção 6; confira a documentação atual do SDK antes de usar qualquer método que não esteja aqui.
8. **Toda chamada externa registra custo** em `usage_events` (ou no JSON do run, na CLI).
9. **Testes:** unitários para matemática de preço, proveniência, schemas e limites de texto; snapshot visual para templates.
10. Em caso de dúvida de produto, pare e pergunte — não invente comportamento.
