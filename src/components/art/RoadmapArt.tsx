import { clsx } from 'clsx'

/** Rows and columns of small shapes: pins, terminals, lamps. */
const at = (count: number, start: number, step: number) => Array.from({ length: count }, (_, i) => start + i * step)

function Plc({ x = 0 }: { x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="14" y="12" width="44" height="40" rx="2.5" fill="#5B6B80" />
      <rect x="14" y="12" width="44" height="7" rx="2.5" fill="#2F3B4C" />
      <rect x="14" y="45" width="44" height="7" rx="2.5" fill="#2F3B4C" />
      {at(8, 17.5, 5).map((cx) => <g key={cx} fill="#C7D0DC"><circle cx={cx} cy="15.5" r="1.4" /><circle cx={cx} cy="48.5" r="1.4" /></g>)}
      <rect x="14" y="19" width="44" height="26" fill="#DCE2EA" />
      <rect x="18" y="23" width="13" height="4" rx="1" fill="#0E8A8A" />
      {at(6, 19, 3).map((cx, i) => <circle key={cx} cx={cx} cy="33" r="1" fill={i < 4 ? '#22C55E' : '#9AA7B8'} />)}
      {at(6, 19, 3).map((cx, i) => <circle key={cx} cx={cx} cy="38" r="1" fill={i % 2 ? '#9AA7B8' : '#22C55E'} />)}
      <rect x="41" y="24" width="13" height="16" rx="1.5" fill="#F6F8FA" stroke="#A9B4C2" strokeWidth=".6" />
      <path d="M43.5 28.5h8M43.5 32h8M43.5 35.5h5" stroke="#8C9AAD" strokeWidth="1" />
    </g>
  )
}

const ART: Record<string, React.ReactNode> = {
  // DeltaV Lab: a breaker and contactor starting a motor.
  lab: (
    <>
      <rect x="8" y="6" width="34" height="52" rx="2" fill="#C7D0DC" stroke="#94A3B8" strokeWidth=".8" /><path d="M11 18h28M11 43h28" stroke="#8795A8" strokeWidth="2.4" />
      {[13, 21, 29].map((x) => <g key={x}><rect x={x} y="10" width="7.4" height="16" rx=".8" fill="#fff" stroke="#A9B4C2" strokeWidth=".5" /><rect x={x + 2.2} y="14" width="3" height="6" rx=".8" fill="#18212D" /></g>)}
      <path d="M16.7 26v8M24.7 26v8M32.7 26v8" stroke="#DC2626" strokeWidth="1.3" /><path d="M24.7 26v8" stroke="#EAB308" strokeWidth="1.3" /><path d="M32.7 26v8" stroke="#2563EB" strokeWidth="1.3" />
      <rect x="13" y="33" width="23.4" height="19" rx="1" fill="#F6F8FA" stroke="#A9B4C2" strokeWidth=".6" /><rect x="19" y="38" width="11.400" height="8" rx=".8" fill="#2F3B4C" />{[16.7, 24.7, 32.7].map((cx) => <g key={cx} fill="#8795A8"><circle cx={cx} cy="35.300" r="1.200" /><circle cx={cx} cy="49.700" r="1.200" /></g>)}
      <path d="M24.7 52c0 9 14 3 24-7" fill="none" stroke="#18212D" strokeWidth="2" />
      <rect x="54" y="18" width="13" height="7" rx="1" fill="#1D4E89" /><rect x="48" y="24" width="28" height="22" rx="4" fill="#3E7CB8" /><path d="M52 28.500h20M52 32.500h20M52 36.500h20M52 40.500h20" stroke="#1D4E89" strokeWidth="1.300" />
      <rect x="45" y="26" width="4" height="18" rx="1.500" fill="#1D4E89" /><rect x="76" y="32.500" width="6" height="4.500" fill="#C7D0DC" /><path d="M50 46h7v5h-9zM67 46h7l2 5h-9z" fill="#1D4E89" /><rect x="45" y="51" width="44" height="3.500" fill="#64748B" />
      <circle cx="84.500" cy="34.700" r="7.500" fill="#F2C230" stroke="#A16207" strokeWidth=".8" /><circle cx="84.500" cy="34.700" r="2.300" fill="#18212D" />
    </>
  ),
  'automation-engineer': (
    <>
      <Plc x={-8} />
      <path d="M50 42C58 58 62 44 66 44" fill="none" stroke="#1E9E5A" strokeWidth="1.8" />
      <rect x="57" y="14" width="33" height="26" rx="2.5" fill="#1C2736" />
      <rect x="60" y="17" width="27" height="17" rx="1" fill="#0F6CBD" />
      <path d="M63 30v-6h4v6M70 30v-9h4v9M77 30v-4h4v4" fill="#8FD0FF" stroke="#8FD0FF" />
      {at(4, 63, 7).map((cx) => <circle key={cx} cx={cx} cy="37" r="1.2" fill="#94A3B8" />)}
      <rect x="66" y="42" width="16" height="10" rx="2" fill="#F2C230" /><circle cx="70.5" cy="47" r="2.6" fill="#16A34A" /><circle cx="77.5" cy="47" r="2.6" fill="#DC2626" />
    </>
  ),
  'eee-automation': <Plc x={12} />,
  plc: (
    <>
      <Plc x={-8} />
      <rect x="56" y="13" width="34" height="38" rx="2.5" fill="#fff" stroke="#A9B4C2" strokeWidth=".8" />
      <path d="M60 17v30M86 17v30" stroke="#18212D" strokeWidth="1.2" />
      <path d="M60 23h7M69 23h9M84 23h2M60 32h7M69 32h15M60 41h7M69 41h9M84 41h2" stroke="#3A4757" />
      <path d="M67 20.5v5M69 20.5v5M67 29.5v5M69 29.5v5M67 38.5v5M69 38.5v5" stroke="#FF7A1A" strokeWidth="1.3" />
      <circle cx="81" cy="23" r="2.8" fill="none" stroke="#1E9E5A" strokeWidth="1.3" /><circle cx="81" cy="41" r="2.8" fill="none" stroke="#1E9E5A" strokeWidth="1.3" />
    </>
  ),
  'embedded-systems-engineer': (
    <>
      <rect x="10" y="10" width="76" height="44" rx="3" fill="#0B6E78" />
      {at(14, 17, 4.8).map((x) => <g key={x} fill="#1C2736"><rect x={x - 1.7} y="12" width="3.4" height="3.4" /><rect x={x - 1.7} y="48.6" width="3.4" height="3.4" /></g>)}
      <rect x="6" y="25" width="13" height="12" rx="1" fill="#C7D0DC" /><rect x="6" y="28" width="4" height="6" fill="#8795A8" />
      <path d="M58 24h10v-5h8M58 32h18M58 40h8v5h10M36 32H22" fill="none" stroke="#4FB3AE" strokeWidth="1" />
      {at(6, 25, 2.8).map((y) => <g key={y} fill="#C7D0DC"><rect x="33.5" y={y - .7} width="27" height="1.4" /></g>)}
      <rect x="37" y="21.5" width="20" height="21" rx="1.5" fill="#18212D" /><circle cx="40.5" cy="25" r="1.1" fill="#64748B" />
      <path d="M42 31h10M42 34.5h7" stroke="#94A3B8" strokeWidth="1.1" />
      <rect x="66" y="28" width="10" height="5.5" rx="2.7" fill="#DCE2EA" /><circle cx="79" cy="42" r="1.8" fill="#4ADE80" /><circle cx="79" cy="22" r="1.8" fill="#FF7A1A" />
    </>
  ),
  'iot-engineer': (
    <>
      <rect x="12" y="24" width="38" height="30" rx="2.5" fill="#18212D" />
      <rect x="17" y="30" width="19" height="19" rx="1.5" fill="#C7D0DC" /><path d="M20 35h13M20 39h13M20 43h8" stroke="#8795A8" />
      <path d="M39 30h7v4h-7v4h7v4h-7v4h7" fill="none" stroke="#E3A83B" strokeWidth="1.3" />
      <path d="M50 28c6-6 6-9 12-9" fill="none" stroke="#FF7A1A" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
      <path d="M26 20a9 9 0 0 1 10 0M23 16a14 14 0 0 1 16 0" fill="none" stroke="#FF7A1A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M66 28a7 7 0 0 1-.5-14 9.5 9.5 0 0 1 17.5 2 6 6 0 0 1 0 12z" fill="#fff" stroke="#8CA0B8" />
      <rect x="60" y="36" width="28" height="18" rx="2" fill="#fff" stroke="#A9B4C2" strokeWidth=".8" />
      <path d="M63.5 49l5-5 4 3 5-7 6.5 4" fill="none" stroke="#1E9E5A" strokeWidth="1.5" />
      <path d="M74 28v8" stroke="#8CA0B8" strokeWidth="1.2" strokeDasharray="2 2" />
    </>
  ),
  'electronics-engineer': (
    <>
      <rect x="8" y="10" width="56" height="42" rx="3" fill="#D3DAE3" stroke="#A9B4C2" strokeWidth=".8" />
      <rect x="12" y="14" width="36" height="27" rx="1.5" fill="#0B1712" />
      <path d="M12 20.750h36M12 27.5h36M12 34.250h36M21 14v27M30 14v27M39 14v27" stroke="#1E3B2C" strokeWidth=".6" />
      <path d="M12 27.5c3-11 6-11 9 0s6 11 9 0 6-11 9 0 6 11 9 0" fill="none" stroke="#4ADE80" strokeWidth="1.5" />
      <circle cx="56" cy="20" r="4" fill="#5B6B80" /><path d="M56 20v-3.5" stroke="#fff" strokeWidth="1.2" />
      <circle cx="56" cy="32" r="4" fill="#5B6B80" /><path d="M56 32l2.5-2.5" stroke="#fff" strokeWidth="1.2" />
      {at(4, 17, 8).map((cx, i) => <circle key={cx} cx={cx} cy="46.5" r="2" fill={i === 0 ? '#FF7A1A' : '#8795A8'} />)}
      <path d="M41 47c14 12 26 6 30-6" fill="none" stroke="#18212D" strokeWidth="1.6" />
      <g transform="rotate(20 74 30)"><path d="M74 16v28" stroke="#8795A8" strokeWidth="1.2" /><rect x="70.5" y="22" width="7" height="15" rx="2.5" fill="#E8C79A" /><path d="M70.5 25.5h7" stroke="#7C2D12" strokeWidth="1.8" /><path d="M70.5 29h7" stroke="#18212D" strokeWidth="1.8" /><path d="M70.5 32.5h7" stroke="#DC2626" strokeWidth="1.8" /></g>
    </>
  ),
  'pcb-design-engineer': (
    <>
      <rect x="12" y="8" width="72" height="48" rx="3" fill="#14683F" />
      {[[17, 13], [79, 13], [17, 51], [79, 51]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="2.3" fill="#EEF1F5" stroke="#E3A83B" strokeWidth="1.2" />)}
      <path d="M24 20h12l6 6M24 28h10l8 4M24 36h18M24 44h12l6-6M58 26l6-6h10M58 32h16M58 38l5 6h11" fill="none" stroke="#5FBF8A" strokeWidth="1.4" />
      {at(4, 20, 8).map((y) => <circle key={y} cx="24" cy={y} r="2" fill="#E3A83B" />)}
      {[20, 32, 44].map((y) => <circle key={y} cx="74" cy={y} r="2" fill="#E3A83B" />)}
      {at(4, 25.5, 4.3).map((y) => <rect key={y} x="40" y={y} width="20" height="1.8" fill="#E3A83B" />)}
      <rect x="43.5" y="22.5" width="13" height="19" rx="1" fill="#18212D" /><circle cx="46.5" cy="25.5" r="1" fill="#64748B" />
      <rect x="62" y="50" width="6" height="3" fill="#DCE2EA" /><rect x="31" y="49.5" width="8" height="3.5" fill="#DCE2EA" />
    </>
  ),
  'vlsi-engineer': (
    <>
      {at(8, 25, 6.6).map((x) => <g key={x} fill="#D9A441"><rect x={x - 1.2} y="5" width="2.4" height="54" /></g>)}
      {at(6, 15.5, 6.6).map((y) => <rect key={y} x="14" y={y - 1.2} width="68" height="2.4" fill="#D9A441" />)}
      <rect x="20" y="10" width="56" height="44" rx="2" fill="#2F3B4C" />
      <rect x="27" y="15" width="42" height="34" fill="#A9C7E8" />
      <rect x="29" y="17" width="16" height="13" fill="#5B7FD1" /><rect x="47" y="17" width="20" height="7" fill="#C06BB0" /><rect x="47" y="26" width="9" height="10" fill="#3FA7A0" />
      <rect x="58" y="26" width="9" height="10" fill="#E3A83B" /><rect x="29" y="32" width="16" height="15" fill="#3FA7A0" /><rect x="47" y="38" width="20" height="9" fill="#5B7FD1" />
      <path d="M31 20h12M31 23h12M31 26h12M31 36h12M31 40h12M31 44h12M49 41h16M49 44h16M49.5 20.5h15" stroke="#fff" strokeOpacity=".55" strokeWidth=".8" />
    </>
  ),
  'robotics-engineer': (
    <>
      <rect x="18" y="49" width="30" height="6" rx="1.5" fill="#2F3B4C" /><path d="M24 49l3-9h12l3 9z" fill="#5B6B80" />
      <path d="M33 39L29 20" stroke="#FF7A1A" strokeWidth="9" strokeLinecap="round" /><path d="M29 19L56 15" stroke="#FF7A1A" strokeWidth="7" strokeLinecap="round" />
      <circle cx="33" cy="39" r="5" fill="#2F3B4C" /><circle cx="33" cy="39" r="2" fill="#C7D0DC" /><circle cx="29" cy="19" r="5" fill="#2F3B4C" /><circle cx="29" cy="19" r="2" fill="#C7D0DC" />
      <circle cx="58" cy="15" r="4" fill="#2F3B4C" /><path d="M58 18v8" stroke="#5B6B80" strokeWidth="4" />
      <path d="M52 34v-6h12v6" fill="none" stroke="#2F3B4C" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="54" y="32" width="8" height="8" fill="#5B8DEF" />
      <rect x="54" y="49" width="34" height="6" rx="3" fill="#8795A8" /><circle cx="58" cy="52" r="1.6" fill="#DCE2EA" /><circle cx="71" cy="52" r="1.6" fill="#DCE2EA" /><circle cx="84" cy="52" r="1.6" fill="#DCE2EA" />
      <rect x="74" y="41" width="8" height="8" fill="#5B8DEF" />
    </>
  ),
  'computer-vision-engineer': (
    <>
      <rect x="8" y="18" width="32" height="28" rx="4" fill="#2F3B4C" /><rect x="14" y="14" width="10" height="5" rx="1.5" fill="#5B6B80" />
      <circle cx="26" cy="32" r="10.5" fill="#0E1420" stroke="#8795A8" strokeWidth="2" /><circle cx="26" cy="32" r="6" fill="#1F4E8C" /><circle cx="26" cy="32" r="2.5" fill="#0B1220" /><circle cx="23.5" cy="29" r="1.7" fill="#fff" fillOpacity=".8" />
      <circle cx="12.5" cy="22" r="1.3" fill="#EF4444" />
      <path d="M40 27l8-10M40 37l8 11" stroke="#A9B4C2" strokeWidth="1" strokeDasharray="2 2" />
      <rect x="49" y="12" width="40" height="40" rx="2" fill="#fff" stroke="#A9B4C2" strokeWidth=".8" />
      <path d="M49 45h40" stroke="#C7D0DC" /><path d="M56 42l2-9h6l3-6h10l4 6h3v9z" fill="#5B8DEF" /><circle cx="62" cy="43" r="3.3" fill="#18212D" /><circle cx="78" cy="43" r="3.3" fill="#18212D" />
      <rect x="53.5" y="23.5" width="32.5" height="25" fill="none" stroke="#1E9E5A" strokeWidth="1.6" /><rect x="53.5" y="18" width="14" height="5.5" fill="#1E9E5A" /><path d="M56 20.8h9" stroke="#fff" strokeWidth="1.3" />
    </>
  ),
}

/** A small drawing of the equipment a roadmap is about. Decoration only: the title says the same. */
export default function RoadmapArt({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 96 64" aria-hidden="true" className={clsx('shrink-0 rounded-lg brightness-90 light:brightness-100', className)}>
      <rect width="96" height="64" fill="#E3E8EF" />
      {ART[id] ?? ART['embedded-systems-engineer']}
    </svg>
  )
}
