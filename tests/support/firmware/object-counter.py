from counter import LineCounter
def follow(*tracks, margin=10):
    c = LineCounter(100, margin)
    for i in range(max(map(len, tracks))): c.update([(n, t[i]) for n, t in enumerate(tracks) if i < len(t) and t[i] is not None])
    return c.down, c.up
down, up = list(range(50, 151, 5)), list(range(150, 49, -5))
assert follow(down) == (1, 0) and follow(up) == (0, 1) and follow(down + up) == (1, 1)
assert follow([50, 85] + [95, 105] * 50) == (0, 0)              # shakes on the line
assert follow([50, 85] + [95, 105] * 50 + [120]) == (1, 0)
assert follow(down, down) == (2, 0) and follow(down, up) == (1, 1)
assert follow([50, 95, 60]) == (0, 0)                           # turns back
assert follow([95, 120]) == (0, 0)                              # first seen inside the zone: side unknown
assert follow([50, 80] + [None] * 20 + [120]) == (1, 0)         # hidden for a short time
assert follow([50, 200]) == (1, 0)                              # fast
c = LineCounter(100, 10)
for i in range(1000): c.update([(i, 50)])
assert len(c.side) <= 60                                        # does not grow for ever
