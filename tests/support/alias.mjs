// Lets plain Node run the app's TypeScript: resolves "@/..." imports and JSON files.
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

const src = new URL('../../src/', import.meta.url)

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/')) {
      const base = new URL(specifier.slice(2), src)
      const match = ['', '.ts', '/index.ts'].map((ext) => base.href + ext).find((u) => /\.\w+$/.test(u) && existsSync(fileURLToPath(u)))
      if (match) specifier = match
    }
    const resolved = next(specifier, context)
    return resolved.url.endsWith('.json') ? { ...resolved, importAttributes: { type: 'json' } } : resolved
  },
})
