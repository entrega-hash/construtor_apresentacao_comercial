# DEC-006 — Plano da Fase 1 aprovado com ajustes · 2026-11-26
Contexto: o dono aprovou o plano da Fase 1 (engenharia reversa) com 5 ajustes.
Decisão:
- Render das referências só com LibreOffice (instalação autorizada): cópias dos .pptx → PDF → PNG (PyMuPDF). **PowerPoint proibido em qualquer etapa.** Fonte com fidelidade ruim → registrar e seguir (Fase 1 analisa estrutura e copy, não pixel). Fallback: lotes (PageRange) ou só extração por python-pptx.
- Entregáveis direto em `knowledge/` (organização do PRD Técnico §4): arquétipos em `knowledge/archetypes/<código>/`; codebook, catálogo, estrutura, ancoragem/fechamento e mapa dos Scripts em `knowledge/`. Material bruto e pesado (renders, extração, folhas de contato, scripts Python, `_work`, `_gates`) em `referencias/`, fora do git.
- Slides ocultos (42) desconsiderados: universo = 535 slides visíveis (apt 75, fsai 59, vx 99, enx 107, fullstack 195). Nenhum oculto no catálogo, nas estatísticas ou nos exemplares.
- Checkpoint C1 (codebook v0.9 + classificação do fsai) aprovado pelo dono em 26/11/2026. Adotar E08 (s006 e s008), manter C02 (s013) e C08 (s018) e aplicar o codebook na T6.
- Economia máxima dentro do teto de 6M tokens (sessão por assinatura): T6 em sonnet, scout em haiku, qa-qualidade em high, menos frentes paralelas, folhas de contato + texto em vez de PNG cheio.
Consequência: numeração canônica dos slides = posição original no .pptx (`<deck>-sNNN`), com ocultos pulados; zero créditos pagos de imagem na fase.
