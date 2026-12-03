<script setup lang="ts">
import { computed } from 'vue'
import type { CalculatorResult } from '@/composables/useInstallmentCalculator'
import { formatCurrencyBRL, formatPercent } from '@/utils/formatters'

interface Props {
  result: CalculatorResult
  investmentRatePercent: number
}

const props = defineProps<Props>()

const verdictToneClass = computed(() => {
  if (!props.result.isValid) return 'tone-neutral'
  return props.result.verdict === 'PARCELAR' ? 'tone-parcelar' : 'tone-avista'
})

const verdictHeadline = computed(() => {
  if (!props.result.isValid) return 'Aguardando simulação'
  return props.result.verdict
})

const verdictExplanation = computed(() => {
  if (!props.result.isValid) {
    return 'Preencha o valor à vista, nº de parcelas e valor da parcela para comparar à vista vs parcelado.'
  }

  const diffAbs = formatCurrencyBRL(Math.abs(props.result.netDifference))

  if (props.result.verdict === 'PARCELAR') {
    return `Parcelando, os ganhos (investimento + cashback) superam os juros em ${diffAbs}.`
  }

  if (Math.abs(props.result.netDifference) < 0.005) {
    return 'Empate financeiro exato: pagar à vista evita compromisso futuro de parcelas.'
  }

  return `Pagando à vista, você economiza ${diffAbs} em relação ao custo líquido do parcelamento.`
})

const rateComparisonText = computed(() => {
  if (!props.result.isValid || props.result.storeRateMonthly === null) {
    return 'A taxa de juros embutida aparecerá aqui.'
  }
  const investmentFormatted = formatPercent(props.investmentRatePercent / 100, 2, 2)
  if (props.result.isZeroInterest) {
    return `Sem juros embutidos (vs ${investmentFormatted} a.m. de rendimento)`
  }
  if (props.result.isDiscountOnInstallment) {
    return `Parcelamento mais barato que o valor à vista`
  }
  const spread = props.result.rateSpreadMonthly ?? 0
  if (spread > 0) {
    return `Acima do seu rendimento de ${investmentFormatted} a.m.`
  }
  return `Abaixo do seu rendimento de ${investmentFormatted} a.m.`
})
</script>

<template>
  <section class="hero-grid" aria-label="Resultado principal">
    <article class="hero-card verdict-card" :class="verdictToneClass">
      <div class="hero-eyebrow">
        <span class="eyebrow-label">Veredito Financeiro</span>
        <span v-if="result.isValid" class="status-pill">
          {{ result.verdict === 'PARCELAR' ? 'Vantagem no parcelado' : 'Vantagem à vista' }}
        </span>
        <span v-else class="status-pill neutral-pill">Aguardando dados</span>
      </div>

      <h2 class="verdict-title">{{ verdictHeadline }}</h2>
      <p class="verdict-desc">{{ verdictExplanation }}</p>

      <div v-if="result.isValid" class="verdict-meta tabular-nums">
        <span>
          Ganhos PG: <strong>{{ formatCurrencyBRL(result.totalInstallmentGains) }}</strong>
        </span>
        <span class="dot">•</span>
        <span>
          Juros Total: <strong>{{ formatCurrencyBRL(result.totalInterest) }}</strong>
        </span>
      </div>
      <div v-else class="verdict-meta muted-meta">
        Rendimento do investimento e cashback são opcionais (iniciam em 0%).
      </div>
    </article>

    <article class="hero-card rate-card">
      <div class="hero-eyebrow">
        <span class="eyebrow-label">Taxa de Juros Embutida (Loja)</span>
        <span v-if="result.isValid && result.isZeroInterest" class="rate-badge zero">
          Sem juros (0%)
        </span>
        <span v-else-if="result.isValid && result.isDiscountOnInstallment" class="rate-badge discount">
          Desconto no prazo
        </span>
      </div>

      <div class="rate-value tabular-nums" :class="{ 'is-empty': !result.isValid }">
        {{ result.isValid ? formatPercent(result.storeRateMonthly, 2, 4) : '—' }}
        <span v-if="result.isValid" class="rate-unit">a.m.</span>
      </div>

      <p class="rate-comparison">{{ rateComparisonText }}</p>

      <div class="rate-annual tabular-nums">
        <template v-if="result.isValid && result.storeRateAnnual !== null">
          Equivalente anual: <strong>{{ formatPercent(result.storeRateAnnual, 2, 2) }} a.a.</strong>
        </template>
        <template v-else>Equivalente anual: —</template>
      </div>
    </article>
  </section>
</template>

<style scoped>
.hero-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

@media (max-width: 720px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
}

.hero-card {
  border-radius: var(--radius-lg);
  padding: 24px;
  border: 1px solid var(--border-default);
  background-color: var(--bg-surface);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

.verdict-card.tone-parcelar {
  background: var(--hero-parcelar-bg);
  border-color: var(--positive-border);
}

.verdict-card.tone-avista {
  background: var(--hero-avista-bg);
  border-color: var(--cash-border);
}

.verdict-card.tone-neutral {
  background-color: var(--bg-surface);
}

.hero-eyebrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.eyebrow-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
}

.status-pill {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}

.tone-parcelar .status-pill {
  background-color: var(--positive-bg);
  color: var(--positive-text);
  border: 1px solid var(--positive-border);
}

.tone-avista .status-pill {
  background-color: var(--cash-bg);
  color: var(--cash-text);
  border: 1px solid var(--cash-border);
}

.neutral-pill {
  background-color: var(--bg-subtle);
  color: var(--text-muted);
  border: 1px solid var(--border-default);
}

.verdict-title {
  margin: 0;
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.tone-parcelar .verdict-title {
  color: var(--positive-text);
}

.tone-avista .verdict-title {
  color: var(--cash-text);
}

.tone-neutral .verdict-title {
  color: var(--text-secondary);
}

.verdict-desc {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--text-secondary);
}

.verdict-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  padding-top: 10px;
  border-top: 1px solid var(--divider-subtle);
}

.muted-meta {
  color: var(--text-muted);
}

.dot {
  color: var(--text-muted);
}

.rate-card {
  background-color: var(--bg-surface);
}

.rate-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
}

.rate-badge.zero {
  background-color: var(--positive-bg);
  color: var(--positive-text);
  border: 1px solid var(--positive-border);
}

.rate-badge.discount {
  background-color: var(--warning-bg);
  color: var(--warning-text);
  border: 1px solid var(--warning-border);
}

.rate-value {
  font-size: clamp(1.75rem, 2.8vw, 2.25rem);
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.rate-value.is-empty {
  color: var(--text-muted);
}

.rate-unit {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-left: 2px;
}

.rate-comparison {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.rate-annual {
  font-size: 0.8125rem;
  color: var(--text-muted);
  padding-top: 10px;
  border-top: 1px solid var(--border-default);
}
</style>
