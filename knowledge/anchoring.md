# Escolha e validação da ancoragem

O bloco Ancoragem relembra o que a oferta entrega e dá ao lead uma base para interpretar o investimento. Sua primeira peça estabelece a diferença entre valor recebido e preço a pagar, normalmente com A01 ou A02. Escolha **uma estratégia principal e, quando acrescentar informação, até um apoio**.

## Matriz de escolha

| Estratégia e ID | Use quando houver | Sequência de slides |
|---|---|---|
| Âncora alta · `high_anchor` | Versão premium real e comparável, ou valor total da oferta com lastro. | A01/A02 → valor de referência identificado → F01 no fechamento. Se usar total de itens, a apresentação usa A03. |
| Âncora baixa · `low_anchor` | Módulos ou componentes com entrada, adições e subtotais verificáveis. | A01/A02 → A08 com escada cumulativa → preço final em F01. Cada etapa mantém a mesma moeda e o mesmo período. |
| Preço cheio vs. desconto · `list_vs_sale` | Preço regular e condição especial recebidos e justificativa confirmada. | A01/A02 e recapitulação de valor → F01 → F02 → F03. A comparação de preços reais aparece no fechamento. |
| Preços escalonados · `tiered` | Dois ou mais planos reais, escopos distintos e plano-alvo confirmado. | A01/A02 → P06 com escopos e diferenças → preços dos planos no fechamento quando recebidos. |
| Combos e pacotes · `bundling` | Entregáveis e bônus com valores individuais fornecidos, ou premissas de um teste autorizado e com simulação identificada. | A01/A02 → A03 com itens e total. Se houver tabelas progressivas, cada slide mantém A03 e exibe o subtotal correspondente. |
| Benchmark externo · `market_benchmark` | Comparáveis documentados ou custos internos para montar escopo equivalente. | A01/A02 → A06 com fonte, período, unidade e comparabilidade → ponte para o produto e F01. |

Aproveite A04 (desconto hipotético), A05 (custo de oportunidade por case) ou A07 (ROI/ponto de equilíbrio) quando o cálculo tiver premissas sustentadas. No contrato atual do PRD, `Strategy.anchoring.primary` e `support` usam apenas os seis IDs da tabela. Registre A04/A05/A07 no racional da estratégia e no storyboard quando forem usados como apoio editorial. O apoio editorial ou a segunda estratégia ocupa a única vaga de apoio.

Quando duas estratégias forem viáveis, prefira a que recapitula melhor a entrega e tem mais evidência. Se nenhuma sustentar uma comparação numérica, use a transição A01/A02 e uma recapitulação qualitativa com P03 no bloco Ancoragem. Registre a falta de base no `GapReport` e faça a ponte para o preço documentado. Use o [protocolo de produção](producao-autonoma.md) para a variante com reserva.

## Contas e origem

1. Ligue cada item do quadro ao entregável ou bônus do produto correto. Conte o mesmo benefício uma vez, especialmente quando um bônus incorpora outro entregável.
2. Para cada valor, retenha origem, moeda, unidade, período e versão da oferta. Em revisão assistida, marque proposta sem confirmação como **PROPOSTA — APROVAR**. Em teste autorizado, registre a premissa e identifique como **Simulação comercial** qualquer quadro e total que dependam dela. Use valores documentados em oferta real.
3. Some em centavos para BRL. Para outra moeda, preserve o valor e a moeda. Converta apenas com taxa, data e base aprovadas. Faça comparações em escopo e período equivalentes e indique essa base.
4. Ao comparar total ancorado e preço de tabela, use a base equivalente. A faixa de referência de 3,5× a 6× gera alerta fora do intervalo. Um alerta pede revisão de escopo e origem.
5. Em A04, explicite que o desconto é hipotético e qual base o produz. Em A05, informe o caso e como o custo foi derivado. Em A07, exponha a premissa para atingir o equilíbrio e indique se o número é uma simulação.

[Framework](framework.md) · [Fechamento](closing.md) · [Padrões observados na T6](references/ancoragem-e-fechamento.md) · [PRD Estrutural, § 7.5](../docs/PRD-Estrutural.md)
