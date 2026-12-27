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
  'packing-conveyor': (
    <>
      <rect x="6" y="40" width="70" height="9" rx="4.5" fill="#2F3B4C" />{at(5, 11, 15).map((cx) => <circle key={cx} cx={cx} cy="44.5" r="2.6" fill="#94A3B8" />)}
      <path d="M14 49v9M68 49v9" stroke="#64748B" strokeWidth="3" />
      {at(3, 10, 19).map((x) => <g key={x}><rect x={x} y="27" width="13" height="13" rx="1" fill="#D9A066" stroke="#A16C36" strokeWidth=".8" /><path d={`M${x + 6.5} 27v5`} stroke="#A16C36" strokeWidth="1.6" /></g>)}
      <path d="M71 40V22" stroke="#5B6B80" strokeWidth="2" /><rect x="67.500" y="16" width="7" height="8" rx="1.200" fill="#F2C230" /><path d="M71 24v14" stroke="#EF4444" strokeWidth="1" strokeDasharray="2 1.500" />
      <rect x="79" y="22" width="11" height="24" rx="2" fill="#18212D" />{['#EF4444', '#FACC15', '#22C55E'].map((fill, i) => <circle key={fill} cx="84.500" cy={27 + i * 7} r="2.600" fill={fill} />)}<path d="M84.500 46v12" stroke="#5B6B80" strokeWidth="2.500" />
      <rect x="10" y="8" width="30" height="11" rx="1.500" fill="#fff" stroke="#A9B4C2" strokeWidth=".8" /><path d="M14 13.500h12M30 13.500h6" stroke="#FF7A1A" strokeWidth="2.200" />
    </>
  ),
  'two-pump-tank': (
    <>
      <path d="M40 10h22v40H40z" fill="#fff" stroke="#8795A8" strokeWidth="1.500" /><path d="M41 26c4-2 7 2 10 0s6-2 10 0v23H41z" fill="#5BA7E6" />
      <path d="M62 18h9M62 34h9" stroke="#64748B" strokeWidth="1.200" strokeDasharray="2 1.500" /><rect x="71" y="12" width="17" height="28" rx="2" fill="#18212D" /><rect x="74" y="15" width="11" height="22" fill="#0B1712" /><rect x="74" y="22" width="11" height="15" fill="#22C55E" />
      {[16, 40].map((y) => <g key={y}><circle cx="17" cy={y + 6} r="7.500" fill="#3E7CB8" stroke="#1D4E89" strokeWidth="1" /><circle cx="17" cy={y + 6} r="2.500" fill="#DCE2EA" /><rect x="9" y={y + 13} width="16" height="3" fill="#64748B" /></g>)}
      <path d="M24.500 19h8v-3h8M24.500 43h8V16" fill="none" stroke="#8795A8" strokeWidth="3" /><path d="M36 50h30v4H36z" fill="#64748B" />
    </>
  ),
  'filling-station': (
    <>
      <path d="M38 6h20v12l-5 5h-10l-5-5z" fill="#C7D0DC" stroke="#8795A8" strokeWidth="1" /><path d="M39.500 11h17v6.500l-4.200 4h-8.600l-4.200-4z" fill="#5BA7E6" />
      <rect x="43" y="23" width="10" height="5" rx="1" fill="#FF7A1A" /><path d="M48 28v7" stroke="#5BA7E6" strokeWidth="2" />
      <rect x="6" y="49" width="84" height="8" rx="4" fill="#2F3B4C" />{at(6, 12, 14.400).map((cx) => <circle key={cx} cx={cx} cy="53" r="2.300" fill="#94A3B8" />)}
      {[[14, 0], [42, 7], [70, 11]].map(([x, h]) => <g key={x}><path d={`M${x + 4} 32h4v4l3 3v10H${x + 1}V39l3-3z`} fill="#fff" stroke="#5B6B80" strokeWidth=".9" />{h > 0 && <rect x={x + 1.600} y={48.500 - Math.min(h, 9)} width="8.800" height={Math.min(h, 9)} fill="#5BA7E6" />}</g>)}
      <rect x="74" y="29.500" width="4" height="3" rx=".6" fill="#DC2626" /><rect x="66" y="8" width="22" height="15" rx="1.500" fill="#18212D" /><path d="M69 19v-4M73 19v-7M77 19v-5M81 19v-8M85 19v-3" stroke="#4ADE80" strokeWidth="2" />
      <rect x="24" y="36" width="6" height="5" rx="1" fill="#F2C230" /><path d="M30 38.500h9" stroke="#EF4444" strokeWidth=".9" strokeDasharray="2 1.500" /><path d="M27 41v8" stroke="#5B6B80" strokeWidth="1.600" />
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
  'electrical-maintenance-engineer': (
    <>
      <rect x="8" y="7" width="38" height="50" rx="2" fill="#C7D0DC" stroke="#94A3B8" strokeWidth=".8" /><rect x="12" y="11" width="30" height="42" rx="1" fill="#F6F8FA" stroke="#A9B4C2" strokeWidth=".6" />
      {[16, 24, 32].map((x) => <g key={x}><rect x={x} y="15" width="6" height="12" rx=".8" fill="#5B6B80" /><rect x={x + 1.8} y="18" width="2.4" height="5" rx=".6" fill="#F2C230" /></g>)}
      <path d="M19 27v5M27 27v5M35 27v5" stroke="#DC2626" strokeWidth="1.2" /><rect x="16" y="32" width="22" height="10" rx="1" fill="#2F3B4C" /><circle cx="20" cy="48" r="2" fill="#22C55E" /><circle cx="27" cy="48" r="2" fill="#EF4444" /><circle cx="34" cy="48" r="2" fill="#F2C230" />
      <path d="M57 15c-4 5-4 14 3 18M81 15c4 5 4 14-3 18" fill="none" stroke="#DC2626" strokeWidth="3.4" strokeLinecap="round" /><rect x="59" y="28" width="20" height="29" rx="3" fill="#F2C230" /><rect x="62" y="32" width="14" height="8" rx="1" fill="#18212D" /><path d="M65 38v-4M68 38v-4h3v4h-3M73.500 38v-4" fill="none" stroke="#4ADE80" strokeWidth="1" /><circle cx="69" cy="48.500" r="4.500" fill="#2F3B4C" /><path d="M69 48.500l2-3" stroke="#fff" strokeWidth="1.200" />
    </>
  ),
  'motor-health-check': (
    <>
      <rect x="10" y="22" width="34" height="24" rx="4" fill="#3E7CB8" /><path d="M14 27.500h26M14 32h26M14 36.500h26M14 41h26" stroke="#1D4E89" strokeWidth="1.300" /><rect x="18" y="16" width="14" height="7" rx="1" fill="#1D4E89" /><rect x="44" y="31" width="8" height="5" fill="#C7D0DC" stroke="#8795A8" strokeWidth=".5" /><path d="M13 46h7v5h-9zM34 46h7l2 5h-9z" fill="#1D4E89" /><path d="M7 52.500h42" stroke="#64748B" strokeWidth="3" />
      <rect x="59" y="8" width="28" height="48" rx="2" fill="#fff" stroke="#A9B4C2" strokeWidth=".8" /><rect x="67" y="5" width="12" height="6" rx="1.500" fill="#5B6B80" />
      {[19, 29, 39].map((y, i) => <g key={y}><path d={`M64 ${y}l2 2.200 3.500-4.500`} fill="none" stroke={i === 2 ? '#FF7A1A' : '#1E9E5A'} strokeWidth="1.800" /><path d={`M73 ${y}h10`} stroke="#8C9AAD" strokeWidth="1.600" /></g>)}<path d="M64 49h19" stroke="#FF7A1A" strokeWidth="2.400" />
    </>
  ),
  'power-factor-panel': (
    <>
      {[10, 26, 42].map((x, i) => <g key={x}><rect x={x} y="28" width="12" height="26" rx="2" fill={i === 2 ? '#A9B4C2' : '#D9DEE6'} stroke="#8795A8" strokeWidth=".8" /><path d={`M${x + 3} 28v-5M${x + 6} 28v-5M${x + 9} 28v-5`} stroke="#5B6B80" strokeWidth="1.300" /><circle cx={x + 6} cy="40" r="2.200" fill={i === 2 ? '#64748B' : '#22C55E'} /></g>)}
      <path d="M8 13h50M8 17h50M8 21h50" stroke="#C2703D" strokeWidth="1.800" /><rect x="62" y="12" width="27" height="40" rx="2.500" fill="#1C2736" /><path d="M66 32a9.500 9.500 0 0 1 19 0" fill="none" stroke="#C7D0DC" strokeWidth="1.600" /><path d="M75.500 32l4-7" stroke="#FF7A1A" strokeWidth="1.800" /><path d="M67 40h5v6h-5zM74.700 46h1.400M83.500 43.200h-5V40h5v6h-5" fill="none" stroke="#4ADE80" strokeWidth="1.300" />
    </>
  ),
  'mains-generator-changeover': (
    <>
      <path d="M12 54L20 10l8 44M14.500 41h11M16.500 30h7M10 18h20M12 24h16" fill="none" stroke="#5B6B80" strokeWidth="1.600" /><path d="M10 18v3M30 18v3" stroke="#C2703D" strokeWidth="2" />
      <path d="M30 19h10v9M60 19H50v9M45 41v9" fill="none" stroke="#DC2626" strokeWidth="1.800" /><circle cx="40" cy="29" r="2" fill="#18212D" /><circle cx="50" cy="29" r="2" fill="#18212D" /><circle cx="45" cy="41" r="2" fill="#18212D" /><path d="M45 41l5-11" stroke="#18212D" strokeWidth="2" /><path d="M38 50h14v6H38z" fill="#F2C230" stroke="#A16207" strokeWidth=".6" />
      <rect x="59" y="22" width="30" height="22" rx="2" fill="#1E9E5A" /><rect x="62" y="26" width="9" height="13" rx="1" fill="#14683F" /><path d="M75 27v11M79 27v11M83 27v11" stroke="#14683F" strokeWidth="1.800" /><path d="M82 22v-9h4" fill="none" stroke="#5B6B80" strokeWidth="2.400" /><rect x="57" y="44" width="34" height="4" fill="#2F3B4C" /><circle cx="64" cy="51" r="3.500" fill="#18212D" /><circle cx="84" cy="51" r="3.500" fill="#18212D" />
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
  // Projects
  'button-light': (
    <>
      <rect x="8" y="16" width="52" height="32" rx="3" fill="#0B6E78" /><rect x="24" y="22" width="18" height="18" rx="1.5" fill="#18212D" />
      {at(5, 25, 3.4).map((x) => <path key={x} d={`M${x + 1} 19v3M${x + 1} 40v3`} stroke="#C7D0DC" strokeWidth="1.3" />)}
      <rect x="47" y="27" width="9" height="9" rx="1.5" fill="#C7D0DC" /><circle cx="51.5" cy="31.5" r="2.8" fill="#2563EB" />
      <path d="M60 24h11v-1M60 40h15V34" fill="none" stroke="#18212D" strokeWidth="1.3" /><path d="M66 30v-7a7 7 0 0 1 14 0v7z" fill="#EF4444" /><path d="M64 30h18v3H64z" fill="#B91C1C" />
      <path d="M73 11V7M84 15l3-3M62 15l-3-3" stroke="#FF7A1A" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  'serial-logger': (
    <>
      <rect x="8" y="22" width="26" height="22" rx="2" fill="#0B6E78" /><rect x="14" y="27" width="14" height="12" rx="1" fill="#18212D" />
      <path d="M34 33h12" stroke="#FF7A1A" strokeWidth="2" strokeDasharray="3 2" />
      <rect x="46" y="10" width="42" height="34" rx="2.5" fill="#18212D" /><rect x="49" y="13" width="36" height="28" fill="#0B1712" />
      <path d="M52 18h22M52 23h26M52 28h18M52 33h24" stroke="#4ADE80" strokeWidth="1.6" /><path d="M52 37.5h4" stroke="#fff" strokeWidth="1.6" /><path d="M62 44h10l2 7H60z" fill="#8795A8" />
    </>
  ),
  'rtos-node': (
    <>
      {[['#5B8DEF', 14, [[14, 16], [54, 10]]], ['#1E9E5A', 28, [[32, 12], [66, 14]]], ['#FF7A1A', 42, [[46, 6], [82, 6]]]].map(([color, y, bars]) => (
        <g key={String(color)}><path d={`M12 ${Number(y) + 4}h76`} stroke="#A9B4C2" strokeWidth=".8" />{(bars as number[][]).map(([x, w]) => <rect key={x} x={x} y={Number(y)} width={w} height="8" rx="1.5" fill={String(color)} />)}</g>
      ))}
      <path d="M12 9v46h76" fill="none" stroke="#5B6B80" strokeWidth="1.3" />
    </>
  ),
  'room-monitor': (
    <>
      <path d="M8 28L30 10l22 18v26H8z" fill="#fff" stroke="#8CA0B8" /><path d="M5 30L30 9l25 21" fill="none" stroke="#5B6B80" strokeWidth="2.4" />
      <path d="M27 30a3 3 0 0 1 6 0v10a5 5 0 1 1-6 0z" fill="#fff" stroke="#5B6B80" /><circle cx="30" cy="44" r="3.2" fill="#EF4444" /><path d="M30 44V33" stroke="#EF4444" strokeWidth="2" />
      <rect x="64" y="14" width="22" height="38" rx="3" fill="#18212D" /><rect x="66.5" y="18" width="17" height="28" fill="#0F6CBD" /><path d="M69 40l4-7 3 4 5-11" fill="none" stroke="#fff" strokeWidth="1.5" />
    </>
  ),
  'smart-tank': (
    <>
      <rect x="12" y="14" width="32" height="38" rx="3" fill="#fff" stroke="#8CA0B8" strokeWidth="1.2" /><path d="M13 30q8-4 15 0t15 0v19a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#5B8DEF" />
      <rect x="22" y="9" width="12" height="6" rx="1" fill="#18212D" /><path d="M25 19v6M31 19v6" stroke="#FF7A1A" strokeWidth="1.3" strokeDasharray="2 1.5" />
      <circle cx="66" cy="43" r="8" fill="#1E9E5A" /><rect x="70" y="35" width="13" height="8" fill="#1E9E5A" /><circle cx="66" cy="43" r="3" fill="#E3E8EF" /><path d="M44 47h14" stroke="#5B6B80" strokeWidth="3" />
      <path d="M58 21a12 12 0 0 1 17 0M62 25a6 6 0 0 1 9 0" fill="none" stroke="#FF7A1A" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  'secure-node': (
    <>
      <rect x="10" y="20" width="34" height="26" rx="2.5" fill="#18212D" /><rect x="15" y="25" width="16" height="16" rx="1" fill="#C7D0DC" /><path d="M35 26h5v4h-5v4h5v4h-5" fill="none" stroke="#E3A83B" strokeWidth="1.3" />
      <path d="M44 33h14" stroke="#1E9E5A" strokeWidth="2" strokeDasharray="3 2" /><path d="M65 30v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#5B6B80" strokeWidth="3" /><rect x="60" y="29" width="24" height="20" rx="3" fill="#F2C230" />
      <circle cx="72" cy="37" r="2.6" fill="#18212D" /><path d="M72 38v5" stroke="#18212D" strokeWidth="2" />
    </>
  ),
  'bench-supply': (
    <>
      <rect x="14" y="12" width="68" height="40" rx="3" fill="#D3DAE3" stroke="#A9B4C2" /><rect x="20" y="18" width="34" height="16" rx="1.5" fill="#0B1712" />
      <path d="M29 21v5h5v5h-6M27 21h7M38 21h6v10h-6zM48 21h3M48 31h3" fill="none" stroke="#4ADE80" strokeWidth="1.6" /><circle cx="36" cy="31" r=".9" fill="#4ADE80" />
      <circle cx="68" cy="26" r="7.5" fill="#5B6B80" /><path d="M68 26l4-5" stroke="#fff" strokeWidth="1.8" /><circle cx="28" cy="43" r="3.5" fill="#DC2626" /><circle cx="42" cy="43" r="3.5" fill="#18212D" /><circle cx="68" cy="43" r="2" fill="#22C55E" />
    </>
  ),
  'temperature-alarm': (
    <>
      <path d="M14 14a4 4 0 0 1 8 0v22a7 7 0 1 1-8 0z" fill="#fff" stroke="#5B6B80" /><circle cx="18" cy="42" r="4.5" fill="#EF4444" /><path d="M18 42V24" stroke="#EF4444" strokeWidth="2.6" />
      <path d="M36 16v32l28-16z" fill="#fff" stroke="#18212D" strokeWidth="1.6" /><path d="M22 24h14M28 40h8M64 32h9" stroke="#18212D" strokeWidth="1.4" /><path d="M39 24h5M41.5 21.5v5M39 40h5" stroke="#18212D" strokeWidth="1.2" />
      <circle cx="79" cy="32" r="6" fill="#EF4444" /><path d="M79 21v-4M87 25l3-3M87 39l3 3M79 43v4" stroke="#FF7A1A" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  'electronic-load': (
    <>
      <path d="M12 12v40h42" fill="none" stroke="#5B6B80" strokeWidth="1.4" /><path d="M12 46c4 0 5-22 9-22h31" fill="none" stroke="#FF7A1A" strokeWidth="2" /><path d="M21 21h31" stroke="#5B6B80" strokeDasharray="2 2" />
      {at(6, 63, 4.2).map((x) => <rect key={x} x={x} y="10" width="2.4" height="16" fill="#8795A8" />)}
      <rect x="62" y="24" width="26" height="4" fill="#5B6B80" /><rect x="66" y="28" width="18" height="14" rx="1" fill="#18212D" /><path d="M70 42v11M75 42v11M80 42v11" stroke="#A9B4C2" strokeWidth="1.8" />
    </>
  ),
  'usb-c-supply': (
    <>
      <rect x="20" y="14" width="60" height="36" rx="3" fill="#14683F" /><rect x="10" y="24" width="18" height="16" rx="4" fill="#C7D0DC" stroke="#8795A8" /><rect x="10" y="29" width="5" height="6" rx="2" fill="#18212D" />
      <path d="M28 28h14M28 36h14M56 32h14" stroke="#5FBF8A" strokeWidth="2.2" /><rect x="43" y="25" width="13" height="14" rx="1" fill="#18212D" /><rect x="34" y="42" width="8" height="4" fill="#C9A26B" /><rect x="50" y="42" width="8" height="4" fill="#C9A26B" />
      {at(5, 19, 6.5).map((y) => <circle key={y} cx="74" cy={y} r="2" fill="#E3A83B" />)}
    </>
  ),
  'sensor-board': (
    <>
      <rect x="10" y="16" width="76" height="32" rx="3" fill="#14683F" /><rect x="28" y="22" width="22" height="20" rx="1" fill="#18212D" />
      {at(6, 30, 3.6).map((x) => <path key={x} d={`M${x} 19v3M${x} 42v3`} stroke="#C7D0DC" strokeWidth="1.3" />)}
      <path d="M50 28h20M50 34h20" stroke="#5FBF8A" strokeWidth="1.4" /><path d="M66 20v24" stroke="#E3E8EF" strokeWidth="1.6" /><rect x="71" y="26" width="10" height="10" rx="1" fill="#DCE2EA" stroke="#8795A8" /><circle cx="78" cy="29" r="1" fill="#18212D" />
      {at(5, 21, 5.5).map((y) => <circle key={y} cx="16" cy={y} r="1.7" fill="#E3A83B" />)}
    </>
  ),
  'esp32-board': (
    <>
      {[['#14683F', 40], ['#C98A2B', 34], ['#E3A83B', 28]].map(([fill, y]) => <path key={fill} d={`M8 ${Number(y) + 8}l20-8h60l-20 8z`} fill={String(fill)} />)}
      <path d="M8 30l20-12h60L68 30z" fill="#1B7F4D" /><path d="M54 27l9-6h15l-9 6z" fill="#C7D0DC" /><path d="M71 19l3-2h12l-3 2z" fill="#18212D" /><path d="M24 27l5-3h9l-5 3z" fill="#5B6B80" /><path d="M39 27l3-2h6l-3 2z" fill="#18212D" />
      <path d="M72 13a8 8 0 0 1 11 0M75 16a4 4 0 0 1 5 0" fill="none" stroke="#FF7A1A" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  alu: (
    <>
      <path d="M22 12h20l6 9 6-9h20L64 46H32z" fill="#5B8DEF" stroke="#1F4E8C" strokeWidth="1.5" /><path d="M32 5v7M64 5v7M48 46v11M12 32h16" stroke="#18212D" strokeWidth="1.8" />
      <path d="M33 26h8M37 22v8M55 26h8M44 37h8M44 40.5h8" stroke="#fff" strokeWidth="1.8" /><circle cx="78" cy="32" r="3" fill="#1E9E5A" /><circle cx="86" cy="32" r="3" fill="#FF7A1A" /><path d="M69 32h6" stroke="#18212D" strokeWidth="1.3" />
    </>
  ),
  'uart-core': (
    <>
      <rect x="8" y="10" width="22" height="16" rx="2" fill="#18212D" /><rect x="66" y="10" width="22" height="16" rx="2" fill="#18212D" /><path d="M30 18h33M59 14.5l4.5 3.5-4.5 3.5" fill="none" stroke="#FF7A1A" strokeWidth="1.8" />
      <path d="M13 18h12M71 18h12" stroke="#8FD0FF" strokeWidth="2" /><path d="M8 38h9v14h8V38h7v14h14V38h14v14h7V38h21" fill="none" stroke="#0F6CBD" strokeWidth="2" />
    </>
  ),
  'async-fifo': (
    <>
      <rect x="26" y="20" width="44" height="22" rx="2" fill="#fff" stroke="#5B6B80" strokeWidth="1.4" />{at(4, 28.5, 10).map((x, i) => <rect key={x} x={x} y="23" width="8" height="16" rx="1" fill={i < 3 ? '#5B8DEF' : '#DCE2EA'} />)}
      <path d="M8 31h15M19 28l4 3-4 3M73 31h15M84 28l4 3-4 3" fill="none" stroke="#FF7A1A" strokeWidth="1.8" /><path d="M48 8v6M48 48v8" stroke="#8795A8" strokeWidth="1.4" strokeDasharray="2 2" />
      <path d="M10 55h4v-6h4v6h4v-6h4v6h4v-6h4v6h4" fill="none" stroke="#1E9E5A" strokeWidth="1.5" /><path d="M56 55h6v-6h7v6h7v-6h7v6h4" fill="none" stroke="#DC2626" strokeWidth="1.5" />
    </>
  ),
  'line-follower': (
    <>
      <path d="M4 52C30 54 26 18 50 18s22 26 42 20" fill="none" stroke="#18212D" strokeWidth="4" />
      <g transform="rotate(-8 48 20)"><rect x="34" y="10" width="28" height="18" rx="3" fill="#0B6E78" /><rect x="37" y="6" width="10" height="4" rx="1" fill="#2F3B4C" /><rect x="37" y="28" width="10" height="4" rx="1" fill="#2F3B4C" /><rect x="42" y="14" width="11" height="10" rx="1" fill="#18212D" />{at(4, 12.5, 4.3).map((y) => <circle key={y} cx="59" cy={y} r="1.3" fill="#EF4444" />)}</g>
    </>
  ),
  'go-to-goal': (
    <>
      <path d="M10 20h76M10 32h76M10 44h76M24 8v48M40 8v48M56 8v48M72 8v48" stroke="#C7D0DC" strokeWidth=".8" /><path d="M20 47c14 0 14-26 48-29" fill="none" stroke="#FF7A1A" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="19" cy="47" r="7" fill="#5B8DEF" /><path d="M16 50l7-3-7-3z" fill="#fff" /><circle cx="74" cy="17" r="7" fill="none" stroke="#1E9E5A" strokeWidth="2" /><circle cx="74" cy="17" r="2.6" fill="#1E9E5A" />
    </>
  ),
  'patrol-robot': (
    <>
      <path d="M10 10h76v44H10zM44 10v16M60 54V36h26" fill="#fff" stroke="#5B6B80" strokeWidth="2.4" /><path d="M22 20v24h26V34h26V20H52" fill="none" stroke="#FF7A1A" strokeWidth="1.6" strokeDasharray="3 2.5" />
      {[[22, 20], [48, 44], [74, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#1E9E5A" />)}<circle cx="22" cy="36" r="5.5" fill="#5B8DEF" /><circle cx="22" cy="36" r="2" fill="#18212D" />
    </>
  ),
  'measure-parts': (
    <>
      <rect x="10" y="10" width="76" height="44" rx="2" fill="#fff" stroke="#A9B4C2" /><rect x="16" y="16" width="22" height="14" rx="1.5" fill="#5B8DEF" /><path d="M58 20l10 5v11l-10 5-10-5V25z" fill="#8795A8" /><circle cx="58" cy="30.5" r="4.5" fill="#fff" />
      <path d="M48 47h20M48 44.5v5M68 44.5v5M76 20v21M73.5 20h5M73.5 41h5" stroke="#FF7A1A" strokeWidth="1.5" />
    </>
  ),
  'defect-check': (
    <>
      {[[14, 12], [38, 12], [62, 12], [14, 34], [38, 34], [62, 34]].map(([x, y], i) => <g key={`${x}${y}`}><rect x={x} y={y} width="20" height="18" rx="2" fill="#8795A8" stroke={i === 4 ? '#DC2626' : '#1E9E5A'} strokeWidth="2" />{i === 4 && <path d="M43 38l4 4-2 3 6 4" fill="none" stroke="#18212D" strokeWidth="1.5" />}</g>)}
    </>
  ),
  'object-counter': (
    <>
      <path d="M8 44h80v6H8z" fill="#5B6B80" />{at(8, 13, 10).map((x) => <circle key={x} cx={x} cy="47" r="1.8" fill="#C7D0DC" />)}<path d="M52 8v36" stroke="#FF7A1A" strokeWidth="1.8" strokeDasharray="3 2" />
      {[14, 32, 60].map((x) => <g key={x}><rect x={x} y="31" width="13" height="13" fill="#C9A26B" /><rect x={x - 1.5} y="29" width="16" height="15" fill="none" stroke="#1E9E5A" strokeWidth="1.3" /></g>)}
      <rect x="66" y="9" width="20" height="13" rx="2" fill="#18212D" /><path d="M71 12h4v7h-4M71 15.5h4M79 12h3v7" fill="none" stroke="#4ADE80" strokeWidth="1.3" />
    </>
  ),
}

/** A small drawing of the equipment a roadmap or project is about. Decoration only: the title says the same. */
export default function RoadmapArt({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 96 64" aria-hidden="true" className={clsx('shrink-0 rounded-lg brightness-90 light:brightness-100', className)}>
      <rect width="96" height="64" fill="#E3E8EF" />
      {ART[id === 'motor-starter' ? 'lab' : id] ?? ART['embedded-systems-engineer']}
    </svg>
  )
}
