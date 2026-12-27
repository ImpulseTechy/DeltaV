/** Small circuits and block diagrams for the night-before sheets, in the colour of the text around them. */

type At = { x: number; y: number }
type Part = At & { label?: string; /** Lies on its side, from left to right. */ flat?: boolean }

const W = ({ d }: { d: string }) => <path d={d} />
const T = ({ x, y, children, end, mid, small }: At & { children: React.ReactNode; end?: boolean; mid?: boolean; small?: boolean }) => (
  <text x={x} y={y} textAnchor={end ? 'end' : mid ? 'middle' : 'start'} fontSize={small ? 9 : 10.5} stroke="none" fill="currentColor">{children}</text>
)
const Dot = ({ x, y }: At) => <circle cx={x} cy={y} r="2.2" fill="currentColor" stroke="none" />
/** A part 30 long that starts at x, y and goes down, or to the right when flat. */
const Lead = ({ x, y, label, flat, d, gap = 12, children }: Part & { d: string; gap?: number; children?: React.ReactNode }) => (
  <>
    <g transform={`translate(${x} ${y})${flat ? ' rotate(-90)' : ''}`}><path d={d} />{children}</g>
    {label && (flat ? <T x={x + 15} y={y - gap} mid>{label}</T> : <T x={x + gap} y={y + 19}>{label}</T>)}
  </>
)
const R = (p: Part) => <Lead {...p} gap={9} d="M0 0v4l4 2-8 4 8 4-8 4 8 4-4 2v6" />
const C = (p: Part) => <Lead {...p} d="M0 0v13M-8 13H8M-8 17H8M0 17v13" />
/** A diode that conducts upwards. */
const DUp = (p: Part) => <Lead {...p} d="M0 0v30M-6 21H6L0 10zM-6 10H6" />
const L = ({ x, y, label }: Part) => <><path d={`M${x} ${y}a5 5 0 0 1 10 0a5 5 0 0 1 10 0a5 5 0 0 1 10 0`} />{label && <T x={x + 15} y={y - 9} mid>{label}</T>}</>
const Open = (p: Part) => <Lead {...p} d="M0 0v8M0 24L-8 8M0 24v6" />
const Closed = (p: Part) => <Lead {...p} d="M0 0v7M0 7h8M0 25L7 5M0 25v5" />
const Gnd = ({ x, y }: At) => <path d={`M${x - 8} ${y}h16M${x - 5} ${y + 3}h10M${x - 2} ${y + 6}h4`} />
const Plus = ({ x, y, label }: Part) => <><path d={`M${x - 7} ${y}h14`} /><T x={x} y={y - 4} mid>{label}</T></>
const Box = ({ x, y, w, h, lines }: At & { w: number; h: number; lines: string[] }) => (
  <><rect x={x} y={y} width={w} height={h} rx="3" />{lines.map((line, i) => <T key={line} x={x + w / 2} y={y + h / 2 + 3.7 + (i - (lines.length - 1) / 2) * 12.5} mid>{line}</T>)}</>
)
/** An arrow head at the end of a line that comes from the given side. */
const Tip = ({ x, y, to = 'right' }: At & { to?: 'right' | 'left' | 'up' | 'down' }) => (
  <path d="M-6-3.5L0 0l-6 3.5" transform={`translate(${x} ${y}) rotate(${{ right: 0, down: 90, left: 180, up: 270 }[to]})`} />
)
/** Gate at x, y. Drain at x+18, y-15. Source at x+18, y+15. */
const Nmos = ({ x, y }: At) => <path transform={`translate(${x} ${y})`} d="M0 0h8M8-9V9M12-10v6M12-3v6M12 4v6M12-7h6v-8M12 7h6v8M18 7V0h-6M16-2.5L12 0l4 2.5" />
/** Gate at x, y. Source at x+18, y-15. Drain at x+18, y+15. */
const Pmos = ({ x, y }: At) => <g transform={`translate(${x} ${y})`}><circle cx="5.5" cy="0" r="2.5" /><path d="M0 0h3M8-9V9M12-10V10M12-7h6v-8M12 7h6v8" /></g>
const OpAmp = ({ x, y }: At) => <><path d={`M${x} ${y}v44l40-22z`} /><T x={x + 4} y={y + 15}>+</T><T x={x + 4} y={y + 37}>−</T></>

const DIAGRAMS = {
  'start-stop': (
    <>
      <W d="M15 20V130M305 20V130M15 55H45M75 55H95M125 55H150M180 55H230M262 55H305M138 55V100H150M180 100H195V55" />
      <T x={8} y={14}>24 V</T><T x={312} y={14} end>0 V</T>
      <Closed x={45} y={55} flat label="Stop" /><Closed x={95} y={55} flat label="Overload" /><Open x={150} y={55} flat label="Start" /><Open x={150} y={100} flat label="K1" />
      <rect x="230" y="43" width="32" height="24" /><T x={246} y={59} mid>K1</T><Dot x={138} y={55} /><Dot x={195} y={55} />
    </>
  ),
  'current-loop': (
    <>
      <Box x={15} y={55} w={64} h={44} lines={['24 V DC', 'supply']} /><Box x={105} y={12} w={96} h={32} lines={['Transmitter']} /><Box x={215} y={55} w={92} h={44} lines={['PLC input', '250 Ω']} />
      <W d="M47 55V28H105M201 28H261V55M261 99V130H47V99" /><Tip x={90} y={28} /><Tip x={235} y={28} /><Tip x={150} y={130} to="left" />
      <T x={52} y={50}>+</T><T x={52} y={112}>−</T><T x={154} y={122} mid>4–20 mA, the same everywhere</T>
    </>
  ),
  'single-line': (
    <>
      <W d="M20 28H34M58 28H80M112 28H138M162 28H176V58M60 58H300M85 58V68M85 92V102M145 58V68M145 92V108M205 58V68M205 92V108M268 58V68M268 92V108" />
      <rect x="34" y="18" width="24" height="20" /><W d="M38 34L54 22" /><circle cx="90" cy="28" r="10" /><circle cx="102" cy="28" r="10" /><rect x="138" y="18" width="24" height="20" /><W d="M142 34L158 22" />
      {[85, 145, 205, 268].map((x) => <g key={x}><rect x={x - 9} y="68" width="18" height="24" /><path d={`M${x - 6} 88L${x + 6} 72`} /></g>)}
      <circle cx="85" cy="113" r="11" /><T x={85} y={117} mid>M</T><T x={145} y={119} mid small>lights</T><T x={205} y={119} mid small>capacitors</T><T x={268} y={119} mid small>sub-panel</T>
      <T x={20} y={13}>11 kV</T><T x={96} y={13} mid small>transformer</T><T x={168} y={13} small>main breaker</T><T x={300} y={52} end>415 V busbar</T><Dot x={176} y={58} />
    </>
  ),
  'megger-test': (
    <>
      <Box x={14} y={42} w={86} h={56} lines={['Insulation', 'tester', '500 V DC']} /><rect x="180" y="26" width="122" height="84" rx="4" />
      <W d="M100 54H205M100 86H180M205 48V66M205 54H215M245 54H258M205 66H215M245 66H258M205 48V42H215M245 42H258M258 42V66M180 86V122M172 122H188M175 125H185M178 128H182" />
      <L x={215} y={42} /><L x={215} y={54} /><L x={215} y={66} /><Dot x={205} y={54} /><Dot x={180} y={86} />
      <T x={140} y={49} mid>line</T><T x={140} y={81} mid>earth</T><T x={241} y={86} mid small>windings, joined</T><T x={241} y={102} mid small>frame</T><T x={241} y={20} mid small>motor, supply cables off</T>
    </>
  ),
  changeover: (
    <>
      <W d="M80 22V38M240 22V38M80 68V92M240 68V92M80 92H240M160 92V104" /><T x={80} y={16} mid>Mains</T><T x={240} y={16} mid>Generator</T>
      <Open x={80} y={38} /><Open x={240} y={38} label="KM2" /><T x={64} y={57} end>KM1</T>
      <path d="M86 54H226" strokeDasharray="5 3" /><path d="M147 61h26l-13-15z" className="fill-bg-secondary" /><T x={160} y={76} mid small>never both</T><Box x={125} y={104} w={70} h={26} lines={['Load']} /><Dot x={160} y={92} />
    </>
  ),
  'pnp-input': (
    <>
      <Box x={12} y={25} w={70} h={92} lines={['PNP', 'sensor']} /><Box x={205} y={55} w={66} h={32} lines={['PLC input']} />
      <W d="M82 40H300M82 71H205M82 102H300M238 87V102" /><Tip x={150} y={71} /><Dot x={238} y={102} />
      <T x={90} y={35}>brown</T><T x={90} y={66}>black</T><T x={90} y={97}>blue</T><T x={312} y={32} end>+24 V</T><T x={312} y={117} end>0 V</T>
    </>
  ),
  'button-input': (
    <>
      <Plus x={90} y={20} label="3.3 V" /><R x={90} y={20} label="10 kΩ" /><W d="M90 50V80M90 70H215M90 110V122M150 70V82M150 112V122" /><Open x={90} y={80} /><T x={78} y={99} end>button</T>
      <C x={150} y={82} label="100 nF" /><Gnd x={90} y={122} /><Gnd x={150} y={122} /><Box x={215} y={52} w={84} h={36} lines={['Input pin']} /><Dot x={90} y={70} /><Dot x={150} y={70} />
    </>
  ),
  'i2c-bus': (
    <>
      <W d="M85 20H125M90 50V68M120 50V90M62 68H305M62 90H305M185 68V108M205 90V108M255 68V108M275 90V108" /><T x={105} y={15} mid>3.3 V</T>
      <R x={90} y={20} /><R x={120} y={20} label="4.7 kΩ" /><Box x={12} y={57} w={50} h={44} lines={['MCU']} />
      <Box x={170} y={108} w={52} h={26} lines={['0x48']} /><Box x={240} y={108} w={52} h={26} lines={['0x76']} /><T x={308} y={64} end>SDA</T><T x={308} y={86} end>SCL</T>
      <Dot x={90} y={68} /><Dot x={120} y={90} /><Dot x={185} y={68} /><Dot x={205} y={90} /><Dot x={255} y={68} /><Dot x={275} y={90} />
    </>
  ),
  'motor-switch': (
    <>
      <Plus x={200} y={18} label="12 V" /><W d="M200 18V32M200 24H245V34M245 64V72H200M200 58V85M200 115V126M70 100H85M115 100H182" /><circle cx="200" cy="45" r="13" /><T x={200} y={49} mid>M</T>
      <DUp x={245} y={34} label="diode" /><Nmos x={182} y={100} /><Gnd x={200} y={126} /><Box x={10} y={87} w={60} h={26} lines={['3.3 V pin']} /><R x={85} y={100} flat label="100 Ω" />
      <R x={150} y={100} /><T x={140} y={120} end>10 kΩ</T><Gnd x={150} y={130} /><Dot x={150} y={100} /><Dot x={200} y={72} /><Dot x={200} y={24} />
    </>
  ),
  'mqtt-path': (
    <>
      <Box x={8} y={52} w={62} h={36} lines={['Sensor']} /><Box x={132} y={47} w={62} h={46} lines={['Broker']} /><Box x={250} y={12} w={62} h={34} lines={['Phone']} /><Box x={250} y={94} w={62} h={34} lines={['Database']} />
      <W d="M70 70H132M194 62L250 32M194 78L250 108" /><Tip x={132} y={70} /><T x={101} y={62} mid>publish</T><T x={101} y={84} mid small>home/room1</T><T x={206} y={36} mid>subscribe</T><T x={206} y={113} mid>subscribe</T>
      <path d="M243.5 32l6.5 0-3.5 5.5M243.5 108l6.5 0-3.5-5.5" />
    </>
  ),
  'battery-divider': (
    <>
      <W d="M35 62V25H115M35 72V120H115V110M115 80V68H225M115 25V32M115 62V80M170 68V76M170 106V120H115M75 120V126" /><path d="M22 62h26M28 72h14" /><T x={30} y={50} end>4.2 V</T>
      <R x={115} y={32} label="100 kΩ" /><R x={115} y={80} label="100 kΩ" /><C x={170} y={76} label="100 nF" /><Box x={225} y={50} w={82} h={36} lines={['ADC pin', '2.1 V']} />
      <Gnd x={75} y={126} /><Dot x={115} y={68} /><Dot x={170} y={68} /><Dot x={115} y={120} /><Dot x={75} y={120} />
    </>
  ),
  'sleep-cycle': (
    <>
      <W d="M30 12V120H308" /><Tip x={30} y={12} to="up" /><Tip x={308} y={120} /><path d="M30 114H70V52H95V30H128V60H140V114H232V52H257V30H290V60H302V114" strokeWidth="2" />
      <T x={38} y={16}>current</T><T x={306} y={134} end>time</T><T x={82} y={47} mid small>wake</T><T x={112} y={24} mid small>Wi-Fi, send</T><T x={186} y={108} mid small>deep sleep, 10 µA</T>
    </>
  ),
  'op-amp-gain': (
    <>
      <OpAmp x={130} y={25} /><W d="M60 35H130M130 57H105V95M170 47H270M225 47V95H195M165 95H105M105 95V98" /><T x={55} y={39} end>Vin</T><T x={275} y={51}>Vout</T>
      <R x={165} y={95} flat label="Rf" /><R x={105} y={98} label="Rg" /><Gnd x={105} y={128} /><Dot x={105} y={95} /><Dot x={225} y={47} />
    </>
  ),
  'bridge-rectifier': (
    <>
      <W d="M95 25H290M95 115H290M95 55V85M150 55V85M30 62H95M30 78H70M80 78H150M70 78a5 5 0 0 1 10 0M205 25V55M205 85V115M265 25V55M265 85V115" /><DUp x={95} y={25} /><DUp x={150} y={25} /><DUp x={95} y={85} /><DUp x={150} y={85} />
      <T x={26} y={74} end>AC</T><C x={205} y={55} label="C" /><R x={265} y={55} label="load" /><T x={296} y={29}>+</T><T x={296} y={119}>−</T>
      <Dot x={95} y={62} /><Dot x={150} y={78} /><Dot x={150} y={25} /><Dot x={150} y={115} /><Dot x={205} y={25} /><Dot x={205} y={115} />
    </>
  ),
  'ce-amplifier': (
    <>
      <W d="M95 14H200M95 14V20M160 14V18M95 50V88M65 72H130M140 61V83M130 72H140M140 67L160 56M140 77L160 88M160 48V56M160 88V94M200 52H160M230 52H265M160 90H205V94" /><path d="M153.5 87.5l6.5.500-3.5-5.5" /><T x={206} y={17}>+VCC</T>
      <R x={95} y={20} label="R1" /><R x={95} y={88} label="R2" /><Gnd x={95} y={118} /><R x={160} y={18} label="RC" /><R x={160} y={94} label="RE" /><Gnd x={160} y={124} /><C x={205} y={94} label="CE" /><Gnd x={205} y={124} />
      <C x={35} y={72} flat /><C x={200} y={52} flat /><T x={31} y={76} end>Vin</T><T x={270} y={56}>Vout</T><Dot x={95} y={72} /><Dot x={160} y={52} /><Dot x={160} y={90} />
    </>
  ),
  'ldo-circuit': (
    <>
      <W d="M30 45H120M200 45H290M80 45V70M80 100V112M245 45V70M245 100V112M160 90V112M105 45V72H120" /><Box x={120} y={25} w={80} h={65} lines={['3.3 V']} /><T x={124} y={49} small>IN</T><T x={124} y={76} small>EN</T><T x={196} y={49} end small>OUT</T><T x={160} y={86} mid small>GND</T>
      <C x={80} y={70} /><T x={66} y={89} end>1 µF</T><C x={245} y={70} label="1 µF" /><Gnd x={80} y={112} /><Gnd x={160} y={112} /><Gnd x={245} y={112} /><T x={30} y={39}>5 V</T><T x={290} y={39} end>3.3 V</T>
      <Dot x={80} y={45} /><Dot x={105} y={45} /><Dot x={245} y={45} />
    </>
  ),
  'buck-converter': (
    <>
      <W d="M20 35H85M115 35H165M195 35H295M55 35V60M55 90V110M140 35V60M140 90V110M230 35V60M230 90V110M280 35V60M280 90V110M20 110H295" /><Open x={85} y={35} flat label="switch" /><L x={165} y={35} label="L" />
      <C x={55} y={60} /><T x={41} y={79} end>Cin</T><DUp x={140} y={60} label="diode" /><C x={230} y={60} /><T x={216} y={79} end>Cout</T><R x={280} y={60} /><T x={291} y={79}>load</T><T x={20} y={28}>12 V</T><T x={296} y={28} end>3.3 V</T>
      <path d="M66 46H128V99H66z" strokeDasharray="3 3" /><T x={97} y={127} mid small>keep this loop tiny</T><Dot x={55} y={35} /><Dot x={140} y={35} /><Dot x={230} y={35} /><Dot x={55} y={110} /><Dot x={140} y={110} /><Dot x={230} y={110} />
    </>
  ),
  'four-layers': (
    <>
      {['Signals and parts', 'Ground, never cut', '3.3 V', 'Signals'].map((name, i) => <g key={name}><rect x="40" y={14 + i * 31} width="130" height="9" fill="currentColor" stroke="none" /><T x={180} y={22 + i * 31}>{i + 1}. {name}</T></g>)}
      <path d="M40 23v84M170 23v84" strokeDasharray="2 3" /><rect x="88" y="14" width="8" height="102" /><T x={92} y={132} mid>via</T>
    </>
  ),
  'cmos-nand': (
    <>
      <W d="M100 14H200M110 14V17M190 14V17M110 47V56H190V47M150 56V65M150 56H245M150 95V96M150 126V130M80 32H92M80 32V80H132M160 32H172" /><T x={206} y={18}>VDD</T><Pmos x={92} y={32} /><Pmos x={172} y={32} /><Nmos x={132} y={80} /><Nmos x={132} y={111} />
      <T x={74} y={60} end>A</T><T x={156} y={36} end>B</T><W d="M112 111H132" /><T x={108} y={115} end>B</T><Gnd x={150} y={130} /><T x={250} y={60}>Y</T><Dot x={150} y={56} /><Dot x={110} y={14} /><Dot x={190} y={14} />
    </>
  ),
  'two-flip-flops': (
    <>
      {[95, 190].map((x) => <g key={x}><rect x={x} y="25" width="52" height="62" /><T x={x + 5} y={49}>D</T><T x={x + 47} y={49} end>Q</T><path d={`M${x} 70l9 5-9 5M${x} 75h-14V112`} /></g>)}
      <W d="M30 45H95M147 45H190M242 45H300M60 112H176" /><Tip x={95} y={45} /><Tip x={190} y={45} /><Tip x={300} y={45} /><T x={26} y={38}>from outside</T><T x={306} y={38} end>safe to use</T><T x={56} y={116} end>clock</T><Dot x={81} y={112} />
    </>
  ),
  'timing-path': (
    <>
      {[45, 225].map((x) => <g key={x}><rect x={x} y="18" width="46" height="56" /><T x={x + 4} y={40}>D</T><T x={x + 42} y={40} end>Q</T><path d={`M${x} 58l9 5-9 5M${x} 63h-12V92`} /></g>)}
      <W d="M91 36H115M200 36H225M20 92H213" /><rect x="115" y="20" width="85" height="32" rx="14" /><T x={157} y={40} mid>logic</T><Tip x={225} y={36} /><T x={16} y={88} mid>clk</T><Dot x={33} y={92} />
      <T x={160} y={114} mid>T ≥ clk-to-Q + logic + setup</T><T x={160} y={130} mid>clk-to-Q + shortest logic ≥ hold</T>
    </>
  ),
  'h-bridge': (
    <>
      <W d="M80 16H240M100 16V22M220 16V22M100 52V84M220 52V84M100 68H146M174 68H220M100 114V122H220V114M160 122V126" /><T x={246} y={20}>V+</T><circle cx="160" cy="68" r="14" /><T x={160} y={72} mid>M</T>
      <Open x={100} y={22} /><Open x={220} y={22} /><Open x={100} y={84} /><Open x={220} y={84} /><T x={86} y={41} end>S1</T><T x={234} y={41}>S3</T><T x={86} y={103} end>S2</T><T x={234} y={103}>S4</T>
      <T x={10} y={62}>S1 + S4:</T><T x={10} y={76}>forward</T><T x={256} y={62}>S3 + S2:</T><T x={256} y={76}>reverse</T><Gnd x={160} y={126} /><Dot x={100} y={68} /><Dot x={220} y={68} />
    </>
  ),
  'control-loop': (
    <>
      <circle cx="70" cy="48" r="11" /><T x={70} y={52} mid>Σ</T><Box x={112} y={30} w={48} h={36} lines={['PID']} /><Box x={190} y={30} w={56} h={36} lines={['Motor']} /><Box x={140} y={96} w={70} h={28} lines={['Encoder']} />
      <W d="M15 48H59M81 48H112M160 48H190M246 48H306M275 48V110H210M140 110H70V59" /><Tip x={59} y={48} /><Tip x={112} y={48} /><Tip x={190} y={48} /><Tip x={306} y={48} /><Tip x={210} y={110} to="left" /><Tip x={70} y={59} to="up" />
      <T x={14} y={40}>target</T><T x={96} y={40} mid>error</T><T x={308} y={40} end>speed</T><T x={50} y={42} mid>+</T><T x={60} y={72} mid>−</T><Dot x={275} y={48} />
    </>
  ),
  'two-wheels': (
    <>
      <rect x="70" y="48" width="80" height="56" rx="6" /><rect x="52" y="58" width="12" height="36" rx="3" fill="currentColor" /><rect x="156" y="58" width="12" height="36" rx="3" fill="currentColor" />
      <W d="M58 54V28M162 54V16M110 76V40M58 116H162M58 112V120M162 112V120" /><Tip x={58} y={28} to="up" /><Tip x={162} y={16} to="up" /><Tip x={110} y={40} to="up" /><T x={50} y={38} end>vL</T><T x={170} y={28}>vR</T><T x={116} y={44}>v</T><T x={110} y={131} mid>L</T>
      <T x={196} y={60}>v = (vR + vL) ÷ 2</T><T x={196} y={82}>ω = (vR − vL) ÷ L</T>
    </>
  ),
  'pinhole-camera': (
    <>
      <W d="M20 72H300M50 72V22M50 22L245 91.6M190 48V96" /><Tip x={50} y={22} to="up" /><path d="M245 72V91" strokeWidth="2.5" /><Tip x={245} y={92} to="down" /><T x={42} y={50} end>H</T><T x={252} y={86}>h</T><T x={190} y={43} mid small>lens</T>
      <W d="M50 104H190M190 104H245M50 100V108M190 100V108M245 100V108" /><T x={120} y={116} mid>Z</T><T x={217} y={116} mid>f</T><T x={160} y={134} mid>h = f × H ÷ Z</T>
    </>
  ),
  iou: (
    <>
      <rect x="25" y="18" width="80" height="66" /><rect x="65" y="48" width="80" height="66" /><rect x="65" y="48" width="40" height="36" fill="currentColor" fillOpacity=".3" /><T x={30} y={32}>real</T><T x={140} y={107} end>found</T>
      <T x={170} y={48}>IoU = overlap ÷ total area</T><T x={170} y={70}>total = A + B − overlap</T><T x={170} y={92}>0.5 or more: a hit</T>
    </>
  ),
  'four-results': (
    <>
      <W d="M100 34H300V124H100zM200 34V124M100 79H300" /><T x={150} y={28} mid>says defect</T><T x={250} y={28} mid>says good</T><T x={92} y={60} end>is defect</T><T x={92} y={105} end>is good</T>
      <T x={150} y={54} mid>TP</T><T x={150} y={69} mid small>caught</T><T x={250} y={54} mid>FN</T><T x={250} y={69} mid small>missed</T><T x={150} y={99} mid>FP</T><T x={150} y={114} mid small>false alarm</T><T x={250} y={99} mid>TN</T><T x={250} y={114} mid small>correct</T>
    </>
  ),
}

export type DiagramId = keyof typeof DIAGRAMS

export default function Diagram({ id, title }: { id: DiagramId; title: string }) {
  return (
    <svg viewBox="0 0 320 140" role="img" aria-label={title} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" className="w-full font-body text-text-primary">
      {DIAGRAMS[id]}
    </svg>
  )
}
