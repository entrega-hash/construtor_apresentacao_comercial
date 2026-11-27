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
- [ ] Preço de tabela, condição especial e formas de pagamento vêm **exatamente** dos preços
      recebidos (`precos.json` / `Briefing.pricing`). O agente **nunca** cria preço.
- [ ] Valor de mercado de entregável sem origem está marcado **"PROPOSTA — APROVAR"**.
- [ ] Todo valor exibido em slide tem proveniência rastreável (PRD Técnico §6, regra de proveniência).

## 2. Representação
- [ ] Dinheiro em **inteiro (centavos)** ou `Decimal` — **nunca** `float`.
- [ ] Formatação pt-BR em **um lugar só**: `R$ 1.234,56` (ponto de milhar, vírgula decimal, espaço após R$).
- [ ] Arredondamento definido em **uma** função utilitária, com regra documentada.

## 3. Coerência matemática (executar, não ler)
- [ ] Parcelas × valor da parcela = total declarado (o centavo de resto tem dono definido).
- [ ] Entrada + saldo parcelado = total.
- [ ] Desconto/condição especial: (tabela − especial) / tabela = % exibido, se houver %.
- [ ] Preço riscado = preço de tabela recebido.
- [ ] "Total recebido" = soma exata dos itens listados na tabela de ancoragem.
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
