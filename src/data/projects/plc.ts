import type { PlcProject } from './types'

export const PLC_PROJECTS: Record<string, PlcProject> = {
  'motor-starter': {
    title: 'Motor starter with trip lamp',
    roadmap: 'plc', level: 'Beginner', hours: 6,
    summary: 'Start, hold and stop a motor, and show the operator when something is wrong.',
    must: [
      'Press START once: the motor starts and keeps running.',
      'Press STOP: the motor stops and stays off.',
      'If the overload relay trips, the motor stops and the trip lamp comes on. Resetting the relay must not start the motor.',
      'After an emergency stop is released, the motor waits for START.',
      'If the contactor does not close within 1 second, switch it off and keep the trip lamp on until RESET is pressed.',
    ],
    inputs: [
      ['StartPB', 'I0.0', 'START button, NO contact', '1 = pressed'],
      ['StopOK', 'I0.1', 'STOP button, NC contact', '1 = not pressed'],
      ['OverloadOK', 'I0.2', 'Overload relay, NC contact 95–96', '1 = healthy'],
      ['EStopOK', 'I0.3', 'Spare contact of the emergency stop relay', '1 = released'],
      ['MotorOn', 'I0.4', 'Contactor KM1, NO auxiliary contact 13–14', '1 = contactor closed'],
      ['ResetPB', 'I0.5', 'RESET button, NO contact', '1 = pressed'],
    ],
    outputs: [
      ['KM1', 'Q0.0', 'Contactor coil', '1 = motor on'],
      ['RunLamp', 'Q0.1', 'Green lamp', '1 = motor running'],
      ['TripLamp', 'Q0.2', 'Red lamp', '1 = trip or fault'],
    ],
    steps: [
      'Draw the power circuit: breaker, contactor KM1, overload relay, motor.',
      'Draw the PLC wiring from the input and output list. The emergency stop must also cut the supply to the KM1 coil by wiring, not only through the program.',
      'Create the tags in your software, with a comment on each one.',
      'Write the start, hold and stop rung first. Test it before you add anything else.',
      'Add the contactor check and the lamps.',
      'Run every line of the test sheet below and write down what happened.',
    ],
    tests: [
      ['Press and release START', 'KM1 switches on and stays on. The green lamp comes on when the contactor closes.'],
      ['Press and release STOP', 'KM1 switches off and stays off.'],
      ['Hold STOP and press START', 'The motor does not start.'],
      ['Motor running: pull the STOP wire out of its terminal', 'The motor stops, as if STOP was pressed.'],
      ['Motor running: open the overload contact, then close it', 'The motor stops and the red lamp comes on. When the contact closes, the lamp goes off and the motor stays off.'],
      ['Motor running: press and release the emergency stop', 'The motor stops and does not start again by itself.'],
      ['Disconnect the contactor feedback and press START', 'After 1 second KM1 switches off. The red lamp stays on, and START works again only after RESET.'],
    ],
    program: `VAR
  FeedbackTimer  : TON;
  ContactorFault : BOOL;
END_VAR

(* Start, hold and stop *)
KM1 := (StartPB OR KM1) AND StopOK AND OverloadOK AND EStopOK AND NOT ContactorFault;

(* The contactor must close within 1 second *)
FeedbackTimer(IN := KM1 AND NOT MotorOn, PT := T#1s);
ContactorFault := FeedbackTimer.Q OR (ContactorFault AND NOT ResetPB);

(* Lamps *)
RunLamp := MotorOn;
TripLamp := NOT OverloadOK OR ContactorFault;`,
    mistakes: [
      'Using an NO contact for STOP. If its wire breaks, the motor can no longer be stopped. With NC, a broken wire stops the motor.',
      'Writing NOT StopOK in the program. The NC contact already gives 1 when nobody presses STOP.',
      'Driving the green lamp from KM1. That shows the command, not that the contactor really closed.',
    ],
    extra: 'Add a second START and STOP station at the other end of the machine.',
    resume: 'Programmed a PLC motor starter with overload, emergency stop and contactor feedback. Tested in simulation with a 7-point test sheet.',
    qa: [
      ['Why is the STOP button wired NC?', 'So that a broken wire or loose terminal acts like pressing STOP. The machine fails to the safe side.'],
      ['Why do you need contactor feedback?', 'The output shows only what the PLC asked for. The auxiliary contact shows that the contactor really closed, so a burnt coil or an open coil circuit is found at once.'],
      ['Why must the motor not restart when the overload relay is reset?', 'Someone may be working on the machine to find the cause of the trip. Starting must always be a new, deliberate action.'],
    ],
    topics: ['motor-starters', 'plc-programming', 'ladder-logic', 'timers-counters'],
    lab: ['p6', 'p7', 'p25'],
  },

  'packing-conveyor': {
    title: 'Packing conveyor with counter',
    roadmap: 'plc', level: 'Beginner', hours: 10,
    summary: 'Warn people before the belt moves, count 12 boxes, and stop when a box jams.',
    must: [
      'Press START: a horn sounds for 3 seconds, and only then does the belt move.',
      'A sensor at the end of the belt counts boxes. The belt stops when the 12th box reaches it, and the batch lamp comes on.',
      'The worker takes the 12 boxes away and presses START for the next batch.',
      'If the belt is stopped in the middle of a batch, the count carries on afterwards.',
      'If a box stays in front of the sensor for 5 seconds while the belt runs, it is a jam: stop the belt and switch on the alarm lamp until RESET is pressed.',
      'STOP, an overload trip or an emergency stop ends everything at once, the horn too.',
    ],
    inputs: [
      ['StartPB', 'I0.0', 'START button, NO contact', '1 = pressed'],
      ['StopOK', 'I0.1', 'STOP button, NC contact', '1 = not pressed'],
      ['ResetPB', 'I0.2', 'RESET button, NO contact', '1 = pressed'],
      ['EStopOK', 'I0.3', 'Spare contact of the emergency stop relay', '1 = released'],
      ['OverloadOK', 'I0.4', 'Overload relay, NC contact 95–96', '1 = healthy'],
      ['BoxSensor', 'I0.5', 'Photoelectric sensor, PNP', '1 = box in front'],
    ],
    outputs: [
      ['ConveyorKM', 'Q0.0', 'Belt motor contactor', '1 = belt moves'],
      ['Horn', 'Q0.1', 'Warning horn, 24 V', '1 = sounding'],
      ['BatchLamp', 'Q0.2', 'White lamp', '1 = 12 boxes ready'],
      ['AlarmLamp', 'Q0.3', 'Red lamp', '1 = jam or overload'],
    ],
    steps: [
      'Sketch the belt, the sensor and the buttons. Mark where people stand.',
      'Draw a time chart: START, horn, belt and sensor on four lines. It shows you the timers you need.',
      'Write the horn and start part. Test that STOP works during the horn.',
      'Add the counter. Test it with 12 pulses from the sensor.',
      'Add the jam timer and the alarm.',
      'Run every line of the test sheet below and write down what happened.',
    ],
    tests: [
      ['Press START', 'The horn sounds for 3 seconds while the belt stands still. Then the horn stops and the belt runs.'],
      ['Press STOP while the horn sounds', 'The horn stops and the belt does not start.'],
      ['Belt running: pass 12 boxes', 'The belt stops at the 12th box and the batch lamp comes on.'],
      ['Take the boxes away and press START', 'The batch lamp goes off, the horn sounds, and counting begins again at 0.'],
      ['Pass 5 boxes, press STOP, start again, pass 7 more', 'The belt stops at the 7th, because the total is 12.'],
      ['Stop the belt with a box at the sensor, then start again', 'The box is not counted a second time.'],
      ['Belt running: block the sensor for 5 seconds', 'The belt stops and the alarm lamp comes on. START does nothing until RESET is pressed.'],
      ['Belt running: press and release the emergency stop', 'The belt stops and does not start again by itself.'],
    ],
    program: `VAR
  Healthy    : BOOL;
  Starting   : BOOL;
  Running    : BOOL;
  Jam        : BOOL;
  HornTimer  : TON;
  JamTimer   : TON;
  BoxCounter : CTU;
END_VAR

Healthy := StopOK AND EStopOK AND OverloadOK AND NOT Jam;

(* Count every box that arrives. A new start clears a full batch, not a half one. *)
BoxCounter(CU := BoxSensor, R := Starting AND BoxCounter.Q, PV := 12);

(* Horn for 3 seconds, then the belt *)
HornTimer(IN := Starting, PT := T#3s);
Running := (HornTimer.Q OR Running) AND Healthy AND NOT BoxCounter.Q;
Starting := (StartPB OR Starting) AND Healthy AND NOT Running AND NOT HornTimer.Q;

(* The same box in front of the sensor for 5 seconds is a jam *)
JamTimer(IN := Running AND BoxSensor, PT := T#5s);
Jam := JamTimer.Q OR (Jam AND NOT ResetPB);

(* Outputs *)
ConveyorKM := Running;
Horn := Starting;
BatchLamp := BoxCounter.Q;
AlarmLamp := Jam OR NOT OverloadOK;`,
    mistakes: [
      'Counting with "Running AND BoxSensor". Starting the belt with a box at the sensor then counts that box twice. Count the sensor alone.',
      'Resetting the counter on every START. A stop in the middle of a batch would then lose the count.',
      'Writing the same output in two rungs. The last rung wins, and the first one seems broken. Collect your outputs at the end.',
    ],
    extra: 'Keep the count through a power cut with a retentive counter, and show it on an HMI.',
    resume: 'Programmed a packing conveyor with start warning, batch counting and jam detection. Tested in simulation with an 8-point test sheet.',
    qa: [
      ['Why sound a horn before the belt starts?', 'People near the belt may not see the person who presses START. The horn gives them time to move away.'],
      ['How does your program tell a jam from a normal box?', 'By time. A moving box passes the sensor quickly. If the sensor stays on for 5 seconds while the belt runs, the box is stuck.'],
      ['What happens to the count if the power fails?', 'A normal counter goes back to 0. To keep the count, use retentive memory, which holds its value without power.'],
    ],
    topics: ['industrial-sensors', 'ladder-logic', 'timers-counters'],
    lab: ['p10', 'p13', 'p23'],
  },

  'two-pump-tank': {
    title: 'Water tank with two pumps',
    roadmap: 'plc', level: 'Intermediate', hours: 16,
    summary: 'Read the level from a 4–20 mA transmitter and share the work between two pumps.',
    must: [
      'In automatic mode, filling starts when the level falls to 30 % and stops at 80 %.',
      'The two pumps take turns, so that both wear equally.',
      'If the level stays at 15 % or below for 5 seconds, the second pump helps until the level reaches 40 %.',
      'If one pump trips, the other takes over and the alarm lamp comes on.',
      'If the transmitter wire breaks, both pumps stop and the alarm lamp comes on.',
      'If the lower water tank (the sump) is empty, both pumps stop, because running dry damages them.',
      'After an emergency stop no pump runs, and after a trip that pump stays off, until someone turns the switch to OFF and back to AUTO.',
      'Alarm at 90 % (too high) and at 10 % (too low).',
    ],
    inputs: [
      ['AutoOn', 'I0.0', 'Selector switch OFF / AUTO', '1 = AUTO'],
      ['Pump1OK', 'I0.1', 'Pump 1 overload relay, NC contact', '1 = healthy'],
      ['Pump2OK', 'I0.2', 'Pump 2 overload relay, NC contact', '1 = healthy'],
      ['EStopOK', 'I0.3', 'Spare contact of the emergency stop relay', '1 = released'],
      ['SumpOK', 'I0.4', 'Float switch in the sump', '1 = enough water'],
      ['LevelRaw', 'Analog input', 'Level transmitter, 4–20 mA = 0–100 %', '0 to 27648'],
    ],
    outputs: [
      ['Pump1', 'Q0.0', 'Pump 1 contactor', '1 = pump on'],
      ['Pump2', 'Q0.1', 'Pump 2 contactor', '1 = pump on'],
      ['AlarmLamp', 'Q0.2', 'Red lamp', '1 = something needs attention'],
    ],
    steps: [
      'Work out the raw value for each level: raw = percent × 27648 ÷ 100. For example, 30 % is 8294. This is the Siemens scale; other makes use other numbers.',
      'Write and test the scaling alone. Type raw values and compare the percent with your list.',
      'Add the wire-break check. A healthy transmitter stays above 3.6 mA (raw −691) and below 21 mA (raw 29376).',
      'Write start at 30 % and stop at 80 %. Test it by moving the level slowly up and down.',
      'Add taking turns, then the helping pump, then takeover after a trip. Test after each one.',
      'Add the alarms, then run every line of the test sheet below.',
    ],
    tests: [
      ['Switch on in AUTO with the level at 50 %', 'No pump runs.'],
      ['Lower the level to 30 %, then raise it to 80 %', 'Pump 1 starts at 30 %, still runs at 50 %, and stops at 80 %.'],
      ['Lower the level to 30 % again', 'This time pump 2 starts.'],
      ['Let the level fall to 15 % and wait 5 seconds, then raise it to 40 %', 'The second pump joins after 5 seconds and stops at 40 %. The first keeps running.'],
      ['One pump running: open its overload contact, then close it', 'It stops, the other pump takes over and the alarm lamp comes on. The first pump stays off until the switch goes to OFF and back to AUTO.'],
      ['One pump running: press and release the emergency stop', 'Both pumps stay off until the switch goes to OFF and back to AUTO.'],
      ['One pump running: break the transmitter wire', 'Both pumps stay off and the alarm lamp comes on.'],
      ['One pump running: let the sump run empty', 'Both pumps stay off and the alarm lamp comes on.'],
      ['Raise the level to 90 %, then lower it to 87 %', 'The alarm lamp comes on at 90 %. It goes off below 88 %, not at once at 89 %.'],
    ],
    program: `VAR
  Level       : REAL;   (* percent *)
  SignalFault : BOOL;
  Enable      : BOOL;
  Fill        : BOOL;
  Boost       : BOOL;
  Pump1Duty   : BOOL;
  EStopHeld   : BOOL;
  Pump1Trip   : BOOL;
  Pump2Trip   : BOOL;
  HighAlarm   : BOOL;
  LowAlarm    : BOOL;
  FillStart   : R_TRIG;
  BoostDelay  : TON;
END_VAR

(* Level in percent. 3.6 mA or less, or 21 mA or more, is a fault and not a level. *)
SignalFault := LevelRaw <= -691 OR LevelRaw >= 29376;
Level := INT_TO_REAL(LevelRaw) * 100.0 / 27648.0;

(* An emergency stop or a trip is held until the switch goes to OFF *)
EStopHeld := NOT EStopOK OR (EStopHeld AND AutoOn);
Pump1Trip := NOT Pump1OK OR (Pump1Trip AND AutoOn);
Pump2Trip := NOT Pump2OK OR (Pump2Trip AND AutoOn);
Enable := AutoOn AND SumpOK AND NOT EStopHeld AND NOT SignalFault;

(* Start filling at 30 %, stop at 80 % *)
IF NOT Enable OR Level >= 80.0 THEN
  Fill := FALSE;
ELSIF Level <= 30.0 THEN
  Fill := TRUE;
END_IF;

(* The other pump leads each time filling starts *)
FillStart(CLK := Fill);
IF FillStart.Q THEN
  Pump1Duty := NOT Pump1Duty;
END_IF;

(* Both pumps after 5 seconds at 15 % or below, until 40 % *)
BoostDelay(IN := Fill AND Level <= 15.0, PT := T#5s);
Boost := (BoostDelay.Q OR Boost) AND Fill AND Level < 40.0;

(* A tripped pump hands over to the other one *)
Pump1 := Fill AND NOT Pump1Trip AND (Pump1Duty OR Boost OR Pump2Trip);
Pump2 := Fill AND NOT Pump2Trip AND (NOT Pump1Duty OR Boost OR Pump1Trip);

(* Alarms switch off 2 % later than they switch on *)
HighAlarm := Level >= 90.0 OR (HighAlarm AND Level > 88.0);
LowAlarm := Level <= 10.0 OR (LowAlarm AND Level < 12.0);
AlarmLamp := HighAlarm OR LowAlarm OR SignalFault OR NOT SumpOK OR Pump1Trip OR Pump2Trip;`,
    mistakes: [
      'Using one level for start and stop. Small waves then switch the pump on and off all the time. Keep a gap between the two.',
      'Treating a broken wire as an empty tank. The signal falls below 0 %, the pumps start and the tank overflows.',
      'Starting both pumps at the same moment. The starting currents add up and may trip the main breaker.',
    ],
    extra: 'Add a high-level float switch that cuts both pump coils by wiring, so the tank cannot overflow even if the PLC or transmitter fails.',
    resume: 'Programmed duty-standby control of two pumps from a 4–20 mA level signal, with wire-break detection and alarms. Tested in simulation with a 9-point test sheet.',
    qa: [
      ['Why does the filling start at 30 % and stop at 80 %, not at one value?', 'The gap is called hysteresis. Without it, small changes in level would start and stop the pump many times, which wears out the motor and contactor.'],
      ['How do you detect a broken transmitter wire?', 'A 4–20 mA loop never goes to 0 in normal work. At 3.6 mA or less the program treats the signal as a fault, stops the pumps and gives an alarm.'],
      ['What does duty and standby mean?', 'The duty pump does the work and the standby pump waits. If the duty pump trips, the standby pump starts. Changing roles keeps the wear equal and proves that both still work.'],
    ],
    topics: ['industrial-sensors', 'analog-inputs-outputs', 'ladder-logic'],
    lab: ['p16', 'p17', 'p18', 'p19'],
  },

  'filling-station': {
    title: 'Bottle filling station',
    roadmap: 'plc', level: 'Intermediate', hours: 24,
    summary: 'Run a full machine in steps, with manual mode, alarms, an operator screen and a handover file.',
    must: [
      'In automatic mode, START runs the cycle: bring a bottle, stop the belt, fill for 4 seconds, wait 1 second for drops, move the bottle away, count it, and bring the next one.',
      'STOP lets the machine finish the bottle it is filling, then stops.',
      'An emergency stop or an overload trip stops the belt and closes the valve at once.',
      'If filling is interrupted, the half-full bottle must not be filled again. START works only when no bottle is at the valve.',
      'If no bottle comes for 10 seconds, or a bottle does not leave within 5 seconds, stop and show an alarm until RESET is pressed.',
      'In manual mode, the operator moves the belt or opens the valve from the screen, but never both together, and the valve only with a bottle under it.',
    ],
    inputs: [
      ['StartPB', 'I0.0', 'START button, NO contact', '1 = pressed'],
      ['StopOK', 'I0.1', 'STOP button, NC contact', '1 = not pressed'],
      ['ResetPB', 'I0.2', 'RESET button, NO contact', '1 = pressed'],
      ['EStopOK', 'I0.3', 'Spare contact of the emergency stop relay', '1 = released'],
      ['OverloadOK', 'I0.4', 'Overload relay, NC contact 95–96', '1 = healthy'],
      ['AutoMode', 'I0.5', 'Selector switch MANUAL / AUTO', '1 = AUTO'],
      ['BottleSensor', 'I0.6', 'Photoelectric sensor at the valve, PNP', '1 = bottle under the valve'],
      ['JogBelt', 'HMI', 'Button on the manual screen', '1 = held'],
      ['JogValve', 'HMI', 'Button on the manual screen', '1 = held'],
    ],
    outputs: [
      ['ConveyorKM', 'Q0.0', 'Belt motor contactor', '1 = belt moves'],
      ['FillValve', 'Q0.1', 'Solenoid valve, 24 V, closed without power', '1 = open'],
      ['RunLamp', 'Q0.2', 'Green lamp', '1 = cycle running'],
      ['AlarmLamp', 'Q0.3', 'Red lamp', '1 = alarm'],
      ['BottleCount', 'HMI', 'Number on the main screen', 'Bottles filled'],
    ],
    steps: [
      'Draw the cycle as boxes: idle, wait for bottle, fill, drip, move away. On each arrow write what must happen to go on.',
      'Give each box a number. Steps of 10 leave room to add one later.',
      'Program the step number first and the outputs last. Each output has one rung that lists the steps where it is on.',
      'Add the two time limits and their alarms, then manual mode.',
      'Make three screens: main (step, count, alarm), manual (two buttons) and alarms.',
      'Run every line of the test sheet below. Then make the handover file: drawings, tag list, program, test sheet and a one-page guide for the operator.',
    ],
    tests: [
      ['AUTO, no bottle at the valve: press START, then bring a bottle', 'The belt runs, then stops at the bottle. The valve opens for 4 seconds, and 1 second later the belt moves the bottle away. The count goes up by 1.'],
      ['Press STOP during filling', 'The bottle is filled, moved away and counted. Then the machine stops.'],
      ['Press the emergency stop during filling, then release it', 'The valve closes and the belt stays still. Nothing starts again by itself.'],
      ['The half-full bottle is still there: press START', 'Nothing happens until the bottle is taken away.'],
      ['Press START and send no bottle for 10 seconds', 'The belt stops and the alarm lamp comes on until RESET is pressed.'],
      ['Hold the filled bottle so that it cannot leave', 'After 5 seconds the belt stops and the alarm lamp comes on.'],
      ['MANUAL: hold the valve button without a bottle', 'The valve stays closed.'],
      ['MANUAL, bottle at the valve: hold both buttons', 'Neither the belt nor the valve works. Each one works alone.'],
      ['Turn to MANUAL during filling', 'The valve closes and the cycle ends.'],
    ],
    program: `VAR
  SeqStep     : INT;    (* 0 idle, 10 wait, 20 fill, 30 drip, 40 move away *)
  Healthy     : BOOL;
  StopAsked   : BOOL;
  NoBottle    : BOOL;
  BottleStuck : BOOL;
  ManualOK    : BOOL;
  WaitTimer   : TON;
  FillTimer   : TON;
  DripTimer   : TON;
  MoveTimer   : TON;
END_VAR

Healthy := EStopOK AND OverloadOK;

(* Each timer runs only in its own step *)
WaitTimer(IN := SeqStep = 10, PT := T#10s);
FillTimer(IN := SeqStep = 20, PT := T#4s);
DripTimer(IN := SeqStep = 30, PT := T#1s);
MoveTimer(IN := SeqStep = 40, PT := T#5s);

(* Alarms stay until RESET. STOP is remembered until the bottle is finished. *)
NoBottle := WaitTimer.Q OR (NoBottle AND NOT ResetPB);
BottleStuck := MoveTimer.Q OR (BottleStuck AND NOT ResetPB);
StopAsked := (NOT StopOK OR StopAsked) AND SeqStep <> 0;

IF NOT Healthy OR NOT AutoMode OR NoBottle OR BottleStuck THEN
  SeqStep := 0;
ELSE
  CASE SeqStep OF
    0:  IF StartPB AND StopOK AND NOT BottleSensor THEN SeqStep := 10; END_IF;
    10: IF StopAsked THEN SeqStep := 0; ELSIF BottleSensor THEN SeqStep := 20; END_IF;
    20: IF FillTimer.Q THEN SeqStep := 30; END_IF;
    30: IF DripTimer.Q THEN SeqStep := 40; END_IF;
    40: IF NOT BottleSensor THEN
          BottleCount := BottleCount + 1;
          IF StopAsked THEN SeqStep := 0; ELSE SeqStep := 10; END_IF;
        END_IF;
  END_CASE;
END_IF;

(* Outputs: one place for each *)
ManualOK := NOT AutoMode AND StopOK;
ConveyorKM := Healthy AND (SeqStep = 10 OR SeqStep = 40 OR (ManualOK AND JogBelt AND NOT JogValve));
FillValve := Healthy AND (SeqStep = 20 OR (ManualOK AND JogValve AND BottleSensor AND NOT JogBelt));
RunLamp := SeqStep <> 0;
AlarmLamp := NoBottle OR BottleStuck OR NOT OverloadOK;`,
    mistakes: [
      'Building the cycle from many separate bits. With one step number, the machine can only be in one step at a time.',
      'Stopping at once on STOP. That leaves a half-full bottle on every normal stop.',
      'Starting again with a half-full bottle under the valve. It gets a second full dose and overflows.',
    ],
    extra: 'Stop the manual buttons if the HMI loses its connection, because a button could otherwise stay “held” in the PLC. Then let the operator change the filling time, with a lowest and highest allowed value.',
    resume: 'Built a bottle filling station in PLC simulation: step sequence, manual mode, alarms and HMI. Delivered it with a 9-point test sheet and a handover file.',
    qa: [
      ['Why did you use a step number?', 'The machine is always in exactly one step, so it is easy to read, test and show on the HMI. When it stops, the step number tells you what it is waiting for.'],
      ['What is the difference between STOP and emergency stop here?', 'STOP is a normal end: the machine finishes the bottle first. The emergency stop cuts the outputs at once, by wiring, whatever the program is doing.'],
      ['How did you test the program without a machine?', 'I changed the inputs by hand in the simulator and followed a written test sheet that also covers faults: no bottle, a stuck bottle and an emergency stop during filling.'],
    ],
    topics: ['ladder-logic', 'timers-counters', 'structured-text', 'hmi', 'machine-safety', 'commissioning'],
    lab: ['p20', 'p41', 'p48', 'p55', 'p56'],
  },
}
