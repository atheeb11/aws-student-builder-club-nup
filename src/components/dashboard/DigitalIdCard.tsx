"use client";

import {useEffect,useState} from "react";
import {ArrowUpRight,Printer,QrCode,UserRound} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import type {CommitteeAccount} from "@/types/enterprise";
import {officerCard,type Card} from "@/lib/cards";
import {MemberPass,Lines} from "./MemberPass";
import {human} from "./WorkspaceUI";
import s from "./card.module.css";

export function DigitalIdCard({member}:{member:CommitteeAccount}){
  return <CardWallet key={member.id+member.status} card={officerCard(member)}
    inactive={member.status==="active"?undefined:human(member.status)}/>;
}

export function CardWallet({card,inactive,id=false}:{card:Card;inactive?:string;id?:boolean}){
  const [reverse,flip]=useState(false);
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
  return <div className="ws-card" data-enabled={ready}>
    <div className={s.sides} data-flip={ready&&reverse}>
      <MemberPass card={card} id={id} inactive={inactive}/>
      {ready&&<div className={s.frame}><div className={s.face}>
        <Lines sweep={false}/>
        <QRCodeSVG className={s.qr} title={id?"Verifikasi kartu":"Verify club ID"} value={link}
          marginSize={4} level="M" size={400} style={{height:"auto"}} bgColor="#fff" fgColor="#00152f"/>
        <div className={s.reverseText}>
          <span>{id?"Kartu digital":"Digital ID"}</span>
          <strong>{id?"Pindai untuk verifikasi":"Scan to verify"}</strong>
          <p>{id?"Lihat kartu dan status keanggotaan terkini.":"View this card and check its current activation status."}</p>
          <a href={link} target="_blank" rel="noreferrer">{id?"Buka verifikasi":"Open verification"}<ArrowUpRight/></a>
        </div>
      </div></div>}
    </div>
    {!inactive&&<div className="club-actions">
      {link==="error"?<div role="alert" className="club-note">{id?"QR tidak tersedia. ":"QR unavailable. "}
        <button className="club-link" onClick={()=>{setLink("");retry(n=>n+1)}}>{id?"Coba lagi":"Try again"}</button></div>:<>
        <button className="club-btn" disabled={!ready} onClick={()=>flip(!reverse)}>{reverse?<UserRound size={16}/>:<QrCode size={16}/>}
          {!link?(id?"Menyiapkan QR…":"Loading QR…"):reverse?(id?"Lihat depan":"Show front"):(id?"Lihat QR":"Show QR")}</button>
        <button className="club-btn dark" disabled={!ready} onClick={()=>window.print()}><Printer size={16}/>{id?"Cetak kartu":"Print card"}</button>
      </>}
    </div>}
  </div>;
}
