import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { THEME_SCRIPT, toggleTheme } from '@/lib/theme'

const css = readFileSync('src/app/globals.css', 'utf8')
const colours = (start: string) => {
  const block = css.slice(css.indexOf(start)).split('\n}')[0]
  return Object.fromEntries([...block.matchAll(/--color-([\w-]+): (#[0-9A-F]{6})/gi)].map((m) => [m[1], m[2]]))
}
const dark = colours('@theme {')
const light = { ...dark, ...colours(":root[data-theme='light'] {") }

function contrast(a: string, b: string) {
  const [x, y] = [a, b].map((hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  })
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

test('text is readable on every page and card colour, in dark and light mode', () => {
  for (const [mode, c] of Object.entries({ dark, light })) {
    for (const text of ['text-primary', 'text-body', 'text-secondary', 'text-muted', 'accent', 'success', 'warning', 'danger']) {
      for (const background of ['bg-primary', 'bg-secondary', 'bg-tertiary']) {
        const ratio = contrast(c[text], c[background])
        assert.ok(ratio >= 4.5, `${mode}: ${text} on ${background} is ${ratio.toFixed(2)}`)
      }
    }
  }
  assert.ok(contrast(light['on-orange'], light.orange) >= 4.5)
})

test('components use the named colours, so light mode reaches them', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx') && !f.includes('og/'))
  assert.ok(files.length > 50)
  for (const file of files) {
    // Google's button keeps Google's own white.
    const code = readFileSync(`src/${file}`, 'utf8').split('\n').filter((line) => !line.includes('!bg-white')).join('\n')
    assert.doesNotMatch(code, /(bg|text|border|divide)-\[(#|rgb)/, file)
  }
})

test('the saved theme is applied before the page is drawn, and the button changes both', () => {
  const root = { dataset: {} as Record<string, string> }
  const saved = new Map<string, string>()
  Object.assign(globalThis, {
    document: { documentElement: root },
    localStorage: { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) },
  })
  const load = () => { root.dataset = { theme: 'light' }; new Function(THEME_SCRIPT)(); return root.dataset.theme }
  assert.equal(load(), 'light', 'light is the default')
  toggleTheme()
  assert.equal(root.dataset.theme, undefined)
  assert.equal(load(), undefined, 'dark is remembered')
  toggleTheme()
  assert.equal(load(), 'light')

  Object.assign(globalThis, { localStorage: { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } } })
  assert.equal(load(), 'light')
  toggleTheme()
  assert.equal(root.dataset.theme, undefined)
})
