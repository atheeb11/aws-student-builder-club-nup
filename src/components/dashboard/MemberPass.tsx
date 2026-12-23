import {useId} from "react";
import {ClubWordmark} from "../ClubWordmark";
import type {Card} from "@/lib/cards";
import {Portrait} from "./Portrait";
import s from "./card.module.css";

export function Lines({sweep=true}:{sweep?:boolean}) {
  const id=useId();
  return <svg className={s.lines} viewBox="0 0 1582 994" aria-hidden="true">
    <defs>
      <linearGradient id={id}><stop stopColor="#1258a8" stopOpacity="0"/><stop offset="1" stopColor="#47a2ff" stopOpacity=".55"/></linearGradient>
      <linearGradient id={id+"a"}><stop stopColor="#ff8114"/><stop offset=".55" stopColor="#ffa20c"/><stop offset="1" stopColor="#ff8015"/></linearGradient>
    </defs>
    <g fill="none" stroke={"url(#"+id+")"} strokeWidth="1.7">
      {Array.from({length:29},(_,i)=><path key={i} d={['M',720,570+4*i,'C',1190,280+5*i,950+10*i,30+16*i,1640,-253+18*i].join(' ')}/>)}
    </g>
    {sweep && <path fill={"url(#"+id+"a)"} d="M585 772C814 553 1283 316 1582 339L1582 361C1328 347 897 552 591 772Z"/>}
  </svg>;
}

function Chip(){
  const id=useId();
  return <svg aria-hidden="true" className={s.chip} viewBox="0 0 170 134">
    <defs>
      <linearGradient id={id} x1="0" y1="1" x2="1" y2=".12">
        {['#ffde94','#a97940','#ffe6ad','#c59650','#fff0c0','#d1a164','#ffe5ae'].map((color,i)=><stop key={color} offset={i/6} stopColor={color}/>)}
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="166" height="130" rx="19" fill={"url(#"+id+")"} stroke="#ffe7b8" strokeWidth="2"/>
    <path d="M48 2 74 26V40M122 2 96 26V40M2 43H40L51 54M168 43H130L119 54M2 68H51M119 68H168M2 93H40L51 82M168 93H130L119 82M48 132 74 106V96M122 132 96 106V96M65 40H105Q119 40 119 54V82Q119 96 105 96H65Q51 96 51 82V54Q51 40 65 40Z" stroke="#6d482e" strokeWidth="2.4" fill="none"/>
  </svg>;
}

function Seal({name}:{name:string}){
  const words=name.trim().split(/\s+/);
  const letters=[words[0],...(words.length>1?[words.at(-1)!]:[])].map(w=>Array.from(w)[0]).join("").toUpperCase();
  return <div className={s.seal} aria-hidden="true">
    <svg viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="99" fill="#031934" stroke="#ddab64" strokeWidth=".7"/>
      <g fill="none" stroke="#7eb3ed" strokeWidth=".5" opacity=".7">
        {Array.from({length:45},(_,i)=><ellipse key={i} cx="100" cy="100" rx="71" ry="95" transform={"rotate("+i*4+" 100 100)"}/>)}
      </g>
      <circle cx="100" cy="100" r="68" fill="#0b2a51" stroke="#ffd892" strokeWidth="1"/>
      <path d="M56 119 Q99 144 145 118 Q107 158 56 119M132 116Q145 111 149 115Q149 122 141 128L145 118Z" fill="#ff9900"/>
    </svg>
    <span>{letters}</span>
  </div>;
}

export function MemberPass({card, inactive, id=false}:{card:Card;inactive?:string;id?:boolean}) {
  const officer=card.kind==="committee";
  const length=card.name.length;
  const size=length>80?2.9:length>60?3.35:length>42?4.1:length>30?4.7:length>16?5.4:6.43;
  const receipt=!!inactive&&!officer;
  const title=officer ? inactive || card.title : receipt
    ? (id?"Bukti pendaftaran":"Registration receipt") : id?"Anggota Klub":card.title;
  return <div className={s.frame}>
    <article className={s.face}>
      <Lines/>
      {card.portrait?<div className={s.portrait}><Portrait src={card.portrait}/></div>:<Seal name={card.name}/>}
      <div className={s.brand}><ClubWordmark/></div>
      <div className={s.person}>
        <strong style={{fontSize:size+"cqw"}}>{card.name}</strong>
        <span data-wide={title.length>15}>{title}</span>
        <div data-wide={card.team.length>23}>{officer ? card.team : inactive || (id?"Keanggotaan Mahasiswa":card.team)}</div>
      </div>
      <div className={s.details} data-student={!officer}>
        <div><span>{officer?"Committee ID":receipt?(id?"Nomor pendaftaran":"Registration"):(id?"ID anggota":"Member ID")}</span>
          <code style={card.number.length>22?{fontSize:(62/card.number.length)+"cqw"}:undefined}>{card.number}</code></div>
        <div><span>{officer?"Term":"Status"}</span>
          <b>{officer?"2026–27":inactive?(id?"Nonaktif":"Inactive"):id?"Aktif":"Active"}</b></div>
        {!inactive&&<Chip/>}
      </div>
    </article>
  </div>;
}
