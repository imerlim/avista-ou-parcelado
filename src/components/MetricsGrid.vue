<script setup lang="ts">
import { computed } from 'vue'
import MetricCard from './MetricCard.vue'
import type { CalculatorResult } from '@/composables/useInstallmentCalculator'
import { formatCurrencyBRL, formatPercent, formatSignedCurrencyBRL } from '@/utils/formatters'

interface Props {
  result: CalculatorResult
  cashbackPercent: number
}

const props = defineProps<Props>()

const netDifferenceTone = computed<'neutral' | 'positive' | 'negative'>(() => {
  if (!props.result.isValid || Math.abs(props.result.netDifference) < 0.005) {
    return 'neutral'
  }
  return props.result.netDifference > 0 ? 'positive' : 'negative'
})

const totalInterestTone = computed<'neutral' | 'negative'>(() => {
  if (!props.result.isValid) return 'neutral'
  return props.result.totalInterest > 0.005 ? 'negative' : 'neutral'
})

const cashbackSubtitle = computed(() => {
  const pct = formatPercent(props.cashbackPercent / 100, 1, 2)
  return `${pct} sobre o Total Parcelado`
})
</script>

<template>
  <section class="metrics-section" aria-labelledby="metrics-heading">
    <h2 id="metrics-heading" class="section-heading">Detalhamento da Planilha</h2>

    <div class="metrics-grid">
      <MetricCard
        title="Total Parcelado"
        :value="result.isValid ? formatCurrencyBRL(result.totalInstallment) : '—'"
        subtitle="Parcelas × Valor da parcela"
      />

      <MetricCard
        title="Juros Total"
        :value="result.isValid ? formatCurrencyBRL(result.totalInterest) : '—'"
        subtitle="Total parcelado − Valor à vista"
        :tone="totalInterestTone"
      />

      <MetricCard
        title="Cashback"
        :value="result.isValid ? formatCurrencyBRL(result.cashbackAmount) : '—'"
        :subtitle="cashbackSubtitle"
        :tone="result.isValid && result.cashbackAmount > 0 ? 'accent' : 'neutral'"
      />

      <MetricCard
        title="Ganho do Investimento"
        :value="result.isValid ? formatCurrencyBRL(result.investmentGain) : '—'"
        subtitle="Rendimento líquido mantendo o capital"
      />

      <MetricCard
        title="Total Ganhos PG"
        :value="result.isValid ? formatCurrencyBRL(result.totalInstallmentGains) : '—'"
        subtitle="Ganho do investimento + Cashback"
      />

      <MetricCard
        title="Diferença Líquida"
        :value="result.isValid ? formatSignedCurrencyBRL(result.netDifference) : '—'"
        subtitle="Total Ganhos PG − Juros Total"
        :tone="netDifferenceTone"
      />
    </div>
  </section>
</template>

<style scoped>
.metrics-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-heading {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 720px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
