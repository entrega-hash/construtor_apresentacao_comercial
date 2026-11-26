# DEC-001 — Saída é PDF de slides-imagem 4K; PPTX descartado · 2026-11-26
Contexto: testes do dono com LLMs gerando PPTX deram design ruim; LLMs geram bem imagem.
Decisão: cada slide é uma imagem 3840×2160; entrega em PDF (alta e leve) + PNGs + Roteiro do Closer + Pendências + JSON.
Consequência: o PDF não tem texto selecionável (intencional); edição acontece no sistema, não no arquivo.
