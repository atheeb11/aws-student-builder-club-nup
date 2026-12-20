"use client";

import {KIT_URL} from "@/lib/constants";
import {streetLine,areaLine,cityLine,type KitData} from "@/lib/kit";
import {useState} from "react";
import {ArrowUpRight,Check,Copy,Mail,Package,Settings2} from "lucide-react";
import {formatJakartaDate,useEnterprise} from "@/context/EnterpriseContext";
import type {ClubMemberRecord,CommitteeAccount,EnterpriseState} from "@/types/enterprise";
import {isPresident,kitReady,permits} from "@/lib/permissions";
import {universityEmail} from "@/lib/signIn";
import {Initials} from "./PortalUI";
import {data,Field,Find,human,Panel,Popup,ResendLink,SaveButton,StateLabel,StatusFilters,useSave} from "./WorkspaceUI";

type Row=NonNullable<EnterpriseState["kitRoster"]>[number];
const actions={invite:"Invite member",collect:"Confirm pickup",undo:"Correct status",stock:"Adjust stock",form:"Registration form",details:"Distribution record"};
type Choice=keyof typeof actions;
export function BuilderKitModule({account:a}:{account:CommitteeAccount}){
 const {state}=useEnterprise();
 const save=useSave();
 const [limit,setLimit]=useState(15);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("all");
 const [dialog,show]=useState<{action:Choice;row?:Row}|null>(null);
 const [recipient,resend]=useState<ClubMemberRecord|null>(null);
 const [copied,setCopied]=useState("");
 const row=dialog?.row;
 const mode=dialog?.action;
 const record=row&&state.kitDistributions.find(r=>r.memberId===row.id);
 const roster=state.kitRoster||[];
 const stock=state.builderKitInventory;
 const manage=permits(a,"builder_kit","manage");
 const visible=roster.filter(m=>(filter==="all"||m.builderKitStatus===filter)&&(m.fullName+" "+m.registrationNumber).toLowerCase().includes(query.trim().toLowerCase()));
 const open=(action:Choice,row?:Row)=>{save.clear();setCopied("");show({action,row});};
 const destination=row?.builderKitStatus==="collected"&&record?.registeredAt?"registered":row?.builderKitStatus==="registered"?"invited":"eligible";
 const close=()=>{show(null);save.clear();};
 function resendButton(entry:Row){
  if(!isPresident(a)||entry.builderKitStatus!=="invited")return null;
  const member=state.members.find(m=>m.id===entry.id);
  if(!member||!kitReady(member)||member.builderKitStatus!=="invited"||!universityEmail(member.email))return null;
  return <button type="button" className="club-link ws-kit-resend" aria-haspopup="dialog"
   title={"Resend kit registration link to "+member.fullName} onClick={()=>{close();resend(member)}}>
   <Mail size={16} aria-hidden="true"/>Resend email
  </button>;
 }

 return <div className="club-directory">
  <div className="ws-stock club-panel">
   <div><Package size={21}/><div><small>Kits in stock</small><b>{stock}</b></div></div>
   <div><div><small>Ready for pickup</small><b>{roster.filter(r=>r.builderKitStatus==="registered").length}</b></div></div>
   <div><div><small>Collected</small><b>{roster.filter(r=>r.builderKitStatus==="collected").length}</b></div></div>
   <div className="club-actions">{manage&&<button type="button" className="club-btn" onClick={()=>open("stock")}>Adjust stock</button>}{isPresident(a)&&<button className="club-btn" onClick={()=>open("form")}><Settings2 size={15}/>Registration form</button>}</div>
  </div>
  <p className="text-sm">The club emails a kit invitation when a member is approved. {isPresident(a)?"Use Invite for eligible members and Resend email for those still marked Invited.":"Use Invite for members approved earlier."}</p>
  {!stock&&<p className="club-note">Pickup is paused until stock is available. Invitations and registration remain open.</p>}
  <StatusFilters label="Kit status" value={filter} onChange={value=>{setFilter(value);setLimit(15)}}
   options={["all","eligible","invited","registered","collected"].map(value=>({
    value,label:human(value),count:value==="all"?roster.length:roster.filter(m=>m.builderKitStatus===value).length,
   }))}/>
  <div className="club-directory-tools"><Find value={query} onChange={value=>{setQuery(value);setLimit(15)}} label="Search name or number"/>{save.refresh}</div>
  {!dialog&&save.feedback}
  <Panel title="Kit distribution" end={<small>{Math.min(visible.length,limit)} of {visible.length} {visible.length===1?"member":"members"}</small>}>
   <div className="ws-kitrow ws-heading"><span>Member</span><span>Registration</span><span>Status</span><span>Next step</span></div>
   {visible.slice(0,limit).map(m=>{
    const status=m.builderKitStatus;
    const invite=status==="eligible"&&permits(a,"builder_kit","create");
    const own=m.own;
    const collect=status==="registered"&&permits(a,"builder_kit","edit")&&!own;
    return <div key={m.id} className="ws-kitrow">
     <button className="club-person" onClick={()=>open("details",m)}><Initials name={m.fullName}/><strong>{m.fullName}</strong></button>
     <code>{m.registrationNumber}</code><StateLabel value={status}/>
     <div className="club-actions">
      {invite&&<button className="club-link" onClick={()=>open("invite",m)}>Invite</button>}
      {resendButton(m)}
      {collect&&<button className="club-link" disabled={!stock} onClick={()=>open("collect",m)}>Verify pickup</button>}
      <button className="club-btn" onClick={()=>open("details",m)} aria-label={"Details for "+m.fullName}>Details</button>
     </div>
    </div>;
   })}
   {visible.length>limit&&<button type="button" className="club-link ws-more" onClick={()=>setLimit(n=>n+15)}>Show more members</button>}
   {!visible.length&&<p className="club-empty">{roster.length?"No matching members.":"Only active members with approved student IDs appear here."}</p>}
  </Panel>
  {recipient&&<ResendLink kind="kit" recipient={recipient} close={()=>resend(null)}/>}
  {mode&&<Popup title={actions[mode]} close={close} busy={save.saving}>
   {row&&<div className="ws-snapshot"><b>{row.fullName}</b><code>{row.registrationNumber}</code><StateLabel value={row.builderKitStatus}/></div>}
   {mode==="details"&&row?<>{record?.invitedAt&&<p>Invited · {formatJakartaDate(record.invitedAt)}</p>}{record?.registeredAt&&<p>Registered · {formatJakartaDate(record.registeredAt)}</p>}
    {record?.collectedAt&&<p>Collected · {formatJakartaDate(record.collectedAt)} · {state.committee.find(x=>x.id===record.verifiedBy)?.fullName}</p>}
    {["registered","collected"].includes(row.builderKitStatus)&&(manage||permits(a,"builder_kit","edit"))&&<SubmittedKit key={row.id} memberId={row.id} president={isPresident(a)}/>}
    {row.builderKitStatus==="invited"&&<><p>Waiting for the member to register in their portal.</p>
     {resendButton(row)}
     <button className="club-btn" onClick={async()=>{const url=location.origin+KIT_URL;try{await navigator.clipboard.writeText(url);setCopied("Copied")}catch{setCopied(url)}}}>{copied==="Copied"?<Check size={16}/>:<Copy size={16}/>}{copied||"Copy kit form link"}</button></>}
    {row.builderKitStatus==="registered"&&<p>Check the student’s registration number at pickup. A different officer must verify their collection.</p>}
    {row.builderKitStatus==="collected"&&!record?.collectedAt&&<p>Earlier collection. No verification time was recorded.</p>}
    {manage&&row.builderKitStatus!=="eligible"&&<button className="club-btn" onClick={()=>open("undo",row)}>Correct status</button>}
   </>:<form onSubmit={async e=>{
    e.preventDefault();const fields=data(e.currentTarget);
    const ok=await save.run({...fields,op:"kit."+mode,id:row?.id,previous:row?.builderKitStatus,stock:Number(fields.stock)},
     mode==="invite"?"Invitation added to the member portal and queued for email.":mode==="collect"?"Pickup recorded and stock reduced by one.":"Builder Kit record saved.");
    if(ok){show(null);if(row)setFilter("all");}
   }}>
    {mode==="form"&&<><p>Members register on the <a href={KIT_URL} target="_blank" rel="noreferrer" className="club-link">club kit form</a>. An optional HTTPS link appears on the review step. Leave it empty if no additional form is needed.</p><Field label="Additional link (optional)" name="url" kind="url" limit={1500} value={state.kitFormUrl} optional/></>}
    {mode==="stock"&&<><Field label="Available kits after adjustment" kind="number" name="stock" value={String(stock)}/><Field label="Reason for adjustment" name="note" limit={300}/></>}
    {mode==="invite"&&<p>The club will email a direct link to the kit form. The member signs in with their university email and verifies their membership number.</p>}
    {mode==="collect"&&<><p>Verify the member’s card and hand over one kit. Stock will change from {stock} to {stock-1}.</p><Field name="confirm" label="Enter the registration number on the member’s card" limit={128}/></>}
    {mode==="undo"&&<><p>Return this record to <b>{human(destination)}</b>. {record?.adjustedStock?"One kit will be returned to stock.":"Stock stays unchanged."}</p><Field name="note" label="Reason for correction" limit={300}/></>}
    {save.feedback}<div className="club-actions"><SaveButton busy={save.saving} text={mode==="form"||mode==="stock"?"Save changes":actions[mode]}/><button type="button" disabled={save.saving} className="club-btn" onClick={close}>Cancel</button></div>
   </form>}
  </Popup>}
 </div>;
}

function SubmittedKit({memberId,president}:{memberId:string;president:boolean}){
 const [details,setDetails]=useState<KitData|null>(null);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function load(){
  if(details){setDetails(null);return}
  setBusy(true);setMessage("");
  try{
   const res=await fetch("/api/kit/details",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:memberId}),signal:AbortSignal.timeout(15000)});
   if(!res.ok)throw Error();
   const result=await res.json();
   if(result.details)setDetails(result.details);else setMessage("No size or address form was submitted for this earlier registration.");
  }catch{setMessage("Could not load kit details. Refresh and try again.")}
  finally{setBusy(false)}
 }
 return <div className="ws-snapshot">
  <button type="button" className="club-link" disabled={busy} onClick={load}>{busy?"Loading…":details?"Hide kit details":president?"View sizes and contact details":"View sizes"}</button>
  {message&&<p role="status">{message}</p>}
  {details&&<><b>T-shirt · {details.tshirt} &nbsp; / &nbsp; Hoodie · {details.hoodie}</b>
   {president&&details.personalEmail&&<><p>{details.personalEmail}<br/>{details.phone}</p><p>{streetLine(details)}<br/>{areaLine(details)}<br/>{cityLine(details)}</p></>}
  </>}
 </div>;
}

export function MyKit({id=false}:{id?:boolean}){
 const {session}=useEnterprise();
 const member=session?.member;
 if(!member||member.membershipStatus!=="active"||member.ktmVerification!=="approved"||!["registered","invited","collected"].includes(member.builderKitStatus))return null;
 const t=(en:string,indo:string)=>id?indo:en;
 const invited=member.builderKitStatus==="invited";
 return <div className="ws-kit-invite">
  <strong>{invited?t("Builder Kit invitation","Undangan Builder Kit"):member.builderKitStatus==="collected"?t("Kit collected","Kit sudah diambil"):t("Kit registration confirmed","Pendaftaran kit dikonfirmasi")}</strong>
  {invited&&<small>{t("Verify your member number and choose your T-shirt and hoodie sizes.","Verifikasi nomor anggota dan pilih ukuran kaos dan hoodie Anda.")}</small>}
  <a className="club-btn primary" href={KIT_URL}>{invited?t("Register for a kit","Daftar untuk kit"):t("View confirmation","Lihat konfirmasi")}<ArrowUpRight size={15}/></a>
 </div>;
}
