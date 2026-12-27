import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { promisify } from 'node:util'
import { PROJECTS } from '@/data/projects'
import { SHEETS } from '@/data/sheets'
import { getSheet, SHEET_IDS } from '@/lib/roadmaps/sheets'
import { ROADMAPS, roadmapsOf } from '@/lib/roadmaps/data'
import { compile } from '../support/st.ts'
import { simulate } from '../support/verilog.ts'

const run = promisify(execFile)
const folder = mkdtempSync(join(tmpdir(), 'deltav-sheets-'))
after(() => rmSync(folder, { recursive: true, force: true }))
const code = (job: string) => SHEETS[job].write.source

async function cpp(name: string, source: string) {
  const file = join(folder, name)
  writeFileSync(`${file}.cpp`, `#include <assert.h>\n#include <stdio.h>\n#undef NDEBUG\n${source}`)
  await run('c++', ['-std=c++17', '-Wall', '-Wextra', '-Werror', `${file}.cpp`, '-o', file])
  await run(file)
}
const python = async (source: string) => { await run('python3', ['-c', source]) }

test('every job has a complete night-before sheet', () => {
  assert.deepEqual([...SHEET_IDS].sort(), roadmapsOf('job').map((r) => r.id).sort())
  for (const id of SHEET_IDS) {
    const { facts, questions, draw, fault, talk } = getSheet(id)!
    assert.equal(new Set(facts).size, 10, id)
    assert.equal(new Set(questions.map((q) => q.question)).size, 10, id)
    assert.equal(new Set(draw.map(([, diagram]) => diagram)).size, 3, id)
    assert.ok(fault.steps.length >= 5, id)
    assert.deepEqual(talk.lines.map((line) => line.split(':')[0]), ['What', 'How', 'Hard part', 'Proof', 'Next'], id)
    const topics = (SHEETS[id].facts + ' ' + SHEETS[id].questions).split(' ').map((ref) => ref.split(':')[0])
    assert.deepEqual(topics.filter((topic) => !ROADMAPS[id].skills.includes(topic)), [], `${id} asks about topics that it never teaches`)
    assert.ok(ROADMAPS[id].stages.some((stage) => stage.projects?.includes(talk.project)), `${id}: ${talk.project}`)
    assert.ok(PROJECTS[talk.project])
  }
  assert.equal(getSheet('constructor'), null)
})

test('automation: the valve follows the motor after 5 seconds', () => {
  const vars: Record<string, boolean | number> = { StartPB: false, StopOK: true, OverloadOK: true, Motor: false, Valve: false }
  const { scan, state } = machine(code('automation-engineer'), vars)
  scan(100); assert.equal(state('Motor'), false)
  scan(20, { StartPB: true }); scan(4900, { StartPB: false })
  assert.deepEqual([state('Motor'), state('Valve')], [true, false])
  scan(200); assert.equal(state('Valve'), true)
  scan(20, { OverloadOK: false }); assert.deepEqual([state('Motor'), state('Valve')], [false, false])
  scan(20, { OverloadOK: true }); assert.equal(state('Motor'), false, 'it does not restart alone')
})

test('electrical maintenance: mains and generator are never joined', () => {
  const vars: Record<string, boolean | number> = { MainsOK: true, GenOK: false, MainsClosed: false, GenClosed: false, KM1: false, KM2: false, GenRun: false }
  const { scan, state } = machine(code('electrical-maintenance-engineer'), vars)
  // The contactors follow their coils one scan later.
  const run = (ms: number, inputs: Record<string, boolean> = {}) => {
    for (let t = 0; t < ms; t += 20) {
      scan(20, { ...inputs, MainsClosed: state('KM1') as boolean, GenClosed: state('KM2') as boolean })
      assert.ok(!(state('KM1') && state('KM2')) && !(state('MainsClosed') && state('KM2')) && !(state('GenClosed') && state('KM1')))
    }
    return [state('KM1'), state('KM2'), state('GenRun')]
  }
  assert.deepEqual(run(1000), [true, false, false])
  assert.deepEqual(run(2900, { MainsOK: false }), [true, false, false])
  assert.deepEqual(run(200), [false, false, true])
  assert.deepEqual(run(200, { GenOK: true }), [false, true, true])
  assert.deepEqual(run(200, { MainsOK: true }), [true, false, false])
})

test('embedded: the ring buffer keeps the order and refuses a byte when it is full', () => cpp('ring', `${code('embedded-systems-engineer')}
int main() {
  uint8_t b;
  assert(!take(&b));
  for (int round = 0; round < 1000; round++) {
    int count = round % 16;
    for (int i = 0; i < count; i++) assert(put((uint8_t)(round + i)));
    if (count == 15) assert(!put(9));
    for (int i = 0; i < count; i++) { assert(take(&b)); assert(b == (uint8_t)(round + i)); }
    assert(!take(&b));
  }
}`))

test('IoT: the loop sends every 10 s, retries every 5 s and never waits', () => cpp('loop', `
#include <string>
unsigned long clock_ms = 4294960000UL;   // the clock rolls over during the test
unsigned long millis() { return (unsigned int)clock_ms; }
int tries = 0, sent = 0; std::string last;
struct { bool up = true, broker = true; bool connected() { return up; } bool connect(const char *) { tries++; up = broker; return up; } void loop() {} bool publish(const char *, const char *text) { sent++; last = text; return true; } } mqtt;
float readTemperature() { return 24.26f; }
${code('iot-engineer').replaceAll('unsigned long', 'unsigned int')}
void pass(int ms) { for (int i = 0; i < ms; i += 10) { clock_ms += 10; loop(); } }
int main() {
  lastTry = lastSend = millis();
  pass(60000); assert(sent == 6); assert(last == "24.3"); assert(tries == 0);
  mqtt.up = mqtt.broker = false;
  pass(20000); assert(sent == 6); assert(tries >= 4 && tries <= 5);
  mqtt.broker = true; pass(20000); assert(mqtt.up); assert(sent >= 7);
}`))

test('electronics: the average is right to the millivolt', () => cpp('adc', `${code('electronics-engineer')}
static uint16_t value; uint16_t adc_read(void) { return value; }
int main() {
  for (int i = 0; i <= 4095; i++) { value = i; double exact = i * 3300.0 / 4095; double error = read_millivolts() - exact; assert(error <= 0.5001 && error >= -0.5001); }
  value = 4095; assert(read_millivolts() == 3300);
}`))

test('PCB: the heat calculation adds up', () => {
  const heat = (5 - 3.3) * 0.3
  for (const value of [heat.toFixed(2), (heat * 100).toFixed(0), (40 + heat * 100).toFixed(0), (125 - 40 - heat * 100).toFixed(0), (40 + (5 - 3.3) * 0.6 * 100).toFixed(0)]) assert.ok(code('pcb-design-engineer').includes(value), value)
})

test('VLSI: every 1011 is found, also when two share a bit', () => {
  const bits = Array.from({ length: 400 }, (_, i) => (i * i * 7 + (i >> 2) * 5 + (i >> 4)) % 3 ? 1 : 0)
  const want = bits.map((_, i) => (i >= 3 && bits.slice(i - 3, i + 1).join('') === '1011' ? 1 : 0))
  assert.ok(want.filter(Boolean).length > 10 && '1011011'.length === 7)
  const out = simulate(`${code('vlsi-engineer')}
module tb;
  reg clk, rst_n, bit_in; wire found; integer i;
  reg data [0:${bits.length - 1}];
  find_1011 dut (.clk(clk), .rst_n(rst_n), .bit_in(bit_in), .found(found));
  initial begin
    ${bits.map((b, i) => `data[${i}] = ${b};`).join(' ')}
    clk = 0; rst_n = 0; bit_in = 0; #10 rst_n = 1;
    for (i = 0; i < ${bits.length}; i = i + 1) begin bit_in = data[i]; #5 clk = 1; #1 $display("%d", found); #4 clk = 0; end
    $finish;
  end
endmodule`, 'tb')
  assert.deepEqual(out.trim().split('\n').map(Number), want)
})

test('robotics: the PID reaches its target and does not wind up', () => python(`${code('robotics-engineer')}
def drive(target_at, seconds, limit=10.0):
    pid, speed, highest = PID(2.0, 1.5, 0.05, limit), 0.0, 0.0
    for i in range(int(seconds / 0.01)):
        out = pid.step(target_at(i * 0.01), speed, 0.01)
        assert abs(out) <= limit
        speed += (out - 0.5 * speed - 1.0) * 0.01     # friction and a steady load
        highest = max(highest, speed)
    return pid, speed, highest
pid, speed, highest = drive(lambda t: 5.0, 20)
assert abs(speed - 5) < 0.02, speed
assert highest < 5.6, highest
# 30 s at a target it cannot reach, then back: it must follow at once
pid, speed, _ = drive(lambda t: 100.0 if t < 30 else 2.0, 40)
assert abs(speed - 2) < 0.05, speed
assert abs(pid.integral) < 20, pid.integral`))

test('vision: IoU is right for known boxes', () => python(`${code('computer-vision-engineer')}
assert iou((0, 0, 10, 10), (0, 0, 10, 10)) == 1
assert abs(iou((0, 0, 10, 10), (5, 0, 15, 10)) - 1 / 3) < 1e-9
assert iou((0, 0, 10, 10), (10, 0, 20, 10)) == 0 and iou((0, 0, 1, 1), (5, 5, 6, 6)) == 0
assert abs(iou((0, 0, 10, 10), (2, 2, 4, 4)) - 0.04) < 1e-9`))

/** Runs a structured-text program for some time, 10 ms per scan. */
function machine(source: string, vars: Record<string, boolean | number>) {
  const program = compile(source, vars)
  return {
    scan(ms: number, inputs: Record<string, boolean | number> = {}) { Object.assign(program.vars, inputs); for (let t = 0; t < ms; t += 10) program.scan(10) },
    state: (name: string) => program.vars[name],
  }
}
