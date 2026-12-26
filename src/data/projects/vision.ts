import type { MakerProject } from './types'

export const VISION_PROJECTS: Record<string, MakerProject> = {
  'measure-parts': {
    title: 'Measure parts with a camera',
    roadmap: 'computer-vision-engineer', level: 'Beginner', hours: 14,
    summary: 'Take one photo and get the length and width of every object on the table in millimetres.',
    must: [
      'Take a photo from above, or a little from the side, and give the size of every object in mm.',
      'Use a bank-card-sized card in the photo as the ruler. No other measuring.',
      'Objects lying at an angle must be measured correctly too.',
      'Say clearly when the card is not found. Never guess.',
      'Know the error: compare with a ruler or caliper.',
    ],
    parts: [
      ['Phone or webcam', 'Hold it as straight above the table as you can.'],
      ['A light card on a dark table, or the other way round', 'Any card of standard size: 85.60 × 53.98 mm (ISO/IEC 7810 ID-1). Use an old card and cover its number.'],
      ['Flat objects', 'Erasers, washers, coins, keys.'],
      ['Ruler or caliper', 'To check the result.'],
    ],
    tools: ['colab', 'opencvPython'],
    tables: [
      {
        name: 'The way from photo to millimetres', columns: ['Step', 'OpenCV function', 'Why'],
        rows: [
          ['Grey and blur', 'cvtColor, GaussianBlur', 'Removes noise'],
          ['Objects from background', 'threshold with Otsu', 'Finds the limit by itself'],
          ['Outlines', 'findContours', 'One for each object'],
          ['Find the card', 'approxPolyDP', '4 corners and the right shape'],
          ['View from above', 'getPerspectiveTransform', 'Corrects the camera angle. After this, 1 mm is always 8 pixels'],
          ['Size', 'minAreaRect', 'Works at any angle'],
        ],
      },
      {
        name: 'The numbers', columns: ['Value', 'How', 'Result'],
        rows: [
          ['Shape of the card', '85.60 ÷ 53.98', '1.586'],
          ['Pixels for 1 mm', '3000-pixel photo of a 300 mm wide table', '10'],
          ['An object 5 mm high, camera 400 mm above', '400 ÷ (400 − 5)', 'Looks 1.3% too big'],
        ],
      },
    ],
    steps: [
      'Take 5 photos: straight, at a small angle, with shadow, with objects at angles, and one without the card.',
      'Show the picture after each step: grey, black and white, outlines. Most mistakes are visible here.',
      'Find the card and draw its 4 corners.',
      'Correct the view and check that the card now measures 85.6 × 54.0 mm.',
      'Measure the other objects and write the size next to them.',
      'Measure 10 objects with a caliper. Make a table with both values and the error.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Measure the card itself', '85.6 × 54.0 mm, within 0.5 mm.'],
      ['Measure 10 flat objects', 'Each within 2 mm of the caliper.'],
      ['Turn one object by 45°', 'Its size stays the same within 1 mm.'],
      ['Tilt the camera a little', 'The sizes still agree within 2 mm.'],
      ['Photo without the card', 'The message “card not found”, and no sizes.'],
      ['Photo with a strong shadow', 'Write down what goes wrong. This is the limit of the method.'],
    ],
    code: [
      {
        name: 'measure.py', about: 'Run it with: python measure.py photo.jpg',
        source: String.raw`import sys

import cv2
import numpy as np

CARD_MM = (85.60, 53.98)  # ISO/IEC 7810 ID-1
SCALE = 8                 # pixels for 1 mm after the correction
MIN_AREA_MM2 = 50


def find_outlines(image):
    grey = cv2.GaussianBlur(cv2.cvtColor(image, cv2.COLOR_BGR2GRAY), (5, 5), 0)
    _, mask = cv2.threshold(grey, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    border = np.concatenate([mask[0], mask[-1], mask[:, 0], mask[:, -1]])
    if border.mean() > 127:         # bright table: objects are the dark part
        mask = cv2.bitwise_not(mask)
    outlines, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    return outlines


def order_corners(points):
    """Clockwise on the screen, starting with a long side."""
    centre = points.mean(axis=0)
    angles = np.arctan2(points[:, 1] - centre[1], points[:, 0] - centre[0])
    points = points[np.argsort(angles)]
    if np.linalg.norm(points[1] - points[0]) < np.linalg.norm(points[2] - points[1]):
        points = np.roll(points, 1, axis=0)
    return points.astype(np.float32)


def find_card(outlines, smallest):
    """The biggest outline with 4 corners and the shape of a card, or None."""
    for outline in sorted(outlines, key=cv2.contourArea, reverse=True):
        if cv2.contourArea(outline) < smallest:
            return None
        corners = cv2.approxPolyDP(outline, 0.03 * cv2.arcLength(outline, True), True)
        if len(corners) != 4 or not cv2.isContourConvex(corners):
            continue
        corners = order_corners(corners.reshape(4, 2).astype(float))
        long = np.linalg.norm(corners[1] - corners[0]) + np.linalg.norm(corners[3] - corners[2])
        short = np.linalg.norm(corners[2] - corners[1]) + np.linalg.norm(corners[0] - corners[3])
        if abs(long / short / (CARD_MM[0] / CARD_MM[1]) - 1) < 0.15:
            return corners
    return None


def measure(image):
    """Returns a list of (length, width) in mm and the corrected picture. Raises ValueError without a card."""
    height, width = image.shape[:2]
    card = find_card(find_outlines(image), smallest=0.005 * height * width)
    if card is None:
        raise ValueError("card not found")

    w, h = CARD_MM[0] * SCALE, CARD_MM[1] * SCALE
    target = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    matrix = cv2.getPerspectiveTransform(card, target)

    # Move everything so that the whole photo fits into the new picture.
    edges = np.float32([[[0, 0]], [[width, 0]], [[width, height]], [[0, height]]])
    moved = cv2.perspectiveTransform(edges, matrix).reshape(-1, 2)
    low, high = moved.min(axis=0), moved.max(axis=0)
    size = np.ceil(high - low).astype(int)
    if size.max() > 8000:
        raise ValueError("the camera angle is too steep")
    matrix = np.array([[1, 0, -low[0]], [0, 1, -low[1]], [0, 0, 1]]) @ matrix

    # Measure the outlines of the photo itself: warping them is more exact than warping the picture.
    sizes = []
    flat = cv2.warpPerspective(image, matrix, (int(size[0]), int(size[1])))
    for outline in find_outlines(image):
        outline = cv2.perspectiveTransform(outline.astype(np.float32), matrix)
        (x, y), sides, angle = cv2.minAreaRect(outline)
        if cv2.contourArea(outline) < MIN_AREA_MM2 * SCALE ** 2:
            continue
        length, breadth = sorted((side / SCALE for side in sides), reverse=True)
        sizes.append((round(length, 1), round(breadth, 1)))
        box = cv2.boxPoints(((x, y), sides, angle)).astype(int)
        cv2.drawContours(flat, [box], 0, (0, 128, 255), 3)
        cv2.putText(flat, f"{length:.1f} x {breadth:.1f} mm", (int(x) - 90, int(y)), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
    return sorted(sizes, reverse=True), flat


if __name__ == "__main__":
    photo = cv2.imread(sys.argv[1])
    if photo is None:
        sys.exit("cannot open the photo")
    try:
        result, picture = measure(photo)
    except ValueError as problem:
        sys.exit(str(problem))
    for length, breadth in result:
        print(f"{length} x {breadth} mm")
    cv2.imwrite("result.jpg", picture)`,
      },
    ],
    checked: 'We ran this program with OpenCV on drawn pictures with known sizes: straight, turned, seen at an angle, and without a card. The error was 0.4 mm or less, and 1.2 mm in a small picture. Real photos add shadow, lens distortion and thick objects, so your test table matters.',
    mistakes: [
      'Measuring a photo taken at an angle without correcting the view. Near objects then look bigger than far ones.',
      'Expecting correct sizes for tall objects. The method is only true for things as flat as the card.',
      'Shadows. They count as part of the object. Use soft light from two sides.',
    ],
    extra: 'Calibrate your camera with a chessboard, remove the lens distortion first, and see how much the error at the edges of the photo falls.',
    resume: 'Built an OpenCV tool that measures parts from one photo with a reference card and perspective correction. Compared 10 parts with a caliper using a 6-point test sheet.',
    qa: [
      ['How do you get millimetres from pixels?', 'With an object of known size in the same plane. The four corners of the card give a matrix that turns the photo into a view from above, where each millimetre has the same number of pixels.'],
      ['What does Otsu’s method do?', 'It looks at the histogram and picks the brightness limit that separates the dark and the bright pixels best. It works well with two clear groups and badly with uneven light.'],
      ['What limits your accuracy?', 'Pixels for each millimetre, lens distortion, shadows, and the height of the object. An object 5 mm high looks about 1% bigger from 40 cm.'],
    ],
    topics: ['python', 'opencv', 'image-processing', 'camera-calibration'],
  },

  'defect-check': {
    title: 'Good or defective: a visual inspection',
    roadmap: 'computer-vision-engineer', level: 'Intermediate', hours: 25,
    summary: 'Train a network on your own photos, and choose the limit so that bad parts do not slip through.',
    must: [
      'Sort photos of one type of part into good and defective.',
      'Miss as few defective parts as possible, even if some good parts are checked again by a person.',
      'Test only with parts that the network has never seen.',
      'Show the result as a table of right and wrong answers, not only as “accuracy”.',
    ],
    parts: [
      ['30 or more parts of one kind, half of them damaged', 'Bottle caps, bolts or biscuits. Bend, scratch or break them yourself.'],
      ['Phone on a stand and a plain background', 'Same distance and light for all photos.'],
      ['Google account for Colab', 'It has a free GPU, with limits.'],
    ],
    tools: ['colab', 'pytorch', 'visionFirstPrinciples'],
    tables: [
      {
        name: 'Your photos', columns: ['Folder', 'Parts', 'Used for'],
        rows: [
          ['data/train', '60% of the parts', 'Training'],
          ['data/val', '20% of the parts', 'Choosing the best epoch and the limit'],
          ['data/test', '20% of the parts', 'Used once, at the very end'],
        ],
        note: 'Each folder has the subfolders good and defect. Take about 10 photos of each part. All photos of one part go into the same folder.',
      },
      {
        name: 'Two numbers that matter', columns: ['Name', 'Question', 'How'],
        rows: [
          ['Recall', 'How many of the defective parts did we find?', 'Found ÷ all defective'],
          ['Precision', 'How many of our alarms were real?', 'Found ÷ all alarms'],
        ],
      },
    ],
    steps: [
      'Number your parts. Decide by number which part goes to training, validation or test. Then take the photos.',
      'Train the last layer only. With few photos this works better than training everything.',
      'Look at the photos it gets wrong. Is the photo bad, or the label?',
      'Choose the limit on the validation photos, so that at least 95% of the defects are found.',
      'Run the test photos once, and write the result down as it is.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Search for the same part number in two folders', 'None is found.'],
      ['Say “good” to everything, on paper', 'Note this accuracy. Your network must be clearly better.'],
      ['Run the validation photos', 'Recall for defects is at least 95%.'],
      ['Run the test photos once', 'Write down recall, precision and the four numbers of the table.'],
      ['Photograph 5 new parts on another day', 'Write down what changes. Light is the usual reason.'],
      ['Show it an empty table', 'It still says good or defective. Write down how you would catch this.'],
    ],
    code: [
      {
        name: 'metrics.py', about: 'Counts right and wrong answers and chooses the limit',
        source: String.raw`import numpy as np


def count(is_defect, score, limit):
    """score is the probability of a defect. Returns found, missed, false alarms, correct good."""
    is_defect, alarm = np.asarray(is_defect, bool), np.asarray(score) >= limit
    return (int((is_defect & alarm).sum()), int((is_defect & ~alarm).sum()),
            int((~is_defect & alarm).sum()), int((~is_defect & ~alarm).sum()))


def rates(is_defect, score, limit):
    found, missed, false_alarms, _ = count(is_defect, score, limit)
    recall = found / (found + missed) if found + missed else 0.0
    precision = found / (found + false_alarms) if found + false_alarms else 0.0
    return recall, precision


def choose_limit(is_defect, score, wanted_recall=0.95):
    """The highest limit that still finds enough defects, so it gives the fewest false alarms."""
    for limit in sorted(set(np.asarray(score).tolist()), reverse=True):
        if rates(is_defect, score, limit)[0] >= wanted_recall:
            return limit
    raise ValueError("there is no defect in these photos")`,
      },
      {
        name: 'train.py', about: 'Run it in Colab with a GPU. metrics.py must be in the same folder',
        source: String.raw`import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from torchvision.models import MobileNet_V3_Small_Weights, mobilenet_v3_small

from metrics import choose_limit, count, rates

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
weights = MobileNet_V3_Small_Weights.DEFAULT
prepare = weights.transforms()  # the size and colours this network was trained with
change = transforms.Compose([   # small changes make few photos go further
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(10),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    prepare,
])


def photos(part, how, shuffle=False):
    data = datasets.ImageFolder(f"data/{part}", how)
    assert data.classes == ["defect", "good"], data.classes  # folders in alphabetical order: defect = 0
    return DataLoader(data, batch_size=16, shuffle=shuffle)


@torch.no_grad()
def scores(model, loader):
    """True labels and the probability of a defect for each photo."""
    model.eval()
    is_defect, score = [], []
    for images, labels in loader:
        score += model(images.to(device)).softmax(1)[:, 0].tolist()
        is_defect += (labels == 0).tolist()
    return is_defect, score


train, val, test = photos("train", change, shuffle=True), photos("val", prepare), photos("test", prepare)

model = mobilenet_v3_small(weights=weights)
for value in model.parameters():
    value.requires_grad = False
model.classifier[3] = nn.Linear(model.classifier[3].in_features, 2)  # new last layer, the only one we train
model.to(device)
optimizer = torch.optim.Adam(model.classifier[3].parameters(), lr=1e-3)
loss_function = nn.CrossEntropyLoss()

best = float("inf")
for epoch in range(15):
    model.eval()                     # keeps the frozen layers exactly as they are
    for images, labels in train:
        optimizer.zero_grad()
        loss_function(model(images.to(device)), labels.to(device)).backward()
        optimizer.step()
    with torch.no_grad():
        loss = sum(loss_function(model(x.to(device)), y.to(device)).item() * len(y) for x, y in val) / len(val.dataset)
    print(f"epoch {epoch + 1}: validation loss {loss:.3f}")
    if loss < best:
        best = loss
        torch.save(model.state_dict(), "best.pt")

model.load_state_dict(torch.load("best.pt", map_location=device))
limit = choose_limit(*scores(model, val))
is_defect, score = scores(model, test)
recall, precision = rates(is_defect, score, limit)
print(f"limit {limit:.3f}, recall {recall:.0%}, precision {precision:.0%}")
print("found, missed, false alarms, correct good:", count(is_defect, score, limit))`,
      },
    ],
    checked: 'We ran metrics.py with test cases on a computer. We have not run train.py: it needs PyTorch and your photos. It uses only functions from the official PyTorch documentation.',
    mistakes: [
      'Photos of the same part in training and in test. The network remembers the part, and the result looks far too good.',
      'Good parts photographed on the table and bad ones on the floor. The network learns the floor.',
      'Reporting only accuracy. If 95 of 100 parts are good, saying “good” every time is 95% right and finds nothing.',
    ],
    extra: 'Draw a heat map with Grad-CAM to see where the network looks. If it looks at the background, take new photos.',
    resume: 'Trained a defect classifier with transfer learning on my own photos, split by part to avoid leakage, with a limit chosen for recall. Reported results with a 6-point test sheet.',
    qa: [
      ['Why transfer learning?', 'The network has already learned edges, textures and shapes from over a million photos. I train only the last layer, so a few hundred photos are enough.'],
      ['Precision or recall: which is more important here?', 'Recall. A missed defect reaches the customer. A false alarm only costs a second look. So I chose the limit for recall first.'],
      ['How do you know that it did not just memorise?', 'All photos of one part are in one group only, and I used the test group once at the end. I also tried new parts on another day.'],
    ],
    topics: ['deep-learning', 'cnn', 'machine-learning-basics', 'python'],
  },

  'object-counter': {
    title: 'Live object counter',
    roadmap: 'computer-vision-engineer', level: 'Advanced', hours: 28,
    summary: 'Count objects that cross a line in a video, in both directions, and run it on a small computer.',
    must: [
      'Find and follow objects in a live camera picture or a video.',
      'Count each object once when it crosses the line, separately for in and out.',
      'An object that stops on the line, or shakes there, must not be counted many times.',
      'Write the counts to a file with the time.',
      'Measure how fast it runs, and how right it is.',
    ],
    parts: [
      ['A computer and a video of moving objects', 'Film boxes or toy cars yourself. If people can be recognised, ask them first and delete the video after the test.'],
      ['Webcam', ''],
      ['Optional: Raspberry Pi 5 or NVIDIA Jetson', 'For the last step.'],
    ],
    tools: ['colab', 'ultralytics', 'cvat'],
    tables: [
      {
        name: 'Settings', columns: ['Setting', 'Start with', 'Effect'],
        rows: [
          ['Model', 'yolo26n.pt', 'The smallest version, for small computers'],
          ['Picture size', '640', 'Smaller is faster, but loses small objects'],
          ['Confidence', '0.4', 'Lower finds more, and more nonsense too'],
          ['Safety zone at the line', '3% of the picture height', 'Stops double counts'],
        ],
        note: 'Ultralytics YOLO has the AGPL-3.0 licence. For a product that is not open source, you need its commercial licence. Companies ask about this.',
      },
      {
        name: 'Error of the count', columns: ['Value', 'How', 'Example'],
        rows: [
          ['By hand', 'Watch the video and count twice', '50'],
          ['By the program', 'In and out together', '47'],
          ['Error', '(50 − 47) ÷ 50', '6%'],
        ],
      },
    ],
    steps: [
      'Run the detector on one photo and look at the boxes.',
      'Run it on your video with tracking. Does each object keep its number?',
      'Write LineCounter and test it with made-up points before you connect the camera.',
      'Connect both and draw the line and the counts on the picture.',
      'Count 5 minutes of video by hand and compare.',
      'Export the model for your small computer, and measure pictures per second again.',
      'Run the test sheet below.',
    ],
    tests: [
      ['Move one object over the line and back', 'In 1, out 1.'],
      ['Let an object stop on the line and shake it', 'It is counted once at most.'],
      ['Cross with two objects side by side', 'Both are counted.'],
      ['Count a 5-minute video by hand and compare', 'Write down the error in percent.'],
      ['Cover the camera for 2 seconds', 'The program goes on. Write down if objects were lost or counted twice.'],
      ['Measure pictures per second for 1 minute', 'Write down the computer, picture size and value.'],
    ],
    code: [
      {
        name: 'counter.py', about: 'The counting, with no camera in it',
        source: String.raw`class LineCounter:
    """Counts objects that cross a horizontal line. y grows downwards, as in a picture."""

    def __init__(self, line_y, margin, forget_after=60):
        self.top, self.bottom = line_y - margin, line_y + margin
        self.forget_after = forget_after  # pictures
        self.side = {}                    # object number -> (last clear side, last picture)
        self.frame = 0
        self.down = self.up = 0

    def update(self, objects):
        """objects: list of (number, y) for one picture."""
        self.frame += 1
        for number, y in objects:
            before = self.side.get(number, (None, 0))[0]
            if y < self.top:
                now = "above"
            elif y > self.bottom:
                now = "below"
            else:
                now = before              # inside the safety zone: not decided yet
            if before == "above" and now == "below":
                self.down += 1
            elif before == "below" and now == "above":
                self.up += 1
            self.side[number] = (now, self.frame)
        old = self.frame - self.forget_after
        self.side = {number: value for number, value in self.side.items() if value[1] > old}`,
      },
      {
        name: 'main.py', about: 'Install first: pip install ultralytics',
        source: String.raw`import csv
import sys
import time

import cv2
from ultralytics import YOLO

from counter import LineCounter

source = sys.argv[1] if len(sys.argv) > 1 else 0  # a video file, or the first camera
model = YOLO("yolo26n.pt")
counter, pictures, started = None, 0, time.time()

with open("counts.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["seconds", "down", "up"])
    before = (0, 0)
    # classes=[2] would keep only cars. The numbers are in model.names.
    for result in model.track(source=source, stream=True, persist=True, conf=0.4, verbose=False):
        picture = result.plot()
        height, width = picture.shape[:2]
        if counter is None:
            counter = LineCounter(line_y=height / 2, margin=0.03 * height)
        objects = []
        if result.boxes.id is not None:           # None when nothing is being followed
            centres = result.boxes.xywh[:, 1].tolist()
            objects = list(zip(result.boxes.id.int().tolist(), centres))
        counter.update(objects)
        pictures += 1

        if (counter.down, counter.up) != before:
            before = (counter.down, counter.up)
            writer.writerow([round(time.time() - started, 1), *before])
            file.flush()
        cv2.line(picture, (0, height // 2), (width, height // 2), (0, 128, 255), 2)
        cv2.putText(picture, f"down {counter.down}  up {counter.up}", (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 128, 255), 2)
        cv2.imshow("counter", picture)
        if cv2.waitKey(1) == ord("q"):
            break

print(f"{pictures / (time.time() - started):.1f} pictures per second")`,
      },
    ],
    checked: 'We ran the counting part on a computer with made-up tracks: crossing, turning back, shaking on the line and leaving the picture. We checked the tracking functions in the Ultralytics documentation, but have not run main.py with a camera.',
    mistakes: [
      'Counting boxes in each picture. One object in 100 pictures is then counted 100 times. You need tracking.',
      'Counting as soon as the middle touches the line. A small shake counts again and again. Use a safety zone.',
      'Judging speed only on your laptop. A small computer without a graphics chip can be 10 times slower.',
    ],
    extra: 'Train the detector on 200 of your own labelled pictures, and compare the counting error before and after.',
    resume: 'Built a live object counter with YOLO detection, tracking and direction counting. Measured counting error against a manual count, and speed, with a 6-point test sheet.',
    qa: [
      ['What is the difference between detection and tracking?', 'Detection finds objects in one picture. Tracking connects them from picture to picture, so each object keeps its number.'],
      ['What is IoU?', 'Intersection over union: the shared area of two boxes divided by their total area. 1 means the same box. It is used to compare a detection with the truth, and to match boxes while tracking.'],
      ['How would you make it faster?', 'A smaller model or picture, 8-bit numbers instead of 32-bit, and the right runtime for the chip, such as TensorRT on a Jetson. After each step I measure the counting error again.'],
    ],
    topics: ['yolo', 'dataset-annotation', 'edge-ai', 'python'],
  },
}
