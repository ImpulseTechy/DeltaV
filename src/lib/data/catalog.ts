/**
 * The courses built into the site. Whatever an admin enters for the same course id wins over this.
 * Leave a field out until the real content is confirmed: the page hides that section.
 */
export type CatalogCourse = {
  slug: string
  /** Short name for cards. */
  title: string
  /** Longer name for the course page. */
  heading?: string
  tagline?: string
  badge: string
  duration: string
  price: number
  sessions?: number
  projects?: number
  learnItems?: string[]
  syllabus?: { title: string; content: string }[]
}

export const CATALOG: CatalogCourse[] = [
  {
    slug: 'esp32-iot-fundamentals',
    title: 'IoT with ESP32',
    heading: 'IoT with ESP32 — From Zero to Deployed Product',
    tagline: 'Build 3 real IoT projects. Understand every line of code. Deploy to cloud.',
    badge: 'ECE / IoT',
    duration: '6 weeks',
    price: 1999,
    sessions: 18,
    projects: 3,
    learnItems: [
      'ESP32 architecture, GPIO, ADC, PWM',
      'UART, I2C, SPI protocols with real sensors',
      'WiFi + MQTT for IoT cloud communication',
      'Node-RED dashboard and AWS IoT Core basics',
      'OTA firmware updates',
      '3 complete deployable IoT projects',
    ],
    syllabus: [
      { title: 'Week 1: ESP32 Architecture & Setup', content: 'Understanding ESP32 memory map, FreeRTOS basics, and setting up the ESP-IDF toolchain.' },
      { title: 'Week 2: Protocols & Sensors', content: 'Deep dive into I2C, SPI, and UART. Interfacing with real-world sensors without libraries.' },
      { title: 'Week 3: WiFi & MQTT', content: 'Connecting to WiFi reliably, MQTT QoS levels, and designing lightweight payloads.' },
      { title: 'Week 4: Cloud Integration', content: 'Connecting our hardware to AWS IoT Core and visualizing data with Node-RED.' },
      { title: 'Week 5: OTA & Security', content: 'Implementing Over-The-Air firmware updates and basic transport layer security.' },
      { title: 'Week 6: Final Capstone', content: 'Bringing it all together to deploy a reliable, production-ready IoT node.' },
    ],
  },
  {
    slug: 'embedded-systems-rtos',
    title: 'Embedded Systems & RTOS',
    tagline: 'Master FreeRTOS and microcontrollers at scale.',
    badge: 'ECE / Embedded',
    duration: '8 weeks',
    price: 2499,
    sessions: 24,
  },
  {
    slug: 'plc-industrial-automation',
    title: 'PLC & Industrial Automation',
    tagline: 'Siemens TIA Portal, ladder logic, motor control.',
    badge: 'EEE / PLC',
    duration: '5 weeks',
    price: 1999,
    sessions: 15,
  },
  { slug: 'cubesat-design-build', title: 'CubeSat Design & Build', tagline: 'How a small satellite is designed, built and tested.', badge: 'ECE / Space', duration: '6 weeks', price: 2999 },
  { slug: 'tinyml-edge-ai', title: 'TinyML & Edge AI', tagline: 'Run small machine learning models on microcontrollers.', badge: 'ECE / AI', duration: '4 weeks', price: 1499 },
  { slug: 'vfd-motor-drives', title: 'VFD & Motor Drives', tagline: 'How variable frequency drives control motors in industry.', badge: 'EEE / Automation', duration: '3 weeks', price: 999 },
]

export const FEATURED_SLUGS = ['esp32-iot-fundamentals', 'embedded-systems-rtos', 'plc-industrial-automation']

export const getCatalogCourse = (slug: string) => CATALOG.find((c) => c.slug === slug)
