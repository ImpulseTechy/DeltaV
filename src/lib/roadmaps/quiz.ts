/** “I don't know yet”: a few choices that lead to two jobs. */
type Choice = {
  text: string
  /** Points for each job that this choice speaks for. */
  jobs: Record<string, number>
}

const automation = 'automation-engineer', embedded = 'embedded-systems-engineer', iot = 'iot-engineer', electronics = 'electronics-engineer'
const maintenance = 'electrical-maintenance-engineer'
const pcb = 'pcb-design-engineer', vlsi = 'vlsi-engineer', robotics = 'robotics-engineer', vision = 'computer-vision-engineer'

export const QUIZ: { question: string; choices: Choice[] }[] = [
  {
    question: 'Which day at work sounds best?',
    choices: [
      { text: 'Making a factory machine run by itself', jobs: { [automation]: 4, [robotics]: 1 } },
      { text: 'Keeping the motors and power supply of a plant running', jobs: { [maintenance]: 5, [automation]: 2 } },
      { text: 'Writing code that controls a small device', jobs: { [embedded]: 4, [iot]: 3 } },
      { text: 'Designing a circuit and its board', jobs: { [electronics]: 4, [pcb]: 4 } },
      { text: 'Building the inside of a chip on a computer', jobs: { [vlsi]: 5 } },
      { text: 'Teaching a robot or camera to do a task', jobs: { [robotics]: 4, [vision]: 4 } },
    ],
  },
  {
    question: 'How much code do you want to write?',
    choices: [
      { text: 'Most of the day', jobs: { [embedded]: 2, [vision]: 3, [iot]: 2, [vlsi]: 2 } },
      { text: 'Some, together with hardware', jobs: { [embedded]: 1, [robotics]: 2, [automation]: 2, [iot]: 1 } },
      { text: 'As little as possible', jobs: { [electronics]: 3, [pcb]: 3, [maintenance]: 3, [automation]: 1 } },
    ],
  },
  {
    question: 'Where would you like to work?',
    choices: [
      { text: 'In factories, also in other cities', jobs: { [automation]: 3, [maintenance]: 3, [robotics]: 1 } },
      { text: 'In a lab, with tools and boards', jobs: { [electronics]: 2, [embedded]: 2, [robotics]: 2, [iot]: 1 } },
      { text: 'At a computer', jobs: { [pcb]: 2, [vlsi]: 2, [vision]: 2, [iot]: 1 } },
    ],
  },
  {
    question: 'What can you practise with now?',
    choices: [
      { text: 'Only a computer', jobs: { [vlsi]: 2, [vision]: 2, [pcb]: 2, [automation]: 2 } },
      { text: 'A small kit, such as an ESP32 or STM32 board', jobs: { [embedded]: 2, [iot]: 3, [robotics]: 1 } },
      { text: 'My college lab, with meters and power supplies', jobs: { [electronics]: 3, [maintenance]: 2, [robotics]: 1, [automation]: 1 } },
    ],
  },
  {
    question: 'What do you enjoy most?',
    choices: [
      { text: 'Seeing something move', jobs: { [robotics]: 3, [automation]: 2 } },
      { text: 'Finding a hidden fault', jobs: { [maintenance]: 3, [embedded]: 2, [electronics]: 2, [automation]: 1 } },
      { text: 'Making something neat and exact', jobs: { [pcb]: 3, [vlsi]: 2 } },
      { text: 'Working with data and maths', jobs: { [vision]: 3, [vlsi]: 1, [iot]: 1 } },
      { text: 'Building an app or a dashboard around it', jobs: { [iot]: 3, [vision]: 1 } },
    ],
  },
]

export const QUIZ_JOBS = [automation, maintenance, embedded, iot, electronics, pcb, vlsi, robotics, vision]

/** The two best jobs for the chosen answers, each with the answers that speak for it. */
export function quizResult(answers: number[]) {
  const chosen = QUIZ.map(({ choices }, i) => choices[answers[i]]).filter((choice) => choice !== undefined)
  return QUIZ_JOBS
    .map((id) => ({
      id,
      points: chosen.reduce((sum, { jobs }) => sum + (jobs[id] ?? 0), 0),
      because: chosen.filter(({ jobs }) => jobs[id]).sort((a, b) => b.jobs[id] - a.jobs[id]).map(({ text }) => text),
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 2)
}
