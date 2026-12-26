// A small Verilog-2001 simulator, enough to run the testbenches of our VLSI projects without extra software.
// Two-valued: registers start with random values and not with X, so a missing reset still shows up as a failure.
type Token = { type: 'id' | 'number' | 'text' | 'op'; text: string; line: number }
type Watcher = (before: number, after: number) => void
type Expr = { width: number; signed: boolean; get: (width: number, signed: boolean) => number; constant?: boolean }
type Wait = { delay: number } | { events: { signal: Signal; edge: string }[] }
type Run = Generator<Wait, void, void>
type Target = { width: number; set: (value: number) => void }

const mask = (value: number, width: number) => width >= 32 ? value >>> 0 : (value & ((1 << width) - 1)) >>> 0
const asSigned = (value: number, width: number) => value >= 2 ** (width - 1) ? value - 2 ** width : value
const extend = (value: number, from: number, isSigned: boolean, to: number, signed: boolean) =>
  mask(isSigned && signed ? asSigned(value, from) : value, to)

class Signal {
  value: number
  cells?: number[]
  watchers = new Set<Watcher>()
  width: number
  signed: boolean
  constructor(width: number, signed: boolean, random: () => number, cells?: number) {
    this.width = width
    this.signed = signed
    this.value = mask(random(), width)
    if (cells) this.cells = Array.from({ length: cells }, () => mask(random(), width))
  }
  set(value: number) {
    const before = this.value
    this.value = mask(value, this.width)
    if (before !== this.value) for (const watch of [...this.watchers]) watch(before, this.value)
  }
  touch() { for (const watch of [...this.watchers]) watch(0, 0) }
}

const TOKEN = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|("(?:[^"\\]|\\.)*")|(\d*'[sS]?[bodhBODH][0-9a-fA-F_]+|\d+)|([$A-Za-z_][\w$]*)|(===|!==|<<<|>>>|<=|>=|==|!=|&&|\|\||<<|>>|~&|~\||~\^|[-+*/%&|^~!<>=?:;,.()[\]{}@#])/gy

function tokens(source: string): Token[] {
  const list: Token[] = []
  let line = 1
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < source.length) {
    const at = TOKEN.lastIndex
    const m = TOKEN.exec(source)
    if (!m) throw new Error(`Verilog line ${line}: unexpected "${source.slice(at, at + 10)}"`)
    const [text, string, number, id, op] = m
    const type = string ? 'text' : number ? 'number' : id ? 'id' : op ? 'op' : undefined
    if (type) list.push({ type, text, line })
    line += text.split('\n').length - 1
  }
  return list
}

/** Runs the module `top` until $finish and returns everything it printed. */
export function simulate(source: string, top: string, parameters: Record<string, number> = {}, limit = 5e6): string {
  const all = tokens(source)
  const modules = new Map<string, number>()
  all.forEach((t, i) => { if (t.text === 'module') modules.set(all[i + 1].text, i + 2) })

  let seed = 12345
  const random = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return ((seed >>> 16) | (Math.imul(seed, 69069) & 0xffff0000)) >>> 0 }
  let now = 0, finished = false, steps = 0
  let printed = ''
  let active: (() => void)[] = []
  let later: (() => void)[] = []
  const calendar = new Map<number, (() => void)[]>()

  const resume = (run: Run) => {
    const { done, value } = run.next()
    if (done) return
    if ('delay' in value) {
      const time = now + value.delay
      calendar.set(time, [...calendar.get(time) ?? [], () => resume(run)])
      return
    }
    let fired = false
    const stop = value.events.map(({ signal, edge }) => {
      const watch: Watcher = (before, after) => {
        if (fired || (edge === 'posedge' && !(after & 1 && !(before & 1))) || (edge === 'negedge' && !(!(after & 1) && before & 1))) return
        fired = true
        stop.forEach((off) => off())
        active.push(() => resume(run))
      }
      signal.watchers.add(watch)
      return () => signal.watchers.delete(watch)
    })
  }

  function build(name: string, given: Record<string, number>, outside: Map<string, () => Target | Expr>, wires: Map<string, Set<Signal>>) {
    let at = modules.get(name) ?? 0
    if (!at) throw new Error(`no module ${name}`)
    const constants = new Map<string, number>()
    const signals = new Map<string, Signal>()
    const tasks = new Map<string, { inputs: Signal[]; body: () => Run }>()
    let reads = new Set<Signal>()

    const peek = (ahead = 0) => all[at + ahead]?.text
    const fail = (message: string): never => { throw new Error(`${name}, line ${all[at]?.line}: ${message}, found "${peek()}"`) }
    const is = (text: string) => peek() === text && all[at].type !== 'text'
    const accept = (text: string) => is(text) && (at++, true)
    const expect = (text: string) => { if (!accept(text)) fail(`expected "${text}"`) }
    const id = () => all[at].type === 'id' ? all[at++].text : fail('expected a name')
    const signal = (key: string) => signals.get(key) ?? fail(`${key} is not declared`)
    const number = (): number => { const e = expression(); if (!e.constant) fail('expected a constant'); return asSigned(e.get(32, true), 32) }
    const range = () => { if (!accept('[')) return 1; const high = number(); expect(':'); const low = number(); expect(']'); if (low !== 0) fail('ranges must end at 0'); return high + 1 }
    const constant = (value: number, width = 32, signed = true): Expr => ({ width, signed, constant: true, get: (w, s) => extend(mask(value, width), width, signed, w, s) })

    function primary(): Expr {
      const t = all[at++]
      if (t.type === 'number') {
        const m = /^(\d*)'([sS]?)([bodhBODH])(.+)$/.exec(t.text)
        if (!m) return constant(Number(t.text))
        return constant(parseInt(m[4].replaceAll('_', ''), { b: 2, o: 8, d: 10, h: 16 }[m[3].toLowerCase()]), Number(m[1] || 32), Boolean(m[2]))
      }
      if (t.text === '(') { const e = expression(); expect(')'); return e }
      if (t.text === '{') {
        const first = expression()
        if (accept('{')) {
          const inner = expression(); expect('}'); expect('}')
          const count = first.get(32, false)
          return { width: count * inner.width, signed: false, constant: inner.constant, get: (w) => { let v = 0; for (let i = 0; i < count; i++) v = v * 2 ** inner.width + inner.get(inner.width, false); return mask(v, w) } }
        }
        const parts = [first]
        while (accept(',')) parts.push(expression())
        expect('}')
        return { width: parts.reduce((sum, p) => sum + p.width, 0), signed: false, constant: parts.every((p) => p.constant), get: (w) => mask(parts.reduce((v, p) => v * 2 ** p.width + p.get(p.width, false), 0), w) }
      }
      if (t.text === '$random' || t.text === '$urandom') { if (accept('(')) expect(')'); return { width: 32, signed: t.text === '$random', get: (w, s) => extend(random(), 32, t.text === '$random', w, s) } }
      if (t.text === '$time') return { width: 32, signed: false, get: (w) => mask(now, w) }
      if (t.text === '$signed' || t.text === '$unsigned') { expect('('); const e = expression(); expect(')'); const s = t.text === '$signed'; return { width: e.width, signed: s, get: (w, all) => extend(e.get(e.width, e.signed), e.width, s, w, all) } }
      if (t.type !== 'id') { at--; fail('expected a value') }
      if (constants.has(t.text)) return constant(constants.get(t.text)!)
      const s = signal(t.text)
      reads.add(s)
      if (!accept('[')) {
        if (s.cells) fail(`${t.text} is a memory`)
        return { width: s.width, signed: s.signed, get: (w, all) => extend(s.value, s.width, s.signed, w, all) }
      }
      const index = expression()
      if (s.cells) { expect(']'); return { width: s.width, signed: false, get: (w) => mask(s.cells![index.get(32, false)] ?? 0, w) } }
      if (accept(':')) {
        const low = number(), high = index.get(32, false); expect(']')
        if (high >= s.width || low > high) fail(`${t.text}[${high}:${low}] is outside`)
        return { width: high - low + 1, signed: false, get: (w) => mask(mask(s.value >>> low, high - low + 1), w) }
      }
      expect(']')
      return { width: 1, signed: false, get: () => { const i = index.get(32, false); return i < s.width ? (s.value >>> i) & 1 : 0 } }
    }

    function unary(): Expr {
      const op = all[at].type === 'op' ? peek() : ''
      if (!['!', '~', '-', '+', '&', '|', '^', '~&', '~|', '~^'].includes(op)) return primary()
      at++
      const e = unary()
      if (op === '~' || op === '-') return { ...e, get: (w, s) => mask(op === '~' ? ~e.get(w, s) : -e.get(w, s), w) }
      if (op === '+') return e
      const bit = (f: (v: number) => boolean): Expr => ({ width: 1, signed: false, constant: e.constant, get: () => Number(f(e.get(e.width, false))) })
      const odd = (v: number) => { let n = 0; for (; v; v >>>= 1) n ^= v & 1; return n === 1 }
      const ones = mask(-1, e.width)
      return bit({ '!': (v: number) => v === 0, '&': (v: number) => v === ones, '|': (v: number) => v !== 0, '^': odd, '~&': (v: number) => v !== ones, '~|': (v: number) => v === 0, '~^': (v: number) => !odd(v) }[op]!)
    }

    const LEVELS = [['||'], ['&&'], ['|'], ['^', '~^'], ['&'], ['==', '!=', '===', '!=='], ['<', '<=', '>', '>='], ['<<', '>>', '<<<', '>>>'], ['+', '-'], ['*', '/', '%']]
    function binary(level = 0): Expr {
      if (level === LEVELS.length) return unary()
      let left = binary(level + 1)
      while (all[at].type === 'op' && LEVELS[level].includes(peek())) {
        const op = all[at++].text, l = left, r = binary(level + 1)
        const constant = l.constant && r.constant
        if (op === '&&' || op === '||') {
          const yes = (e: Expr) => e.get(e.width, false) !== 0
          left = { width: 1, signed: false, constant, get: () => Number(op === '&&' ? yes(l) && yes(r) : yes(l) || yes(r)) }
        } else if (level === 5 || level === 6) {
          const width = Math.max(l.width, r.width), signed = l.signed && r.signed
          const value = (e: Expr) => signed ? asSigned(e.get(width, true), width) : e.get(width, false)
          left = { width: 1, signed: false, constant, get: () => {
            const a = value(l), b = value(r)
            return Number(op.startsWith('==') ? a === b : op.startsWith('!') ? a !== b : op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : a >= b)
          } }
        } else if (level === 7) {
          left = { width: l.width, signed: l.signed, constant, get: (w, s) => {
            const by = r.get(32, false), v = l.get(w, s)
            if (op === '>>>' && s) return mask(asSigned(v, w) >> Math.min(by, 31), w)
            return by >= 32 ? 0 : mask(op.startsWith('<') ? v << by : v >>> by, w)
          } }
        } else {
          left = { width: Math.max(l.width, r.width), signed: l.signed && r.signed, constant, get: (w, s) => {
            let a = l.get(w, s), b = r.get(w, s)
            if (s && '*/%'.includes(op)) { a = asSigned(a, w); b = asSigned(b, w) }
            return mask(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? Math.imul(a, b) : op === '/' ? Math.trunc(a / b) : op === '%' ? a % b : op === '&' ? a & b : op === '|' ? a | b : op === '^' ? a ^ b : ~(a ^ b), w)
          } }
        }
      }
      return left
    }
    function expression(): Expr {
      const test = binary()
      if (!accept('?')) return test
      const yes = expression(); expect(':'); const no = expression()
      return { width: Math.max(yes.width, no.width), signed: yes.signed && no.signed, constant: test.constant && yes.constant && no.constant, get: (w, s) => (test.get(test.width, false) ? yes : no).get(w, s) }
    }

    /** The left side of an assignment. The index is worked out when it is called. */
    function target(): () => Target {
      if (accept('{')) {
        const parts = [target()]
        while (accept(',')) parts.push(target())
        expect('}')
        return () => {
          const list = parts.map((p) => p())
          const width = list.reduce((sum, p) => sum + p.width, 0)
          return { width, set: (value) => { let left = width; for (const p of list) { left -= p.width; p.set(mask(Math.floor(value / 2 ** left), p.width)) } } }
        }
      }
      const s = signal(id())
      if (!accept('[')) return () => ({ width: s.width, set: (value) => s.set(value) })
      const keep = reads; reads = new Set(keep)
      const index = expression()
      if (accept(':')) {
        const low = number(), high = index.get(32, false), width = high - low + 1; expect(']'); reads = keep
        return () => ({ width, set: (value) => s.set((s.value & ~(mask(-1, width) << low)) | (value << low)) })
      }
      expect(']'); for (const r of reads) keep.add(r); reads = keep
      return () => {
        const i = index.get(32, false)
        if (s.cells) return { width: s.width, set: (value) => { if (i < s.cells!.length) { s.cells![i] = mask(value, s.width); s.touch() } } }
        return { width: 1, set: (value) => { if (i < s.width) s.set((s.value & ~(1 << i)) | ((value & 1) << i)) } }
      }
    }
    const store = (to: Target, e: Expr) => e.get(Math.max(to.width, e.width), e.signed)

    function events(): { signal: Signal; edge: string }[] | null {
      expect('@')
      if (accept('*')) return null
      expect('(')
      if (accept('*')) { expect(')'); return null }
      const list: { signal: Signal; edge: string }[] = []
      do { const edge = is('posedge') || is('negedge') ? id() : ''; list.push({ signal: signal(id()), edge }) } while (accept('or') || accept(','))
      expect(')')
      return list
    }

    function statement(): () => Run {
      if (accept(';')) return function* () {}
      if (accept('begin')) {
        if (accept(':')) id()
        const list: (() => Run)[] = []
        while (!accept('end')) list.push(statement())
        return function* () { for (const s of list) { if (finished) return; yield* s() } }
      }
      if (accept('if')) {
        expect('('); const test = expression(); expect(')')
        const yes = statement(), no = accept('else') ? statement() : undefined
        return function* () { if (test.get(test.width, false)) yield* yes(); else if (no) yield* no() }
      }
      if (accept('case')) {
        expect('('); const value = expression(); expect(')')
        const branches: { labels: Expr[]; body: () => Run }[] = []
        let other: (() => Run) | undefined
        while (!accept('endcase')) {
          if (accept('default')) { accept(':'); other = statement(); continue }
          const labels = [expression()]
          while (accept(',')) labels.push(expression())
          expect(':'); branches.push({ labels, body: statement() })
        }
        const width = Math.max(value.width, ...branches.flatMap((b) => b.labels.map((l) => l.width)))
        return function* () {
          const v = value.get(width, false)
          const hit = branches.find((b) => b.labels.some((l) => l.get(width, false) === v))?.body ?? other
          if (hit) yield* hit()
        }
      }
      if (accept('for')) {
        expect('('); const first = assignment(); expect(';'); const test = expression(); expect(';'); const next = assignment(); expect(')')
        const body = statement()
        return function* () { for (first(); test.get(test.width, false) && !finished; next()) yield* body() }
      }
      if (accept('while')) { expect('('); const test = expression(); expect(')'); const body = statement(); return function* () { while (test.get(test.width, false) && !finished) yield* body() } }
      if (accept('repeat')) { expect('('); const count = expression(); expect(')'); const body = statement(); return function* () { for (let n = count.get(32, false); n > 0 && !finished; n--) yield* body() } }
      if (accept('forever')) { const body = statement(); return function* () { while (!finished) yield* body() } }
      if (accept('#')) { const delay = primary(), next = statement(); return function* () { yield { delay: delay.get(32, false) }; yield* next() } }
      if (is('@')) { const list = events() ?? fail('@* only after always'), next = statement(); return function* () { yield { events: list }; yield* next() } }
      if (accept('$finish')) { if (accept('(')) { if (!is(')')) expression(); expect(')') } expect(';'); return function* () { finished = true } }
      if (accept('$display') || accept('$write')) {
        expect('('); const text = all[at].type === 'text' ? JSON.parse(all[at++].text) as string : fail('expected a text')
        const values: Expr[] = []
        while (accept(',')) values.push(expression())
        expect(')'); expect(';')
        return function* () {
          let i = 0
          printed += text.replace(/%0?(\d*)([dhbt%])/g, (_, __, kind) => {
            if (kind === '%') return '%'
            const e = values[i++], v = e.get(e.width, e.signed)
            return kind === 'h' ? v.toString(16).padStart(Math.ceil(e.width / 4), '0') : kind === 'b' ? v.toString(2).padStart(e.width, '0') : String(e.signed ? asSigned(v, e.width) : v)
          }) + '\n'
        }
      }
      if (tasks.has(peek())) {
        const { inputs, body } = tasks.get(id())!
        const values: Expr[] = []
        if (accept('(')) { do values.push(expression()); while (accept(',')); expect(')') }
        expect(';')
        if (values.length !== inputs.length) fail('wrong number of task inputs')
        return function* () { inputs.forEach((s, i) => s.set(values[i].get(s.width, values[i].signed))); yield* body() }
      }
      const to = target()
      if (accept('<=')) {
        const e = expression(); expect(';')
        return function* () { const t = to(), v = store(t, e); later.push(() => t.set(v)) }
      }
      expect('='); const e = expression(); expect(';')
      return function* () { const t = to(); t.set(store(t, e)) }
    }
    function assignment() { const to = target(); expect('='); const e = expression(); return () => { const t = to(); t.set(store(t, e)) } }

    const follow = (e: Expr, on: Set<Signal>, to: () => Target) => {
      const list = [...on].map((s) => ({ signal: s, edge: '' }))
      active.push(() => resume((function* (): Run { for (;;) { const t = to(); t.set(store(t, e)); if (!list.length) return; yield { events: list } } })()))
    }
    const start = (body: () => Run) => active.push(() => resume(body()))
    const declare = (key: string, width: number, signed: boolean, cells?: number) => { const s = new Signal(width, signed, random, cells); signals.set(key, s); return s }

    // Parameters and ports
    const parameter = (open: boolean) => { accept('integer'); range(); const key = id(); expect('='); const value = number(); constants.set(key, open && key in given ? given[key] : value) }
    if (accept('#')) { expect('('); do { accept('parameter'); parameter(true) } while (accept(',')); expect(')') }
    if (accept('(')) {
      let input = false, width = 1
      while (!accept(')')) {
        if (is('input') || is('output')) { input = id() === 'input'; if (!accept('wire')) accept('reg'); width = range() }
        const key = id(), s = declare(key, width, false), link = outside.get(key)
        if (link && input) { const e = link() as Expr; follow(e, wires.get(key)!, () => ({ width: s.width, set: (v) => s.set(v) })) }
        if (link && !input) { const to = link as () => Target; follow({ width, signed: false, get: (w) => mask(s.value, w) }, new Set([s]), to) }
        accept(',')
      }
    }
    expect(';')

    while (!accept('endmodule')) {
      if (accept('parameter')) { do parameter(true); while (accept(',')); expect(';') }
      else if (accept('localparam')) { do parameter(false); while (accept(',')); expect(';') }
      else if (is('wire') || is('reg') || is('integer')) {
        const kind = id(), signed = kind === 'integer' || accept('signed'), width = kind === 'integer' ? 32 : range()
        do {
          const key = id()
          if (accept('[')) { const low = number(); expect(':'); const high = number(); expect(']'); if (low !== 0) fail('memories must start at 0'); declare(key, width, signed, high + 1); continue }
          const s = declare(key, width, signed)
          if (accept('=')) {
            reads = new Set(); const e = expression()
            if (kind === 'wire') follow(e, reads, () => ({ width, set: (v) => s.set(v) })); else s.value = mask(e.get(width, e.signed), width)
          }
        } while (accept(','))
        expect(';')
      } else if (accept('assign')) {
        const to = target(); expect('='); reads = new Set(); const e = expression(); expect(';'); follow(e, reads, to)
      } else if (accept('initial')) start(statement())
      else if (accept('always')) {
        const list = is('@') ? events() : []
        reads = new Set()
        const body = statement()
        const on = list ?? [...reads].map((s) => ({ signal: s, edge: '' }))
        start(function* () { if (!list) yield* body(); for (;;) { if (on.length) yield { events: on }; if (finished) return; yield* body() } })
      } else if (accept('task')) {
        const key = id(); expect(';')
        const inputs: Signal[] = []
        while (accept('input')) { const integer = accept('integer'), width = integer ? 32 : range(); do inputs.push(declare(id(), width, integer)); while (accept(',')); expect(';') }
        tasks.set(key, { inputs, body: statement() }); expect('endtask')
      } else {
        const child = id()
        if (!modules.has(child)) { at--; fail('unknown word') }
        const values: Record<string, number> = {}, links = new Map<string, () => Target | Expr>(), sources = new Map<string, Set<Signal>>()
        if (accept('#')) { expect('('); do { expect('.'); const key = id(); expect('('); values[key] = number(); expect(')') } while (accept(',')); expect(')') }
        id(); expect('(')
        do {
          expect('.'); const key = id(); expect('(')
          if (accept(')')) continue
          // Read it once as a value and, if possible, once as something to write to.
          const from = at; reads = new Set(); const value = expression(), after = at; sources.set(key, reads)
          let to: (() => Target) | undefined
          if (all[from].type === 'id' && !constants.has(all[from].text) || all[from].text === '{') { try { at = from; to = target() } catch { to = undefined } }
          at = after; expect(')')
          links.set(key, Object.assign(() => value, { to }))
        } while (accept(','))
        expect(')'); expect(';')
        const outputs = portDirections(child)
        for (const [key, link] of links) {
          if (!outputs.has(key)) fail(`${child} has no port ${key}`)
          if (outputs.get(key) === 'output') links.set(key, (link as unknown as { to?: () => Target }).to ?? fail(`${key} needs a wire`))
        }
        build(child, values, links, sources)
      }
    }
  }
  function portDirections(name: string) {
    const ports = new Map<string, string>()
    let i = modules.get(name)!, direction = '', depth = 0
    if (all[i].text === '#') { do { if (all[i].text === '(') depth++; if (all[i].text === ')') depth--; i++ } while (depth || all[i - 1].text === '#') }
    for (i++; all[i].text !== ';'; i++) {
      const { text, type } = all[i]
      if (text === '[') { while (all[i].text !== ']') i++; continue }
      if (text === 'input' || text === 'output') direction = text
      else if (type === 'id' && text !== 'wire' && text !== 'reg') ports.set(text, direction)
    }
    return ports
  }

  build(top, parameters, new Map(), new Map())
  while (!finished) {
    while (active.length || later.length) {
      if (++steps > limit) throw new Error(`still running at time ${now}`)
      const batch = active.length ? active : later
      if (active.length) active = []; else later = []
      for (const run of batch) { run(); if (finished) return printed }
    }
    if (!calendar.size) return printed
    now = Math.min(...calendar.keys())
    active = calendar.get(now)!
    calendar.delete(now)
  }
  return printed
}
