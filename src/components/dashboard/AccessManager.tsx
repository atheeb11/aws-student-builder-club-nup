"use client";

import {useState} from "react";
import {ChevronRight,LockKeyhole,Mail,RotateCcw} from "lucide-react";
import {universityEmail} from "@/lib/signIn";
import {useEnterprise} from "@/context/EnterpriseContext";
import {buildDefaultPermissions} from "@/data/committeeSeed";
import {available,changeGrant,isPresident,modules,permits,rights,type Action} from "@/lib/permissions";
import type {AccountStatus,CommitteeAccount} from "@/types/enterprise";
import {human,Find,Panel,Popup,SaveButton,StateLabel,useSave} from "./WorkspaceUI";

function Edit({initial,roles,finish}:{initial:CommitteeAccount;roles:boolean;finish:(message?:string)=>void}){
 const save=useSave();
 const [email,setEmail]=useState(initial.email||"");
 const [status,setStatus]=useState(initial.status);
 const [permissions,setAccess]=useState(initial.permissions);
 const [confirm,review]=useState(false);
 const address=email.trim().toLowerCase();
 const invite=status==="active"&&(initial.status!=="active"||address!==initial.email);
 const invalid=(!address&&status==="active")||Boolean(address&&!universityEmail(address));
 const draft={...initial,permissions,status:"active" as const};
 const before={...initial,status:"active" as const};
 const edits=modules.flatMap(m=>Object.keys(rights[m]![1]).flatMap(k=>{
  const action=k as Action;
  const enabled=permits(draft,m,action);
  return enabled===permits(before,m,action)?[]:[(enabled?"Allow":"Remove")+" · "+rights[m]![0]+" · "+rights[m]![1][action]];
 }));
 if((initial.email||"")!==address)edits.unshift("Login email · "+(email.trim()||"Unassigned"));
 if(status!==initial.status)edits.unshift("Status · "+human(initial.status)+" → "+human(status));
 return <Popup title={confirm?"Review access changes":roles?"Edit permissions":"Account settings"} busy={save.saving} close={()=>finish()}>
  <div className="ws-snapshot"><b>{initial.fullName}</b><small>{initial.position} · {initial.id}</small></div>
  {confirm?<form onSubmit={async e=>{
   e.preventDefault();
   if(await save.run({op:"access",id:initial.id,email:address,status,permissions}))
    finish(invite?"Dashboard link queued for "+address+". You’ll receive a separate confirmation by email.":"Access saved for "+initial.fullName+".");
  }}>
   <ul className="ws-list wrap-anywhere">{edits.map(item=><li key={item}>{item}</li>)}</ul>
   {invite?<p className="wrap-anywhere">The club will email the committee dashboard link to <strong>{address}</strong> and send a separate confirmation to your university email.</p>:
   <p>{status==="active"?"The account will use these permissions for university email sign-in.":"Committee access stays disabled while this account is inactive."}</p>}
   {save.feedback}
   <div className="club-actions"><SaveButton text="Confirm and save" busy={save.saving}/><button type="button" disabled={save.saving} className="club-btn" onClick={()=>review(false)}>Back</button></div>
  </form>:<form onSubmit={e=>{e.preventDefault();review(true)}}>
   {roles?<><div className="ws-between"><small>Related permissions are selected together. Changes apply to this officer only.</small><button className="club-link" type="button" onClick={()=>{
    const defaults=buildDefaultPermissions(initial.accessLevel);
    const updated={...initial.permissions};
    for(const m of modules)updated[m]=[...(defaults[m]||[]).filter(k=>available(initial,m,k)),...(initial.permissions[m]||[]).filter(k=>!available(initial,m,k))];
    setAccess(updated);
   }}><RotateCcw size={14}/>Role defaults</button></div>
   <div className="ws-perms">{modules.map(m=><fieldset key={m}><legend>{rights[m]![0]}</legend><div>
    {(Object.keys(rights[m]![1]) as Action[]).filter(k=>available(initial,m,k)).map(k=><label key={k}><input type="checkbox" checked={permits(draft,m,k)} onChange={e=>setAccess(changeGrant(permissions,m,k,e.target.checked))}/>{rights[m]![1][k]}</label>)}
   </div></fieldset>)}</div></>:<>
    <label>University email<input type="email" required={status==="active"} maxLength={104} autoComplete="off" placeholder="name@nusaputra.ac.id" value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Account status<select value={status} onChange={e=>setStatus(e.target.value as AccountStatus)}>{["pending_activation","active","suspended","archived"].map(k=><option key={k} value={k}>{human(k)}</option>)}</select></label>
    {invalid?<small role="alert">Enter a valid @nusaputra.ac.id email for this officer.</small>:
     <small>Check the university email carefully. Activating access or changing an active account’s email sends a dashboard link to that address.</small>}
   </>}
   <div className="ws-between"><small>{edits.length} changes</small><button className="club-btn primary" type="submit" disabled={!edits.length||invalid}>Review changes</button></div>
  </form>}
 </Popup>;
}
function ResendLink({officer,close}:{officer:CommitteeAccount;close:()=>void}){
 const save=useSave();
 const [queued,setQueued]=useState(false);
 async function send(){
  if(await save.run({op:"access.resend",id:officer.id,expectedEmail:officer.email},
   "The club’s email service will retry automatically if delivery is delayed."))setQueued(true);
 }
 return <Popup title={queued?"Dashboard email queued":"Resend dashboard link?"} busy={save.saving} close={close}>
  <div className="ws-snapshot"><b>{officer.fullName}</b><small>{officer.email}</small></div>
  {!queued&&<p>The club will send the dashboard link to this university address. The officer’s permissions will stay the same.</p>}
  {save.feedback}
  <div className="club-actions">
   {!queued&&<button type="button" className="club-btn primary" disabled={save.saving} onClick={send}>
    <Mail size={16} aria-hidden="true"/>{save.saving?"Queuing…":"Send email"}
   </button>}
   <button type="button" className="club-btn" disabled={save.saving} onClick={close}>{queued?"Done":"Cancel"}</button>
  </div>
 </Popup>;
}

export function AccessManager({roles}:{roles:boolean}){
 const {state,activeAccount}=useEnterprise();
 const save=useSave();
 const [query,setQuery]=useState("");
 const [active,edit]=useState<CommitteeAccount|null>(null);
 const [recipient,resend]=useState<CommitteeAccount|null>(null);
 const [notice,tell]=useState("");
 const people=state.committee.filter(c=>[c.fullName,c.position,c.teamName,c.id,c.email].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="club-directory">
  <div className="club-directory-tools"><Find value={query} onChange={setQuery} label="Search name, email or role"/>{save.refresh}</div>
  {notice&&<p className="club-note wrap-anywhere" role="status">{notice}</p>}{save.feedback}
  <Panel title={roles?"Access by officer":"Committee sign-in"} end={<small>{state.committee.filter(c=>c.status==="active").length} active accounts</small>}>
   {people.map(c=>{
    const canResend=!roles&&activeAccount&&isPresident(activeAccount)&&!isPresident(c)&&c.status==="active"&&
     c.email&&universityEmail(c.email)&&!state.members.some(m=>m.email===c.email&&m.membershipStatus==="suspended");
    return <div key={c.id} className={canResend?"ws-row ws-person ws-resendable":"ws-row ws-person"}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" src={c.portraitUrl} width="40" height="40"/>
    <div className="ws-title"><strong>{c.fullName}</strong><small>{roles?c.position:c.email||"No email assigned"}</small></div>
    <StateLabel value={c.status}/>
    {isPresident(c)?<span className="ws-locked"><LockKeyhole size={14}/>President</span>:
     <div className="club-actions ws-account-actions">
      {canResend&&<button type="button" className="club-link" aria-haspopup="dialog" title={"Resend dashboard link to "+c.fullName}
       onClick={()=>{resend(c);tell("");save.clear()}}><Mail size={16} aria-hidden="true"/>Resend email</button>}
      <button className="club-btn" onClick={()=>{edit(c);tell("");save.clear()}}>{roles?"Permissions":"Edit account"}<ChevronRight size={14}/></button>
     </div>}
   </div>})}
   {!people.length&&<p className="club-empty">No matching officers.</p>}
  </Panel>
  {active&&<Edit initial={active} roles={roles} finish={message=>{edit(null);tell(message||"")}}/>}
  {recipient&&<ResendLink officer={recipient} close={()=>resend(null)}/>}
 </div>;
}
