"use client";

import {useState} from "react";
import {Printer,QrCode,UserRound} from "lucide-react";
import {QRCodeSVG} from "qrcode.react";
import type {CommitteeAccount} from "@/types/enterprise";
import {ClubBrand} from "./PortalUI";
import {human} from "./WorkspaceUI";

export function DigitalIdCard({member}:{member:CommitteeAccount}){
 const [reverse,flip]=useState(false);
 const active=member.status==="active";
 const details=JSON.stringify({id:member.id,name:member.fullName,position:member.position,team:member.teamName,org:"AWS Student Builder Club — Nusa Putra University"});
 return <div className="ws-card" data-enabled={active}>
  <article className="ws-id">
   <div><ClubBrand/></div>
   {reverse&&active?<div><QRCodeSVG title="Committee member details" value={details} size={92} bgColor="#fff" fgColor="#14283f"/><div><strong>{member.fullName}</strong><p>Committee details</p><small>Scan to read this officer’s name, role and committee ID.</small></div></div>:<div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={member.portraitUrl} alt=""/>
    <div><strong>{member.fullName}</strong><p>{member.position}</p><small>{member.teamName}</small></div>
   </div>}
   <footer><code>{member.id}</code><small>{active?"Committee · 2026–27":human(member.status)}</small></footer>
  </article>
  {active&&<div className="club-actions"><button className="club-btn" onClick={()=>flip(!reverse)}>{reverse?<UserRound size={16}/>:<QrCode size={16}/>}{reverse?"Show front":"Show QR"}</button>
   <button className="club-btn dark" onClick={()=>window.print()}><Printer size={16}/>Print card</button></div>}
 </div>;
}
