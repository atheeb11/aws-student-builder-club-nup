"use client";

import {useEffect,useId,useState} from "react";
import {Maximize2,Minimize2,Printer,QrCode,UserRound} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import type {CommitteeAccount} from "@/types/enterprise";
import {officerCard,type Card} from "@/lib/cards";
import {ClubWordmark} from "../ClubWordmark";
import {MemberPass} from "./MemberPass";
import {human} from "./WorkspaceUI";
import s from "./card.module.css";

export function DigitalIdCard({member}:{member:CommitteeAccount}){
  return <CardWallet key={member.id+member.status} card={officerCard(member)}
    preview={member.status==="pending_activation"}
    inactive={member.status==="active"?undefined:human(member.status)}/>;
}

// Use the same 1582 × 994 artwork coordinates as the front and the print proof.
function ReverseArtwork(){
  const uid=useId();
  return <svg className={s.lines} viewBox="0 0 1582 994" aria-hidden="true">
    <defs>
      <linearGradient id={uid}>
        <stop stopColor="#143761" stopOpacity="0"/>
        <stop offset="1" stopColor="#4c9bde" stopOpacity=".58"/>
      </linearGradient>
    </defs>
    <g stroke={"url(#"+uid+")"} fill="none" strokeWidth="1.6">
      {Array.from({length:26},(_,i)=><path key={i} d={[
        "M",450+i*18,1010,"C",710+i*10,715+i*5,862+i*10,820+i*6,1010+i*11,504+i*11,
        "S",1480,150+i*19,1640,88+i*21
      ].join(" ")}/>)}
    </g>
    <path d="M718 994C1014 873 1394 731 1582 728V759C1382 766 1040 884 718 994Z" fill="#ff940b"/>
    <path d="M0 53H1582V198H0Z" fill="#000"/>
    <path d="M82 445H996" stroke="#c4d6e8" strokeWidth="3.5"/>
  </svg>;
}

function CardBack({card,link,id,large}:{card:Card;link:string|null;id:boolean;large:boolean}){
  // A pending officer has no issued link. The preview carries only a
  // clearly marked review message and never opens an active credential.
  const value=link??["REVIEW ONLY",card.name,card.number,"Pending activation"].join("\n");
  const label=link?(id?"Verifikasi anggota":"Member verification"):"Preview QR only";
  const code=<>
    <QRCodeSVG className={s.qr} value={value} size={400} level="M" marginSize={4}
      bgColor="#fff" fgColor="#00112b" aria-hidden="true"/>
    <span>{label}</span>
  </>;
  return <div className={s.frame}>
    <article className={s.face+" "+s.back} data-large={large} aria-label={id?"Belakang kartu":"Card back"}>
      <ReverseArtwork/>
      <div className={s.brand}><ClubWordmark/></div>
      <div className={s.signature}>{id?"Tanda tangan pemegang kartu":"Cardholder signature"}</div>
      <code className={s.backNumber} style={card.number.length>22?{fontSize:(80/card.number.length)+"cqw"}:undefined}>{card.number}</code>
      <p className={s.returnNote}>
        {id?"Jika ditemukan, harap kembalikan kartu ini ke":"If found, please return this card to the"}<br/>
        {id?"Student Builder Club di Nusa Putra University.":"Student Builder Club at Nusa Putra University."}
      </p>
      {link?<a className={s.qrArea} href={link} target="_blank" rel="noreferrer"
        aria-label={id?"Buka verifikasi anggota":"Open verification"}>{code}</a>
        :<div className={s.qrArea}>{code}</div>}
    </article>
  </div>;
}

export function CardWallet({card,inactive,id=false,preview=false}:{card:Card;inactive?:string;id?:boolean;preview?:boolean}){
  const [reverse,flip]=useState(false);
  const [large,enlarge]=useState(false);
  const [link,setLink]=useState("");
  const [attempt,retry]=useState(0);
  const {kind,number}=card;
  useEffect(()=>{
    if(inactive)return;
    const controller=new AbortController();
    async function issue(){
      const response=await fetch("/api/cards/issue",{method:"POST",cache:"no-store",signal:controller.signal,
        headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,number})});
      if(!response.ok)throw new Error();
      const {token}=await response.json();
      if(!/^[a-f0-9]{32}$/.test(token))throw new Error();
      if(!controller.signal.aborted)setLink(new URL("/verify#"+token,window.location.origin).href);
    }
    issue().catch(()=>{if(!controller.signal.aborted)setLink("error")});
    return ()=>controller.abort();
  },[kind,number,inactive,attempt]);

  const ready=!!link&&link!=="error"&&!inactive;
  const hasBack=ready||preview;
  const zoomLabel=large?(id?"Perkecil QR":"Shrink QR"):(id?"Perbesar QR":"Enlarge QR");
  return <div className="ws-card" data-enabled={ready}>
    <div className={s.sides} data-flip={hasBack&&reverse}>
      <MemberPass card={card} id={id} inactive={inactive}/>
      {hasBack&&<CardBack card={card} link={ready?link:null} id={id} large={large}/>}
    </div>
    {(!inactive||preview)&&<div className={"club-actions "+s.controls}>
      {link==="error"?<div role="alert" className="club-note">{id?"QR tidak tersedia. ":"QR unavailable. "}
        <button className="club-link" onClick={()=>{setLink("");retry(n=>n+1)}}>{id?"Coba lagi":"Try again"}</button></div>:<>
        <button className="club-btn" disabled={!hasBack} onClick={()=>{flip(!reverse);enlarge(false)}}>
          {reverse?<UserRound size={16}/>:<QrCode size={16}/>}
          {reverse?(id?"Lihat depan":"Show front"):preview?"Preview back":!link?(id?"Menyiapkan QR…":"Loading QR…"):(id?"Lihat QR":"Show QR")}
        </button>
        {reverse&&<button className="club-btn" onClick={()=>enlarge(!large)} aria-label={zoomLabel} title={zoomLabel}>
          {large?<Minimize2 size={16}/>:<Maximize2 size={16}/>}<span>{zoomLabel}</span>
        </button>}
        {!inactive&&<button className="club-btn dark" disabled={!ready} onClick={()=>window.print()}><Printer size={16}/>{id?"Cetak kartu":"Print card"}</button>}
      </>}
    </div>}
  </div>;
}
