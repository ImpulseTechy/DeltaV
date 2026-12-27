import type { DiagramId } from '@/components/art/Diagram'

/** What to read the evening before an interview. Two pages for each job. */
export type Sheet = {
  /** Ten key points, each written as "topic:number" from src/data/skills. */
  facts: string
  /** Three pictures to draw from memory: name, drawing, and the sentence to say with it. */
  draw: [string, DiagramId, string][]
  write: { title: string; task: string; source: string }
  /** Ten questions, also from src/data/skills. */
  questions: string
  fault: { problem: string; steps: string[] }
  /** One minute about a project. An example to replace with your own work and numbers. */
  talk: { project: string; lines: string[] }
}

export const SHEETS: Record<string, Sheet> = {
  'automation-engineer': {
    facts: 'motor-starters:1 industrial-sensors:1 plc-programming:0 ladder-logic:1 timers-counters:0 analog-inputs-outputs:0 vfd:2 machine-safety:3 modbus:0 pid-control:0',
    draw: [
      ['Start-stop circuit with self-hold', 'start-stop', 'K1 holds itself. Stop, an overload or a power cut releases it, and it does not restart alone.'],
      ['4–20 mA loop', 'current-loop', 'All parts are in series. Below 4 mA means a broken wire, not zero.'],
      ['PNP sensor to a PLC input', 'pnp-input', 'PNP sends +24 V to the input. Sensor and PLC need the same 0 V.'],
    ],
    write: {
      title: 'Motor with a delayed valve',
      task: 'Start and stop a motor. A valve opens 5 seconds after the motor starts, and closes at once when it stops.',
      source: String.raw`VAR
  Delay : TON;
END_VAR

Motor := (StartPB OR Motor) AND StopOK AND OverloadOK;
Delay(IN := Motor, PT := T#5s);
Valve := Delay.Q;`,
    },
    questions: 'electrical-safety:0 motor-starters:1 industrial-electronics:0 industrial-sensors:1 plc-programming:0 ladder-logic:0 timers-counters:0 analog-inputs-outputs:0 vfd:0 modbus:0',
    fault: {
      problem: 'The operator presses Start and the motor does not run.',
      steps: [
        'Ask what changed, and read the alarms on the HMI.',
        'Look at the PLC input lamp while someone presses Start. No lamp: check the button, its wire and the 24 V supply.',
        'Lamp is on: go online and find the open contact in the rung. Often it is Stop, the overload or a door switch.',
        'The rung is true: look at the output lamp, then check with a meter if the contactor coil gets its voltage.',
        'The contactor pulls in: isolate, prove dead, then check fuses, contacts, cable and motor.',
        'Repair the cause, not only the sign of it. Remove every forced value and write down what you did.',
      ],
    },
    talk: {
      project: 'two-pump-tank',
      lines: [
        'What: I made a PLC program for a water tank with two pumps, in a simulator.',
        'How: the pumps take turns, and the second one helps when the level falls too far.',
        'Hard part: a broken level sensor looked like an empty tank. I now treat a signal outside 4–20 mA as a fault.',
        'Proof: I wrote a test sheet and did every line, also the faults.',
        'Next: I would add an HMI page with the running hours of both pumps.',
      ],
    },
  },

  'electrical-maintenance-engineer': {
    facts: 'electrical-safety:1 electrical-safety:2 three-phase-systems:2 ac-dc-machines:1 motor-starters:1 motor-protection:1 motor-maintenance:0 motor-maintenance:3 switchgear-maintenance:1 power-quality:0',
    draw: [
      ['Power supply of a plant', 'single-line', 'Power comes in at 11 kV. The transformer makes 415 V, and the main breaker feeds the busbar and every load.'],
      ['Insulation test of a motor', 'megger-test', 'Cables off, one lead on the winding, one on the frame. 500 V DC, at least 1 MΩ, then discharge.'],
      ['Mains and generator changeover', 'changeover', 'KM1 and KM2 are interlocked by a mechanical link and by contacts, so they never close together.'],
    ],
    write: {
      title: 'Mains and generator changeover',
      task: 'If mains is missing for 3 seconds, start the generator. Close KM2 only when the generator is ready and KM1 is open. Never close both.',
      source: String.raw`VAR
  FailTimer : TON;
END_VAR

FailTimer(IN := NOT MainsOK, PT := T#3s);
GenRun := FailTimer.Q;
KM1 := NOT GenRun AND NOT GenClosed;
KM2 := GenRun AND GenOK AND NOT MainsClosed;`,
    },
    questions: 'electrical-safety:1 three-phase-systems:0 motor-starters:1 contactors:0 mcbs-mccbs:0 maintenance-planning:0 motor-maintenance:0 motor-maintenance:1 switchgear-maintenance:0 backup-power:0',
    fault: {
      problem: 'A pump motor hums and does not turn.',
      steps: [
        'Switch it off at once. A motor that stands still under voltage burns in a short time.',
        'Ask what changed: new work on the pump, a power cut, a blown fuse.',
        'Isolate, lock and prove dead. Turn the shaft by hand. If it is stuck, the pump or a bearing is the problem.',
        'Shaft is free: suspect a lost phase. Check the three fuses, the contactor contacts and every terminal.',
        'Measure the resistance of the three windings. They must be nearly equal. Then test the insulation at 500 V.',
        'Repair the cause, and check that the phase-loss protection works. It should have tripped.',
        'Start it under watch, measure the three currents, and write the fault in the motor’s record.',
      ],
    },
    talk: {
      project: 'motor-health-check',
      lines: [
        'What: I tested a three-phase motor in our lab and wrote a health report.',
        'How: insulation at 500 V, winding resistance, then voltage and current of all three phases, with our lab supervisor.',
        'Hard part: the currents were not equal. The voltages showed the same pattern, so the supply was the reason, not the motor.',
        'Proof: my report has every reading with its limit, and a friend could repeat it.',
        'Next: I would do it for all motors in the workshop and follow the values over a year.',
      ],
    },
  },

  'embedded-systems-engineer': {
    facts: 'c-programming:0 embedded-c:0 embedded-c:1 timers:2 interrupts:0 adc-pwm:0 uart:1 spi:1 i2c:2 freertos:0',
    draw: [
      ['Button with a pull-up', 'button-input', 'Pressed reads 0. The capacitor or the program removes the bounce.'],
      ['I2C bus', 'i2c-bus', 'Every device can only pull the line low. The resistors bring it back up.'],
      ['Pin that switches a motor', 'motor-switch', 'The diode takes the current when the motor is switched off. The 10 kΩ keeps it off during a reset.'],
    ],
    write: {
      title: 'Ring buffer in C',
      task: 'An interrupt puts bytes in and the main loop takes them out. Refuse a byte when it is full.',
      source: String.raw`#include <stdbool.h>
#include <stdint.h>
#define SIZE 16u                       // a power of two

static uint8_t data[SIZE];
static volatile uint8_t head, tail;    // head: next free, tail: oldest

bool put(uint8_t byte) {
    uint8_t next = (head + 1u) & (SIZE - 1u);
    if (next == tail) return false;    // full, one place stays empty
    data[head] = byte;
    head = next;
    return true;
}

bool take(uint8_t *byte) {
    if (head == tail) return false;    // empty
    *byte = data[tail];
    tail = (tail + 1u) & (SIZE - 1u);
    return true;
}`,
    },
    questions: 'c-programming:0 c-programming:1 embedded-c:0 embedded-c:1 microcontrollers:0 gpio:0 interrupts:1 uart:1 spi:0 freertos:0',
    fault: {
      problem: 'An I2C sensor does not answer.',
      steps: [
        'Check the supply and the common ground at the sensor itself.',
        'Measure SDA and SCL at rest. Both must be high. Low or half: missing pull-ups or a stuck device.',
        'Run a bus scan. Compare the address with the datasheet, and shift an 8-bit address right by one.',
        'Look at the bus with a logic analyser. No clock: check the pin settings and the peripheral clock.',
        'There is a clock but no acknowledge: wrong address, swapped wires or a dead sensor. Try a second one.',
        'It answers: read the ID register first, and only then the values.',
      ],
    },
    talk: {
      project: 'serial-logger',
      lines: [
        'What: I built a data logger with an STM32 that you control with typed commands.',
        'How: a UART interrupt fills a ring buffer, and the main loop reads the commands.',
        'Hard part: letters were lost when I pasted long text. I measured it and made the interrupt shorter.',
        'Proof: I tested wrong commands, too long lines and a missing sensor.',
        'Next: I would move it to FreeRTOS and save the data on an SD card.',
      ],
    },
  },

  'iot-engineer': {
    facts: 'embedded-systems:1 communication-protocols:1 networking:3 wi-fi:3 mqtt:1 mqtt:3 http:1 iot-dashboards:3 iot-security:1 low-power-design:0',
    draw: [
      ['The way of one message', 'mqtt-path', 'The sensor does not know who listens. The broker passes the message on.'],
      ['Battery measurement', 'battery-divider', 'Two equal resistors halve the voltage, so that 4.2 V does not damage a 3.3 V pin.'],
      ['Current of a battery device', 'sleep-cycle', 'The average decides the battery life, so shorten the time with Wi-Fi first.'],
    ],
    write: {
      title: 'Loop that never blocks',
      task: 'Send a value every 10 seconds. If the broker is gone, try again every 5 seconds, without delay().',
      source: String.raw`unsigned long lastTry = 0, lastSend = 0;

void loop() {
  unsigned long now = millis();
  if (!mqtt.connected()) {
    if (now - lastTry >= 5000) {
      lastTry = now;
      mqtt.connect("room-1");          // each device needs its own name
    }
    return;
  }
  mqtt.loop();
  if (now - lastSend >= 10000) {
    lastSend = now;
    char text[12];
    snprintf(text, sizeof text, "%.1f", readTemperature());
    mqtt.publish("home/room1/temperature", text);
  }
}`,
    },
    questions: 'sensors:0 networking:0 networking:1 wi-fi:0 mqtt:0 mqtt:1 http:0 cloud-iot:0 iot-security:0 ota-updates:0',
    fault: {
      problem: 'A device shows as offline on the dashboard.',
      steps: [
        'Look when the last message came, and if other devices at the same place are offline too.',
        'Several are offline: check the power, router, internet and broker there first.',
        'Only one: check its power. Voltage drops when Wi-Fi sends are a common cause.',
        'Read its serial log: does it reach Wi-Fi, then get an IP address, then the broker?',
        'Broker refuses it: check the name, password or certificate, and that no second device uses the same client ID.',
        'It works again: find out why it did not recover alone, and add that case to your tests.',
      ],
    },
    talk: {
      project: 'smart-tank',
      lines: [
        'What: I built a tank controller with an ESP32 that shows the level on a phone.',
        'How: the pump logic runs on the device, and MQTT only reports and takes commands.',
        'Hard part: a wrong echo made the pump switch on and off. I used the middle of several readings and two limits.',
        'Proof: I switched off Wi-Fi during filling, and the pump still stopped at the right level.',
        'Next: I would add safe updates over the air.',
      ],
    },
  },

  'electronics-engineer': {
    facts: 'basic-electrical-engineering:1 engineering-mathematics:1 circuit-analysis:1 circuit-analysis:3 basic-electronics:1 analog-electronics:0 op-amps:0 op-amps:1 power-supplies:0 signals-and-systems:2',
    draw: [
      ['Non-inverting amplifier', 'op-amp-gain', 'Gain = 1 + Rf ÷ Rg. The input draws almost no current.'],
      ['Bridge rectifier with capacitor', 'bridge-rectifier', 'Two diodes conduct at a time, so about 1.4 V is lost. The ripple comes at 100 Hz from 50 Hz mains.'],
      ['Common-emitter amplifier', 'ce-amplifier', 'R1 and R2 set the working point, RE keeps it steady, and CE brings the gain back for signals. The output is inverted.'],
    ],
    write: {
      title: 'Read a voltage with an ADC',
      task: 'Read a 12-bit ADC 16 times, take the average and return millivolts. The reference is 3.3 V. Use no floating-point numbers.',
      source: String.raw`#include <stdint.h>

extern uint16_t adc_read(void);        // 0 to 4095

uint32_t read_millivolts(void) {
    uint32_t sum = 0;
    for (int i = 0; i < 16; i++) sum += adc_read();
    return (sum * 3300u + 16u * 4095u / 2u) / (16u * 4095u);   // rounded
}`,
    },
    questions: 'circuit-analysis:1 electronic-components:0 test-measurement:1 basic-electronics:0 basic-electronics:1 analog-electronics:1 op-amps:1 power-supplies:0 power-supplies:1 signals-and-systems:0',
    fault: {
      problem: 'A board that worked is dead: no lamp, no output.',
      steps: [
        'Look and smell first: burnt parts, a blown fuse, loose plugs, a cracked joint.',
        'Without power, measure the resistance from each supply to ground. Near zero means a short circuit.',
        'Connect a bench supply with a low current limit. Watch the current.',
        'Follow the voltage from the input: fuse, protection diode, regulator input, regulator output.',
        'The place where the voltage is lost is the fault, or a part behind it pulls it down. Disconnect the load to decide.',
        'Before you change a part, ask why it died. Otherwise the new one dies too.',
      ],
    },
    talk: {
      project: 'temperature-alarm',
      lines: [
        'What: I built a temperature alarm with one op-amp chip and no microcontroller.',
        'How: one half amplifies the sensor by 3, the other compares it with a set voltage.',
        'Hard part: the lamp flickered at the limit. I calculated a resistor for hysteresis, about 4 °C.',
        'Proof: I simulated it, built it and compared both switching points.',
        'Next: I would use a voltage reference, so that the limit no longer follows the supply.',
      ],
    },
  },

  'pcb-design-engineer': {
    facts: 'electronic-components:1 circuit-design:2 footprints-libraries:1 pcb-rules:1 pcb-layout:1 manufacturing:1 testing:1 stackup-impedance:3 signal-integrity:1 emi-emc:1',
    draw: [
      ['Regulator with its capacitors', 'ldo-circuit', 'Both capacitors sit right at the pins. EN goes to the input, so it is always on.'],
      ['Buck converter and its fast loop', 'buck-converter', 'The loop of input capacitor, switch and diode carries sudden currents. Make it as small as possible.'],
      ['Four-layer board', 'four-layers', 'Every signal has a full layer right next to it, so its return current has a short way.'],
    ],
    write: {
      title: 'Heat of a regulator',
      task: 'A regulator makes 3.3 V from 5 V at 0.3 A. Its datasheet says 100 °C/W, and the room can have 40 °C. How hot does the chip get?',
      source: `Heat         = (5 − 3.3) V × 0.3 A   = 0.51 W
Warmer by    = 0.51 W × 100 °C/W     = 51 °C
Chip         = 40 °C + 51 °C         = 91 °C

The limit is 125 °C, so it works, with 34 °C to spare.
At 0.6 A it would reach 142 °C: too hot. Then use a buck converter.`,
    },
    questions: 'schematic-design:0 footprints-libraries:0 footprints-libraries:1 pcb-rules:1 pcb-layout:0 manufacturing:0 assembly:0 stackup-impedance:0 signal-integrity:1 power-integrity:0',
    fault: {
      problem: 'A new board pulls the supply down to its current limit.',
      steps: [
        'Switch off at once. Measure the resistance from each supply to ground.',
        'Compare with an empty board. If the empty board has the short too, the layout or the production is wrong.',
        'Look with a magnifier: solder bridges, parts turned round, pin 1 of every chip.',
        'Supply a low voltage, about 1 V, with a small current limit, and find the warm part.',
        'Separate blocks: open 0 Ω links or remove parts, one at a time.',
        'Write the cause into the list for the next version.',
      ],
    },
    talk: {
      project: 'usb-c-supply',
      lines: [
        'What: I designed a small USB-C supply board in KiCad, from schematic to factory files.',
        'How: two layers, a 3.3 V regulator, and protection at the socket.',
        'Hard part: the regulator is sold as 600 mA. I calculated its heat, and only 250 mA is safe here.',
        'Proof: no errors in the checks, and a test sheet for the first board.',
        'Next: I would use a buck converter and compare both temperatures.',
      ],
    },
  },

  'vlsi-engineer': {
    facts: 'digital-logic:0 digital-logic:1 cmos:1 verilog:0 verilog:1 rtl-design:2 clock-domain-crossing:2 functional-verification:3 static-timing-analysis:0 dft:0',
    draw: [
      ['CMOS NAND gate', 'cmos-nand', 'The output is 0 only when A and B are both 1. PMOS in parallel above, NMOS in series below.'],
      ['Two-flip-flop synchroniser', 'two-flip-flops', 'The first one may be undecided for a moment. The second gives it one clock to settle.'],
      ['Setup and hold', 'timing-path', 'Setup limits the clock speed. Hold does not depend on the clock, so a slower clock cannot repair it.'],
    ],
    write: {
      title: 'Find the pattern 1011',
      task: 'One bit arrives with each clock. Give a 1 after the bits 1011, also when two patterns share a bit.',
      source: String.raw`module find_1011 (
    input  wire clk, rst_n, bit_in,
    output reg  found
);
    reg [1:0] state;                     // how much of 1011 has been seen
    localparam NONE = 0, S1 = 1, S10 = 2, S101 = 3;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            state <= NONE;
            found <= 1'b0;
        end else begin
            found <= (state == S101) && bit_in;
            case (state)
                NONE: state <= bit_in ? S1   : NONE;
                S1:   state <= bit_in ? S1   : S10;
                S10:  state <= bit_in ? S101 : NONE;
                S101: state <= bit_in ? S1   : S10;   // the last bits can start a new one
            endcase
        end
    end
endmodule`,
    },
    questions: 'digital-logic:0 cmos:0 verilog:0 verilog:1 rtl-design:1 clock-domain-crossing:0 clock-domain-crossing:1 functional-verification:0 logic-synthesis:0 asic-design-flow:0',
    fault: {
      problem: 'It works in simulation but not on the FPGA.',
      steps: [
        'Read all warnings: latches, unconnected ports, different widths, missing signals in always @.',
        'Check the constraints: right pins, right clock speed, and no failed timing path.',
        'Check the reset: is it active high or low, and is it released in step with the clock?',
        'Look for inputs without a synchroniser, such as buttons and serial lines.',
        'Bring inner signals to LEDs or a logic analyser in the chip, starting at the input.',
        'Found it: write a simulation that shows the same fault, then repair it.',
      ],
    },
    talk: {
      project: 'uart-core',
      lines: [
        'What: I designed a UART transmitter and receiver in Verilog.',
        'How: the receiver waits for the start bit and reads every bit in its middle.',
        'Hard part: a short disturbance looked like a start bit. I now check it again after half a bit.',
        'Proof: my testbench sends all 256 bytes, also 3% too fast and too slow, and says PASS or FAIL.',
        'Next: I would add a FIFO and run it on an FPGA board.',
      ],
    },
  },

  'robotics-engineer': {
    facts: 'motors:0 motors:4 actuators:0 kinematics:0 control-systems:0 control-systems:1 ros2:0 ros2:4 state-estimation:0 slam:1',
    draw: [
      ['H-bridge', 'h-bridge', 'S1 and S4 turn the motor one way, S3 and S2 the other. S1 and S2 together would be a short circuit.'],
      ['Speed control loop', 'control-loop', 'The encoder tells what really happens. The controller works on the difference to the target.'],
      ['Robot with two wheels', 'two-wheels', 'Equal speeds drive straight. A difference makes it turn towards the slower wheel.'],
    ],
    write: {
      title: 'PID controller',
      task: 'Write one step of a PID controller with a limited output. The integral must not grow while the output is at its limit.',
      source: String.raw`class PID:
    def __init__(self, kp, ki, kd, limit):
        self.kp, self.ki, self.kd, self.limit = kp, ki, kd, limit
        self.integral = 0.0
        self.last = None

    def step(self, target, measured, dt):
        error = target - measured
        # from the measurement, so a new target gives no kick
        speed = 0.0 if self.last is None else (measured - self.last) / dt
        self.last = measured

        integral = self.integral + error * dt
        output = self.kp * error + self.ki * integral - self.kd * speed
        limited = max(-self.limit, min(self.limit, output))
        if output == limited or output * error < 0:
            self.integral = integral       # stop collecting at the limit
        return limited`,
    },
    questions: 'motors:0 motors:1 actuators:0 kinematics:0 control-systems:0 control-systems:1 ros2:1 state-estimation:0 slam:0 navigation:0',
    fault: {
      problem: 'The robot does not drive straight.',
      steps: [
        'Lift the wheels and give both motors the same command. Compare their speeds.',
        'They differ: use the encoders for a speed loop on each wheel. Two motors are never equal.',
        'They are equal: check tyre size, air or dirt, loose wheels and the weight on each side.',
        'Drive 2 metres by odometry and measure with a tape. Correct the wheel radius.',
        'Turn 10 times on the spot and compare. Correct the wheel distance.',
        'A small error always stays, so use something that sees the world: a line, camera or lidar.',
      ],
    },
    talk: {
      project: 'line-follower',
      lines: [
        'What: I built a line follower with five sensors and a PD controller.',
        'How: the sensors give the position of the line, and the controller changes the two wheel speeds.',
        'Hard part: it swung from side to side. I lowered P first and then added D.',
        'Proof: it finished my test sheet, with a gap in the line and a start beside the line.',
        'Next: I would add encoders, so that the battery voltage no longer changes the speed.',
      ],
    },
  },

  'computer-vision-engineer': {
    facts: 'opencv:0 opencv:2 image-processing:3 camera-calibration:1 machine-learning-basics:1 machine-learning-basics:3 deep-learning:0 cnn:0 yolo:1 yolo:3',
    draw: [
      ['Pinhole camera', 'pinhole-camera', 'An object at twice the distance is half as large in the picture.'],
      ['Overlap of two boxes', 'iou', 'Divide the shared area by the area that both cover together.'],
      ['The four results', 'four-results', 'Precision = TP ÷ (TP + FP). Recall = TP ÷ (TP + FN).'],
    ],
    write: {
      title: 'IoU of two boxes',
      task: 'Two boxes are given as x1, y1, x2, y2. Return their IoU, and 0 when they do not touch.',
      source: String.raw`def iou(a, b):
    width = min(a[2], b[2]) - max(a[0], b[0])
    height = min(a[3], b[3]) - max(a[1], b[1])
    if width <= 0 or height <= 0:
        return 0.0
    overlap = width * height
    area_a = (a[2] - a[0]) * (a[3] - a[1])
    area_b = (b[2] - b[0]) * (b[3] - b[1])
    return overlap / (area_a + area_b - overlap)`,
    },
    questions: 'python:0 opencv:0 image-processing:1 camera-calibration:0 machine-learning-basics:0 machine-learning-basics:1 deep-learning:0 cnn:0 cnn:1 yolo:0',
    fault: {
      problem: 'The model was 98% right in training, but fails in the factory.',
      steps: [
        'Collect the wrong pictures from the factory and look at them. Do not guess.',
        'Check the simple things: BGR or RGB, size, cropping, and the same scaling as in training.',
        'Compare light, distance, focus and background with the training pictures.',
        'Check the split. Were nearly equal pictures in both training and test? Then 98% was never true.',
        'Improve the light and camera place first. Then add factory pictures to the training.',
        'Measure again with new factory pictures, and give precision and recall, not only accuracy.',
      ],
    },
    talk: {
      project: 'measure-parts',
      lines: [
        'What: I wrote a program that measures flat parts from a phone photo.',
        'How: a bank card in the picture gives the scale, and it also corrects the angle of the camera.',
        'Hard part: a tilted photo gave wrong sizes. I straighten the picture with the four corners of the card.',
        'Proof: I measured ten parts with a ruler and put both values in a table.',
        'Next: I would calibrate the camera to remove the lens distortion.',
      ],
    },
  },
}
