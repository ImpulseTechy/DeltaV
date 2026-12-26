const light = (at: number) => ({ '--at': `${at}s` }) as React.CSSProperties
const pins = (count: number, start: number, step: number) => Array.from({ length: count }, (_, i) => start + i * step)

/** The way from the power supply to the motor, through every stage. */
const SIGNAL = 'M92 104H142V186H92V262H168V186H214M286 186H330V104H372M372 262H330V206H286'

const STAGES = [
  { n: 1, x: 142, y: 146, at: 0.7, name: 'Basics' },
  { n: 2, x: 168, y: 226, at: 1.3, name: 'Sensors' },
  { n: 3, x: 250, y: 132, at: 1.8, name: 'Code' },
  { n: 4, x: 330, y: 234, at: 2.4, name: 'Control' },
  { n: 5, x: 462, y: 250, at: 2.9, name: 'Project' },
]

/** A board that comes alive stage by stage and starts a fan: the idea of a roadmap in one picture. */
export default function HeroScene() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-black/40 shadow-2xl">
      <svg viewBox="0 0 640 360" role="img" aria-label="A circuit board with five numbered stages. The signal passes a power supply, a sensor, a controller and a relay, and starts a fan." className="block w-full">
        <defs>
          <linearGradient id="hs-wall" x2="0" y2="1"><stop stopColor="#F1F4F8" /><stop offset="1" stopColor="#C9D2DD" /></linearGradient>
          <linearGradient id="hs-bench" x2="0" y2="1"><stop stopColor="#9AA7B8" /><stop offset="1" stopColor="#6F7E92" /></linearGradient>
          <linearGradient id="hs-board" x2="1" y2="1"><stop stopColor="#0F5A5E" /><stop offset="1" stopColor="#083A44" /></linearGradient>
          <linearGradient id="hs-chip" x2="0" y2="1"><stop stopColor="#2B3646" /><stop offset="1" stopColor="#111823" /></linearGradient>
          <linearGradient id="hs-relay" x2="0" y2="1"><stop stopColor="#4C8DF0" /><stop offset="1" stopColor="#1D55B8" /></linearGradient>
          <radialGradient id="hs-metal" cx=".35" cy=".3" r=".9"><stop stopColor="#F8FAFC" /><stop offset=".55" stopColor="#B7C2D0" /><stop offset="1" stopColor="#6B7A8E" /></radialGradient>
          <radialGradient id="hs-green"><stop stopColor="#4ADE80" stopOpacity=".9" /><stop offset="1" stopColor="#4ADE80" stopOpacity="0" /></radialGradient>
          <filter id="hs-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1D283A" floodOpacity=".35" /></filter>
        </defs>

        <rect width="640" height="360" fill="url(#hs-wall)" />
        <rect y="322" width="640" height="38" fill="url(#hs-bench)" /><rect y="322" width="640" height="2" fill="#fff" opacity=".5" />

        {/* The board */}
        <g filter="url(#hs-shadow)"><rect x="28" y="34" width="420" height="284" rx="12" fill="url(#hs-board)" /></g>
        <rect x="28.5" y="34.5" width="419" height="283" rx="11.5" fill="none" stroke="#3E9A97" strokeOpacity=".6" />
        {[[44, 50], [432, 50], [44, 302], [432, 302]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill="#DDE3EB" stroke="#E3A83B" strokeWidth="3" />)}
        <path d="M200 60h70l14 14h60M200 70h64l14 14h40M60 290h90l12-12h80M60 300h96l12-12h90M300 300h60l10-10M180 60v30l-10 10M230 250v26M242 250v18h30M254 250v10h40" fill="none" stroke="#2C8381" strokeWidth="2" />
        {[[200, 60], [344, 74], [200, 70], [318, 84], [60, 290], [242, 278], [60, 300], [258, 288], [300, 300], [272, 268], [294, 260]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.6" fill="#0A3F48" stroke="#E3A83B" strokeWidth="1.5" />)}

        {/* Copper first, then the signal over it */}
        <path d={SIGNAL} fill="none" stroke="#C98F2C" strokeWidth="6" strokeLinejoin="round" />
        <path d={SIGNAL} pathLength="100" className="scene-signal" fill="none" stroke="#FF9A4A" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />

        {/* 1 Power: socket, capacitor, regulator */}
        <g filter="url(#hs-shadow)">
          <rect x="36" y="80" width="46" height="44" rx="4" fill="url(#hs-chip)" /><circle cx="59" cy="102" r="13" fill="#0B1018" stroke="#5B6B80" strokeWidth="3" /><circle cx="59" cy="102" r="4" fill="#E3A83B" />
          <circle cx="102" cy="104" r="17" fill="url(#hs-metal)" /><path d="M102 87a17 17 0 0 1 0 34z" fill="#18212D" opacity=".75" /><path d="M96 104h-8M92 100v8" stroke="#18212D" strokeWidth="1.5" />
        </g>
        <text x="38" y="72" className="fill-white/80 text-[11px] font-semibold">5 V DC</text>

        {/* 2 Sensor: the ultrasonic module every student knows */}
        <g filter="url(#hs-shadow)">
          <rect x="40" y="206" width="104" height="50" rx="5" fill="#1D6FB8" />
          {[66, 118].map((cx) => <g key={cx}><circle cx={cx} cy="231" r="19" fill="url(#hs-metal)" /><circle cx={cx} cy="231" r="13" fill="#2B3646" /><circle cx={cx} cy="231" r="13" fill="none" stroke="#8795A8" strokeDasharray="1.5 2.5" strokeWidth="6" opacity=".6" /></g>)}
        </g>
        {pins(4, 81, 7).map((x) => <rect key={x} x={x} y="256" width="2.5" height="9" fill="#E3A83B" />)}

        {/* 3 Controller */}
        <g fill="#D7DEE7">
          {pins(9, 160, 6.5).map((y) => <rect key={y} x="208" y={y} width="84" height="3" />)}
          {pins(9, 223, 6.5).map((x) => <rect key={x} x={x} y="144" width="3" height="84" />)}
        </g>
        <g filter="url(#hs-shadow)"><rect x="215" y="151" width="70" height="70" rx="4" fill="url(#hs-chip)" /></g>
        <circle cx="224" cy="160" r="3" fill="#64748B" />
        <text x="250" y="184" textAnchor="middle" className="fill-white text-[13px] font-bold">MCU</text><text x="250" y="199" textAnchor="middle" className="fill-white/60 text-[9px] font-medium">32-bit</text>

        {/* 4 Relay and terminals; above them the wireless module */}
        <g filter="url(#hs-shadow)">
          <rect x="350" y="236" width="58" height="50" rx="4" fill="url(#hs-relay)" /><text x="379" y="257" textAnchor="middle" className="fill-white text-[10px] font-bold">RELAY</text><text x="379" y="271" textAnchor="middle" className="fill-white/80 text-[9px] font-medium">10 A</text>
          <rect x="412" y="240" width="26" height="42" rx="3" fill="#1E9E5A" />
          {[251, 271].map((cy) => <g key={cy}><circle cx="425" cy={cy} r="6.5" fill="url(#hs-metal)" /><path d={`M421 ${cy}h8`} stroke="#3A4757" strokeWidth="1.8" /></g>)}
          <rect x="350" y="78" width="80" height="54" rx="4" fill="#18212D" /><rect x="356" y="86" width="40" height="38" rx="2" fill="url(#hs-metal)" />
          <path d="M402 86h20v8h-20v8h20v8h-20v8h20" fill="none" stroke="#E3A83B" strokeWidth="2.5" />
        </g>
        <text x="376" y="109" textAnchor="middle" className="fill-ink text-[10px] font-bold">Wi-Fi</text>

        {/* 5 The fan */}
        <path d="M438 251C470 250 456 292 486 292" fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" /><path d="M438 271C464 272 454 302 488 302" fill="none" stroke="#18212D" strokeWidth="4" strokeLinecap="round" />
        <g filter="url(#hs-shadow)">
          <path d="M500 322l12-26h72l12 26z" fill="#3A4757" />
          <rect x="482" y="284" width="34" height="26" rx="4" fill="url(#hs-chip)" />
          <circle cx="548" cy="216" r="78" fill="#3A4757" /><circle cx="548" cy="216" r="69" fill="#DDE3EB" />
          <g className="scene-fan">
            <circle cx="548" cy="216" r="66" fill="none" />
            {pins(7, 0, 360 / 7).map((angle) => <path key={angle} transform={`rotate(${angle} 548 216)`} d="M541 206C528 184 530 164 546 152C566 152 574 168 566 186C562 196 556 202 554 208Z" fill="url(#hs-metal)" stroke="#8795A8" />)}
          </g>
          <circle cx="548" cy="216" r="15" fill="url(#hs-chip)" /><circle cx="548" cy="216" r="5" fill="#FF7A1A" />
          <g fill="none" stroke="#3A4757" strokeOpacity=".7" strokeWidth="1.8"><circle cx="548" cy="216" r="34" /><circle cx="548" cy="216" r="52" /></g>
        </g>

        {/* The stages light up as the signal reaches them */}
        {STAGES.map(({ n, x, y, at }) => (
          <g key={n}>
            <circle cx={x} cy={y} r="14" fill="#18212D" stroke="#fff" strokeWidth="2" />
            <g className="scene-light" style={light(at)}><circle cx={x} cy={y} r="26" fill="url(#hs-green)" /><circle cx={x} cy={y} r="14" fill="#22C55E" stroke="#fff" strokeWidth="2" /></g>
            <text x={x} y={y + 5} textAnchor="middle" className="fill-white text-[14px] font-bold">{n}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        <ol className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-3 font-body text-xs sm:px-5 sm:text-[13px] text-white/75">
          {STAGES.map(({ n, name }) => <li key={n}><span className="font-semibold text-orange-light">{n}</span> {name}</li>)}
        </ol>
      </figcaption>
    </figure>
  )
}
