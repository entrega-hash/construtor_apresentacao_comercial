# DEC-002 — Composição híbrida (ADR-001) · 2026-11-26
Contexto: modelos de imagem erram texto longo em português e valores em R$; preço errado é inaceitável.
Decisão: IA de imagem gera fundos, cenas, objetos e ícones; todo texto é HTML/CSS no template do arquétipo; Playwright renderiza PNG 4K. Modo B (slide inteiro por IA) só em slide de pouco texto, com verificação de leitura e fallback.
Consequência: templates tokenizados viram peça central; QA de leitura obrigatório no Modo B.
