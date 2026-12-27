/** When the adverts below were read. */
export const JOBS_CHECKED = '26 December 2026'

/** What a job is really like, shown above its roadmap. Every line comes from adverts on the pages named with it. */
export type JobFacts = {
  /** Other titles companies use for the same work. */
  alsoCalled: string[]
  work: string[]
  /** What fresher adverts ask for. */
  asks: string[]
  pay: string
  where: string
  apply: string
  sources: { name: string; url: string }[]
  /** When these adverts were read, if not on the date above. */
  checked?: string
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
    sources: [{ name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/industrial-automation-fresher-jobs.htm' }],
  },
  'electrical-maintenance-engineer': {
    alsoCalled: ['Maintenance Engineer', 'Electrical Shift Engineer', 'Electrical Service Engineer', 'Electrical & Instrumentation Engineer'],
    work: [
      'Do planned and breakdown maintenance of motors, pumps, panels and starters.',
      'Find faults in machines and control panels, and get them running again.',
      'Test with a multimeter, clamp meter and insulation tester.',
      'Look after the generator, UPS and batteries.',
      'Keep maintenance records, and follow work permits and safety rules.',
    ],
    asks: [
      'Reading electrical drawings',
      'Motors, starters, relays, breakers and panels',
      'Step-by-step fault finding',
      'Safety rules and protective equipment',
      'Some knowledge of PLCs, VFDs and generator sets',
    ],
    pay: 'Of 223 fresher adverts, 130 were in the ₹2–5 lakh a year group and 45 in the ₹1–2 lakh group.',
    where: 'On site, close to motors, pumps and panels. Be ready for shifts or travel: several adverts ask for it. Chennai had the most adverts, then Pune and Delhi NCR.',
    apply: 'B.E./B.Tech in Electrical or EEE, or a diploma. Some adverts also take ITI.',
    sources: [{ name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/electrical-maintenance-engineer-fresher-jobs.htm' }],
    checked: '27 December 2026',
  },
  'embedded-systems-engineer': {
    alsoCalled: ['Firmware Engineer', 'Embedded Software Engineer', 'Embedded Developer', 'Embedded Test Engineer'],
    work: [
      'Write and debug C or C++ firmware for microcontrollers.',
      'Connect sensors, displays and radios over I2C, SPI, UART and CAN.',
      'Bring up new boards with a multimeter, oscilloscope and logic analyser.',
      'Find the cause of failures and fix them.',
      'Write test records and documents.',
    ],
    asks: [
      'Strong C, and later C++',
      'One microcontroller family you really know, such as STM32 or ESP32',
      'Data structures, RTOS or Linux basics, and Git',
      'Soldering and reading datasheets',
      'A working project you can show. One employer wrote that applications without proof of a build are not shortlisted.',
    ],
    pay: 'Of 49 fresher adverts, 25 were in the ₹2–5 lakh a year group, 10 in ₹5–7 lakh and 10 in ₹1–2 lakh.',
    where: 'At a desk and an electronics bench, sometimes in the factory. Bangalore had the most adverts.',
    apply: 'B.E./B.Tech in ECE, EEE, Instrumentation or similar. Several also take a diploma.',
    sources: [
      { name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/embedded-engineer-fresher-jobs.htm' },
      { name: 'Internshala', url: 'https://internshala.com/fresher-jobs/embedded-systems-jobs' },
    ],
  },
  'iot-engineer': {
    alsoCalled: ['IoT Developer', 'IoT Firmware Developer', 'IoT Field Application Engineer', 'Electronics Engineer'],
    work: [
      'Connect sensors and radio modules to boards such as ESP32.',
      'Send data with MQTT, Wi-Fi, RS485 or Modbus.',
      'Make dashboards and alerts for the customer.',
      'Assemble, test and calibrate devices before they are sent out.',
      'Install devices at the customer’s site and find faults there.',
    ],
    asks: [
      'C or C++ on Arduino and ESP32',
      'Sensors, basic circuits and soldering',
      'MQTT and some Python',
      'PCB basics',
      'An IoT project you built yourself',
    ],
    pay: 'Many start as paid interns. Three companies offered ₹10,000–25,000 a month for 2 to 6 months, then a job of up to ₹4.5–6 lakh a year.',
    where: 'At a bench, with visits to factories and customers. Look at small product companies, not only large ones.',
    apply: 'Diploma or B.E./B.Tech in Electronics, ECE or Electrical, including final-year students. IoT adverts are few, so also search “embedded” and “electronics”.',
    sources: [{ name: 'Internshala', url: 'https://internshala.com/fresher-jobs/internet-of-things-iot-jobs' }],
  },
  'electronics-engineer': {
    alsoCalled: ['Electronics Design Engineer', 'Hardware Testing Engineer', 'R&D Engineer', 'Field Service Engineer'],
    work: [
      'Read datasheets, choose parts and draw circuits.',
      'Simulate a circuit, then build and test it.',
      'Assemble, solder and repair boards.',
      'Measure with a multimeter, oscilloscope and power supply.',
      'Keep circuit diagrams, part lists and test records.',
    ],
    asks: [
      'Analog and digital circuits, and how each basic part works',
      'Soldering and test instruments',
      'One circuit or PCB tool, such as KiCad, Altium or SPICE',
      'Microcontroller basics',
      'Projects from college teams or your own bench',
    ],
    pay: 'Of 268 fresher adverts, 158 were in the ₹2–5 lakh a year group and 57 in ₹1–2 lakh.',
    where: 'In a lab, a factory or at customers’ sites. Many fresher adverts are for testing, calibration and service work, and few are for pure design. Delhi NCR, Bangalore, Pune and Chennai had the most.',
    apply: 'B.E./B.Tech is asked for most, then a diploma. ITI and B.Sc also appear.',
    sources: [
      { name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/electronics-engineer-fresher-jobs.htm' },
      { name: 'Internshala', url: 'https://internshala.com/fresher-jobs/pcb-design-jobs' },
    ],
  },
  'pcb-design-engineer': {
    alsoCalled: ['PCB Designer', 'PCB Layout Engineer', 'Hardware Design Engineer', 'Embedded Hardware Engineer'],
    work: [
      'Draw schematics and choose parts.',
      'Lay out 2-layer and 4-layer boards.',
      'Check the design with others and correct it.',
      'Prepare Gerber files and the part list for the factory.',
      'Solder and test the first boards.',
    ],
    asks: [
      'Altium Designer or KiCad. OrCAD, Allegro and EasyEDA also appear.',
      'Reading datasheets and basic circuit design',
      'Soldering, multimeter and oscilloscope',
      'Signal integrity and EMI, mostly for senior jobs',
      'Boards you designed and got made',
    ],
    pay: 'Of 78 adverts at all levels, 35 were in the ₹2–5 lakh a year group. One hardware and firmware job for freshers offered ₹3.75–6.5 lakh.',
    where: 'At a computer, and at a bench when boards arrive. Delhi NCR, Bangalore and Pune had the most adverts.',
    apply: 'B.E./B.Tech in ECE, EEE or Electronics. Only 1 of the 78 was marked for freshers, so many start in testing or embedded hardware and move to layout.',
    sources: [
      { name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/pcb-designer-jobs.htm' },
      { name: 'Internshala', url: 'https://internshala.com/fresher-jobs/pcb-design-jobs' },
    ],
  },
  'vlsi-engineer': {
    alsoCalled: ['RTL Design Engineer', 'Design Verification Engineer', 'Physical Design Engineer', 'DFT Engineer'],
    work: [
      'Write or check digital blocks in Verilog and SystemVerilog.',
      'Run lint, simulation and clock-domain checks, and find bugs.',
      'In physical design: floorplan, place, route and fix timing.',
      'Read tool reports and explain what is wrong.',
      'Write design notes and test plans.',
    ],
    asks: [
      'Very strong digital electronics and CMOS basics',
      'Verilog, state machines and timing',
      'Linux with Tcl, Python or shell scripts',
      'An FPGA or ASIC project',
      'M.Tech for some trainee jobs, and a top college for some product companies',
    ],
    pay: 'One company hiring over 150 physical design trainees offered ₹4 lakh a year. Experienced engineers earn far more: 6 of 11 adverts were above ₹15 lakh.',
    where: 'At a computer, in a design office. Bangalore and Hyderabad had almost all the adverts.',
    apply: 'B.E./B.Tech or M.Tech in ECE, EEE or VLSI. It is hard to enter: none of the 11 general adverts took less than 5 years of experience. Look for “trainee” and “graduate” jobs on company websites.',
    sources: [
      { name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/vlsi-jobs.htm' },
      { name: 'Internshala', url: 'https://internshala.com/fresher-jobs/vlsi-jobs' },
      { name: 'Renesas', url: 'https://jobs.renesas.com/job/engineer-digital-design-in-bengaluru-ka-india-jid-6114' },
      { name: 'Quest Global', url: 'https://app.qureos.com/jobs/trainee-engineer-pd-1757587209347' },
    ],
  },
  'robotics-engineer': {
    alsoCalled: ['Robotics Software Engineer', 'Mechatronics Engineer', 'Embedded Robotics Engineer'],
    work: [
      'Wire and debug motor drivers, sensors and power.',
      'Write firmware for ESP32 or STM32.',
      'Set up the robot’s main computer with Linux and ROS 2.',
      'Build navigation, and test it on the real robot.',
      'Record results and explain failures.',
    ],
    asks: [
      'Python and C++',
      'ROS 2, Linux and Git',
      'Motors, encoders, sensors and microcontrollers',
      'Kinematics and control basics',
      'At least one robot you built and can show',
    ],
    pay: 'Fresher jobs on the page paid about ₹2–5 lakh a year. Internships at two robot companies paid ₹15,000–20,000 a month.',
    where: 'In a lab with the robot, mostly at small companies. Bangalore and Pune appear often.',
    apply: 'B.E./B.Tech in ECE, EEE, Mechatronics or Mechanical. Read each advert with care: more than half of the 15 fresher “robotics” adverts were for teaching children, not for building robots.',
    sources: [
      { name: 'Internshala jobs', url: 'https://internshala.com/fresher-jobs/robotics-jobs' },
      { name: 'Internshala internships', url: 'https://internshala.com/internships/robotics-internship' },
    ],
  },
  'computer-vision-engineer': {
    alsoCalled: ['Machine Vision Engineer', 'Perception Engineer', 'AI Engineer (Vision)'],
    work: [
      'Collect and label images.',
      'Train models that detect, sort or measure things.',
      'Find out why the system misses a defect or rejects a good part.',
      'Connect cameras, lights and controllers to the software.',
      'Make the model run fast enough on the real device.',
    ],
    asks: [
      'Python with OpenCV and NumPy',
      'Deep learning, usually PyTorch or TensorFlow',
      'Cameras, lenses and lighting for factory work',
      'Raspberry Pi, Jetson or microcontroller skills',
      'Projects with your own images and honest results',
    ],
    pay: 'Too few fresher adverts to give a fair range. One vision and robotics internship paid ₹15,000–20,000 a month.',
    where: 'At a computer, with time at the machine or camera. Delhi NCR and Bangalore had the most adverts.',
    apply: 'B.E./B.Tech in ECE, CSE or similar; some ask for M.Tech. Only 5 fresher adverts were listed, and most were for training or data labelling. Robotics and embedded jobs are a good second door.',
    sources: [
      { name: 'PlacementIndia', url: 'https://www.placementindia.com/job-search/computer-vision-jobs.htm' },
      { name: 'Internshala', url: 'https://internshala.com/internships/computer-vision-internship' },
    ],
  },
}
