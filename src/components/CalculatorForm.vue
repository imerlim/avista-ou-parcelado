<script setup lang="ts">
import { computed, reactive } from 'vue'
import NumericInput from './NumericInput.vue'
import type { CalculatorInputs, ValidationErrors } from '@/composables/useInstallmentCalculator'

interface Props {
  inputs: CalculatorInputs
  errors: ValidationErrors
}

const props = defineProps<Props>()

const emit = defineEmits<{
  clear: []
  'set-cashback': [value: number]
}>()

const touched = reactive<Partial<Record<keyof CalculatorInputs, boolean>>>({})

const cashbackSuggestions = [
  { label: '0% (Sem cashback)', value: 0 },
  { label: '0,5%', value: 0.5 },
  { label: '1%', value: 1 },
] as const

const isAllZero = computed(
  () =>
    props.inputs.cashPrice === 0 &&
    props.inputs.installments === 0 &&
    props.inputs.installmentValue === 0 &&
    props.inputs.investmentRatePercent === 0 &&
    props.inputs.cashbackPercent === 0,
)

function markTouched(field: keyof CalculatorInputs) {
  touched[field] = true
}

function visibleError(field: keyof CalculatorInputs): string | undefined {
  return touched[field] ? props.errors[field] : undefined
}

function handleClear() {
  for (const key of Object.keys(touched) as Array<keyof CalculatorInputs>) {
    touched[key] = false
  }
  emit('clear')
}

function isPresetActive(current: number, target: number): boolean {
  return Math.abs(current - target) < 1e-6
}
</script>

<template>
  <section class="form-card" aria-labelledby="inputs-heading">
    <header class="form-header">
      <div>
        <h2 id="inputs-heading" class="form-title">Dados da Compra</h2>
        <p class="form-subtitle">Atualização automática em tempo real</p>
      </div>
      <button type="button" class="clear-btn" :disabled="isAllZero" @click="handleClear">
        Limpar
      </button>
    </header>

    <div class="fields-stack">
      <NumericInput
        id="cash-price"
        v-model="inputs.cashPrice"
        label="Valor à vista"
        mode="currency"
        prefix="R$"
        placeholder="0,00"
        blank-when-zero
        :error="visibleError('cashPrice')"
        @blur="markTouched('cashPrice')"
      />

      <div class="fields-row">
        <NumericInput
          id="installments"
          v-model="inputs.installments"
          label="Nº de parcelas"
          mode="integer"
          suffix="x"
          placeholder="Ex: 10"
          blank-when-zero
          :min="0"
          :max="360"
          :error="visibleError('installments')"
          @blur="markTouched('installments')"
        />

        <NumericInput
          id="installment-value"
          v-model="inputs.installmentValue"
          label="Valor da parcela"
          mode="currency"
          prefix="R$"
          placeholder="0,00"
          blank-when-zero
          :error="visibleError('installmentValue')"
          @blur="markTouched('installmentValue')"
        />
      </div>

      <NumericInput
        id="investment-rate"
        v-model="inputs.investmentRatePercent"
        label="Rendimento do investimento"
        hint="Ex: CDB / Tesouro Selic"
        mode="percent"
        suffix="% a.m."
        :decimals="2"
        :error="visibleError('investmentRatePercent')"
        @blur="markTouched('investmentRatePercent')"
      />

      <NumericInput
        id="cashback-percent"
        v-model="inputs.cashbackPercent"
        label="Cashback do cartão"
        hint="Sobre o Total Parcelado"
        mode="percent"
        suffix="%"
        :decimals="2"
        :error="visibleError('cashbackPercent')"
        @blur="markTouched('cashbackPercent')"
      >
        <template #presets>
          <button
            v-for="preset in cashbackSuggestions"
            :key="preset.value"
            type="button"
            class="preset-chip"
            :class="{ active: isPresetActive(inputs.cashbackPercent, preset.value) }"
            @click="emit('set-cashback', preset.value)"
          >
            {{ preset.label }}
          </button>
        </template>
      </NumericInput>
    </div>
  </section>
</template>

<style scoped>
.form-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}

.form-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-default);
}

.form-title {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--text-primary);
}

.form-subtitle {
  margin: 2px 0 0;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.clear-btn {
  border: 1px solid var(--border-default);
  background-color: var(--bg-subtle);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
}

.clear-btn:hover:not(:disabled) {
  background-color: var(--bg-muted);
  color: var(--text-primary);
}

.clear-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fields-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.fields-row {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 12px;
}

@media (max-width: 480px) {
  .fields-row {
    grid-template-columns: 1fr;
  }
}

.preset-chip {
  border: 1px solid var(--border-default);
  background-color: var(--bg-subtle);
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.preset-chip:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.preset-chip.active {
  background-color: var(--accent-primary-soft);
  border-color: var(--accent-primary-border);
  color: var(--accent-primary);
}
</style>
