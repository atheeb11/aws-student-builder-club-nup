"use client";

import {useState} from "react";
import {ArrowRight,CalendarDays,ChevronRight,Users,UserCheck,FileCheck2,UsersRound,RefreshCw,ArrowUpRight} from "lucide-react";
import {useEnterprise,formatIDR,formatJakartaDate} from "@/context/EnterpriseContext";
import {Initials,Status} from "./PortalUI";
import {reviewLabels} from "@/lib/memberStatus";
import type {ClubMemberRecord,MembershipStatus,MemberVerificationStatus} from "@/types/enterprise";

const colors=["#276399","#e49432","#188279","#8b729f","#b95842","#74859c"];
const when=(date:string)=>!Number.isFinite(Date.parse(date))?"—":new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",day:"numeric",month:"short"}).format(new Date(date));
type Navigate=(page:string,filter?:MembershipStatus|"all",member?:ClubMemberRecord)=>void;
type Stats={totalMembers:number;verifiedMembers:number;pendingRegs:number;committeeCount:number;pendingTasks:number;pendingApprovals:number;kitsDistributed:number;balance:number;upcomingEvents:number};

export function ClubOverview({stats,go}:{stats:Stats;go:Navigate}){
  const {state,refreshRegistrations}=useEnterprise();
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState("");
  async function refresh(){
    if(busy)return;
    setBusy(true);setNote("");
    try{
      const info=await refreshRegistrations();
      setNote(info.issues?"Some registrations need review.":"Updated at "+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit"}).format(new Date())+" WIB");
    }catch{setNote("Could not refresh. Try again.");}
    finally{setBusy(false);}
  }
  const date=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
  const latest=[...state.members].sort((a,b)=>(Date.parse(b.registeredAt)||0)-(Date.parse(a.registeredAt)||0)).slice(0,5);
  const groups=new Map<string,number>();
  for(const row of state.members){
    const name=row.studyProgram?.trim()||"Unspecified";
    groups.set(name,1+(groups.get(name)||0));
  }
  const programs=Array.from(groups,([label,count])=>({label,count})).sort((a,b)=>b.count-a.count);
  if(programs.length>6)programs.push({label:"Other programs",count:programs.splice(5).reduce((n,g)=>n+g.count,0)});
  const perimeter=2*Math.PI*58;
  const segments=programs.map(({label,count},i)=>{
    const offset=programs.slice(0,i).reduce((total,g)=>total+g.count,0);
    const slice=count/state.members.length*perimeter;
    const gap=Math.min(perimeter*.007,slice*.11);
    return <circle key={label} cx="68" cy="68" r="58" fill="none" stroke={colors[i]} strokeWidth="16"
      strokeDasharray={programs.length===1?undefined:`${slice-gap} ${perimeter}`}
      strokeDashoffset={-offset/state.members.length*perimeter}/>;
  });
  const figures=[
    {title:"Registrations",value:stats.totalMembers,icon:Users,open:()=>go("members")},
    {title:"Active members",value:stats.verifiedMembers,icon:UserCheck,open:()=>go("members","active")},
    {title:"Pending review",value:stats.pendingRegs,icon:FileCheck2,open:()=>go("ktm_verification","pending")},
    {title:"Committee members",value:stats.committeeCount,icon:UsersRound,open:()=>go("committee")},
  ];
  const work=[
    ["Committee approvals",stats.pendingApprovals,"approvals"],["Open tasks",stats.pendingTasks,"tasks"],
    ["Upcoming events",stats.upcomingEvents,"events"],["Builder Kits collected",stats.kitsDistributed,"builder_kit"],
    ["Club balance",formatIDR(stats.balance),"finances"],
  ] as const;
  const changes=state.auditLogs.filter(a=>a.target!=="notifications").slice(0,5);
  return <div className="club-overview">
    <div className="club-pagehead">
      <div><h1>Club overview</h1><p><CalendarDays size={15}/>{date}</p></div>
      <div className="club-actions">
        <button className="club-btn" onClick={refresh} disabled={busy}><RefreshCw size={15} className={busy?"animate-spin":""}/>{busy?"Updating…":"Refresh"}</button>
        <button className="club-btn primary" onClick={()=>go("ktm_verification",stats.pendingRegs?"pending":"all")}>Review registrations<ArrowRight size={16}/></button>
      </div>
    </div>
    {note&&<div role="status" className="club-note">{note}</div>}
    <div className="club-figures club-panel">{figures.map(({icon:Icon,title,value,open})=>
      <button key={title} onClick={open}><span><Icon size={17}/>{title}</span><strong>{value}</strong><ArrowUpRight size={16}/></button>
    )}</div>
    <div className="club-columns">
      <section className="club-panel club-recent">
        <div className="club-section-title"><h2>Recent registrations</h2><button className="club-link" onClick={()=>go("members")}>View all<ArrowRight size={15}/></button></div>
        {latest.length===0?<p className="club-empty">New registrations will appear here.</p>:<>
          <div className="club-recrow club-rec-label"><span>Student</span><span>Registered</span><span>Status</span><span/></div>
          {latest.map(m=><button className="club-recrow" key={m.id} onClick={()=>go("members","all",m)}>
            <span className="club-person"><Initials name={m.fullName}/><span><strong>{m.fullName}</strong><small>{m.studyProgram}</small></span></span>
            <time dateTime={m.registeredAt}>{when(m.registeredAt)}</time>
            <span><Status value={m.membershipStatus} label={m.membershipStatus==="resubmit_required"?"Resubmit":undefined}/></span>
            <ChevronRight size={16}/>
          </button>)}
        </>}
      </section>
      <section className="club-panel club-programs">
        <div className="club-section-title"><h2>Study programs</h2></div>
        {programs.length===0?<p className="club-empty">No registrations yet.</p>:<>
          <div className="club-ring" aria-hidden="true">
            <svg viewBox="0 0 136 136" width="148" height="148"><g transform="rotate(-90 68 68)">{segments}</g></svg>
            <div><strong>{state.members.length}</strong><small>{state.members.length===1?"Student":"Students"}</small></div>
          </div>
          <ul>{programs.map((p,i)=><li key={p.label}><i style={{background:colors[i]}}/><span>{p.label}</span><strong>{p.count}</strong></li>)}</ul>
        </>}
      </section>
      <section className="club-panel">
        <div className="club-section-title"><h2>Recent activity</h2><button className="club-link" onClick={()=>go("audit_logs")}>View log<ArrowRight size={15}/></button></div>
        {changes.length===0&&<p className="club-empty">No recent activity.</p>}
        {changes.map(a=>{
          const student=state.members.find(m=>m.id===a.target);
          const decision=a.action==="REOPEN_KTM"?"Reopened":reviewLabels[a.details as MemberVerificationStatus];
          const label=student&&decision?decision+" · "+student.fullName:a.action==="UPDATE"?"Updated "+a.target.replaceAll("_"," "):a.action.replaceAll("_"," ").toLowerCase();
          return <div className="club-activity" key={a.id}><Initials name={a.actorName}/><span><strong>{label}</strong><small>{a.actorName}</small></span><time>{formatJakartaDate(a.timestamp)}</time></div>;
        })}
      </section>
      <section className="club-panel club-operations">
        <div className="club-section-title"><h2>Club operations</h2></div>
        {work.map(([label,count,page])=><button key={page} onClick={()=>go(page)}>{label}<strong>{count}</strong><ChevronRight size={15}/></button>)}
      </section>
    </div>
  </div>;
}
