/**
 * Runs the Structured Text printed on the project pages, so that their test sheets are proven and not just written.
 * Covers only what those programs use: IF, CASE, assignments, BOOL and number maths, TON, CTU and R_TRIG.
 * Anything else, such as a tag that was never declared, is an error.
 */
type Value = boolean | number
type Block = Record<string, Value>
type Run = () => void
type Get = () => Value

const PARAMS: Record<string, string[]> = { TON: ['IN', 'PT'], CTU: ['CU', 'R', 'PV'], R_TRIG: ['CLK'] }
const START: Record<string, Block> = {
  TON: { IN: false, PT: 0, Q: false, ET: 0 },
  CTU: { CU: false, R: false, PV: 0, Q: false, CV: 0, M: false },
  R_TRIG: { CLK: false, Q: false, M: false },
}

function update(type: string, b: Block, dt: number) {
  if (type === 'TON') {
    // Time counts from the scan that first sees IN, as on a real PLC.
    b.ET = b.IN ? (b.M ? Math.min(Number(b.ET) + dt, Number(b.PT)) : 0) : 0
    b.M = b.IN
    b.Q = !!b.IN && Number(b.ET) >= Number(b.PT)
  } else if (type === 'CTU') {
    if (b.R) b.CV = 0
    else if (b.CU && !b.M) b.CV = Number(b.CV) + 1
    b.M = b.CU
    b.Q = Number(b.CV) >= Number(b.PV)
  } else {
    b.Q = !!b.CLK && !b.M
    b.M = b.CLK
  }
}

const TIME = { ms: 1, s: 1000, m: 60_000 }

export function compile(source: string, tags: Record<string, Value>) {
  const text = source.replace(/\(\*[\s\S]*?\*\)/g, ' ')
  const [, declared, body] = text.match(/^\s*VAR\s([\s\S]*?)END_VAR\s([\s\S]*)$/) ?? []
  if (body === undefined) throw new Error('The program needs VAR … END_VAR')

  const vars: Record<string, Value> = Object.assign(Object.create(null), tags)
  const blocks: Record<string, { type: string; data: Block }> = Object.create(null)
  for (const line of declared.split(';').map((l) => l.trim()).filter(Boolean)) {
    const [, name, type] = line.match(/^(\w+)\s*:\s*(\w+)$/) ?? []
    if (!name || name in vars || name in blocks) throw new Error(`Bad or repeated declaration: ${line}`)
    if (type in START) blocks[name] = { type, data: { M: false, ...START[type] } }
    else if (type === 'BOOL') vars[name] = false
    else if (type === 'INT' || type === 'REAL') vars[name] = 0
    else throw new Error(`Unknown type: ${line}`)
  }

  const tokens = body.match(/T#\d+(?:ms|s|m)\b|\d+\.\d+|\d+|\w+|:=|<=|>=|<>|\S/g) ?? []
  let at = 0
  let dt = 0
  const peek = () => tokens[at]
  const take = (expected?: string) => {
    const token = tokens[at++]
    if (token === undefined || (expected && token !== expected)) throw new Error(`Expected ${expected}, found ${token} after "${tokens.slice(Math.max(0, at - 6), at - 1).join(' ')}"`)
    return token
  }
  const bool = (v: Value) => { if (typeof v !== 'boolean') throw new Error('BOOL expected'); return v }
  const num = (v: Value) => { if (typeof v !== 'number') throw new Error('Number expected'); return v }

  const primary = (): Get => {
    const token = take()
    if (token === '(') { const inner = or(); take(')'); return inner }
    if (token === '-') { const inner = primary(); return () => -num(inner()) }
    if (token === 'NOT') { const inner = primary(); return () => !bool(inner()) }
    if (token === 'TRUE' || token === 'FALSE') return () => token === 'TRUE'
    if (token === 'INT_TO_REAL') { take('('); const inner = or(); take(')'); return () => num(inner()) }
    const time = token.match(/^T#(\d+)(ms|s|m)$/)
    if (time) return () => Number(time[1]) * TIME[time[2] as keyof typeof TIME]
    if (/^\d/.test(token)) return () => Number(token)
    if (token in blocks) {
      take('.')
      const out = take()
      if (!['Q', 'ET', 'CV'].includes(out) || !(out in START[blocks[token].type])) throw new Error(`${token}.${out} does not exist`)
      return () => blocks[token].data[out]
    }
    if (!(token in vars)) throw new Error(`${token} is not declared`)
    return () => vars[token]
  }
  /** One level of operators, from left to right. */
  const level = (next: () => Get, ops: Record<string, (a: Value, b: Value) => Value>) => (): Get => {
    let left = next()
    while (peek() !== undefined && Object.hasOwn(ops, peek())) {
      const [op, a, b] = [ops[take()], left, next()]
      left = () => { const [x, y] = [a(), b()]; return op(x, y) }
    }
    return left
  }
  const product = level(primary, { '*': (a, b) => num(a) * num(b), '/': (a, b) => num(a) / num(b) })
  const sum = level(product, { '+': (a, b) => num(a) + num(b), '-': (a, b) => num(a) - num(b) })
  const order = level(sum, { '<': (a, b) => num(a) < num(b), '>': (a, b) => num(a) > num(b), '<=': (a, b) => num(a) <= num(b), '>=': (a, b) => num(a) >= num(b) })
  const equal = level(order, { '=': (a, b) => num(a) === num(b), '<>': (a, b) => num(a) !== num(b) })
  const and = level(equal, { AND: (a, b) => bool(a) && bool(b) })
  const or: () => Get = level(and, { OR: (a, b) => bool(a) || bool(b) })

  const list = (...ends: string[]): Run => {
    const runs: Run[] = []
    while (peek() !== undefined && !ends.includes(peek()) && !(ends.includes('label') && /^\d+$/.test(peek()))) runs.push(statement())
    return () => runs.forEach((run) => run())
  }
  const statement = (): Run => {
    const token = take()
    if (token === 'IF') {
      const branches: [Get, Run][] = []
      do {
        const test = or()
        take('THEN')
        branches.push([test, list('ELSIF', 'ELSE', 'END_IF')])
      } while (peek() === 'ELSIF' && take())
      const otherwise = peek() === 'ELSE' && take() ? list('END_IF') : () => {}
      take('END_IF'); take(';')
      return () => (branches.find(([test]) => bool(test()))?.[1] ?? otherwise)()
    }
    if (token === 'CASE') {
      const value = or()
      take('OF')
      const cases = new Map<number, Run>()
      while (peek() !== 'END_CASE') {
        const label = Number(take())
        if (!Number.isInteger(label) || cases.has(label)) throw new Error(`Bad CASE label ${label}`)
        take(':')
        cases.set(label, list('label', 'END_CASE'))
      }
      take(); take(';')
      return () => {
        const run = cases.get(num(value()))
        if (!run) throw new Error(`No CASE for ${value()}`)
        run()
      }
    }
    if (token in blocks) {
      const { type, data } = blocks[token]
      const inputs: [string, Get][] = []
      take('(')
      do {
        const name = take()
        if (!PARAMS[type].includes(name)) throw new Error(`${type} has no input ${name}`)
        take(':=')
        inputs.push([name, or()])
      } while (peek() === ',' && take())
      take(')'); take(';')
      return () => {
        for (const [name, get] of inputs) data[name] = get()
        update(type, data, dt)
      }
    }
    if (!(token in vars)) throw new Error(`${token} is not declared`)
    take(':=')
    const value = or()
    take(';')
    return () => {
      const result = value()
      if (typeof result !== typeof vars[token]) throw new Error(`${token} gets the wrong type`)
      vars[token] = result
    }
  }

  const program = list()
  if (at < tokens.length) throw new Error(`Left over: ${peek()}`)
  return { vars, scan: (ms: number) => { dt = ms; program() } }
}
