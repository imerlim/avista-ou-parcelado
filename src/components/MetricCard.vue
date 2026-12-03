<script setup lang="ts">
interface Props {
  title: string
  value: string
  subtitle?: string
  tone?: 'neutral' | 'positive' | 'negative' | 'accent'
}

withDefaults(defineProps<Props>(), {
  tone: 'neutral',
})
</script>

<template>
  <article class="metric-card" :class="[`tone-${tone}`, { 'is-empty': value === '—' }]">
    <h3 class="metric-title">{{ title }}</h3>
    <p class="metric-value tabular-nums">{{ value }}</p>
    <p v-if="subtitle" class="metric-subtitle">{{ subtitle }}</p>
  </article>
</template>

<style scoped>
.metric-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 16px 18px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.metric-card.tone-positive {
  background-color: var(--positive-bg);
  border-color: var(--positive-border);
}

.metric-card.tone-negative {
  background-color: var(--negative-bg);
  border-color: var(--negative-border);
}

.metric-card.tone-accent {
  background-color: var(--accent-primary-soft);
  border-color: var(--accent-primary-border);
}

.metric-title {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.metric-value {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

.tone-positive .metric-value {
  color: var(--positive-text);
}

.tone-negative .metric-value {
  color: var(--negative-text);
}

.tone-accent .metric-value {
  color: var(--cash-text);
}

.metric-card.is-empty .metric-value {
  color: var(--text-muted);
}

.metric-subtitle {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
