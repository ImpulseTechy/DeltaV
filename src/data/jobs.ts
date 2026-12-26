/** What a job is really like, shown above its roadmap. Every line must come from the sources named with it. */
export type JobFacts = {
  /** Other titles companies use for the same work. */
  alsoCalled: string[]
  work: string[]
  /** What fresher adverts ask for. */
  asks: string[]
  pay: string
  where: string
  apply: string
  source: { text: string; name: string; url: string; checked: string }
}

export const JOBS: Record<string, JobFacts> = {
  'automation-engineer': {
    alsoCalled: ['PLC Programmer', 'PLC Engineer', 'SCADA Engineer', 'Industrial Automation Engineer'],
    work: [
      'Write and test PLC programs, at first with a senior engineer.',
      'Build HMI and SCADA screens for the people who run the machine.',
      'Wire and test control panels, and connect sensors.',
      'Start up machines at the customer’s site and find faults.',
      'Keep wiring diagrams and project documents up to date.',
    ],
    asks: [
      'Ladder logic, function blocks, timers and counters',
      'HMI, SCADA and VFD basics',
      'Electrical circuits, sensors and relays',
      'Reading wiring diagrams; AutoCAD for panels helps',
      'Clear communication with customers and your team',
    ],
    pay: 'Of 37 fresher adverts, 21 were in the ₹2–5 lakh a year group and 9 in the ₹1–2 lakh group.',
    where: 'At a desk, in the panel workshop and at customers’ plants. Expect travel: one advert said 80% site, 20% office. Ahmedabad and Pune had the most adverts.',
    apply: 'B.E./B.Tech or diploma, usually Electrical, Electronics or Instrumentation. Most ask for 0–2 years of experience.',
    source: {
      text: 'From fresher industrial automation adverts on',
      name: 'PlacementIndia',
      url: 'https://www.placementindia.com/job-search/industrial-automation-fresher-jobs.htm',
      checked: '26 December 2026',
    },
  },
}
