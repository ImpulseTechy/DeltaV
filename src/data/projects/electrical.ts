import type { Project } from './types'

export const ELECTRICAL_PROJECTS: Record<string, Project> = {
  'motor-health-check': {
    title: 'Motor health check',
    roadmap: 'electrical-maintenance-engineer', level: 'Beginner', hours: 8,
    summary: 'Test a three-phase motor in your college lab, and decide if it can stay in service.',
    must: [
      'Name the motor so that anyone can find it, and copy its full nameplate.',
      'Test the insulation of the winding to the frame, and compare it with the limit.',
      'Measure voltage and current of all three phases, and calculate the unbalance.',
      'End with one clear decision: good, watch or stop, with the reason.',
      'Plan the checks of this motor for the next year.',
    ],
    parts: [
      ['A three-phase motor with its starter', 'From your college lab, with the lab supervisor present.'],
      ['Insulation tester, 500 V DC', 'Also called a megger.'],
      ['Clamp meter and multimeter, CAT III', 'Check the leads for damage first.'],
      ['Lock and tag for the isolator', ''],
      ['Tachometer', 'For the speed. Without one, leave that line empty.'],
      ['A spreadsheet or a printed form', ''],
    ],
    tools: ['is900', 'motorCareHindi', 'doeUnbalance', 'loto'],
    warning: 'Work only with your lab supervisor, who switches the supply. Isolate, lock and prove dead before you open the terminal box. After each insulation test, connect the winding to the earthed frame to discharge it. The live readings are done by the supervisor or under their direct supervision.',
    tables: [
      {
        name: 'A filled report: 5.5 kW, 415 V delta, 10.6 A, 4 poles, 1440 rpm', columns: ['Check', 'Reading', 'How to judge it', 'Result'],
        rows: [
          ['Insulation to frame, 500 V for 1 minute', '85 MΩ', 'At least 1 MΩ for a 415 V motor', 'Good'],
          ['Winding resistance U, V, W', '2.10, 2.12, 2.09 Ω', 'Largest difference from the average: 0.8%', 'Good: nearly equal'],
          ['Line voltages', '412, 418, 408 V', 'Average 412.7 V. 100 × 5.3 ÷ 412.7 = 1.3%', 'Watch: above 1%'],
          ['Line currents', '9.1, 10.2, 8.6 A', 'Average 9.3 A. 100 × 0.9 ÷ 9.3 = 9.7%', 'Watch: follows the voltage'],
          ['Load', '9.3 A', '9.3 ÷ 10.6 = 88% of rated current', 'Good'],
          ['Slip', '1452 rpm', '(1500 − 1452) ÷ 1500 = 3.2%', 'Good: rated slip is 4%'],
        ],
        note: 'These readings are an example, not from a real motor. Decision: watch. The motor is healthy, but the supply is not balanced. Look for single-phase loads that all hang on one phase, and measure again.',
      },
      {
        name: 'Checks for the year, from Annex F of IS 900', columns: ['When', 'What'],
        rows: [
          ['Daily', 'Look at the earth connection and motor leads. Notice unusual heat, noise or smell.'],
          ['Weekly', 'Check the belt tension. Check the starter for burnt contacts if the motor starts often. Blow dust out.'],
          ['Half-yearly', 'Check the grease in the bearings. Clean windings that get dirt or corrosive air.'],
          ['Yearly', 'Test insulation, earth connection, overload relay and breaker. Check bearings and air gap.'],
        ],
        note: 'The maker’s manual comes first if it says something else.',
      },
    ],
    steps: [
      'Copy the nameplate: power, voltage, connection, current, speed, power factor, insulation class and bearings.',
      'Isolate, lock, tag and prove dead. Open the terminal box and make a photo or sketch of the connections before you remove anything.',
      'Disconnect the cables. Test the insulation from the winding to the frame for 1 minute. Discharge the winding.',
      'Remove the links and measure the resistance of the three windings.',
      'Put everything back as in your sketch, close the box and remove the lock.',
      'Under supervision, run the motor and measure three line voltages, three line currents and the speed.',
      'Calculate, compare with the limits, and write your decision and the plan for the year.',
    ],
    tests: [
      ['Give the report to a friend who has not seen the motor', 'They can find the motor and repeat every reading.'],
      ['Calculate both unbalance values a second time by hand', 'They match the spreadsheet.'],
      ['Enter 462, 463 and 455 V in your spreadsheet', 'It shows 1.1%, as in the guide of the US Department of Energy.'],
      ['Look for a reading without a unit, date or temperature', 'You find none.'],
      ['Compare the connection with your photo or sketch', 'Links and cables are as before, and the motor turns the right way.'],
      ['Ask your supervisor to read the decision', 'It names the reason and the next action in one or two sentences.'],
    ],
    checked: 'We calculated every example value again with a program and compared the limits with IS 900 and the US Department of Energy guide. The readings are made up as an example.',
    mistakes: [
      'Testing insulation with the drive or cables still connected. You then test everything together, and 500 V can destroy the electronics.',
      'Clamping around the whole cable. The three currents cancel, and the meter shows about zero.',
      'Writing “OK” instead of the number. Next year nobody can see if the value is falling.',
    ],
    extra: 'Do the same for five motors, and sort them by which one needs attention first.',
    resume: 'Tested a three-phase motor under supervision: insulation, winding resistance, voltage and current unbalance. Wrote a health report with a 6-point check and a yearly plan based on IS 900.',
    qa: [
      ['Which insulation value did you accept, and why?', 'At least 1 MΩ, because IS 900 asks for 1 MΩ per kV and never less than 1 MΩ. A healthy motor shows far more, so I also compare it with older readings.'],
      ['Why did you calculate the voltage unbalance?', 'A small voltage unbalance makes a current unbalance 6 to 10 times as large. That heats the winding even when the average current looks normal.'],
      ['Why do you discharge the winding after the test?', 'Winding and frame act like a capacitor and keep a charge from the tester. Connecting them removes it, so nobody gets a shock.'],
    ],
    topics: ['electrical-safety', 'electrical-measurements', 'three-phase-systems', 'maintenance-planning', 'motor-maintenance'],
  },

  'power-factor-panel': {
    title: 'Power factor correction panel',
    roadmap: 'electrical-maintenance-engineer', level: 'Intermediate', hours: 10,
    summary: 'Size a capacitor panel for a small factory, choose its steps and draw it.',
    must: [
      'Raise the power factor from 0.72 to about 0.95 at the full load of 120 kW, 415 V.',
      'Work at part load too, without going into a leading power factor.',
      'Use capacitors rated 440 V, and count their smaller output at 415 V.',
      'Say when this design is not allowed because of harmonics.',
    ],
    parts: [
      ['Capacitors, 440 V, three-phase', '5, 10, 10, 20, 20 and 25 kvar: 90 kvar in 6 steps. With discharge resistors inside.'],
      ['6 capacitor-duty contactors', 'With resistors that limit the current at switch-on.'],
      ['6 sets of fuses or MCCBs', 'One for each step.'],
      ['Power factor controller, 6 steps', ''],
      ['Current transformer on the main incomer', 'Before the capacitors and the loads, so that it sees both.'],
      ['Main switch, busbars, fan and enclosure', ''],
    ],
    tools: ['schneiderHarmonics', 'schneiderGuide'],
    warning: 'This is a design on paper. Do not build it or connect it to the mains: capacitor panels need an experienced engineer. Real capacitors keep a dangerous charge after switch-off.',
    tables: [
      {
        name: 'The numbers at full load', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Capacitor power needed', '120 × (tan φ₁ − tan φ₂) = 120 × (0.964 − 0.329)', '76.2 kvar'],
          ['The same in 440 V units', '76.2 × (440 ÷ 415)²', '85.7 kvar, so choose 90 kvar'],
          ['Apparent power before', '120 ÷ 0.72', '166.7 kVA, 232 A'],
          ['Apparent power at 0.95', '120 ÷ 0.95', '126.3 kVA, 176 A'],
          ['Current of the 25 kvar step at 415 V', '25 × 0.89 ÷ (√3 × 0.415)', '30.9 A'],
          ['Size of its cable, fuse and contactor', '1.5 × 30.9 A', 'At least 46 A'],
        ],
        note: 'Capacitors must carry 1.3 times their rated current all the time, because of harmonics. Schneider sizes the parts around them for 1.3 to 1.5 times.',
      },
      {
        name: 'What the controller switches on', columns: ['Load at 0.72', 'Needed at 415 V', 'Steps on', 'New power factor'],
        rows: [
          ['30 kW', '19.1 kvar', '20 kvar', '0.938'],
          ['60 kW', '38.1 kvar', '40 kvar', '0.938'],
          ['90 kW', '57.2 kvar', '60 kvar', '0.938'],
          ['120 kW', '76.2 kvar', '85 kvar', '0.949'],
        ],
        note: 'The program picks the largest group of steps that does not go above the need. So the power factor never becomes leading. The lowest value between 30 and 120 kW is 0.91, at 35 kW.',
      },
      {
        name: 'Harmonics: which capacitors are allowed?', columns: ['Share of drives, UPS and other non-linear loads', 'Use'],
        rows: [
          ['Up to 10%', 'Standard capacitors'],
          ['Up to 20%', 'Heavy-duty capacitors'],
          ['More', 'Capacitors with detuned reactors. Ask a specialist and measure first.'],
        ],
        note: 'Limits from the Schneider Electrical Installation Guide.',
      },
    ],
    steps: [
      'Calculate the kvar by hand for full load. Then add the effect of 415 V on 440 V units.',
      'Run the program below and compare it with your own result.',
      'Try other steps in the program, for example 6 × 15 kvar, and see what happens at 30 kW.',
      'Draw the single-line diagram: transformer, main breaker, CT, busbar, loads and the 6 steps.',
      'Draw the control circuit of one step: controller output, contactor coil, fuse and lamp.',
      'Write the parts list with ratings, and a test plan for the first switch-on.',
      'Write one paragraph on harmonics: what you would measure before ordering.',
    ],
    code: [
      {
        name: 'apfc.py', about: 'Plain Python 3, nothing to install. Change the first four lines for another factory.',
        source: String.raw`from itertools import combinations
from math import acos, sqrt, tan

VOLTS, RATED = 415, 440          # network, and the voltage printed on the capacitors
PF_NOW, PF_GOAL = 0.72, 0.95
STEPS = [5, 10, 10, 20, 20, 25]  # kvar at the rated voltage
LOADS = [30, 60, 90, 120]        # kW

real = (VOLTS / RATED) ** 2      # what is left of 1 kvar at the network voltage


def needed(kw, pf_from=PF_NOW, pf_to=PF_GOAL):
    return kw * (tan(acos(pf_from)) - tan(acos(pf_to)))


def best(kw):
    """The largest group of steps that does not give more than needed."""
    groups = [sum(g) for n in range(len(STEPS) + 1) for g in combinations(STEPS, n)]
    return max(g for g in groups if g * real <= needed(kw))


def power_factor(kw, on):
    reactive = kw * tan(acos(PF_NOW)) - on * real
    return kw / sqrt(kw ** 2 + reactive ** 2)


for kw in LOADS:
    on = best(kw)
    print(f"{kw} kW: need {needed(kw):.1f} kvar, switch on {on} kvar, power factor {power_factor(kw, on):.3f}")
`,
      },
    ],
    tests: [
      ['Compare your hand calculation with the program', 'Both give 76.2 kvar at 120 kW.'],
      ['Try every load from 30 to 120 kW', 'The power factor is always between 0.91 and 0.95, and never leading.'],
      ['Set VOLTS to 440', 'Fewer kvar are switched on for the same load, because the units give their full output.'],
      ['Check every step in your drawing', 'Each has its own fuse and contactor, rated at least 1.5 times the capacitor current.'],
      ['Find the CT in your drawing', 'It is on the main incomer, before loads and capacitors.'],
      ['Ask: 40% of this load becomes drives. What now?', 'Your report says no to plain capacitors, and asks for a harmonic measurement and detuned reactors.'],
    ],
    checked: 'We ran the program, and an automatic test compares its output with the table. The harmonic limits and the 1.5 factor are from the Schneider guide. We have not built the panel.',
    mistakes: [
      'Forgetting the voltage. 90 kvar at 440 V is only 80 kvar at 415 V.',
      'Aiming for exactly 1.00. At low load the power factor then becomes leading.',
      'Choosing equal, large steps. The panel cannot follow a small load and switches on and off all the time.',
    ],
    extra: 'Take a real industrial bill, and calculate what the correction would save with the rules of that electricity company.',
    resume: 'Designed a 90 kvar automatic power factor panel for a 120 kW load on paper: 0.72 to 0.95 with 6 steps. Checked part load with a Python program and a 6-point review.',
    qa: [
      ['How did you find the kvar?', 'Load in kW times the difference of the two tangents: 120 × (0.964 − 0.329) = 76 kvar. Then I corrected it, because 440 V units give less at 415 V.'],
      ['Why several steps and not one big capacitor?', 'The load changes during the day. One big capacitor would be too much at low load and make the power factor leading.'],
      ['Why a special contactor?', 'An empty capacitor takes a very high current for a moment when it is switched on. A capacitor-duty contactor closes through resistors first and limits it.'],
    ],
    topics: ['three-phase-systems', 'contactors', 'control-panels', 'transformers', 'power-quality'],
  },

  'mains-generator-changeover': {
    title: 'Mains and generator changeover',
    roadmap: 'electrical-maintenance-engineer', level: 'Advanced', hours: 14,
    summary: 'Move the load to a generator when mains fails, and back again, without ever joining the two.',
    must: [
      'When mains is missing for 3 seconds, open the mains contactor and start the generator.',
      'Connect the load only when the generator is ready.',
      'Return to mains after it has been good for 30 seconds. Let the generator run 60 seconds more to cool down.',
      'Never close both contactors, and leave 1 second with both open.',
      'If the generator is not ready after 15 seconds, stop it and show an alarm until RESET.',
      'The emergency stop opens both contactors and stops the generator until RESET.',
    ],
    inputs: [
      ['MainsOK', 'I0.0', 'Voltage and phase relay on the mains', '1 = all three phases good'],
      ['GenOK', 'I0.1', 'Voltage and frequency relay on the generator', '1 = ready for load'],
      ['MainsClosed', 'I0.2', 'Mains contactor KM1, NO auxiliary contact', '1 = contactor closed'],
      ['GenClosed', 'I0.3', 'Generator contactor KM2, NO auxiliary contact', '1 = contactor closed'],
      ['EStopOK', 'I0.4', 'Spare contact of the emergency stop relay', '1 = released'],
      ['AutoOn', 'I0.5', 'Selector switch', '1 = automatic'],
      ['ResetPB', 'I0.6', 'RESET button, NO contact', '1 = pressed'],
    ],
    outputs: [
      ['KM1', 'Q0.0', 'Coil of the mains contactor', '1 = load on mains'],
      ['KM2', 'Q0.1', 'Coil of the generator contactor', '1 = load on generator'],
      ['GenRun', 'Q0.2', 'Run command to the generator’s own controller', '1 = run'],
      ['AlarmLamp', 'Q0.3', 'Red lamp', '1 = someone must look'],
    ],
    steps: [
      'Draw the power circuit: two breakers, KM1 and KM2 and the common load. Ask whether the neutral must be switched too.',
      'Add the mechanical interlock, and put an NC contact of each contactor in the coil circuit of the other. This must work even if the PLC program is wrong.',
      'Draw the time line: mains fails, generator starts, load moves, mains returns, load moves back, engine cools down.',
      'Do the lab exercise “Mains – DG changeover” first, to see the interlock with contactors only.',
      'Write the part that decides which supply to use. Test it with the timers before you add contactors.',
      'Add the two contactors with the 1 second pause, then the generator, then the alarms.',
      'Run every line of the test sheet in simulation.',
    ],
    tests: [
      ['Mains good, everything off: start the PLC', 'KM1 closes after 1 second. The generator stays off.'],
      ['Switch mains off for 2 seconds', 'Nothing changes. The generator does not start.'],
      ['Switch mains off, and let the generator become ready after 5 seconds', 'KM1 opens after 3 seconds and the generator starts. KM2 closes when the generator is ready.'],
      ['On generator: switch mains on for 20 seconds, then off again', 'The load stays on the generator.'],
      ['On generator: switch mains on and leave it on', 'After 30 seconds KM2 opens, and 1 second later KM1 closes. The generator stops 60 seconds after KM2 opened.'],
      ['Switch mains off, and keep the generator from becoming ready', 'After 15 seconds the run command goes off and the lamp stays on. RESET allows a new try.'],
      ['Mains off, but keep the KM1 contact closed, as if it was welded', 'KM2 never closes. The lamp comes on after 2 seconds.'],
      ['On generator: press and release the emergency stop', 'Both contactors open and the generator stops. Nothing returns before RESET.'],
      ['Turn the selector away from automatic and switch mains off', 'The generator does not start.'],
    ],
    program: `VAR
  FailTimer  : TON;
  BackTimer  : TON;
  CoolTimer  : TON;
  StartTimer : TON;
  PauseTimer : TON;
  StuckTimer : TON;
  UseGen     : BOOL;
  Locked     : BOOL;
  StartFault : BOOL;
END_VAR

(* After an emergency stop, wait for RESET *)
Locked := NOT EStopOK OR (Locked AND NOT ResetPB);

(* Which supply? Leave mains after 3 s without it, return after 30 s with it *)
FailTimer(IN := NOT MainsOK, PT := T#3s);
BackTimer(IN := MainsOK, PT := T#30s);
UseGen := AutoOn AND (FailTimer.Q OR (UseGen AND NOT BackTimer.Q));

(* Generator: run while needed, then 60 s without load *)
CoolTimer(IN := NOT UseGen AND NOT GenClosed, PT := T#60s);
GenRun := NOT Locked AND NOT StartFault AND (UseGen OR (GenRun AND NOT CoolTimer.Q));
StartTimer(IN := GenRun AND NOT GenOK, PT := T#15s);
StartFault := StartTimer.Q OR (StartFault AND NOT ResetPB);

(* Contactors: close one only after both were open for 1 s *)
PauseTimer(IN := NOT MainsClosed AND NOT GenClosed, PT := T#1s);
KM1 := NOT Locked AND NOT UseGen AND NOT FailTimer.Q AND NOT GenClosed AND NOT KM2 AND (KM1 OR PauseTimer.Q);
KM2 := NOT Locked AND UseGen AND GenOK AND NOT MainsClosed AND NOT KM1 AND (KM2 OR PauseTimer.Q);

(* A contactor that is closed without a command, for example welded *)
StuckTimer(IN := (MainsClosed AND NOT KM1) OR (GenClosed AND NOT KM2), PT := T#2s);
AlarmLamp := Locked OR StartFault OR StuckTimer.Q;`,
    mistakes: [
      'Trusting the program alone. If both contactors close, generator and mains are joined out of step. Only a mechanical interlock prevents that in every case.',
      'Plugging a generator into a building without a changeover. Its voltage goes back into the street and can kill a lineman.',
      'Setting the generator relay too fast. When the load comes on, the voltage dips for a moment, and the contactor opens and closes again and again.',
    ],
    extra: 'Add a second group of loads that joins 10 seconds later, so that the generator does not start all motors at once.',
    resume: 'Programmed an automatic mains and generator changeover with interlock, cooling run and start-failure alarm. Tested in simulation with a 9-point test sheet.',
    qa: [
      ['How do you make sure that mains and generator never join?', 'In three ways: a mechanical interlock between the contactors, an NC contact of each in the coil circuit of the other, and a check of the auxiliary contacts in the program with a 1 second pause.'],
      ['Why wait 30 seconds before going back to mains?', 'After a failure the mains often comes and goes a few times. Waiting avoids several changeovers in a row.'],
      ['Why does the generator run on without load?', 'The engine is hot. A short run without load lets coolant and oil carry the heat away evenly before it stops.'],
    ],
    topics: ['contactors', 'commissioning', 'plc-programming', 'ladder-logic', 'timers-counters', 'backup-power'],
    lab: ['m19', 'p7', 'p25'],
  },
}
