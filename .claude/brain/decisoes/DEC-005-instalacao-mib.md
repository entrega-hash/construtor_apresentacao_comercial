# DEC-005 — Sistema de agentes Homens de Preto adaptado ao projeto · 2026-11-26
Contexto: o dono mantém o pacote MIB em vários projetos (local e GitHub); a versão mais nova das skills estava em `mvp-crm-fss` (26/11/2026). Os agentes do pacote vêm acoplados ao projeto de origem.
Decisão:
- Skills copiadas (14): semantic-briefing, memoria-viva, handoff-destilado, gate-deterministico, loop-controller, agent-team, token-economy, debugging-sistematico, tdd, docs-diataxis, qa-financeiro (reescrita para preços de apresentação), frontend-design, web-design-guidelines, stop-hook-gate. Mais templates, comando `/orq` e docs em `.claude/mib-pacote/`.
- Agentes reescritos para o domínio (12): orquestrador, scout, estrategista-comercial, diretor-de-arte, engenheiro-imagem, engenheiro-render, engenheiro-engine, engenheiro-ia, qa-qualidade, qa-deterministico, documentador, token-controller.
- Não incorporados agora: remotion/motion (vídeo), deploy-vps e agentes chip-* (específicos do CRM), ponytail, roteador-design (depende de skills não instaladas), identidade-fss (marca FSS não se aplica), protocolo-ddl e release-checklist e agentes de dados/plataforma/frontend web/segurança (entram na Fase 6).
Consequência: entrada por `/orq`; brain em `.claude/brain/`; skills globais (design-premium, impeccable, human, claude-api) referenciadas nos agentes quando disponíveis.
