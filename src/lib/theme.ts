const KEY = 'dv_theme'

/** Runs before the page is drawn, so a student who chose light mode never sees a dark flash. */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${KEY}')==='light')document.documentElement.dataset.theme='light'}catch(e){}`

/** Dark is the default, so only light is marked on the page. */
export function toggleTheme() {
  const root = document.documentElement
  const light = root.dataset.theme !== 'light'
  if (light) root.dataset.theme = 'light'
  else delete root.dataset.theme
  try {
    localStorage.setItem(KEY, light ? 'light' : 'dark')
  } catch { /* Storage is blocked: the choice lasts until the page closes. */ }
}
