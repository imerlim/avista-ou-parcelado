<script setup lang="ts">
import CalculatorForm from '@/components/CalculatorForm.vue'
import VerdictHero from '@/components/VerdictHero.vue'
import MetricsGrid from '@/components/MetricsGrid.vue'
import { useInstallmentCalculator } from '@/composables/useInstallmentCalculator'
import { useTheme } from '@/composables/useTheme'

const { inputs, result, clearInputs, setCashbackPercent } = useInstallmentCalculator()
const { isDark, toggleTheme } = useTheme()
</script>

<template>
  <div class="page-shell">
    <header class="page-header">
      <div class="header-top">
        <span class="page-badge">Calculadora Financeira</span>

        <button
          type="button"
          class="theme-toggle"
          :aria-label="isDark ? 'Ativar modo claro' : 'Ativar modo escuro'"
          :aria-pressed="isDark"
          @click="toggleTheme"
        >
          <svg
            v-if="isDark"
            class="theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg
            v-else
            class="theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          <span>{{ isDark ? 'Modo claro' : 'Modo escuro' }}</span>
        </button>
      </div>

      <h1 class="page-title">À Vista ou Parcelado?</h1>
      <p class="page-subtitle">
        Compare os juros embutidos nas parcelas com o rendimento do seu dinheiro aplicado e o
        cashback do cartão.
      </p>
    </header>

    <main class="calculator-layout">
      <div class="layout-inputs">
        <CalculatorForm
          :inputs="inputs"
          :errors="result.validationErrors"
          @clear="clearInputs"
          @set-cashback="setCashbackPercent"
        />
      </div>

      <div class="layout-results">
        <VerdictHero :result="result" :investment-rate-percent="inputs.investmentRatePercent" />
        <MetricsGrid :result="result" :cashback-percent="inputs.cashbackPercent" />
      </div>
    </main>

    <footer class="page-footer">
      <p>
        Cálculos reativos em tempo real replicando exatamente as fórmulas financeiras (RATE e FV) da
        planilha original.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.page-shell {
  max-width: 1160px;
  margin: 0 auto;
  padding: 32px 20px 48px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.page-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.page-badge {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--accent-primary);
  background-color: var(--accent-primary-soft);
  border: 1px solid var(--accent-primary-border);
  padding: 3px 10px;
  border-radius: 999px;
}

.theme-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-default);
  background-color: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.theme-toggle:hover {
  background-color: var(--bg-subtle);
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.theme-toggle:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.theme-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.page-title {
  margin: 0;
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.page-subtitle {
  margin: 0;
  max-width: 660px;
  font-size: 0.95rem;
  color: var(--text-secondary);
}

.calculator-layout {
  display: grid;
  grid-template-columns: minmax(320px, 400px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.layout-results {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 960px) {
  .calculator-layout {
    grid-template-columns: 1fr;
  }
}

.page-footer {
  border-top: 1px solid var(--border-default);
  padding-top: 16px;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.page-footer p {
  margin: 0;
}
</style>
