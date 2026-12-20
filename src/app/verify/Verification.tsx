"use client";

import Link from "next/link";
import {useEffect, useState} from "react";
import {ArrowLeft,LoaderCircle,RefreshCw,ShieldCheck,ShieldQuestion,ShieldX} from "lucide-react";
import {MemberPass} from "@/components/dashboard/MemberPass";
import type {Card} from "@/lib/cards";
import {useLanguage} from "@/context/LanguageContext";
import s from "./verify.module.css";

type Result = {status:"active"; card:Card; checkedAt:string; activatedAt?:string} |
  {status:"loading"|"inactive"|"invalid"|"error"};

export default function Verification(){
  const [result,display]=useState<Result>({status:"loading"});
  const [attempt,refresh]=useState(0);
  const {language,setLanguage}=useLanguage();
  const id=language==="id";
  const t=(en:string,indo:string)=>id?indo:en;
  useEffect(()=>{
    let request:AbortController|undefined;
    async function verify(){
      request?.abort();
      const current=new AbortController();
      request=current;
      display({status:"loading"});
      if(document.hidden)return;
      const token=window.location.hash.slice(1);
      if(!/^[0-9a-f]{32}$/.test(token)){display({status:"invalid"});return}
      try{
        const response=await fetch("/api/cards/verify",{
          method:"POST",cache:"no-store",credentials:"omit",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({token}),signal:AbortSignal.any([current.signal,AbortSignal.timeout(12000)])
        });
        if(!response.ok)throw new Error();
        const data=await response.json();
        if(!["active","inactive","invalid"].includes(data.status))throw new Error();
        if(!current.signal.aborted)display(data);
      }catch{if(!current.signal.aborted)display({status:"error"})}
    }
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)void verify()};
    void verify();
    window.addEventListener("hashchange",verify);
    window.addEventListener("pageshow",restore);
    document.addEventListener("visibilitychange",verify);
    return ()=>{
      request?.abort();
      window.removeEventListener("hashchange",verify);
      window.removeEventListener("pageshow",restore);
      document.removeEventListener("visibilitychange",verify);
    };
  },[attempt]);
  const date=(value:string,time=false)=>new Intl.DateTimeFormat(id?"id-ID":"en-GB",
    {dateStyle:"medium",timeStyle:time?"medium":undefined,timeZone:"Asia/Jakarta"}).format(new Date(value));
  const states={
    active:[t("Active","Aktif"),t("Compare the name and ID with the card presented.","Cocokkan nama dan ID dengan kartu yang ditunjukkan.")],
    inactive:[t("Card inactive","Kartu tidak aktif"),t("This card is no longer valid. Ask the member for their current card.","Kartu ini sudah tidak berlaku. Minta kartu terbaru dari anggota.")],
    invalid:[t("Card not found","Kartu tidak ditemukan"),t("Scan the QR on the back of the current club ID.","Pindai kode QR di belakang kartu anggota terbaru.")],
    loading:[t("Checking card…","Memeriksa kartu…"),t("Checking the club’s membership records.","Memeriksa data keanggotaan klub.")],
    error:[t("Unable to verify","Verifikasi gagal"),t("The check could not be completed. Check your connection and try again.","Pemeriksaan gagal. Periksa koneksi Anda dan coba lagi.")]
  };
  const [label,hint]=states[result.status];
  const Icon={active:ShieldCheck,inactive:ShieldX,loading:LoaderCircle,invalid:ShieldQuestion,error:ShieldQuestion}[result.status];
  return <main className={s.page} lang={language}>
    <div className={s.body}>
      <nav><Link prefetch={false} href="/"><ArrowLeft size={16}/>AWS Student Builder Club</Link>
        <button onClick={()=>setLanguage(id?"en":"id")}>{id?"English":"Bahasa Indonesia"}</button></nav>
      <section>
        <header><h1>{t("Club ID verification","Verifikasi kartu anggota")}</h1>
          <div role="status" data-status={result.status}><Icon size={18}/>{label}</div>
        </header>
        {result.status==="active"&&<>
          <MemberPass card={result.card} id={id}/>
          <dl>
            <div><dt>{t("Cardholder","Pemegang kartu")}</dt><dd>{result.card.name}</dd></div>
            <div><dt>{t("Card type","Jenis kartu")}</dt><dd>{result.card.kind==="committee"?t("Committee","Pengurus"):t("Member","Anggota")}</dd></div>
            {result.activatedAt&&<div><dt>{t("Activated","Diaktifkan")}</dt><dd>{date(result.activatedAt)}</dd></div>}
            <div><dt>{t("Checked","Diperiksa")}</dt><dd>{date(result.checkedAt,true)} WIB</dd></div>
          </dl>
        </>}
        <p>{hint}</p>
        <button disabled={result.status==="loading"} onClick={()=>refresh(n=>n+1)}><RefreshCw size={16}/>{t("Check again","Periksa lagi")}</button>
      </section>
      <footer>Nusa Putra University</footer>
    </div>
  </main>;
}
