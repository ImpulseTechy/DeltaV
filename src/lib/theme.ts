const KEY = 'dv_theme'

/** Runs before the page is drawn, so a student who chose dark mode never sees a light flash. */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${KEY}')==='dark')delete document.documentElement.dataset.theme}catch(e){}`

/** Light is the default. It is marked on <html>, and dark mode is the page without that mark. */
export function toggleTheme() {
  const root = document.documentElement
  const light = root.dataset.theme !== 'light'
  if (light) root.dataset.theme = 'light'
  else delete root.dataset.theme
  try {
    localStorage.setItem(KEY, light ? 'light' : 'dark')
  } catch { /* Storage is blocked: the choice lasts until the page closes. */ }
}
