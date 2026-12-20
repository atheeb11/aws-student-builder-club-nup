"use client";

import {useState} from "react";
import {ArrowUpRight,ChevronRight, Plus} from "lucide-react";
import type {ApprovalItem, CommitteeAccount} from "@/types/enterprise";
import {isPresident,permits,requests} from "@/lib/permissions";
import {formatJakartaDate,useEnterprise} from "@/context/EnterpriseContext";
import {data,Field,Find,human,Panel,Popup,SaveButton,StateLabel,useSave} from "./WorkspaceUI";

export function ApprovalCenterModule({account:a,compose=false,initial}:{account:CommitteeAccount;compose?:boolean;initial?:string}){
 const {state}=useEnterprise();
 const save=useSave();
 const all=permits(a,"approvals");
 const [query,search]=useState("");
 const [filter,select]=useState(all?"pending":"all");
 const [active,open]=useState(compose?"new":initial||"");
 const [decision,decide]=useState("");
 const close=()=>{decide("");open("");save.clear();};
 const chosen=state.approvals.find(x=>x.id===active);
 const own=chosen?.submittedById===a.id;
 const revise=chosen&&own&&chosen.decision==="revision_required"&&
  (chosen.eventId?permits(a,"events","create"):chosen.taskId?permits(a,"tasks","edit"):permits(a,"proposals","create"));
 const canReview=chosen&&!own&&chosen.decision==="pending";
 const options=[
  ...(canReview&&permits(a,"approvals","approve")?["approved"]:[]),
  ...(canReview&&permits(a,"approvals","reject")?["revision_required","rejected"]:[]),
  ...(chosen&&!own&&isPresident(a)&&chosen.decision==="rejected"?["pending"]:[])
 ];
 const actions:Record<string,string>={approved:"Approve",rejected:"Reject",revision_required:"Request changes",pending:"Reopen"};
 const matches=(item:ApprovalItem,k:string)=>k==="all"||(k==="mine"?item.submittedById===a.id:item.decision===k);
 const list=state.approvals.filter(q=>matches(q,filter)&&(q.title+" "+q.submittedByName+" "+human(q.type)).toLowerCase().includes(query.trim().toLowerCase())).sort((x,y)=>Date.parse(y.updatedAt)-Date.parse(x.updatedAt));
 return <div className="club-directory">
  <div className="club-filters" aria-label="Approval status">{[...(all?["pending","mine"]:[]),"all",...(!all?["pending"]:[]),"revision_required","approved","rejected"].map(k=>
   <button key={k} aria-pressed={filter===k} onClick={()=>select(k)}>{k==="revision_required"?"Changes requested":human(k)}<span>{state.approvals.filter(q=>matches(q,k)).length}</span></button>)}</div>
  <div className="club-directory-tools"><Find value={query} onChange={search} label="Search title, type or submitter"/><div className="club-actions">{save.refresh}
   {permits(a,"proposals","create")&&<button className="club-btn primary" onClick={()=>{save.clear();open("new")}}><Plus size={16}/>New proposal</button>}</div></div>
  {!active&&save.feedback}
  <Panel title={all?"Committee requests":"My submissions"} end={<small>{list.length} requests</small>}>
   {list.map(q=><button type="button" key={q.id} className="ws-row" onClick={()=>{save.clear();open(q.id)}}>
    <span className="ws-title"><strong>{q.title}</strong><small>{human(q.type)} · {q.submittedByName} · {formatJakartaDate(q.updatedAt)}</small></span>
    <StateLabel value={q.decision}/><ChevronRight size={16}/>
   </button>)}
   {!list.length&&<p className="club-empty">{query?"No matching submissions.":filter==="pending"?"No requests waiting for review.":"No requests in this view."}</p>}
  </Panel>
  {(active==="new"||chosen)&&<Popup title={chosen?human(chosen.type):"New proposal"} close={close} busy={save.saving}>
   {chosen&&<>
    <div className="ws-snapshot"><b>{chosen.title}</b><small>{chosen.submittedByName} · {formatJakartaDate(chosen.createdAt)}</small><StateLabel value={chosen.decision}/></div>
    <p className="ws-copy">{chosen.description}</p>
    {chosen.attachmentUrl?.startsWith("https://")&&<a className="club-link" href={chosen.attachmentUrl} target="_blank" rel="noreferrer">View supporting file<ArrowUpRight size={14}/></a>}
    <div className="ws-history">{chosen.history.map((h,i)=><div key={i}><b>{human(h.action)} · {h.actor}</b><small>{formatJakartaDate(h.timestamp)}</small>{h.note&&<p>{h.note}</p>}</div>)}</div>
    {own&&chosen.decision==="pending"&&<p className="club-note">Your submission needs a decision from another reviewer.</p>}
   </>}
   {(!chosen||revise)&&<form onSubmit={async e=>{
    e.preventDefault();const fields=data(e.currentTarget);
    if(await save.run({...fields,op:chosen?"request.revise":"request.submit",id:chosen?.id},"Submitted for review.")){open("");select(all?"mine":"all");search("");}
   }}>
    {!chosen&&<Field label="Request type" name="type" choices={Object.entries(requests)}/>}
    {!chosen?.taskId&&!chosen?.eventId&&<Field label="Title" name="title" value={chosen?.title}/>}
    <Field label={chosen?"Revised submission":"Details"} name="description" kind="textarea" limit={3000} value={chosen?.description}/>
    {!chosen&&<Field label="Supporting link (optional)" kind="url" name="url" limit={1500} optional/>}
    {save.feedback}<SaveButton busy={save.saving} text={chosen?"Resubmit for review":"Submit for review"}/>
   </form>}
   {!!options.length&&<form onSubmit={async e=>{
    e.preventDefault();const fields=data(e.currentTarget);
    if(await save.run({...fields,op:"request.review",decision,id:chosen?.id},decision==="pending"?"Request reopened.":"Decision saved. The submitter can see it in their dashboard.")){open("");decide("");select(decision);}
   }}>
    <label>Decision<select required value={decision} onChange={e=>decide(e.target.value)}><option value="">Choose a decision</option>{options.map(k=><option key={k} value={k}>{actions[k]}</option>)}</select></label>
    {decision&&<>
     {chosen?.taskId&&decision==="rejected"&&<small>Rejecting this submission cancels the task. Request changes to keep it open.</small>}
     <Field label={decision==="approved"?"Feedback (optional)":"Reason for this decision"} optional={decision==="approved"} name="note" kind="textarea" limit={1200}/>
     {save.feedback}<SaveButton busy={save.saving} text={"Confirm · "+actions[decision]}/></>}
   </form>}
  </Popup>}
 </div>;
}
