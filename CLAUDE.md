# Construtor de Apresentações Comerciais

Sistema que recebe insumos de uma empresa vendedora (transcrições, mapas mentais, site, redes,
produtos, preços e manual da marca) e monta sozinho a apresentação comercial High Ticket de um
produto: PDF de slides-imagem 4K no framework **Empresa → Cenário → Método → Produto →
Ancoragem → Preço regular → Razão para a queda → Preço para fechar**, na identidade visual da empresa vendedora.

## Fontes de verdade
- `docs/PRD-Estrutural.md`: o que o sistema faz (aprovado em 26/11/2026).
- `docs/PRD-Tecnico.md`: como é construído (aprovado em 26/11/2026).
- `knowledge/`: cérebro do agente (framework, arquétipos, copy, ancoragem, marca, QA). Criado na Fase 2.
- `Apresentações de Exemplo/` e `Scripts/`: referências originais (somente leitura).

## Sistema de agentes
- Pacote **Agentes Homens de Preto (MIB)** adaptado em `.claude/`: 12 agentes, 14 skills, templates e o comando `/orq`. Documentação do pacote em `.claude/mib-pacote/`.
- Ponto de entrada: `/orq <missão>` ou o mesmo pedido em linguagem natural no Codex. A referência operacional da produção de decks é [Produção autônoma](knowledge/producao-autonoma.md).
- **Brain-first:** leia `.claude/brain/INDEX.md`, `preferencias.md` e `status.md` antes de agir. Ao fim de cada missão, registre com a skill `memoria-viva`.

## Fases
0 PRDs (pronto) → 1 Engenharia reversa das referências → 2 Especificação (`knowledge/`) → 3 Marca, templates e imagens → 4 Engine (CLI) → 5 Estresse e calibração → 6 Sistema web. Nenhuma fase começa sem ordem do dono.

## Guardrails
- Provas, depoimentos, credenciais, logotipos e retratos reais exigem origem. Use outra evidência verificável quando faltar um ativo de prova. Entregáveis podem usar exemplos fictícios identificados, montados para o caso.
- Oferta real usa termos documentados. Teste com autorização expressa pode usar premissas numéricas registradas e rotuladas como simulação. A reserva abatida compõe o preço.
- A marca da empresa vendedora é lei. Preserve das referências o script, a ordem, a função de cada slide e os critérios de design. Crie uma direção de arte própria para cada empresa. Nenhum slide, mockup, fotografia, fundo, ilustração ou composição final de outro cliente entra no novo deck. Quando o cliente fornecer apresentações da própria empresa, inventarie e extraia os ativos e os elementos de layout aproveitáveis antes de criar novas peças.
- Texto do slide é HTML/CSS (composição híbrida); nada de copy dentro de imagem gerada, exceto Modo B com verificação.
- Entrega editorial completa. Quando faltar demonstração visual de um entregável, construa uma amostra fictícia coerente com o negócio, identifique-a como exemplo e mostre o artefato preenchido no formato adequado ao uso. Nos slides do método, conecte a fala e o texto a uma cena, tela ou documento que materialize a etapa. Faça o QA e exporte o pacote para apresentação sem exigir revisão humana intermediária.
- Créditos pagos (fal, Recraft, Higgsfield, Claude API): lote ou modelo caro só com confirmação e custo estimado.
- Insumos de clientes são confidenciais: `casos/` fora do git. Sem segredo no repositório. Sem commit/push sem ordem explícita.
- Tudo em português do Brasil.
