"use client";

import {useEffect,useState} from "react";
import {Plus,ArrowUpRight,CalendarDays} from "lucide-react";
import {formatJakartaDate,formatIDR,useEnterprise} from "@/context/EnterpriseContext";
import type {CommitteeAccount} from "@/types/enterprise";
import {isPresident,permits} from "@/lib/permissions";
import {data,Field,human,Panel,Popup,SaveButton,StateLabel,useSave} from "./WorkspaceUI";

export {ApprovalCenterModule} from "./Approvals";
export {BuilderKitModule} from "./BuilderKits";
const choices=(items:string[]):[string,string][]=>items.map(item=>[item,item]);
type Props={account:CommitteeAccount};
export function EventsAndMeetingsModule({account:a}:Props){
 const {state}=useEnterprise();
 const save=useSave();
 const [mode,set]=useState("");
 const createEvent=permits(a,"events","create"),createMeeting=permits(a,"meetings","create");
 const events=state.events.filter(e=>e.status!=="archived").sort((x,y)=>Date.parse(y.startDate)-Date.parse(x.startDate));
 const meetings=[...state.meetings].sort((x,y)=>Date.parse(y.dateISO)-Date.parse(x.dateISO));
 const [past,showPast]=useState(false);
 const [publishing,select]=useState("");
 const event=events.find(e=>e.id===publishing);
 const mayPublish=permits(a,"events","publish");
 const [stats,report]=useState<{subscribers:number;queue:{id:string;pending:number}[]}>();
 useEffect(()=>{
  if(!mayPublish)return;
  const controller=new AbortController();
  fetch("/api/events/stats",{signal:controller.signal,cache:"no-store"})
   .then(res=>res.ok?res.json():undefined).then(value=>{if(!controller.signal.aborted)report(value)})
   .catch(()=>{if(!controller.signal.aborted)report(undefined)});
  return ()=>controller.abort();
 },[mayPublish,state.events,publishing]);
 return <div className="club-directory">
  <div className="ws-between"><small>All times in Jakarta (WIB)</small><div className="club-actions">
   {save.refresh}{createMeeting&&<button className="club-btn" onClick={()=>{save.clear();set("meeting")}}><CalendarDays size={16}/>Schedule meeting</button>}
   {createEvent&&<button className="club-btn primary" onClick={()=>{save.clear();set("event")}}><Plus size={16}/>Propose event</button>}
  </div></div>
  {!mode&&!event&&save.feedback}
  {mayPublish&&stats&&<p className="club-note">{stats.subscribers} confirmed event subscriber{stats.subscribers===1?"":"s"}. Publishing emails each subscriber. Meeting links and budgets stay in the dashboard.</p>}
  {permits(a,"events")&&<Panel title={past?"Archived events":"Events"} end={<button className="club-link" onClick={()=>showPast(!past)}>{past?"View events":"View archive"}</button>}>
   {(past?state.events.filter(e=>e.status==="archived"):events).map(e=>{
    const next=({approved:"published",published:"completed",completed:"archived"} as Record<string,string>)[e.status];
    const pending=stats?.queue.find(row=>row.id===e.id)?.pending??0;
    return <div key={e.id} className="ws-row"><div className="ws-title"><strong>{e.title}</strong>
     <small>{formatJakartaDate(e.startDate)} · {e.venue}</small><small>{e.category} · {e.speakerName} · Budget {formatIDR(e.budgetIDR)}</small>
     {e.publishedAt&&<small>{e.publicVenue} · {e.feeIDR?formatIDR(e.feeIDR):"Free"} · <a className="club-link" href={e.registrationUrl} target="_blank" rel="noreferrer">Registration</a>
     {stats&&e.status==="published"&&" · "+pending+(pending===1?" email pending":" emails pending")}</small>}</div>
     <StateLabel value={e.status}/>{next&&permits(a,"events","publish")&&<button className="club-btn" disabled={save.saving} onClick={()=>{if(next==="published"){save.clear();select(e.id)}else void save.run({op:"event.advance",id:e.id,status:next},"Event status saved.")}}>{next==="published"?"Publish":next==="completed"?"Complete":"Archive"}</button>}
    </div>;
   })}
   {(past?!state.events.some(e=>e.status==="archived"):!events.length)&&<p className="club-empty">No events in this view.</p>}
  </Panel>}
  {permits(a,"meetings")&&<Panel title="Meetings">
   {meetings.map(m=><div className="ws-row" key={m.id}><div className="ws-title"><strong>{m.title}</strong><small>{formatJakartaDate(m.dateISO)} · {m.locationOrLink}</small><p>{m.agenda}</p></div><small>{human(m.teamId)}</small></div>)}
   {!meetings.length&&<p className="club-empty">No meetings scheduled.</p>}
  </Panel>}
  {event&&mayPublish&&<Popup title="Publish event and email subscribers" busy={save.saving} close={()=>{save.clear();select("")}}>
   <form onSubmit={async form=>{
    form.preventDefault();
    const values=data(form.currentTarget);
    if(await save.run({op:"event.advance",id:event.id,status:"published",registrationUrl:values.registrationUrl,
     publicVenue:values.publicVenue,feeIDR:Number(values.feeIDR)},"Event published. Subscriber emails are queued for automatic delivery."))select("");
   }}>
    <div className="ws-snapshot"><b>{event.title}</b><small>{formatJakartaDate(event.startDate)} · {event.mode} · {event.speakerName}</small>
     <p>{event.description}</p></div>
    <p>Check the public summary above. Only include details you want everyone to see. Keep private meeting links in the registration instructions.</p>
    <Field label="Public room or online platform" name="publicVenue" value={/https?:|www[.]/i.test(event.venue)?"":event.venue} limit={240}/>
    <Field label="Registration link (HTTPS)" name="registrationUrl" kind="url" limit={1500}/>
    <Field label="Attendance fee in IDR (enter 0 for free)" name="feeIDR" kind="number"/>
    <p>Publishing adds the event to the website and emails {stats?stats.subscribers+" confirmed subscriber"+(stats.subscribers===1?"":"s"):"all confirmed subscribers"} from the official club mailbox. Sent email cannot be recalled.</p>
    {save.feedback}<SaveButton busy={save.saving} text="Publish and notify"/>
   </form>
  </Popup>}
  {mode&&<Popup title={mode==="event"?"Propose an event":"Schedule a meeting"} busy={save.saving} close={()=>{save.clear();set("")}}>
   <form onSubmit={async e=>{
    e.preventDefault();const f=data(e.currentTarget);
    if(await save.run({...f,op:mode+".create",amount:Number(f.amount),start:f.start+":00+07:00",all:f.all==="yes"},mode==="event"?"Event submitted for review.":"Meeting scheduled."))set("");
   }}>
    <Field label="Title" name="title"/>
    {mode==="event"?<>
     <Field label="Category" name="category" choices={choices(["Workshop","Tech Talk","Hackathon","Study Jam","Community"])}/>
     <Field label="Speaker (optional)" name="speaker" optional/><Field label="Proposed budget (IDR)" name="amount" kind="number" value="0"/>
    </>:isPresident(a)&&<Field label="Invitees" name="all" choices={[["yes","All officers"],["no","My team"]]}/>}
    <Field label="Format" name="mode" choices={choices(["In-Person","Online","Hybrid"])}/>
    <Field label="Start time (WIB)" name="start" kind="datetime-local"/>
    <Field label="Venue or meeting link" name="venue" limit={400}/>
    <Field label={mode==="event"?"Public event summary (shown on the site and in emails)":"Agenda"} name="description" kind="textarea" limit={1600}/>
    {save.feedback}<SaveButton busy={save.saving} text={mode==="event"?"Submit for review":"Schedule meeting"}/>
   </form>
  </Popup>}
 </div>;
}

export function DocumentsAndCertificatesModule({account:a}:Props){
 const {state}=useEnterprise();
 const save=useSave();
 const [mode,set]=useState("");
 const add=(value:string,label:string)=><button className="club-link" onClick={()=>{save.clear();set(value)}}><Plus size={16}/>{label}</button>;
 const cert=state.certificates.find(c=>c.id===mode);
 return <div className="club-directory">
  {!mode&&save.feedback}
  {permits(a,"documents")&&<Panel title="Shared documents" end={permits(a,"documents","create")&&add("doc","Add link")}>
   {state.documents.map(d=><div className="ws-row" key={d.id}><div className="ws-title"><strong>{d.title}</strong><small>{d.folder} · {d.uploadedByName} · {formatJakartaDate(d.createdAt)}</small></div>
    {d.fileUrl.startsWith("https://")&&<a className="club-link" href={d.fileUrl} target="_blank" rel="noreferrer">Open<ArrowUpRight size={14}/></a>}</div>)}
   {!state.documents.length&&<p className="club-empty">No shared files yet.</p>}
  </Panel>}
  {permits(a,"certificates")&&<Panel title={permits(a,"certificates","create")?"Certificates":"My certificates"} end={permits(a,"certificates","create")&&add("cert","Issue certificate")}>
   {state.certificates.map(c=><div className="ws-row" key={c.id}><div className="ws-title"><strong>{c.recipientName} · {c.eventOrTrack}</strong><small>{c.certificateNumber} · {formatJakartaDate(c.issuedAt)}</small></div>
    <StateLabel value={c.revoked?"revoked":"active"}/>{permits(a,"certificates","edit")&&<button className="club-btn" onClick={()=>{save.clear();set(c.id)}}>{c.revoked?"Restore":"Revoke"}</button>}</div>)}
   {!state.certificates.length&&<p className="club-empty">No certificates issued yet.</p>}
  </Panel>}
  {mode&&<Popup busy={save.saving} close={()=>{save.clear();set("")}} title={cert?"Change certificate status":mode==="doc"?"Add a document":"Issue a certificate"}>
   <form onSubmit={async e=>{
    e.preventDefault();
    if(await save.run({...data(e.currentTarget),op:cert?"certificate.toggle":mode==="doc"?"document.create":"certificate.issue",id:cert?.id}))set("");
   }}>
    {cert?<p>{cert.recipientName} · {cert.certificateNumber}</p>:mode==="doc"?<>
     <Field label="Document title" name="title"/><Field label="Folder" name="folder" choices={choices(["Official Letters","Event Proposals","Meeting Minutes","Financial Documents","Project Reports","Appointment Letters","Creative Assets"])}/>
     <Field label="HTTPS link" name="url" kind="url" limit={1500}/><small>Visible to officers with document access. File permissions remain with the original provider.</small>
    </>:<><Field label="Recipient name" name="name"/><Field label="Event or learning track" name="title"/></>}
    {save.feedback}<SaveButton busy={save.saving} text={cert?cert.revoked?"Restore certificate":"Revoke certificate":mode==="doc"?"Save link":"Issue certificate"}/>
   </form>
  </Popup>}
 </div>;
}
export function Announcements({account:a}:Props){
 const {state}=useEnterprise();
 const save=useSave();
 const [compose,show]=useState(false);
 return <div className="club-directory">
  {!compose&&save.feedback}
  <Panel title="Committee updates" end={permits(a,"announcements","publish")?<button className="club-link" onClick={()=>{save.clear();show(true)}}><Plus size={15}/>New announcement</button>:save.refresh}>
   {state.announcements.map(n=><article key={n.id} className="ws-row"><div className="ws-title"><strong>{n.title}</strong><small>{n.authorName} · {formatJakartaDate(n.createdAt)}</small><p className="ws-copy">{n.body}</p></div></article>)}
   {!state.announcements.length&&<p className="club-empty">No announcements yet.</p>}
  </Panel>
  {compose&&<Popup title="New announcement" close={()=>{show(false);save.clear()}} busy={save.saving}><form onSubmit={async e=>{
   e.preventDefault();if(await save.run({op:"announce",...data(e.currentTarget)},"Published to the committee."))show(false);
  }}><Field label="Title" name="title"/><Field name="description" label="Message for all officers" kind="textarea" limit={3000}/>{save.feedback}<SaveButton busy={save.saving} text="Publish to committee"/></form></Popup>}
 </div>;
}
