<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatInputNumber, parseLocaleNumber } from '@/utils/formatters'

interface Props {
  id: string
  label: string
  modelValue: number
  mode: 'currency' | 'percent' | 'integer'
  prefix?: string
  suffix?: string
  hint?: string
  error?: string
  placeholder?: string
  blankWhenZero?: boolean
  decimals?: number
  min?: number
  max?: number
}

const props = withDefaults(defineProps<Props>(), {
  decimals: 2,
  blankWhenZero: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  blur: []
}>()

const isFocused = ref(false)
const rawText = ref('')

function formatDisplay(val: number): string {
  if (props.blankWhenZero && val === 0) {
    return ''
  }
  if (props.mode === 'integer') {
    return Number.isFinite(val) ? String(Math.max(0, Math.round(val))) : '0'
  }
  return formatInputNumber(val, props.decimals)
}

watch(
  () => props.modelValue,
  (newVal) => {
    if (!isFocused.value) {
      rawText.value = formatDisplay(newVal)
    }
  },
  { immediate: true },
)

const displayValue = computed(() => (isFocused.value ? rawText.value : formatDisplay(props.modelValue)))

function handleFocus(event: FocusEvent) {
  isFocused.value = true
  rawText.value = props.modelValue === 0 ? '' : formatDisplay(props.modelValue)
  const target = event.target as HTMLInputElement | null
  target?.select()
}

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  rawText.value = target.value
  let parsed = parseLocaleNumber(target.value, props.mode)

  if (props.min !== undefined) {
    parsed = Math.max(props.min, parsed)
  }
  if (props.max !== undefined) {
    parsed = Math.min(props.max, parsed)
  }

  emit('update:modelValue', parsed)
}

function handleBlur() {
  isFocused.value = false
  rawText.value = formatDisplay(props.modelValue)
  emit('blur')
}

function stepInteger(delta: number) {
  if (props.mode !== 'integer') return
  const minVal = props.min ?? 0
  const maxVal = props.max ?? 360
  const current = Math.max(0, Math.round(props.modelValue))
  const next = Math.min(maxVal, Math.max(minVal, current + delta))
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="field">
    <div class="field-header">
      <label :for="id" class="field-label">{{ label }}</label>
      <span v-if="hint" class="field-hint">{{ hint }}</span>
    </div>

    <div class="input-wrapper" :class="{ 'has-error': Boolean(error), 'is-focused': isFocused }">
      <span v-if="prefix" class="adornment prefix">{{ prefix }}</span>

      <input
        :id="id"
        type="text"
        :inputmode="mode === 'integer' ? 'numeric' : 'decimal'"
        class="field-input tabular-nums"
        :value="displayValue"
        :placeholder="placeholder"
        :aria-invalid="Boolean(error)"
        @focus="handleFocus"
        @input="handleInput"
        @blur="handleBlur"
      />

      <span v-if="suffix" class="adornment suffix">{{ suffix }}</span>

      <div v-if="mode === 'integer'" class="stepper" role="group" :aria-label="`Ajustar ${label}`">
        <button
          type="button"
          class="stepper-btn"
          :disabled="modelValue <= (min ?? 0)"
          aria-label="Diminuir"
          @click="stepInteger(-1)"
        >
          −
        </button>
        <button
          type="button"
          class="stepper-btn"
          :disabled="modelValue >= (max ?? 360)"
          aria-label="Aumentar"
          @click="stepInteger(1)"
        >
          +
        </button>
      </div>
    </div>

    <div v-if="$slots.presets" class="presets-row">
      <slot name="presets" />
    </div>

    <p v-if="error" class="field-error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.field-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.input-wrapper {
  display: flex;
  align-items: center;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  overflow: hidden;
}

.input-wrapper.is-focused {
  border-color: var(--border-focus);
  box-shadow: var(--focus-ring);
}

.input-wrapper.has-error {
  border-color: var(--negative-strong);
}

.adornment {
  padding: 0 12px;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
  background-color: var(--bg-subtle);
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  user-select: none;
}

.adornment.prefix {
  border-right: 1px solid var(--border-default);
}

.adornment.suffix {
  border-left: 1px solid var(--border-default);
}

.field-input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  padding: 10px 12px;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.field-input::placeholder {
  color: var(--text-muted);
  opacity: 0.7;
  font-weight: 500;
}

.stepper {
  display: flex;
  align-self: stretch;
  border-left: 1px solid var(--border-default);
}

.stepper-btn {
  width: 36px;
  border: 0;
  background-color: var(--bg-subtle);
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.stepper-btn + .stepper-btn {
  border-left: 1px solid var(--border-default);
}

.stepper-btn:hover:not(:disabled) {
  background-color: var(--bg-muted);
}

.stepper-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.presets-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.field-error {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--negative-strong);
}
</style>
