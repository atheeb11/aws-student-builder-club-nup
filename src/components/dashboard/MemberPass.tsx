import {ClubBrand} from "./PortalUI";

// Contour lines and two ridges, drawn as one scalable print illustration.
function Ridge(){
  return <svg viewBox="0 0 540 322" className="club-ridge" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <circle cx="429" cy="105" r="41" fill="#f9a637"/>
    <g fill="none" stroke="#a2bdd7" strokeWidth=".7" opacity=".23">
      {[55,72,90,109,130,154,180].map(r=><circle key={r} cx="429" cy="105" r={r}/>)}
    </g>
    <path fill="#305273" d="M102 232 215 190 254 162 295 154 349 119 365 124 398 99 410 106 426 106 447 125 465 131 511 162 540 155V322H102Z"/>
    <path fill="#183956" d="M398 99 410 106 426 106 447 125 465 131 511 162 540 155V290H378L396 153 383 145 410 131 394 119 402 112Z"/>
    <path fill="#12304e" d="M33 277 265 197 310 204 344 172 362 170 377 157 398 166 439 137 456 134 481 104 493 104 527 79 540 82V322H33Z"/>
    {Array.from({length:26},(_,i)=>
      <path key={i} d={`M 115 ${256+6*i} C 231 ${257+5*i} 297 ${180+10*i} 373 ${190+6*i} S 480 ${109+i*9} 555 ${94+i*10}`} stroke="#6fa0b5" strokeOpacity=".48" strokeWidth=".8" fill="none"/>)}
    <path d="M0 160 C125 173 188 304 371 241 S486 236 540 225V322H0Z" fill="#102940"/>
    {Array.from({length:16},(_,i)=>
      <path key={i} d={`M110 ${215+7*i} Q 267 ${283+8*i} 390 ${247+9*i} T 570 ${238+6*i}`} stroke="#6892a6" strokeWidth=".8" opacity=".4" fill="none"/>)}
  </svg>;
}

export function MemberPass({name,registration,caption,numberLabel}:{name:string;registration:string;caption:string;numberLabel:string}){
  return <article className="club-pass">
    <Ridge/>
    <div className="club-pass-text">
      <div className="club-pass-brand"><ClubBrand/></div>
      <div>
        <p>{caption}</p>
        <strong data-long={name.length>42}>{name}</strong>
      </div>
      <div><p>{numberLabel}</p><code>{registration}</code></div>
    </div>
  </article>;
}
