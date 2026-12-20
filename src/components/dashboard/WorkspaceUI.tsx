"use client";

import {useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {Mail, RefreshCw, Search, X} from "lucide-react";
import type {ClubMemberRecord,CommitteeAccount} from "@/types/enterprise";
import {useEnterprise} from "@/context/EnterpriseContext";

export const human=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1).replaceAll("_"," ");
export function StateLabel({value}:{value:string}){
 const tone=["approved","active","registered","completed","published","treasurer_reviewed","president_approved"].includes(value)?"active":
 ["rejected","cancelled","suspended"].includes(value)?"rejected":["collected","archived","pending_activation"].includes(value)?"neutral":["invited","in_progress","assigned","eligible"].includes(value)?"info":"pending";
 return <span className="club-status" data-status={tone}>{human(value)}</span>;
}
export function useSave(){
 const {operate}=useEnterprise();
 const busy=useRef(false);
 const [saving,loading]=useState(false);
 const [error,fail]=useState("");
 const [notice,tell]=useState("");
 const clear=()=>{fail("");tell("");};
 const run=async(body:Record<string,unknown>,message="Saved.")=>{
  if(busy.current)return false;
  busy.current=true;loading(true);clear();
  try{await operate(body);tell(message);return true;}
  catch(e){fail(e instanceof Error&&e.name==="Error"?e.message:"Could not confirm the save. Refresh before retrying.");return false;}
  finally{busy.current=false;loading(false);}
 };
 const feedback=error?<div role="alert" className="ws-error">{error} <button type="button" className="club-link" onClick={()=>location.reload()}>Reload latest</button></div>:notice?<div role="status" className="club-note">{notice}</div>:null;
 const refresh=<button className="club-btn" type="button" disabled={saving} onClick={()=>void run({op:"refresh"},"Dashboard refreshed.")}><RefreshCw size={15}/>Refresh</button>;
 return {saving,feedback,run,refresh,clear};
}
export function Panel({title,end,children}:{title:string;end?:ReactNode;children:ReactNode}){
 return <section className="club-panel"><div className="club-section-title"><h2>{title}</h2>{end}</div>{children}</section>;
}
export function Popup({title,close,busy,children}:{title:string;close:()=>void;busy:boolean;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useLayoutEffect(()=>{const dialog=ref.current!;dialog.showModal();return ()=>dialog.close()},[]);
 return <dialog ref={ref} className="ws-dialog" aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)close();}}>
  <div className="club-section-title"><h2>{title}</h2><button type="button" disabled={busy} className="club-icon" aria-label="Close dialog" onClick={close}><X size={18}/></button></div>
  <div className="ws-form">{children}</div>
 </dialog>;
}
type ResendProps=({kind:"kit";recipient:Pick<ClubMemberRecord,"id"|"fullName"|"email"|"registrationNumber">}
 |{kind:"committee";recipient:Pick<CommitteeAccount,"id"|"fullName"|"email">})&{close:()=>void};
export function ResendLink({kind,recipient,close}:ResendProps){
 const save=useSave();
 const [queued,setQueued]=useState(false);
 const title=kind==="kit"?(queued?"Kit email queued":"Resend kit registration link?"):
  (queued?"Dashboard email queued":"Resend dashboard link?");
 async function send(){
  const target={id:recipient.id,expectedEmail:recipient.email};
  const body=kind==="kit"?{...target,op:"kit.resend",previous:"invited",expectedNumber:recipient.registrationNumber}:
   {...target,op:"access.resend"};
  if(await save.run(body,"The club’s email service will retry automatically if delivery is delayed."))setQueued(true);
 }
 return <Popup title={title} busy={save.saving} close={close}>
  <div className="ws-snapshot">
   <b>{recipient.fullName}</b>
   {kind==="kit"&&<code>{recipient.registrationNumber}</code>}
   <small>{recipient.email}</small>
  </div>
  {!queued&&<p>{kind==="kit"?"The club will email the AWS Builder Kit registration link to this university address. The original invitation stays valid.":
   "The club will send the dashboard link to this university address. The officer’s permissions will stay the same."}</p>}
  {save.feedback}
  <div className="club-actions">
   {!queued&&<button type="button" className="club-btn primary" disabled={save.saving} onClick={send}>
    <Mail size={16} aria-hidden="true"/>{save.saving?"Queuing…":"Send email"}
   </button>}
   <button type="button" className="club-btn" disabled={save.saving} onClick={close}>{queued?"Done":"Cancel"}</button>
  </div>
 </Popup>;
}

export function Find({value,onChange,label}:{value:string;onChange:(value:string)=>void;label:string}){
 return <label><Search size={16}/><input type="search" placeholder={label} aria-label={label} value={value} onChange={e=>onChange(e.target.value)}/></label>;
}
export function Field({label,name,value,kind="text",optional=false,limit=180,choices}:{label:string;name:string;value?:string;kind?:string;optional?:boolean;limit?:number;choices?:[string,string][]}){
 const props={name,defaultValue:value,required:!optional};
 return <label>{label}{choices?<select {...props}>{choices.map(([key,title])=><option key={key} value={key}>{title}</option>)}</select>:kind==="textarea"?<textarea {...props} rows={4} maxLength={limit}/>:<input {...props} type={kind} min={kind==="number"?0:undefined} maxLength={limit}/>}</label>;
}
export function data(form:HTMLFormElement){
 return Object.fromEntries(new FormData(form).entries()) as Record<string,string>;
}
export function SaveButton({busy,text="Save changes"}:{busy:boolean;text?:string}){
 return <button type="submit" className="club-btn primary" disabled={busy}>{busy?"Saving…":text}</button>;
}

type FilterOption = { value: string; label: string; count?: number };

export function StatusFilters({ label, value, options, onChange }: {
 label: string; value: string; options: FilterOption[]; onChange: (value: string) => void;
}) {
 return <>
  <label className="club-select-filter">
   <span>{label}</span>
   <select value={value} onChange={e=>onChange(e.target.value)}>
    {options.map(o=><option key={o.value} value={o.value}>{o.label}{o.count!==undefined&&" ("+o.count+")"}</option>)}
   </select>
  </label>
  <div className="club-filters" role="group" aria-label={label}>
   {options.map(o=><button key={o.value} type="button" aria-pressed={value===o.value}
    onClick={()=>onChange(o.value)}>{o.label}{o.count!==undefined&&<span>{o.count}</span>}</button>)}
  </div>
 </>;
}

// Rows keep exact values and category labels visible without hover or animation.
export function ComparisonBars({rows,format=String}:{
 rows: {name:string;values:{label:string;amount:number}[]}[];format?:(amount:number)=>string;
}){
 const max=rows.reduce((top,row)=>Math.max(top,...row.values.map(v=>v.amount)),1);
 return <ul className="ws-comparisons">
  {rows.map(({name,values})=><li key={name}>
   <strong>{name}</strong>
   {values.map(v=><div key={v.label}>
    <div><span>{v.label}</span><b>{format(v.amount)}</b></div>
    <div aria-hidden="true"><i style={{width:100*v.amount/max+"%"}}/></div>
   </div>)}
  </li>)}
 </ul>;
}
