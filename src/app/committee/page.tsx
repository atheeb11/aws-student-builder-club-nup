"use client";

import {useEffect,useState} from "react";
import {
 ArrowRight,ArrowUpRight,CalendarDays,ChevronRight,ClipboardList,Coins,FileCheck2,
 FileText,Gift,LayoutDashboard,Megaphone,MessageSquare,Plus,ShieldCheck,UserRound,Users,Clock3,
} from "lucide-react";
import {formatJakartaDate,useEnterprise} from "@/context/EnterpriseContext";
import {DashboardShell,type SidebarNavGroup} from "@/components/dashboard/DashboardShell";
import {TaskWorkspace} from "@/components/dashboard/TaskWorkspace";
import {MemberManagement} from "@/components/dashboard/MemberManagement";
import {FinanceWorkspace} from "@/components/dashboard/FinanceWorkspace";
import {CommunicationHub} from "@/components/dashboard/CommunicationHub";
import {ApprovalCenterModule,BuilderKitModule,Announcements,DocumentsAndCertificatesModule,EventsAndMeetingsModule} from "@/components/dashboard/OperationsModules";
import {DigitalIdCard} from "@/components/dashboard/DigitalIdCard";
import {LoadingPortal} from "@/components/dashboard/PortalUI";
import {MyKit} from "@/components/dashboard/BuilderKits";
import {human,Panel,StateLabel,useSave} from "@/components/dashboard/WorkspaceUI";
import {isPresident,permits,modules,rights} from "@/lib/permissions";
import type {CommitteeAccount,DashboardModule,PermissionAction} from "@/types/enterprise";

const shortDate=(v:string)=>!Number.isFinite(Date.parse(v))?"—":new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"Asia/Jakarta"}).format(new Date(v));
function Portrait({person}:{person:CommitteeAccount}){
 // eslint-disable-next-line @next/next/no-img-element
 return <img width={48} height={48} alt="" src={person.portraitUrl}/>;
}
export default function CommitteeDashboardPage(){
 const {state,activeAccount,loading,problem,session}=useEnterprise();
 const [page,choose]=useState("dashboard");
 const [entry,setEntry]=useState("");
 const [preview,setPreview]=useState("");
 const save=useSave();
 const [now,updateNow]=useState(()=>Date.now());
 useEffect(()=>{
  if(!loading&&!activeAccount&&!problem)window.location.replace("/login");
 },[activeAccount,loading,problem]);
 useEffect(()=>{
  const timer=window.setInterval(()=>updateNow(Date.now()),60000);
  return ()=>window.clearInterval(timer);
 },[]);
 if(!activeAccount)return <LoadingPortal message={problem||"Opening committee dashboard…"}/>;
 const admin=isPresident(activeAccount);
 const person=admin&&preview?state.committee.find(c=>c.id===preview)||activeAccount:activeAccount;
 const readOnly=person.id!==activeAccount.id;
 const account=readOnly?{...person,status:"active" as const}:person;
 const can=(m:DashboardModule,k:PermissionAction="view")=>permits(account,m,k);
 const tasks=can("tasks")?state.tasks.filter(t=>(t.assignedMemberIds.includes(account.id)||t.assignedTeamId===account.teamId)&&!["completed","cancelled"].includes(t.status)).sort((x,y)=>x.deadline.localeCompare(y.deadline)):[];
 const mine=state.approvals.filter(q=>q.submittedById===account.id);
 const approvals=can("approvals")?state.approvals:mine;
 const waiting=approvals.filter(q=>q.decision==="pending"&&q.submittedById!==account.id);
 const revisions=mine.filter(q=>q.decision==="revision_required");
 const schedule=[
  ...(can("meetings")?state.meetings.filter(m=>m.teamId==="all"||m.teamId===account.teamId||m.attendeeIds.includes(account.id)).map(m=>({id:m.id,title:m.title,date:m.dateISO,place:m.locationOrLink})):[]),
  ...(can("events")?state.events.filter(e=>e.status==="published").map(e=>({id:e.id,title:e.title,date:e.startDate,place:e.venue})):[]),
 ].filter(e=>Date.parse(e.date)>=now).sort((x,y)=>Date.parse(x.date)-Date.parse(y.date));
 const updates=can("announcements")?state.announcements.filter(n=>n.audience==="all_committee"||n.audience===account.teamId):[];
 const pending=state.members.filter(m=>m.membershipStatus==="pending"&&m.ktmVerification==="pending").length;
 const work:SidebarNavGroup={group:"Workspace",items:[{id:"dashboard",label:"Overview",icon:<LayoutDashboard/>}]};
 if(can("tasks"))work.items.push({id:"tasks",label:"Tasks",icon:<ClipboardList/>,badge:tasks.length});
 if(can("approvals")||can("proposals")||mine.length)work.items.push({id:"approvals",label:can("approvals")?"Approval center":"My submissions",icon:<ShieldCheck/>,badge:waiting.length+revisions.length});
 if(can("events")||can("meetings"))work.items.push({id:"schedule",label:can("events")?can("meetings")?"Events & meetings":"Events":"Meetings",icon:<CalendarDays/>});
 const ops:SidebarNavGroup={group:"Operations",items:[]};
 if(can("members"))ops.items.push({id:"members",label:can("ktm_verification")?"Member verification":"Member directory",icon:<FileCheck2/>,badge:can("ktm_verification")?pending:0});
 if(can("builder_kit"))ops.items.push({id:"kits",label:"Builder Kits",icon:<Gift/>});
 if(can("finances")||can("finances","create")||state.finances.some(x=>x.requestedById===account.id))ops.items.push({id:"finance",label:can("finances")?"Finances":"My budget requests",icon:<Coins/>});
 if(can("documents")||can("certificates"))ops.items.push({id:"files",label:can("documents")?can("certificates")?"Files & certificates":"Documents":"Certificates",icon:<FileText/>});
 const team:SidebarNavGroup={group:"Committee",items:[{id:"team",label:"My team",icon:<Users/>}]};
 if(can("announcements"))team.items.push({id:"news",label:"Announcements",icon:<Megaphone/>});
 if(can("messages"))team.items.push({id:"messages",label:"Messages",icon:<MessageSquare/>});
 team.items.push({id:"profile",label:"Profile & ID card",icon:<UserRound/>});
 const groups=[work,ops,team].filter(g=>g.items.length);
 const enabled=(label:string)=>groups.some(g=>g.items.some(x=>x.id===label));
 const tab=enabled(page)?page:"dashboard";
 const go=(id:string,key="")=>{save.clear();setEntry(key);choose(id);};
 const change=(id:string)=>{setPreview(id);go("dashboard")};
 const upcoming=schedule[0];
 const peers=state.committee.filter(c=>c.teamId===account.teamId);
 const queue=[...revisions,...waiting,...mine.filter(q=>q.decision!=="revision_required")].slice(0,4);
 const action=can("proposals","create")?<button className="club-btn primary" onClick={()=>go("approvals","new")}><Plus size={16}/>New proposal</button>:
  can("ktm_verification")?<button className="club-btn primary" onClick={()=>go("members",pending?"pending":"all")}>Review registrations<ArrowRight size={16}/></button>:
  can("finances")?<button className="club-btn primary" onClick={()=>go("finance")}>View finances<ArrowRight size={16}/></button>:null;
 const latest=updates[0];
 const today=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(now);
 const showLink=(id:string,title="View all")=>readOnly?null:<button className="club-link" onClick={()=>go(id)}>{title}<ArrowRight size={14}/></button>;
 const profile=<Panel title="Officer profile" end={showLink("profile","ID card")}>
   <div className="ws-officer"><Portrait person={person}/><div className="ws-title"><strong>{person.fullName}</strong><small>{person.position}</small><code>{person.id}</code></div></div>
   <ul className="ws-duties">{person.responsibilities.map(r=><li key={r}>{r}</li>)}</ul>
 </Panel>;
 return <DashboardShell title="Committee" portalLabel={account.teamName} navGroups={readOnly?[{group:"Read-only preview",items:work.items.slice(0,1)}]:groups}
  account={activeAccount} activeTab={tab} onSelectTab={id=>go(id)} viewingId={person.id} onSwitchAccount={admin?change:undefined}>
  {readOnly&&<div className="ws-between club-note ws-preview"><p>Read-only preview · {person.fullName} · {human(person.status)}</p><button className="club-link" onClick={()=>change(activeAccount.id)}>Exit preview</button></div>}
  {tab==="dashboard"&&<div className="club-overview">
   <div className="club-pagehead"><div><h1>Committee overview</h1><p><CalendarDays size={15}/>{today} · {account.teamName}</p></div>
    {!readOnly&&<div className="club-actions">{save.refresh}{action}</div>}
   </div>
   {save.feedback}
   {!readOnly&&<MyKit/>}
   {readOnly&&<Panel title="Available pages"><div className="ws-access-summary">{groups.flatMap(g=>g.items).map(i=><span key={i.id}>{i.label}</span>)}</div></Panel>}
   <div className="ws-home">
    <div className="club-directory">
     {can("tasks")&&<Panel title="Open tasks" end={showLink("tasks")}>
      {!tasks.length&&<div className="ws-blank"><ClipboardList size={19}/><div><strong>No open tasks</strong><p>Assignments for you and your team will appear here.</p></div></div>}
      {tasks.slice(0,5).map(t=><button key={t.id} disabled={readOnly} className="ws-row" onClick={()=>go("tasks",t.id)}>
       <span className="ws-title"><strong>{t.title}</strong><small>{human(t.priority)} priority · <span className={Date.parse(t.deadline+"T23:59:59+07:00")<now?"ws-overdue":""}>Due {shortDate(t.deadline)}</span></small></span>
       <StateLabel value={t.status}/><ChevronRight size={15}/></button>)}
     </Panel>}
     {enabled("approvals")&&<Panel title={can("approvals")?"Requests for review":"My submissions"} end={showLink("approvals")}>
      {queue.map(q=><button key={q.id} className="ws-row" disabled={readOnly} onClick={()=>go("approvals",q.id)}>
       <span className="ws-title"><strong>{q.title}</strong><small>{q.submittedByName} · {shortDate(q.updatedAt)}</small></span><StateLabel value={q.decision}/><ChevronRight size={15}/></button>)}
      {!queue.length&&<div className="ws-blank"><ShieldCheck size={19}/><div><strong>No requests waiting</strong><p>Review decisions and feedback will appear here.</p></div></div>}
     </Panel>}
     {!!ops.items.length&&<Panel title="Team responsibilities">
      {ops.items.map(i=><button key={i.id} className="ws-row" disabled={readOnly} onClick={()=>go(i.id)}>{i.icon}<span className="ws-title"><strong>{i.label}</strong></span><small>{i.id==="members"?pending+" pending":i.id==="kits"?state.builderKitInventory+" in stock":i.id==="finance"?state.finances.filter(f=>(can("finances")||f.requestedById===person.id)&&!["completed","rejected"].includes(f.status)).length+" open":""}</small><ArrowUpRight size={15}/></button>)}
     </Panel>}
     {can("announcements")&&<Panel title="Announcements" end={showLink("news")}>
      {latest?<div className="ws-row"><div className="ws-title"><strong>{latest.title}</strong><small>{latest.authorName} · {shortDate(latest.createdAt)}</small><p className="ws-snippet">{latest.body}</p></div></div>:<p className="ws-muted">No announcements yet.</p>}
     </Panel>}
    </div>
    <div className="club-directory">
     {profile}
     {enabled("schedule")&&<Panel title="Schedule" end={showLink("schedule","View")}>
      {schedule.slice(0,3).map(s=><div className="ws-row" key={s.id}><Clock3 size={16}/><div className="ws-title"><small>{formatJakartaDate(s.date)} WIB</small><strong>{s.title}</strong><small>{s.place}</small></div></div>)}
      {!upcoming&&<p className="ws-muted">No upcoming meetings or events.</p>}
     </Panel>}
     <Panel title="My team" end={showLink("team")}>
      {peers.map(peer=><div className="ws-row ws-person" key={peer.id}><Portrait person={peer}/><div className="ws-title"><strong>{peer.fullName}</strong><small>{peer.position}</small></div></div>)}
     </Panel>
    </div>
   </div>
  </div>}
  {!readOnly&&<>
   {tab==="tasks"&&<TaskWorkspace account={account} initial={entry} onReview={id=>go("approvals",id)}/>}
   {tab==="approvals"&&<ApprovalCenterModule account={account} compose={entry==="new"} initial={entry}/>}
   {tab==="members"&&<MemberManagement account={account} initialFilter={entry||"all"}/>}
   {tab==="kits"&&<BuilderKitModule account={account}/>}
   {tab==="finance"&&<FinanceWorkspace account={account}/>}
   {tab==="files"&&<DocumentsAndCertificatesModule account={account}/>}
   {tab==="schedule"&&<EventsAndMeetingsModule account={account}/>}
   {tab==="messages"&&<CommunicationHub account={account}/>}
   {tab==="news"&&<Announcements account={account}/>}
   {tab==="team"&&<Panel title={account.teamName}>{peers.map(peer=><div className="ws-row ws-person" key={peer.id}><Portrait person={peer}/><div className="ws-title"><strong>{peer.fullName}</strong><small>{peer.position} · {peer.id}</small><p>{peer.responsibilities.join(" · ")}</p></div><StateLabel value={peer.status}/></div>)}</Panel>}
   {tab==="profile"&&<div className="ws-home"><div className="club-directory">{profile}
    <Panel title="My access">{modules.filter(m=>can(m)||m==="finances"&&can(m,"create")).map(m=><div key={m} className="ws-row"><div className="ws-title"><strong>{rights[m]![0]}</strong><small>{(Object.keys(rights[m]![1]) as PermissionAction[]).filter(k=>can(m,k)).map(k=>rights[m]![1][k]).join(" · ")}</small></div></div>)}</Panel>
    {session?.member&&<MyKit/>}</div><DigitalIdCard member={account}/></div>}
  </>}
 </DashboardShell>;
}
