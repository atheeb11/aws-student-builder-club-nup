"use client";

import Link from "next/link";

import { Moon, Sun } from "lucide-react";
import { useEnterprise } from "@/context/EnterpriseContext";
import type { MembershipStatus } from "@/types/enterprise";
import "./portal.css";

export function ClubBrand(){
  return <Link prefetch={false} className="club-brand" href="/" aria-label="AWS Student Builder Club, Nusa Putra University">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <span className="club-mark"><img src="/images/aws-sbc-logo.png" alt="" width="52" height="55" /></span>
    <span>AWS Student Builder Club<small>Nusa Putra University</small></span>
  </Link>;
}

export function ThemeButton({id=false}:{id?:boolean}){
  const {darkMode,toggleDarkMode}=useEnterprise();
  const label=id?(darkMode?"Mode terang":"Mode gelap"):(darkMode?"Light mode":"Dark mode");
  return <button className="club-icon" onClick={toggleDarkMode} aria-label={label} title={label}>
    {darkMode?<Sun size={18}/>:<Moon size={18}/>}
  </button>;
}

export function Initials({name}:{name:string}){
  const parts=name.trim().split(/\s+/);
  const letters=[parts[0],parts.length>1?parts.at(-1):null].map(s=>s?.[0]||"").join("").toUpperCase();
  return <span aria-hidden="true" className="club-initials" data-tone={name.length%5}>{letters}</span>;
}

export const statusNames:Record<MembershipStatus,string>={
  active:"Active", pending:"Pending", rejected:"Rejected", suspended:"Suspended", resubmit_required:"Resubmission required",
};
export function Status({value,label}:{value:MembershipStatus;label?:string}){
  return <span className="club-status" data-status={value}>{label||statusNames[value]}</span>;
}

export function LoadingPortal({message}:{message:string}){
  const {darkMode,problem}=useEnterprise();
  return <main className="club-ui club-loading" data-mode={darkMode?"dark":"light"}>
    <ClubBrand/><p role="status">{message}</p>
    {problem&&<button className="club-btn" onClick={()=>location.reload()}>Try again</button>}
  </main>;
}
