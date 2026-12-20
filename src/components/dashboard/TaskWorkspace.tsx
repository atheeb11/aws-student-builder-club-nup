"use client";

import {useState} from "react";
import {ChevronRight,Plus} from "lucide-react";
import {formatJakartaDate,useEnterprise} from "@/context/EnterpriseContext";
import type {CommitteeAccount} from "@/types/enterprise";
import {permits} from "@/lib/permissions";
import {data,Field,Find,human,Panel,Popup,SaveButton,StateLabel,StatusFilters,useSave} from "./WorkspaceUI";

export function TaskWorkspace({account:a,initial="",onReview}:{account:CommitteeAccount;initial?:string;onReview?:(id:string)=>void}){
 const {state}=useEnterprise();
 const save=useSave();
 const [filter,select]=useState("open");
 const [layout,switchView]=useState("list");
 const [query,search]=useState("");
 const [current,show]=useState(initial);
 const [mode,setMode]=useState("");
 const edit=permits(a,"tasks","edit");
 const assign=permits(a,"tasks","assign");
 const candidates=state.committee.filter(c=>c.status==="active"&&(assign||c.id===a.id));
 const task=state.tasks.find(t=>t.id===current);
 const view=state.tasks.filter(t=>filter==="open"?!["completed","cancelled"].includes(t.status):filter==="mine"?t.assignedMemberIds.includes(a.id):filter==="all"||t.status===filter);
 const list=view.filter(t=>[t.title,t.description,human(t.assignedTeamId)].join(" ").toLowerCase().includes(query.toLowerCase().trim())).sort((x,y)=>x.deadline.localeCompare(y.deadline));
 const review=state.approvals.find(q=>q.taskId===task?.id);
 const close=()=>{show("");setMode("");save.clear();};
 return <div className="club-directory">
  <StatusFilters label="Task status" value={filter} onChange={select}
   options={["open","mine","under_review","revision_required","completed","all"].map(value=>({value,label:human(value)}))}/>
  <div className="club-directory-tools"><Find value={query} onChange={search} label="Search tasks or team"/><div className="club-actions">{save.refresh}
   {permits(a,"tasks","create")&&<button className="club-btn primary" onClick={()=>{save.clear();show("create")}}><Plus size={15}/>New task</button>}</div></div>
  {!current&&save.feedback}
  <div className="ws-switch" aria-label="Task layout">{["list","board","workload"].map(k=><button key={k} aria-pressed={layout===k} onClick={()=>switchView(k)}>{human(k)}</button>)}</div>
  {layout==="board"?<div className="ws-board">{["assigned","in_progress","under_review","revision_required","completed","cancelled"].filter(k=>!["cancelled","completed"].includes(k)||list.some(t=>t.status===k)).map(k=>{
    const rows=list.filter(t=>t.status===k);
    return <Panel title={human(k)} key={k} end={<small>{rows.length}</small>}>{rows.map(t=><button className="ws-row" key={t.id} onClick={()=>{save.clear();show(t.id)}}><span className="ws-title"><strong>{t.title}</strong><small>{human(t.priority)} · {t.deadline}</small></span></button>)}</Panel>;
  })}</div>:layout==="workload"?<Panel title="Assignments by officer">{state.committee.filter(c=>c.status==="active"&&(assign||c.teamId===a.teamId)).map(c=>{
    const mine=list.filter(t=>t.assignedMemberIds.includes(c.id));
    return <div key={c.id} className="ws-row"><div className="ws-title"><strong>{c.fullName}</strong><small>{c.teamName}</small></div><b>{mine.length} tasks</b></div>;
  })}</Panel>:<Panel title="Tasks by deadline" end={<small>{list.length} tasks</small>}>
   {list.map(t=><button key={t.id} onClick={()=>{save.clear();show(t.id)}} className="ws-row">
    <span className="ws-date"><b>{t.deadline.slice(8,10)}</b>{new Date(t.deadline).toLocaleDateString("en-GB",{month:"short",timeZone:"Asia/Jakarta"})}</span>
    <span className="ws-title"><strong>{t.title}</strong><small>{human(t.priority)} priority · {state.committee.filter(c=>t.assignedMemberIds.includes(c.id)).map(c=>c.fullName).join(", ")||human(t.assignedTeamId)}</small></span>
    <StateLabel value={t.status}/><ChevronRight size={16}/>
   </button>)}
   {!list.length&&<p className="club-empty">No tasks in this view.</p>}
  </Panel>}
  {current&&<Popup title={task?"Task details":"New task"} close={close} busy={save.saving}>
   {task?<><div className="ws-snapshot"><b>{task.title}</b><small>Due {task.deadline} · {human(task.priority)} priority</small><StateLabel value={task.status}/></div><p>{task.description}</p>
    {task.comments.map(c=><div key={c.id}><small>{c.authorName} · {formatJakartaDate(c.createdAt)}</small><p>{c.text}</p></div>)}
    {review&&onReview&&<button className="club-link" onClick={()=>onReview(review.id)}>View submission and feedback<ChevronRight size={15}/></button>}
    {edit&&<><div className="club-actions">
     {task.status==="assigned"&&<button className="club-btn" disabled={save.saving} onClick={()=>void save.run({op:"task.start",id:task.id},"Task started.")}>Start task</button>}
     <button className="club-btn" onClick={()=>{save.clear();setMode("comment")}}>Add comment</button>
     {["assigned","in_progress"].includes(task.status)&&<button className="club-btn primary" onClick={()=>{save.clear();setMode("submit")}}>Submit work</button>}
    </div>
    {mode&&<form key={mode} onSubmit={async e=>{
      e.preventDefault();if(await save.run({op:"task."+mode,id:task.id,...data(e.currentTarget)},mode==="comment"?"Comment added.":"Submitted for review."))setMode("");
    }}><Field label={mode==="comment"?"Comment":"Work completed and supporting links"} kind="textarea" limit={mode==="comment"?1000:3000} name="note"/><SaveButton text={mode==="comment"?"Post comment":"Submit for review"} busy={save.saving}/></form>}</>}
   </>:<form onSubmit={async e=>{
     e.preventDefault();if(await save.run({op:"task.create",...data(e.currentTarget)},"Task created.")){show("");select("open");search("");}
   }}><Field label="Task title" name="title"/><Field label="Details" name="description" kind="textarea" limit={2000}/>
    <Field label="Assigned to" name="assignee" value={a.id} choices={candidates.map(c=>[c.id,c.fullName])}/>
    <Field label="Priority" name="priority" value="medium" choices={["low","medium","high","urgent"].map(k=>[k,human(k)])}/>
    <Field label="Deadline" name="deadline" kind="date"/><SaveButton text="Create task" busy={save.saving}/>
   </form>}{save.feedback}
  </Popup>}
 </div>;
}
