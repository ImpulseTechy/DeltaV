import csv, os, sys, tempfile, types
from enum import Enum

class TaskResult(Enum): UNKNOWN = 0; SUCCEEDED = 1; CANCELED = 2; FAILED = 3
class Bag:
    def __getattr__(self, name): value = Bag(); setattr(self, name, value); return value
class Clock:
    ns = 0
    def now(self): return self
    def to_msg(self): return self.ns
    def __sub__(self, other): return types.SimpleNamespace(nanoseconds=0)
class Time:
    def __init__(self, ns): self.ns = ns
    def __sub__(self, other): return types.SimpleNamespace(nanoseconds=self.ns - other.ns)
    def to_msg(self): return self.ns
class BasicNavigator:
    plan, log = {}, []
    def __init__(self): self.t = 0
    def get_clock(self): return types.SimpleNamespace(now=lambda: Time(int(self.t * 1e9)))
    def setInitialPose(self, pose): self.log.append("pose")
    def waitUntilNav2Active(self): self.log.append("active")
    def clearAllCostmaps(self): self.log.append("clear")
    def info(self, text): pass
    def goToPose(self, pose):
        assert pose.header.frame_id == "map" and abs(pose.pose.orientation.z ** 2 + pose.pose.orientation.w ** 2 - 1) < 1e-9
        self.key = (pose.pose.position.x, pose.pose.position.y); self.log.append(self.key)
        tries = self.plan.get(self.key); self.now = tries.pop(0) if tries else ("ok", 12); self.end = self.t + self.now[1]; self.cancelled = False
    def isTaskComplete(self): self.t += 0.1; return self.t >= self.end or self.cancelled
    def cancelTask(self): self.cancelled = True
    def getResult(self): return TaskResult.CANCELED if self.cancelled else TaskResult.SUCCEEDED if self.now[0] == "ok" else TaskResult.FAILED
def module(name, **things): sys.modules[name] = types.ModuleType(name); sys.modules[name].__dict__.update(things)
module("rclpy", init=lambda: None, shutdown=lambda: None)
module("geometry_msgs"); module("geometry_msgs.msg", PoseStamped=Bag)
module("nav2_simple_commander"); module("nav2_simple_commander.robot_navigator", BasicNavigator=BasicNavigator, TaskResult=TaskResult)

import patrol
door, shelf, charger = (place[:2] for place in patrol.CHECKPOINTS.values())
os.chdir(tempfile.mkdtemp())
def go(plan):
    BasicNavigator.plan, BasicNavigator.log = plan, []
    patrol.main()
    return [row[:2] for row in csv.reader(open("patrol.csv"))][1:], BasicNavigator.log
report, log = go({})
assert report == [["door", "reached"], ["shelf", "reached"], ["charger", "reached"], ["start", "reached"]]
assert log == ["pose", "active", door, shelf, charger, patrol.START[:2]]
report, log = go({shelf: [("bad", 5), ("bad", 5)]})
assert report[1] == ["shelf", "failed"] and report[2] == ["charger", "reached"] and log.count(shelf) == 2 and "clear" in log
report, log = go({door: [("ok", 500), ("ok", 20)]})  # too slow the first time
assert report[0] == ["door", "reached"] and log.count(door) == 2
