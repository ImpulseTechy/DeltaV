import type { MakerProject } from './types'

export const ROBOTICS_PROJECTS: Record<string, MakerProject> = {
  'line-follower': {
    title: 'Line follower with PID control',
    roadmap: 'robotics-engineer', level: 'Beginner', hours: 16,
    summary: 'Follow a black line fast and smoothly, and find it again after losing it.',
    must: [
      'Learn the light level of your floor and line by itself at the start.',
      'Follow a 2 cm black line on a white floor, including curves with a radius of 20 cm.',
      'Drive smoothly, without swinging from side to side.',
      'If the line is lost, turn to the side where it was last seen. If it is not found in 1 second, stop.',
      'The wheels never move before the button is pressed.',
    ],
    parts: [
      ['Arduino Uno', ''],
      ['5 infrared reflection sensors in a row (TCRT5000)', 'With analog outputs, about 1.5 cm apart.'],
      ['TB6612FNG motor driver module', 'It loses much less voltage than the old L298N.'],
      ['2 geared DC motors with wheels, a ball caster and a base plate', '100 to 300 turns a minute.'],
      ['Battery holder, a switch and a push button', 'Use 6 AA cells, or a protected battery pack.'],
    ],
    tools: ['arduinoIde'],
    warning: 'Lithium cells without protection can catch fire when they are shorted or charged wrongly. AA cells are the safe choice for a first robot.',
    tables: [
      {
        name: 'Wiring', columns: ['Part', 'Arduino pin', 'Note'],
        rows: [
          ['Sensors, left to right', 'A0 to A4', 'Sensors at 5 V. A0 is the left one, seen in driving direction'],
          ['Left motor: PWMA, AIN1, AIN2', '5, 7, 8', 'Speed, forward, backward'],
          ['Right motor: PWMB, BIN1, BIN2', '6, 9, 10', 'Speed, forward, backward'],
          ['STBY', '4', 'HIGH = driver on'],
          ['Button', '2 to GND', 'With the internal pull-up'],
          ['VM and GND', 'Battery', 'Join all grounds. Motors never run from the Arduino’s 5V pin'],
        ],
      },
      {
        name: 'PID in this robot', columns: ['Value', 'Meaning', 'Start with'],
        rows: [
          ['Error', 'Position of the line, −2000 (left) to 2000 (right)', '0 = middle'],
          ['Kp', 'Turns harder when the line is further away', '0.06'],
          ['Kd', 'Slows the turn down when the line comes back quickly', '0.6'],
          ['Ki', 'Not used. A line that keeps moving gives it nothing useful to add up', '0'],
        ],
      },
    ],
    steps: [
      'Test each motor alone: forward, backward and at half speed.',
      'Print the 5 sensor values. Move the robot over the line by hand and check that each one changes.',
      'Add the calibration and print the position. It must go smoothly from −2000 to 2000.',
      'Lift the wheels off the floor. Move a line under the sensors and check that the wheels turn the right way.',
      'Set Kd to 0 and raise Kp until the robot follows but swings.',
      'Raise Kd until the swinging stops. Only then raise the speed.',
      'Run the test sheet below, and film it.',
    ],
    tests: [
      ['Switch the robot on', 'The wheels stand still until you press the button.'],
      ['Drive 10 rounds of an oval track', 'It never leaves the line. Write down the best time.'],
      ['Start it 1.5 cm beside the middle of the line', 'It is back in the middle within half a second, without swinging.'],
      ['Leave a 3 cm gap in the line on a straight part', 'It drives on and finds the line again.'],
      ['Lift the robot off the floor', 'The wheels stop within about 1 second.'],
      ['Repeat with the room light off', 'It still works after a new calibration.'],
    ],
    code: [
      {
        name: 'line-follower.ino', about: 'The whole robot',
        source: String.raw`const int SENSOR[5] = {A0, A1, A2, A3, A4};   // left to right
const int PWMA = 5, AIN1 = 7, AIN2 = 8;       // left motor
const int PWMB = 6, BIN1 = 9, BIN2 = 10;      // right motor
const int STBY = 4, BUTTON = 2;

const float KP = 0.06, KD = 0.6;
const int BASE_SPEED = 120, MAX_SPEED = 220;
const unsigned long STEP_MS = 5, LOST_MS = 1000;

int darkest[5], brightest[5];
int lastError = 0;
unsigned long lastStep = 0, lastSeen = 0;
bool running = false;

// speed: -255 to 255
void motor(int pwm, int forward, int backward, int speed) {
  digitalWrite(forward, speed > 0);
  digitalWrite(backward, speed < 0);
  analogWrite(pwm, abs(speed));
}

void drive(int left, int right) {
  motor(PWMA, AIN1, AIN2, constrain(left, -MAX_SPEED, MAX_SPEED));
  motor(PWMB, BIN1, BIN2, constrain(right, -MAX_SPEED, MAX_SPEED));
}

// Move the sensors over the line by hand for 4 seconds after switching on.
void calibrate() {
  for (int i = 0; i < 5; i++) {
    darkest[i] = 0;
    brightest[i] = 1023;
  }
  for (unsigned long start = millis(); millis() - start < 4000; delay(2)) {
    for (int i = 0; i < 5; i++) {
      int value = analogRead(SENSOR[i]);      // higher = darker on most modules
      darkest[i] = max(darkest[i], value);
      brightest[i] = min(brightest[i], value);
    }
  }
}

// Gives -2000 (line at the left sensor) to 2000 (right). Returns false when there is no line.
bool readLine(int &position) {
  long sum = 0, weighted = 0;                 // long: these numbers are too big for a 16-bit int
  for (int i = 0; i < 5; i++) {
    long range = darkest[i] - brightest[i];
    if (range < 100) continue;                // this sensor never saw the line
    long value = constrain((analogRead(SENSOR[i]) - brightest[i]) * 1000L / range, 0L, 1000L);
    if (value < 150) continue;                // dirt and shadows
    sum += value;
    weighted += value * (i - 2) * 1000L;
  }
  if (sum < 300 || sum > 4200) return false;  // all bright: no line. All dark: a crossing, or the robot is lifted
  position = weighted / sum;
  return true;
}

void setup() {
  const int outputs[] = {PWMA, AIN1, AIN2, PWMB, BIN1, BIN2, STBY};
  for (int pin : outputs) pinMode(pin, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  drive(0, 0);
  calibrate();
}

void loop() {
  if (!running) {
    if (digitalRead(BUTTON) == HIGH) return;
    delay(500);                               // take your finger away
    digitalWrite(STBY, HIGH);
    running = true;
    lastSeen = lastStep = millis();
    lastError = 0;
    return;
  }
  if (millis() - lastStep < STEP_MS) return;  // a fixed step keeps KD honest
  lastStep += STEP_MS;

  int error;
  if (readLine(error)) {
    lastSeen = millis();
    float turn = KP * error + KD * (error - lastError);
    lastError = error;
    drive(BASE_SPEED + turn, BASE_SPEED - turn);
  } else if (millis() - lastSeen > LOST_MS) {
    drive(0, 0);
    digitalWrite(STBY, LOW);
    running = false;
  } else if (abs(lastError) > 1000) {         // it left at one side: turn to that side
    drive(lastError > 0 ? BASE_SPEED : -BASE_SPEED, lastError > 0 ? -BASE_SPEED : BASE_SPEED);
  } else {
    drive(BASE_SPEED, BASE_SPEED);            // it ended in the middle: probably a gap
  }
}`,
      },
    ],
    checked: 'We compiled this program for the Arduino Uno. We also drove a simulated robot with it: an oval track with 20 cm curves, a gap, a start beside the line and a lifted robot. We have not built the real one, so your gains will be different.',
    mistakes: [
      'Changing Kp, Kd and the speed at the same time. Change one value, test, write it down.',
      'Using int for the big sums. On an Uno an int ends at 32767, and the robot suddenly jumps to the wrong side.',
      'Sensors too far from the floor. Most work best at 3 to 8 mm.',
    ],
    extra: 'Record the error with a Bluetooth module and draw it for two values of Kd. This graph is the best picture for your resume.',
    resume: 'Built and tuned a PD-controlled line follower with automatic sensor calibration and lost-line recovery. Verified with a 6-point test sheet.',
    qa: [
      ['What do P, I and D do?', 'P reacts to the error now, I to the error added up over time, and D to how quickly it changes. I used P and D. An I part had nothing to correct here and would only add swinging.'],
      ['How did you tune it?', 'Kd at zero, Kp up until it follows but swings, then Kd up until the swinging stops. Then I raised the speed and repeated it.'],
      ['Why does the loop run at a fixed time?', 'The D part uses the change since the last step. If the time between steps changes, the same movement gives a different value.'],
    ],
    topics: ['sensors', 'motors', 'control-systems'],
  },

  'go-to-goal': {
    title: 'Drive to a point with odometry',
    roadmap: 'robotics-engineer', level: 'Intermediate', hours: 16,
    summary: 'Work out where a two-wheeled robot is from its wheel turns, and drive it to any point. Needs only a computer.',
    must: [
      'Calculate x, y and heading only from the two wheel encoders.',
      'Drive to any point and stop less than 5 cm away.',
      'Never ask for more speed than the motors can give.',
      'Show how the position error grows on a long drive, and explain why.',
    ],
    parts: [
      ['A computer with Python 3', 'No other package is needed.'],
      ['Optional: your line follower with two encoder motors', 'The same formulas then run on the real robot.'],
    ],
    tools: ['modernRobotics', 'modernRoboticsVideos'],
    tables: [
      {
        name: 'The formulas', columns: ['Step', 'Formula'],
        rows: [
          ['Way of one wheel', 'd = 2π × radius × ticks ÷ ticks per turn'],
          ['Way of the robot', 'd = (left + right) ÷ 2'],
          ['Change of heading', 'Δθ = (right − left) ÷ wheel distance'],
          ['New position', 'x = x + d × cos(θ + Δθ ÷ 2), y = y + d × sin(θ + Δθ ÷ 2)'],
        ],
      },
      {
        name: 'The numbers', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Way for one tick', '2π × 32.5 mm ÷ 1320', '0.155 mm'],
          ['Heading for one tick', '0.155 mm ÷ 160 mm', '0.055°'],
          ['Error of 1% in one wheel', 'After 1 m: 10 mm ÷ 160 mm', '3.6° wrong'],
        ],
        note: 'The robot in the program has wheels of 65 mm, 160 mm apart, and 1320 ticks for each turn.',
      },
    ],
    steps: [
      'Do one step on paper: left wheel 100 ticks, right wheel 200 ticks. Where is the robot now?',
      'Write Odometry and compare it with your paper result.',
      'Write go_to_goal(). Print the speeds for a goal in front, on the left and behind.',
      'Connect both to the simulated robot and save x and y to a file. Draw the path.',
      'Make one wheel 1% bigger in the simulation, but not in your odometry. See what happens.',
      'Drive a square in both directions, and correct the wheel size from the result.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Both wheels turn 1320 ticks', 'x = 0.204 m, y = 0, heading unchanged.'],
      ['Left −1320 and right +1320 ticks', 'The robot turns on the spot by 146°. x and y do not change.'],
      ['Goals at (1, 0), (0, 1), (−1, 0) and (−1, −1)', 'It stops less than 5 cm from each one.'],
      ['Print the largest wheel speed on the way', 'Never above the limit of 0.5 m/s.'],
      ['One wheel 1% bigger, drive 5 m', 'The robot believes it has arrived, but it is far off. Write down how far.'],
      ['Same, with the corrected wheel size in the odometry', 'The error is small again.'],
    ],
    code: [
      {
        name: 'robot.py', about: 'Odometry, controller and a simulated robot',
        source: String.raw`from math import atan2, cos, hypot, pi, sin

RADIUS = 0.0325        # m
WHEEL_DISTANCE = 0.16  # m
TICKS = 1320           # for one turn of the wheel
MAX_WHEEL = 0.5        # m/s


def wrap(angle):
    """Brings an angle into the range -pi to pi."""
    return atan2(sin(angle), cos(angle))


class Odometry:
    def __init__(self, left_radius=RADIUS, right_radius=RADIUS):
        self.x = self.y = self.heading = 0.0
        self.left_radius, self.right_radius = left_radius, right_radius

    def update(self, left_ticks, right_ticks):
        """Ticks since the last call."""
        left = 2 * pi * self.left_radius * left_ticks / TICKS
        right = 2 * pi * self.right_radius * right_ticks / TICKS
        way = (left + right) / 2
        turn = (right - left) / WHEEL_DISTANCE
        self.x += way * cos(self.heading + turn / 2)
        self.y += way * sin(self.heading + turn / 2)
        self.heading = wrap(self.heading + turn)


def go_to_goal(x, y, heading, goal_x, goal_y):
    """Returns the speeds of the left and right wheel in m/s, and True when the goal is reached."""
    distance = hypot(goal_x - x, goal_y - y)
    if distance < 0.02:
        return 0.0, 0.0, True
    error = wrap(atan2(goal_y - y, goal_x - x) - heading)
    speed = min(0.4, 1.5 * distance) * max(0.0, cos(error))  # slow down for turns, never drive away
    turn = 4.0 * error                                       # rad/s
    left = speed - turn * WHEEL_DISTANCE / 2
    right = speed + turn * WHEEL_DISTANCE / 2
    scale = max(1.0, abs(left) / MAX_WHEEL, abs(right) / MAX_WHEEL)
    return left / scale, right / scale, False                # same curve, only slower


class SimulatedRobot:
    """Knows where it really is, but tells you only its ticks, as a real robot does."""

    def __init__(self, left_radius=RADIUS, right_radius=RADIUS):
        self.true = Odometry(left_radius, right_radius)
        self.rest = [0.0, 0.0]

    def drive(self, left_speed, right_speed, seconds):
        ticks = []
        for i, speed in enumerate((left_speed, right_speed)):
            self.rest[i] += speed * seconds / (2 * pi * RADIUS) * TICKS
            ticks.append(int(self.rest[i]))  # an encoder gives only whole ticks
            self.rest[i] -= ticks[i]
        self.true.update(*ticks)
        return ticks


def run(goal_x, goal_y, robot, odometry, step=0.02, limit=120):
    """Drives until the odometry says that the goal is reached. Returns the time, the path and the top wheel speed."""
    path, top, time = [], 0.0, 0.0
    while time < limit:
        left, right, done = go_to_goal(odometry.x, odometry.y, odometry.heading, goal_x, goal_y)
        if done:
            break
        odometry.update(*robot.drive(left, right, step))
        path.append((robot.true.x, robot.true.y))
        top = max(top, abs(left), abs(right))
        time += step
    return time, path, top


if __name__ == "__main__":
    for goal in [(1, 0), (0, 1), (-1, 0), (-1, -1)]:
        robot, odometry = SimulatedRobot(), Odometry()
        time, _, top = run(*goal, robot, odometry)
        miss = hypot(robot.true.x - goal[0], robot.true.y - goal[1])
        print(f"goal {goal}: {time:.1f} s, {miss * 100:.1f} cm away, fastest wheel {top:.2f} m/s")

    robot, odometry = SimulatedRobot(right_radius=RADIUS * 1.01), Odometry()
    run(5, 0, robot, odometry)
    print(f"right wheel 1% bigger, goal (5, 0): really at ({robot.true.x:.2f}, {robot.true.y:.2f})")`,
      },
    ],
    checked: 'We ran this program and every line of the test sheet in simulation. A real robot also slips, so its error will be larger.',
    mistakes: [
      'Mixing degrees and radians. Python’s sin and cos want radians.',
      'Forgetting wrap(). The robot then turns 350° to the left where 10° to the right would do.',
      'Cutting only the faster wheel at its limit. That changes the curve. Scale both wheels.',
    ],
    extra: 'Add a gyro for the heading, and compare the error with and without it.',
    resume: 'Wrote odometry and a go-to-goal controller for a differential-drive robot in Python. Measured drift from wheel errors and corrected it, verified with a 6-point test sheet.',
    qa: [
      ['Why does odometry drift?', 'It only adds up small steps, so every small error stays for ever. A heading error is the worst, because the position error then grows with every metre. A camera, a LiDAR or GPS must correct it from time to time.'],
      ['What is a differential drive?', 'Two wheels on one axis with separate motors. Equal speeds drive straight, different speeds drive a curve, and opposite speeds turn on the spot.'],
      ['Can this robot move sideways?', 'No. It has three position values (x, y, heading) but only two motions. This is called a non-holonomic robot.'],
    ],
    topics: ['python', 'kinematics', 'control-systems'],
  },

  'patrol-robot': {
    title: 'Patrol robot with ROS 2 and Nav2',
    roadmap: 'robotics-engineer', level: 'Advanced', hours: 35,
    summary: 'Map a building in simulation, then let the robot visit checkpoints and write a report.',
    must: [
      'Make a map of the simulated building and save it.',
      'Visit a list of checkpoints, one after another, without touching anything.',
      'If a checkpoint cannot be reached, try once more, note it, and go on.',
      'Write a report with the time and result of each checkpoint.',
      'Return to the start at the end.',
    ],
    parts: [
      ['A computer with Ubuntu 24.04 and 8 GB of memory or more', 'ROS 2 Jazzy is made for this Ubuntu version.'],
      ['No robot needed', 'Everything runs in the Gazebo simulator.'],
    ],
    tools: ['nav2Slam', 'rosVideos', 'robotVideos'],
    tables: [
      {
        name: 'Commands', columns: ['What', 'Command'],
        rows: [
          ['Install', 'sudo apt install ros-jazzy-navigation2 ros-jazzy-nav2-bringup ros-jazzy-slam-toolbox'],
          ['Start the simulator and make a map', 'ros2 launch nav2_bringup tb3_simulation_launch.py slam:=True headless:=False'],
          ['Save the map', 'ros2 run nav2_map_server map_saver_cli -f ~/map'],
          ['Start with your map', 'ros2 launch nav2_bringup tb3_simulation_launch.py headless:=False map:=$HOME/map.yaml'],
          ['Run your program', 'python3 patrol.py'],
        ],
      },
      {
        name: 'Who does what', columns: ['Part', 'Its job'],
        rows: [
          ['slam_toolbox', 'Draws the map while the robot drives'],
          ['AMCL', 'Finds the robot on the finished map from the laser scan'],
          ['Global planner', 'Plans the way through the whole map'],
          ['Local controller', 'Drives it and avoids new obstacles'],
          ['Behavior tree', 'Decides what happens when something goes wrong'],
        ],
      },
    ],
    steps: [
      'Finish the first ROS 2 lessons: nodes, topics and launch files.',
      'Start the simulator with SLAM. Send the robot around in RViz with “Nav2 Goal” until the map is complete.',
      'Save the map, and start again with it.',
      'Set “2D Pose Estimate” in RViz and drive to one point by hand. Do not write any code before this works.',
      'Read the coordinates of your checkpoints with “Publish Point” in RViz.',
      'Run patrol.py with your points and the pose where the robot starts on your map.',
      'Run the test sheet below and record the screen.',
    ],
    tests: [
      ['Compare your map with the simulated building', 'All walls are there, straight and not doubled.'],
      ['Run the patrol 3 times', 'Every checkpoint is “reached” each time.'],
      ['Put a box on its way in Gazebo', 'The robot drives around it.'],
      ['Add a checkpoint inside a wall', 'It is tried twice, noted as “failed”, and the patrol goes on.'],
      ['Open patrol.csv', 'One line for each checkpoint, with time and result.'],
      ['Look at the end', 'The robot is back at its start.'],
    ],
    code: [
      {
        name: 'patrol.py', about: 'Uses the Simple Commander, Nav2’s official Python interface',
        source: String.raw`import csv
from math import cos, sin

import rclpy
from geometry_msgs.msg import PoseStamped
from nav2_simple_commander.robot_navigator import BasicNavigator, TaskResult

# x and y in metres, heading in radians. These fit the example map that comes with Nav2.
# On a map you made yourself, the start is usually (0, 0, 0). Read your points in RViz.
START = (-2.0, -0.5, 0.0)
CHECKPOINTS = {
    "door": (0.55, -0.55, 0.0),
    "shelf": (0.55, 0.55, 1.57),
    "charger": (-0.55, 0.55, 3.14),
}
TIME_LIMIT = 90.0  # seconds for one drive


def make_pose(navigator, x, y, heading):
    pose = PoseStamped()
    pose.header.frame_id = "map"
    pose.header.stamp = navigator.get_clock().now().to_msg()
    pose.pose.position.x = x
    pose.pose.position.y = y
    pose.pose.orientation.z = sin(heading / 2)  # a turn around the z axis, as a quaternion
    pose.pose.orientation.w = cos(heading / 2)
    return pose


def drive_to(navigator, place):
    """Returns True when the robot got there."""
    started = navigator.get_clock().now()
    navigator.goToPose(make_pose(navigator, *place))
    while not navigator.isTaskComplete():       # this also waits a little
        seconds = (navigator.get_clock().now() - started).nanoseconds / 1e9
        if seconds > TIME_LIMIT:
            navigator.cancelTask()
    return navigator.getResult() == TaskResult.SUCCEEDED


def patrol(navigator, checkpoints):
    report = []
    for name, place in checkpoints.items():
        started = navigator.get_clock().now()
        reached = drive_to(navigator, place)
        if not reached:
            navigator.clearAllCostmaps()        # forget obstacles that may be gone
            reached = drive_to(navigator, place)
        seconds = (navigator.get_clock().now() - started).nanoseconds / 1e9
        report.append((name, "reached" if reached else "failed", round(seconds, 1)))
        navigator.info(f"{name}: {report[-1][1]} after {seconds:.0f} s")
    return report


def main():
    rclpy.init()
    navigator = BasicNavigator()
    navigator.setInitialPose(make_pose(navigator, *START))
    navigator.waitUntilNav2Active()

    report = patrol(navigator, CHECKPOINTS)
    home = drive_to(navigator, START)
    report.append(("start", "reached" if home else "failed", ""))

    with open("patrol.csv", "w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["checkpoint", "result", "seconds"])
        writer.writerows(report)
    rclpy.shutdown()


if __name__ == "__main__":
    main()`,
      },
    ],
    checked: 'We ran the patrol logic with a stand-in for Nav2, including failed and slow drives. We checked the commands and function names in the official Nav2 documentation and its Jazzy source code. We have not run it in Gazebo.',
    mistakes: [
      'Not telling the robot where it starts. Its laser scan then does not fit the map, and it drives into walls.',
      'Checkpoints too close to a wall. Leave more room than the robot’s radius plus the inflation of the costmap.',
      'Using simulation time in some nodes and real time in others. Transforms then look too old and nothing moves.',
    ],
    extra: 'At each checkpoint, take a camera picture and look for an ArUco marker, so the robot can prove that it was there.',
    resume: 'Built an autonomous patrol robot in ROS 2 Jazzy and Gazebo: SLAM map, Nav2 navigation, retries and a report. Verified with a 6-point test sheet that includes blocked and unreachable points.',
    qa: [
      ['SLAM or localisation: what is the difference?', 'SLAM makes the map and finds the robot in it at the same time. Localisation, such as AMCL, uses a finished map and only finds the robot.'],
      ['What is a costmap?', 'A grid that says how bad it is to be at each place. Walls cost most, places near walls cost less, free floor costs nothing. The planner looks for the cheapest way.'],
      ['What happens when the way is blocked?', 'The planner makes a new way with the new obstacle. If there is none, Nav2 runs its recovery steps. My program then tries once more, writes “failed” and goes on.'],
    ],
    topics: ['ros2', 'gazebo', 'slam', 'navigation', 'autonomous-systems'],
  },
}
