import { Icon } from '../shared/Brand'

export function ServiceDrawing({ type, icons }) {
  if (type !== 'riding') return <div className="vp-service-drawing vp-service-icons" aria-hidden="true">{icons.map((icon, index) => <Icon key={icon} name={icon} size={index === 1 ? 100 : 76}/>)}</div>
  return <svg className="vp-service-drawing" viewBox="0 0 410 150" fill="none" aria-hidden="true">
    <path d="M8 134h394M32 143h43m18 0h27m191 0h58" stroke="currentColor" opacity=".2" strokeWidth="2" strokeLinecap="round"/>
    <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {/* Bicycle */}
      <circle cx="39" cy="105" r="24"/><circle cx="122" cy="105" r="24"/>
      <path d="m39 105 26-45 29 45H39l40-32h32l11 32M94 105 79 73l-7-19m-13 0h24m28 19-7-29h17l7 8"/>
      <circle cx="94" cy="105" r="5"/><path d="m94 105 7 9h7"/>
      {/* Motorbike */}
      <circle cx="186" cy="107" r="23"/><circle cx="268" cy="107" r="23"/>
      <path d="m186 107 23-38h31l-18 38h-36m36 0 27-28 19 28m-19-28-9-29h-13m-28 19-15-7h-17m16 18h-24m42-11 13-10h15"/>
      <path d="M209 72h27l-9 17h-28z" fill="currentColor" fillOpacity=".16"/>
      <path d="m240 50 16 6-11 8m-35 42h13"/>
      {/* Scooty */}
      <circle cx="321" cy="113" r="18"/><circle cx="385" cy="113" r="18"/>
      <path d="M302 107c0-21 13-31 29-26l8 22h22l8-40-10-16h-12m21 16h17l-10 9 10 41m-65-32 4-11h21m-32 29h17m9 4-2 10h25l12-17"/>
      <path d="M306 97c4-15 13-20 25-16l8 22h-33z" fill="currentColor" fillOpacity=".16"/>
      <path d="m360 47-2-15h-8m8 0h6"/>
    </g>
    <g fill="currentColor" opacity=".45"><circle cx="154" cy="34" r="3"/><circle cx="290" cy="53" r="2"/><path d="M26 37h12m-6-6v12" stroke="currentColor" strokeWidth="2"/></g>
  </svg>
}
