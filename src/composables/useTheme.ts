import { computed, onUnmounted, ref, watch } from 'vue'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'avista-parcelado:theme'

function readStoredTheme(): Theme | null {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage errors (e.g. private browsing)
  }
}

function getSystemTheme(): Theme {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function applyThemeAttribute(theme: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
  }
}

/**
 * Manages Light/Dark theme state with localStorage persistence and prefers-color-scheme fallback.
 */
export function useTheme() {
  const initialTheme: Theme = readStoredTheme() ?? getSystemTheme()
  const theme = ref<Theme>(initialTheme)

  applyThemeAttribute(theme.value)

  watch(theme, (next) => {
    applyThemeAttribute(next)
  })

  function toggleTheme() {
    const next: Theme = theme.value === 'dark' ? 'light' : 'dark'
    theme.value = next
    writeStoredTheme(next)
  }

  const mediaQuery =
    typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined

  const handleSystemChange = (event: MediaQueryListEvent) => {
    if (readStoredTheme() === null) {
      theme.value = event.matches ? 'dark' : 'light'
    }
  }

  mediaQuery?.addEventListener('change', handleSystemChange)
  onUnmounted(() => {
    mediaQuery?.removeEventListener('change', handleSystemChange)
  })

  const isDark = computed(() => theme.value === 'dark')

  return {
    theme,
    isDark,
    toggleTheme,
  }
}
