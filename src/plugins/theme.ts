const storageKey = 'atlas-theme'

export function getPreferredTheme() {
  try {
    if (localStorage.getItem(storageKey) === 'dark') return 'darkTheme'
  } catch {
    // Storage may be unavailable; keep the default light appearance.
  }
  return 'mainTheme'
}

export function savePreferredTheme(dark: boolean) {
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  try {
    localStorage.setItem(storageKey, dark ? 'dark' : 'light')
  } catch {
    // The toggle still works for this visit when storage is unavailable.
  }
}
