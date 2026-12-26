from math import degrees, hypot, pi
from robot import MAX_WHEEL, RADIUS, Odometry, SimulatedRobot, go_to_goal, run

o = Odometry(); o.update(1320, 1320)
assert abs(o.x - 0.2042) < 1e-4 and o.y == 0 and o.heading == 0
o = Odometry(); o.update(-1320, 1320)
assert o.x == o.y == 0 and abs(degrees(o.heading) - 146.2) < 0.1
assert abs(2 * pi * RADIUS / 1320 * 1000 - 0.155) < 1e-3
for goal in [(1, 0), (0, 1), (-1, 0), (-1, -1), (0.03, 0), (3, -4)]:
    robot, o = SimulatedRobot(), Odometry()
    time, _, top = run(*goal, robot, o)
    assert hypot(robot.true.x - goal[0], robot.true.y - goal[1]) < 0.05 and time < 60 and top <= MAX_WHEEL + 1e-9, goal
def drift(odometry):
    robot = SimulatedRobot(right_radius=RADIUS * 1.01)
    run(5, 0, robot, odometry)
    return hypot(robot.true.x - 5, robot.true.y)
assert drift(Odometry()) > 0.5 and drift(Odometry(right_radius=RADIUS * 1.01)) < 0.05
assert go_to_goal(0, 0, pi, 1, 0)[0] != 0  # goal exactly behind: it must turn, not stand still
