try: import numpy
except ImportError: raise SystemExit(0)  # not on every computer, such as GitHub's; the test then has nothing to run
from metrics import choose_limit, count, rates
truth, score = [1, 1, 1, 1, 0, 0, 0, 0], [.9, .8, .7, .2, .6, .3, .1, .05]
assert count(truth, score, .5) == (3, 1, 1, 3) and rates(truth, score, .5) == (.75, .75)
assert choose_limit(truth, score, .75) == .7 and rates(truth, score, .7) == (.75, 1)
assert choose_limit(truth, score, .95) == .2 and count(truth, score, .2) == (4, 0, 2, 2)
assert rates([0, 0], [.1, .2], .5) == (0, 0)
try: choose_limit([0, 0], [.1, .2]); raise SystemExit("no defects must be an error")
except ValueError: pass
