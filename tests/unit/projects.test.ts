import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PROJECTS, PROJECT_GROUPS, PROJECT_IDS, getProject, isPlc, type PlcProject } from '@/data/projects'
import { LINKS } from '@/data/skills/links'
import { getSkill } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'
import { compile } from '../support/st.ts'
import { simulate } from '../support/verilog.ts'

const SCAN = 10 // ms
const PLC = Object.fromEntries(Object.entries(PROJECTS).filter((entry): entry is [string, PlcProject] => isPlc(entry[1])))

/** A PLC with the project's program in it. All inputs start healthy, buttons released. */
function plc(id: string) {
  const { inputs, outputs, program } = PLC[id]
  const isNumber = (meaning: string) => !meaning.startsWith('1 =')
  const { vars, scan } = compile(program, Object.fromEntries([...inputs, ...outputs].map(([tag, , , meaning]) => [tag, isNumber(meaning) ? 0 : tag.endsWith('OK')])))
  const known = (tag: string) => { assert.ok(tag in vars, tag); return vars[tag] }
  const machine = {
    /** Sets inputs, then runs for some time. */
    set(values: Record<string, boolean | number>, ms = 50) {
      for (const [tag, value] of Object.entries(values)) { known(tag); vars[tag] = value }
      return machine.wait(ms)
    },
    wait(ms: number) {
      for (let t = 0; t < ms; t += SCAN) scan(SCAN)
      return machine
    },
    get(tag: string) { return !!known(tag) },
    push(tag: string, ms = 50) { return machine.set({ [tag]: !known(tag) }, ms).set({ [tag]: !vars[tag] }) },
    is(expected: Record<string, boolean | number>, note = '') {
      for (const [tag, value] of Object.entries(expected)) assert.equal(known(tag), value, `${note} ${tag}`.trim())
      return machine
    },
  }
  return machine.wait(50)
}
type Plc = ReturnType<typeof plc>

/** Runs the changeover with contactors that follow their coils, and checks all the time that they are never closed together. */
const supply = (m: Plc, ms: number, inputs: Record<string, boolean> = {}, welded = false) => {
  m.set(inputs, SCAN)
  for (let t = SCAN; t < ms; t += SCAN) {
    assert.ok(!(m.get('KM1') && m.get('KM2')) && !(m.get('MainsClosed') && m.get('KM2')) && !(m.get('GenClosed') && m.get('KM1')), 'both supplies joined')
    m.set({ MainsClosed: welded || m.get('KM1'), GenClosed: m.get('KM2') }, SCAN)
  }
  return m
}
const onMains = () => supply(plc('mains-generator-changeover').set({ GenOK: false }, SCAN), 1500, { AutoOn: true }).is({ KM1: true, KM2: false, GenRun: false, AlarmLamp: false })
const onGenerator = () => supply(supply(onMains(), 8000, { MainsOK: false }), 500, { GenOK: true }).is({ KM1: false, KM2: true, GenRun: true, AlarmLamp: false })

/** The contactor follows its coil, as the feedback wire would show. */
const starter = () => plc('motor-starter').push('StartPB').is({ KM1: true, RunLamp: false }).set({ MotorOn: true }).is({ KM1: true, RunLamp: true })
const starterStopped = (m: Plc) => m.is({ KM1: false }).set({ MotorOn: false }, 3000).is({ KM1: false, RunLamp: false })

const beltRunning = () => plc('packing-conveyor').push('StartPB').wait(3100).is({ ConveyorKM: true, Horn: false })
const boxes = (m: Plc, count: number) => { for (let i = 0; i < count; i++) m.set({ BoxSensor: true }, 300).set({ BoxSensor: false }, 300); return m }

const percent = (value: number) => ({ LevelRaw: Math.round(value * 276.48) })
const tank = () => plc('two-pump-tank').set({ AutoOn: true, ...percent(50) }).is({ Pump1: false, Pump2: false, AlarmLamp: false })
const pump1Running = () => tank().set({ LevelRaw: 8294 }).is({ Pump1: true, Pump2: false, AlarmLamp: false })
const offAndAuto = (m: Plc) => m.set({ AutoOn: false }).set({ AutoOn: true })

const station = () => plc('filling-station').set({ AutoMode: true })
const filling = () => station().push('StartPB').is({ ConveyorKM: true, FillValve: false, RunLamp: true }).set({ BottleSensor: true }).is({ ConveyorKM: false, FillValve: true })
const manual = () => plc('filling-station')

/** One check for each line of each test sheet, in the same order. */
const CHECKS: Record<string, (() => void)[]> = {
  'mains-generator-changeover': [
    () => { supply(plc('mains-generator-changeover').set({ GenOK: false }, SCAN), 800, { AutoOn: true }).is({ KM1: false }); onMains() },
    () => { supply(supply(onMains(), 2000, { MainsOK: false }).is({ KM1: true, GenRun: false }), 40000, { MainsOK: true }).is({ KM1: true, KM2: false, GenRun: false }) },
    () => {
      const m = supply(onMains(), 2900, { MainsOK: false }).is({ KM1: true, GenRun: false })
      supply(supply(m, 200).is({ KM1: false, KM2: false, GenRun: true }), 4900).is({ KM2: false })
      supply(m, 100, { GenOK: true }).is({ KM1: false, KM2: true, GenRun: true, AlarmLamp: false })
    },
    () => { supply(supply(onGenerator(), 20000, { MainsOK: true }).is({ KM2: true }), 60000, { MainsOK: false }).is({ KM1: false, KM2: true, GenRun: true }) },
    () => {
      const m = supply(onGenerator(), 29900, { MainsOK: true }).is({ KM2: true })
      supply(m, 200).is({ KM1: false, KM2: false, GenRun: true })
      supply(supply(m, 700).is({ KM1: false }), 400).is({ KM1: true, KM2: false, GenRun: true })
      supply(supply(m, 58400).is({ GenRun: true }), 800).is({ GenRun: false, KM1: true, AlarmLamp: false })
    },
    () => {
      const m = supply(onMains(), 17900, { MainsOK: false }).is({ GenRun: true, AlarmLamp: false })
      supply(supply(m, 300).is({ GenRun: false, AlarmLamp: true, KM2: false }), 60000).is({ GenRun: false, AlarmLamp: true })
      supply(supply(m, 100, { ResetPB: true }), 500, { ResetPB: false }).is({ GenRun: true, AlarmLamp: false })
    },
    () => {
      const m = supply(onMains(), 4900, { MainsOK: false }, true).is({ KM1: false, AlarmLamp: false })
      supply(m, 30000, { GenOK: true }, true).is({ KM2: false, AlarmLamp: true })
    },
    () => {
      const m = supply(supply(onGenerator(), 500, { EStopOK: false }).is({ KM1: false, KM2: false, GenRun: false, AlarmLamp: true }), 20000, { EStopOK: true })
      supply(m.is({ KM1: false, KM2: false, GenRun: false }), 100, { ResetPB: true })
      supply(m, 2000, { ResetPB: false }).is({ KM2: true, GenRun: true, AlarmLamp: false })
    },
    () => { supply(onMains().set({ AutoOn: false }, SCAN), 60000, { MainsOK: false }).is({ GenRun: false, KM2: false }) },
  ],
  'motor-starter': [
    () => { starter().wait(5000).is({ KM1: true, RunLamp: true, TripLamp: false }) },
    () => { starterStopped(starter().push('StopOK')) },
    () => { plc('motor-starter').set({ StopOK: false }).set({ StartPB: true }, 500).is({ KM1: false }) },
    () => { starterStopped(starter().set({ StopOK: false })) },
    () => {
      const m = starter().set({ OverloadOK: false }).is({ KM1: false, TripLamp: true })
      starterStopped(m.set({ MotorOn: false, OverloadOK: true }).is({ TripLamp: false }))
    },
    () => { starterStopped(starter().push('EStopOK')) },
    () => {
      const m = plc('motor-starter').push('StartPB').wait(800).is({ KM1: true, TripLamp: false }).wait(300).is({ KM1: false, TripLamp: true })
      m.push('StartPB').wait(2000).is({ KM1: false, TripLamp: true }).push('ResetPB').is({ TripLamp: false, KM1: false }).push('StartPB').is({ KM1: true })
      // Holding RESET must not hide the fault.
      plc('motor-starter').set({ ResetPB: true }).push('StartPB').wait(1100).is({ KM1: false })
    },
  ],
  'packing-conveyor': [
    () => { plc('packing-conveyor').push('StartPB').is({ Horn: true, ConveyorKM: false }).wait(2800).is({ Horn: true, ConveyorKM: false }).wait(200).is({ Horn: false, ConveyorKM: true }) },
    () => { plc('packing-conveyor').push('StartPB').wait(1000).push('StopOK').is({ Horn: false }).wait(5000).is({ Horn: false, ConveyorKM: false }) },
    () => { boxes(beltRunning(), 11).is({ ConveyorKM: true, BatchLamp: false }).set({ BoxSensor: true }).is({ ConveyorKM: false, BatchLamp: true }) },
    () => {
      const m = boxes(beltRunning(), 12).push('StartPB').is({ BatchLamp: false, Horn: true, ConveyorKM: false }).wait(3100).is({ ConveyorKM: true })
      boxes(m, 11).is({ ConveyorKM: true }); boxes(m, 1).is({ ConveyorKM: false, BatchLamp: true })
    },
    () => {
      const m = boxes(beltRunning(), 5).push('StopOK').is({ ConveyorKM: false }).push('StartPB').wait(3100)
      boxes(m, 6).is({ ConveyorKM: true, BatchLamp: false }); boxes(m, 1).is({ ConveyorKM: false, BatchLamp: true })
    },
    () => {
      const m = boxes(beltRunning(), 4).set({ BoxSensor: true }).push('StopOK').push('StartPB').wait(3100).set({ BoxSensor: false })
      boxes(m, 6).is({ ConveyorKM: true }); boxes(m, 1).is({ ConveyorKM: false, BatchLamp: true })
    },
    () => {
      beltRunning().set({ BoxSensor: true }, 4900).is({ ConveyorKM: true, AlarmLamp: false }).wait(200).is({ ConveyorKM: false, AlarmLamp: true })
        .set({ BoxSensor: false }).push('StartPB').wait(4000).is({ ConveyorKM: false, Horn: false, AlarmLamp: true })
        .push('ResetPB').is({ AlarmLamp: false, ConveyorKM: false }).push('StartPB').wait(3100).is({ ConveyorKM: true })
    },
    () => { beltRunning().push('EStopOK').wait(5000).is({ ConveyorKM: false, Horn: false }) },
  ],
  'two-pump-tank': [
    () => { tank().wait(10_000).is({ Pump1: false, Pump2: false }) },
    () => { pump1Running().set(percent(50)).is({ Pump1: true, Pump2: false }).set(percent(79)).is({ Pump1: true }).set({ LevelRaw: 22119 }).is({ Pump1: false, Pump2: false }) },
    () => { pump1Running().set(percent(81)).set(percent(31)).is({ Pump1: false, Pump2: false }).set({ LevelRaw: 8294 }).is({ Pump1: false, Pump2: true }) },
    () => { pump1Running().set({ LevelRaw: 4147 }, 4900).is({ Pump1: true, Pump2: false }).wait(200).is({ Pump1: true, Pump2: true }).set(percent(39)).is({ Pump2: true }).set(percent(41)).is({ Pump1: true, Pump2: false }) },
    () => {
      const m = pump1Running().set({ Pump1OK: false }).is({ Pump1: false, Pump2: true, AlarmLamp: true }).set({ Pump1OK: true }, 2000).is({ Pump1: false, Pump2: true, AlarmLamp: true })
      offAndAuto(m).is({ AlarmLamp: false }).set(percent(81)).set(percent(29)).set(percent(81)).set(percent(29)).is({ AlarmLamp: false })
    },
    () => { offAndAuto(pump1Running().push('EStopOK').wait(5000).is({ Pump1: false, Pump2: false })).is({ Pump1: false, Pump2: true }) },
    () => { pump1Running().set({ LevelRaw: -32768 }, 9000).is({ Pump1: false, Pump2: false, AlarmLamp: true }).set({ LevelRaw: 32767 }).is({ Pump1: false, Pump2: false, AlarmLamp: true }) },
    () => { pump1Running().set({ SumpOK: false }, 9000).is({ Pump1: false, Pump2: false, AlarmLamp: true }) },
    () => { tank().set(percent(89)).is({ AlarmLamp: false }).set({ LevelRaw: 24884 }).is({ AlarmLamp: true }).set(percent(89)).is({ AlarmLamp: true }).set(percent(87)).is({ AlarmLamp: false }).set({ LevelRaw: 2764 }).is({ AlarmLamp: true }) },
  ],
  'filling-station': [
    () => {
      filling().wait(3800).is({ FillValve: true }).wait(200).is({ FillValve: false, ConveyorKM: false }).wait(1100).is({ ConveyorKM: true, BottleCount: 0 })
        .set({ BottleSensor: false }).is({ BottleCount: 1, ConveyorKM: true, RunLamp: true }).set({ BottleSensor: true }).is({ FillValve: true, ConveyorKM: false })
    },
    () => { filling().push('StopOK').is({ FillValve: true }).wait(5200).is({ ConveyorKM: true, FillValve: false }).set({ BottleSensor: false }).is({ BottleCount: 1, ConveyorKM: false, RunLamp: false }) },
    () => { filling().set({ EStopOK: false }).is({ FillValve: false, ConveyorKM: false }).set({ EStopOK: true }, 9000).is({ FillValve: false, ConveyorKM: false, RunLamp: false }) },
    () => { filling().push('EStopOK').push('StartPB').wait(9000).is({ FillValve: false, ConveyorKM: false, RunLamp: false }).set({ BottleSensor: false }).push('StartPB').is({ ConveyorKM: true }) },
    () => { station().push('StartPB').wait(9800).is({ ConveyorKM: true, AlarmLamp: false }).wait(300).is({ ConveyorKM: false, AlarmLamp: true }).push('StartPB').is({ ConveyorKM: false }).push('ResetPB').is({ AlarmLamp: false, ConveyorKM: false }).push('StartPB').is({ ConveyorKM: true }) },
    () => { filling().wait(5200).is({ ConveyorKM: true }).wait(4600).is({ ConveyorKM: true, AlarmLamp: false }).wait(400).is({ ConveyorKM: false, AlarmLamp: true, BottleCount: 0 }) },
    () => { manual().set({ JogValve: true }).is({ FillValve: false, ConveyorKM: false }) },
    () => { manual().set({ BottleSensor: true, JogValve: true, JogBelt: true }).is({ FillValve: false, ConveyorKM: false }).set({ JogBelt: false }).is({ FillValve: true, ConveyorKM: false }).set({ JogBelt: true, JogValve: false }).is({ FillValve: false, ConveyorKM: true }).set({ StopOK: false }).is({ ConveyorKM: false }) },
    () => { filling().set({ AutoMode: false }).is({ FillValve: false, ConveyorKM: false, RunLamp: false }).set({ AutoMode: true }, 9000).is({ FillValve: false, ConveyorKM: false }) },
  ],
}

for (const id of Object.keys(PLC)) {
  test(`${id}: the printed program passes its own test sheet`, () => {
    assert.equal(CHECKS[id]?.length, PLC[id].tests.length, 'every line of the sheet needs a check')
    PLC[id].tests.forEach(([action], i) => {
      try { CHECKS[id][i]() } catch (error) { throw new Error(`"${action}": ${(error as Error).message}`) }
    })
  })
}

test('the checker finds mistakes, so a pass means something', () => {
  const { program } = PLC['motor-starter']
  assert.throws(() => compile(program, {}), /not declared/)
  assert.throws(() => compile('VAR\nEND_VAR\nA := B AND;', { A: false, B: false }), /not declared|Expected/)
  const original = PLC['packing-conveyor'].program
  try {
    // The mistake the page warns about must fail the sheet.
    PLC['packing-conveyor'].program = original.replace('CU := BoxSensor', 'CU := Running AND BoxSensor')
    assert.throws(CHECKS['packing-conveyor'][5])
  } finally { PLC['packing-conveyor'].program = original }
})

const source = (id: string) => {
  const project = PROJECTS[id]
  assert.ok(!isPlc(project) && project.code)
  return project.code.map((c) => c.source).join('\n')
}

test('VLSI: each testbench passes, and finds a mistake that we put in', () => {
  assert.match(simulate(source('alu'), 'alu_tb'), /^PASS: 2048 tests/m)
  assert.match(simulate(source('alu'), 'alu_tb', { W: 6 }), /^PASS: 32768 tests/m)
  assert.match(simulate(source('uart-core'), 'uart_tb'), /^PASS$/m)
  for (const [WHALF, RHALF] of [[5, 8], [8, 5], [7, 11]]) assert.match(simulate(source('async-fifo'), 'fifo_tb', { WHALF, RHALF }), /^PASS/m)
  const broken = (id: string, top: string, good: string, bad: string) => {
    const text = source(id)
    assert.ok(text.includes(good), good)
    assert.match(simulate(text.replace(good, bad), top), /^FAIL/m, `${id}: ${bad}`)
  }
  broken('alu', 'alu_tb', 'minus ? ~b : b', 'minus ? b : b')
  broken('uart-core', 'uart_tb', 'CLKS_PER_BIT / 2;', '1;')
  broken('async-fifo', 'fifo_tb', '{~rgray_w2[ADDR:ADDR-1], rgray_w2[ADDR-2:0]}', '{~rgray_w2[ADDR], rgray_w2[ADDR-1:0]}')
})

test('the power factor table is what the printed program calculates', async () => {
  const { execFile } = await import('node:child_process')
  const { promisify } = await import('node:util')
  const python = async (code: string) => (await promisify(execFile)('python3', ['-c', code])).stdout.trim().split('\n')
  const project = PROJECTS['power-factor-panel']
  assert.ok(!isPlc(project))
  const rows = project.tables[1].rows.map(([load, need, on, pf]) => `${load}: need ${need}, switch on ${on}, power factor ${pf}`)
  assert.deepEqual(await python(source('power-factor-panel')), rows)
  // The test sheet: never leading and at least 0.91 at any load, and fewer kvar at 440 V.
  await python(`${source('power-factor-panel')}
for kw in range(30, 121):
    on = best(kw)
    assert kw * tan(acos(PF_NOW)) >= on * real and 0.91 <= power_factor(kw, on) <= 0.95, kw
at_415 = best(120)
real = 1
assert best(120) < at_415`)
})

test('every project is complete and used in a roadmap', () => {
  const used = new Set(Object.values(ROADMAPS).flatMap((r) => r.stages.flatMap((s) => s.projects ?? [])))
  assert.deepEqual([...used].sort(), [...PROJECT_IDS].sort())
  for (const [id, p] of Object.entries(PROJECTS)) {
    if (isPlc(p)) {
      const tags = [...p.inputs, ...p.outputs]
      for (const column of [0, 1]) {
        const values = tags.map((t) => t[column]).filter((v) => v !== 'HMI')
        assert.equal(new Set(values).size, values.length, `${id} repeats a tag or address`)
      }
      for (const [tag] of tags) assert.match(p.program, new RegExp(`\\b${tag}\\b`), `${id} never uses ${tag}`)
    } else {
      for (const { name, columns, rows } of p.tables) {
        for (const row of rows) assert.equal(row.length, columns.length, `${id}: ${name}: ${row[0]}`)
        assert.equal(new Set(rows.map(([first]) => first)).size, rows.length, `${id}: ${name} repeats a row`)
      }
      for (const tool of p.tools) assert.ok(LINKS[tool], `${id}: ${tool}`)
      assert.ok(p.parts.length > 0 && p.tables.length > 0 && p.checked.length > 60, id)
      assert.equal(new Set(p.tests.map(([action]) => action)).size, p.tests.length, `${id} repeats a test`)
    }
    assert.ok(Object.hasOwn(ROADMAPS, p.roadmap) && ROADMAPS[p.roadmap].stages.some((s) => s.projects?.includes(id)), `${id} is not in ${p.roadmap}`)
    assert.ok(p.resume.includes(`${p.tests.length}-point`), `${id}: the resume line names the number of tests`)
    for (const topic of p.topics) assert.ok(getSkill(topic), `${id}: ${topic}`)
    assert.ok(p.must.length >= 4 && p.mistakes.length >= 3 && p.qa.length >= 3, id)
  }
  for (const { roadmap, ids } of PROJECT_GROUPS) assert.ok(ids.length >= 3, `${roadmap} needs three projects`)
  assert.equal(getProject('constructor'), undefined)
})

test('a project comes after the topics it needs', () => {
  for (const { id, stages, learnFirst = [] } of Object.values(ROADMAPS)) {
    stages.forEach((stage, i) => {
      const known = [...learnFirst, ...stages.slice(0, i + 1).flatMap((s) => s.topics)]
      for (const project of stage.projects ?? []) {
        assert.deepEqual(PROJECTS[project].topics.filter((t) => !known.includes(t)), [], `${id}: ${project}`)
      }
    })
  }
})

test('every project has its own drawing', async () => {
  const { readFile } = await import('node:fs/promises')
  const art = await readFile('src/components/art/RoadmapArt.tsx', 'utf8')
  for (const id of PROJECT_IDS) if (id !== 'motor-starter') assert.match(art, new RegExp(`^  '?${id}'?: `, 'm'), id)
})
