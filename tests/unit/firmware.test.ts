import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { promisify } from 'node:util'
import { PROJECTS } from '@/data/projects'

// Runs the printed C, C++ and Python code of the projects on this computer. The checks are in
// tests/support/firmware/<project id>.cpp or .py. Needs a C++ compiler and Python 3.
const run = promisify(execFile)
const support = join(import.meta.dirname, '../support')
const root = mkdtempSync(join(tmpdir(), 'deltav-firmware-'))
after(() => rmSync(root, { recursive: true, force: true }))

const HEADERS = ['WiFi', 'PubSubClient', 'DHT', 'Preferences', 'WiFiClientSecure', 'HTTPUpdate', 'esp_ota_ops']

for (const file of readdirSync(join(support, 'firmware')).filter((name) => /\.(cpp|py)$/.test(name))) {
  const [id, language] = file.split('.')
  test(`${id}: the printed code does what its page says`, { concurrency: true, timeout: 60_000 }, async () => {
    const project = PROJECTS[id]
    assert.ok(project && 'code' in project && project.code, 'no such project with code')
    const folder = join(root, id)
    mkdirSync(folder)
    for (const { name, source } of project.code) if (/^[\w-]+\.\w+$/.test(name)) writeFileSync(join(folder, name), source)
    if (language === 'py') {
      await run('python3', ['-B', join(support, 'firmware', file)], { env: { ...process.env, PYTHONPATH: folder } })
      return
    }
    for (const name of HEADERS) writeFileSync(join(folder, `${name}.h`), '#include "Arduino.h"\n')
    if (!existsSync(join(folder, 'certificate.h'))) writeFileSync(join(folder, 'certificate.h'), 'const char *ROOT_CA = "test root";\n')
    const program = join(folder, 'program')
    await run('c++', ['-std=c++17', '-Wall', '-Wextra', '-Werror', '-Wno-unused-parameter', '-Wno-write-strings', `-I${folder}`, `-I${support}/arduino`, `-I${support}/firmware`, join(support, 'firmware', file), '-o', program])
    try { await run(program) } catch (error) { throw new Error((error as { stdout?: string }).stdout || String(error)) }
  })
}
