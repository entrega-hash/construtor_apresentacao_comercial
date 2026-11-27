---
name: qa-financeiro
description: >-
  Checklist de QA para tudo que toca dinheiro no Construtor de Apresentações — preço de
  tabela, condição especial, parcelas, entrada, à vista, setup/mensalidade, descontos,
  valores de ancoragem e "Total recebido". Usar SEMPRE antes de aprovar código ou slide que
  calcula, formata ou exibe valores. Gatilhos: preço, valor, parcela, desconto, ancoragem,
  total recebido, R$, centavos, arredondamento, "QA financeiro", "toca dinheiro".
---

# QA Financeiro — checklist antes de aprovar código ou slide que toca dinheiro

Skill interna do sistema de agentes (origem: pacote Homens de Preto, adaptada ao Construtor).
Ao disparar, percorra **todos** os itens; qualquer ✗ = REPROVADO até corrigir.

## 1. Origem dos valores (regra de produto)
- [ ] Oferta real usa valores, condição, razão e formas de pagamento documentados. Em revisão assistida, proposta sem confirmação fica marcada **PROPOSTA — APROVAR**.
- [ ] Teste com premissa comercial fictícia tem autorização expressa e específica, premissas rastreáveis e rótulo **Simulação comercial** em cada tela afetada.
- [ ] Todo valor exibido em slide tem proveniência rastreável (PRD Técnico §6, regra de proveniência).

## 2. Representação
- [ ] Dinheiro em **inteiro (centavos)** ou `Decimal` — **nunca** `float`.
- [ ] Formatação pt-BR em **um lugar só**: `R$ 1.234,56` (ponto de milhar, vírgula decimal, espaço após R$).
- [ ] Arredondamento definido em **uma** função utilitária, com regra documentada.

## 3. Coerência matemática (executar, não ler)
- [ ] Parcelas × valor da parcela = total declarado (o centavo de resto tem dono definido).
- [ ] Entrada + saldo parcelado = total.
- [ ] Quando a oferta usa reserva abatida, reserva + saldo = total. A reserva aparece com seu rótulo e sua função no pagamento.
- [ ] Desconto/condição especial: (tabela − especial) / tabela = % exibido, se houver %.
- [ ] Preço riscado = preço de tabela recebido.
- [ ] Total ancorado = soma exata dos itens listados. Revalide base e percentual da hipótese, diferença entre preços, justificativa e valores repetidos no roteiro.
- [ ] Razão total ancorado / preço de tabela fora de 3,5×–6× → **alerta** (não bloqueia).
- [ ] Downsell: os valores do produto alternativo não se misturam com os do principal.

## 4. Casos de teste mínimos
- [ ] Exemplo numérico conferido à mão (ex.: 12 × R$ 4.800,00 = R$ 57.600,00).
- [ ] Zero, valor máximo plausível, parcelas com resto de centavos.
- [ ] Regressão: o diff não mudou cálculo antigo.

## 5. Fronteira
- [ ] Valores vindos de formulário/planilha validados na borda (tipo, sinal, limites).

## Output
Reporte item a item (✓/✗/N-A) + o exemplo numérico usado. ✗ → devolver ao agente dono com o
caso que quebra.
