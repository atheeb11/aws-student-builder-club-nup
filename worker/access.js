import {permits as can,isPresident as president,available,kitReady} from '../src/lib/permissions.ts';
import {membershipForReview} from '../src/lib/memberStatus.ts';
import {officerCard} from '../src/lib/cards.ts';
import {mergeRegistrations} from './registrations.js';
import {DIVISION_ACCOUNTS,INITIAL_ENTERPRISE_STATE} from '../src/data/committeeSeed.ts';

export const university = v => typeof v==='string' && v.length<=104 && /^[a-z0-9]+(?:[._+-][a-z0-9]+)*@nusaputra\.ac\.id$/.test(v);
export function check(ok,status=403,message="Access denied.") {
 if (!ok)throw Object.assign(new Error(message),{status});
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validChannel=(actor,channel)=>channel===actor.teamId ||
 (/^dm:AWS-NPU-[A-Z]+-\d{3}:AWS-NPU-[A-Z]+-\d{3}$/.test(channel)&&channel.split(':').includes(actor.id));
const modules={members:'members',tasks:'tasks',approvals:'approvals',events:'events',meetings:'meetings',finances:'finances',documents:'documents',certificates:'certificates',kitDistributions:'builder_kit',messages:'messages',announcements:'announcements',notifications:'notifications',auditLogs:'audit_logs'};

// Older reviews stored the decision on the KTM only. Carry it into the
// membership view without changing the original review or lifting suspensions.
function reconcileMembership(member){
 if(member.membershipStatus==='suspended')return member;
 const decision=member.ktmVerification;
 if(decision!=='rejected'&&decision!=='resubmit_required')return member;
 const status=membershipForReview[decision];
 if(member.membershipStatus===status&&member.builderKitStatus!=='eligible')return member;
 return {...member,membershipStatus:status,builderKitStatus:member.builderKitStatus==='eligible'?'not_eligible':member.builderKitStatus};
}
export async function readClub(env){
 const row=await env.DB.prepare('SELECT revision,content FROM club WHERE id=1').first();
 const state=row?JSON.parse(row.content):structuredClone(INITIAL_ENTERPRISE_STATE);
 // Existing D1 snapshots predate these profiles. Append only missing IDs.
 // Keep activation, permission edits and archived records intact on every read.
 if(row){
  const ids=new Set(state.committee.map(account=>account.id));
  for(const account of DIVISION_ACCOUNTS){
   if(!ids.has(account.id))state.committee.push(structuredClone(account));
  }
 }
 await mergeRegistrations(env,state);
 state.members=state.members.map(reconcileMembership);
 const admin=state.committee[0];
 admin.email=env.PRESIDENT_EMAIL;
 admin.status='active';
 return {state,revision:row?.revision||0};
}
export function identify(email,state){
 if(!university(email))return email?{wrongDomain:true}:{};
 const officer=state.committee.find(x=>x.email===email);
 const member=state.members.find(x=>x.email===email);
 if(['archived','suspended'].includes(officer?.status)||member?.membershipStatus==='suspended')return {blocked:true};
 const result=officer?.status==='active'?{email,role:president(officer)?'admin':'committee',accountId:officer.id}:{email,role:'member'};
 // The personal portal uses only this email's records, never a workspace projection.
 if(officer)result.officer={card:officerCard(officer),status:officer.status,
  activatedAt:officer.status==='active'?officer.activatedAt:undefined};
 if(member){
  const {fullName,registrationNumber,membershipStatus,ktmVerification,builderKitStatus,faculty,studyProgram,registeredAt,verifiedAt}=member;
  result.member={fullName,registrationNumber,membershipStatus,ktmVerification,builderKitStatus,faculty,studyProgram,registeredAt,
   activatedAt:membershipStatus==='active'&&ktmVerification==='approved'?verifiedAt:undefined};
  if(kitReady(member)&&['invited','registered'].includes(builderKitStatus)&&state.kitFormUrl)result.member.kitFormUrl=state.kitFormUrl;
 }
 return result;
}
export function projection(state,a) {
 const out={...state};
 if(!president(a)){
  out.committee=state.committee.map(c=>c.id===a.id?c:{...c,email:undefined,phone:undefined,nim:undefined,lastLoginAt:undefined,permissions:{}});
  for(const [field,mod] of Object.entries(modules))if(!can(a,mod))out[field]=[];
  if(!can(a,'ktm_verification'))out.members=out.members.map(m=>{const safe={...m};delete safe.ktmUrl;delete safe.ktmNotes;delete safe.verifiedBy;return safe});
  out.approvals=state.approvals.filter(row=>row.submittedById===a.id||can(a,'approvals'));
  out.finances=state.finances.filter(row=>row.requestedById===a.id||can(a,'finances'));
  out.tasks=out.tasks.filter(row=>can(a,'tasks','assign')||row.assignedMemberIds.includes(a.id)||row.assignedTeamId===a.teamId);
  out.meetings=out.meetings.filter(row=>row.teamId==='all'||row.teamId===a.teamId||row.attendeeIds?.includes(a.id));
  out.announcements=out.announcements.filter(row=>row.audience==='all_committee'||row.audience===a.teamId);
  out.notifications=out.notifications.filter(row=>row.recipientId==='all'||row.recipientId===a.id);
  out.auditLogs=[];
  if(!can(a,'builder_kit'))out.builderKitInventory=0;
  if(!can(a,'certificates','create'))out.certificates=out.certificates.filter(x=>x.recipientName===a.fullName || x.recipientEmail===a.email);
 }
 if(!can(a,'builder_kit'))delete out.kitFormUrl;
 out.kitRoster=can(a,'builder_kit')?state.members.filter(kitReady).map(({id,fullName,registrationNumber,builderKitStatus,email})=>({id,fullName,registrationNumber,builderKitStatus,own:email===a.email})):[];
 out.notifications=out.notifications.filter(x=>x.recipientId===a.id||x.recipientId==='all').map(({readBy,...n})=>n.recipientId==='all'?{...n,read:readBy?.includes(a.id)||n.read}:n);
 out.messages=!can(a,'messages')?[]:state.messages.filter(x=>validChannel(a,x.channelId)||(president(a)&&!x.channelId.startsWith('dm:')));
 return out;
}
function allowRow(field,row,old,a){
 const admin=president(a);
 const edit=!!old;
 const unchangedExcept=fields=>Object.keys({...row,...old}).every(k=>fields.includes(k)||same(row[k],old[k]));
 if(field==='messages'){
  check(can(a,'messages','create')&&!edit&&row.senderPortrait===a.portraitUrl&&row.senderId===a.id&&row.senderName===a.fullName&&typeof row.text==='string'&&
   (validChannel(a,row.channelId)||(admin&&!row.channelId.startsWith('dm:'))));
 }
 if(field==='members' && old?.id.startsWith('SHEET-'))check(unchangedExcept(['ktmNotes','ktmVerification','membershipStatus','verifiedAt','verifiedBy','builderKitStatus']),400,'Registration details are read-only.');
 if(field==='members'&&!old)check(row.builderKitStatus==='not_eligible'||(admin&&row.builderKitStatus==='eligible'&&row.ktmVerification==='approved'&&row.membershipStatus==='active'),400,'Invalid initial status.');
 if(field==='members')check(university(row.email)&&typeof row.fullName==='string'&&typeof row.registrationNumber==='string'&&typeof row.nim==='string',400,'Invalid member details.');

 if(field==='notifications'){
  check(can(a,'notifications')&&edit&&unchangedExcept(['read'])&&typeof row.read==='boolean');
  return;
 }
 if(field==='members'&&old&&old.builderKitStatus!==row.builderKitStatus)
   check(admin && old.builderKitStatus==='not_eligible'&&row.builderKitStatus==='eligible'&&old.ktmVerification!=='approved'&&row.ktmVerification==='approved'&&row.membershipStatus==='active',403,'Use Builder Kits to change distribution.');
 if(admin)return;
 check(can(a,modules[field],edit?'edit':'create'));
 if(field==='members'){
   if(edit)check(false,403,'Use registration review to change verification status.');
   else check(row.ktmVerification==='pending'&&row.membershipStatus==='pending'&&row.builderKitStatus==='not_eligible');
 }
}
function inspect(value,depth=0){
 check(depth<16,400,'Invalid data.');
 if(!value||typeof value!=='object')return;
 for(const [key,v] of Object.entries(value)){
  check(!['__proto__','constructor','prototype','passwordHash'].includes(key),400,'Invalid field.');
  if(/(url|link)$/i.test(key)&&v&&!['portraitUrl','posterUrl'].includes(key))check(typeof v==='string'&&/^https:\/\/[^\s]+$/i.test(v),400,'Use HTTPS links only.');
  inspect(v,depth+1);
 }
}
export function validateRights(person,rights){
 check(rights&&typeof rights==='object'&&!Array.isArray(rights),400,'Choose valid permissions.');
 for(const [key,list] of Object.entries(rights)){
   check(Array.isArray(list)&&list.length<=10&&new Set(list).size===list.length,400,'Invalid permission list.');
   for(const action of list){
    check(!['__proto__','constructor','prototype'].includes(key)&&typeof action==='string' && (person.permissions[key]?.includes?.(action)||available(person,key,action)),400,'Unsupported permission.');
   }
 }
}
export function update(state,changes,actor){
 check(changes&&typeof changes==='object'&&!Array.isArray(changes),400);
 inspect(changes);
 const visible=projection(state,actor);
 const result={...state};
 for(const [field,value] of Object.entries(changes)){
  if(field==='auditLogs')continue; // audit records are produced exclusively by the server
  if(field==='committee'){
   check(president(actor));check(Array.isArray(value)&&value.length===state.committee.length,400);
   const emails=new Set();
   result.committee=state.committee.map((c,i)=>{
     const n=value[i];check(c.id===n?.id&&n.accessLevel===c.accessLevel);
     if(president(c))check(same(c,n));
     validateRights(c,n.permissions);
     check(['pending_activation','active','suspended','archived'].includes(n.status));
     if(n.email||n.status==='active'){
      check(university(n.email)&&!emails.has(n.email),400,'Assign a unique university email first.');
      emails.add(n.email);
     }
     return {...c,email:n.email,status:n.status,permissions:n.permissions};
   });
   continue;
  }
  check(['notifications','messages','members'].includes(field),403,'Use the dedicated action for this change.');
  check(Object.hasOwn(modules,field)&&Array.isArray(value));
  const allowed=new Map(visible[field].map(x=>[x.id,x]));
  const all=new Map(state[field].map(x=>[x.id,x]));
  const seen=new Set(), fresh=[],changed=new Map();
  for(const row of value){
   check(row&&typeof row.id==='string'&&row.id.length<128&&!seen.has(row.id),400,'Invalid or duplicate record.');
   seen.add(row.id);
   const old=allowed.get(row.id);
   if(!old)check(!all.has(row.id));
   if(!same(old,row)){
    allowRow(field,row,old,actor);
    if(field==='notifications'&&old?.recipientId==='all'){
     const original=all.get(row.id);
     const read=new Set(original.readBy||[]);
     if(row.read)read.add(actor.id);else read.delete(actor.id);
     changed.set(row.id,{...original,readBy:[...read]});
    }else if(old)changed.set(row.id,row);else fresh.push(row);
   }
  }
  const kept=state[field].map(x=>changed.get(x.id)||x).filter(x=>{
   if(!allowed.has(x.id)||seen.has(x.id))return true;
   return x.id.startsWith('SHEET-') || !(president(actor)&&field==='members');
  });
  result[field]=field==='messages'?[...kept,...fresh]:[...fresh,...kept];
  if(field==='members')result.members=result.members.map(reconcileMembership);
  if(field==='members')check(new Set(result.members.map(m=>m.email)).size===result.members.length,400,'That university email is already linked.');
  if(field==='members')check(new Set(result.members.map(m=>m.registrationNumber)).size===result.members.length,400,'That registration number is already linked.');
  if(field==='notifications')result[field]=result[field].slice(0,500);
 }
 const fields=Object.keys(changes).filter(x=>x!=='auditLogs');
 if(fields.length)result.auditLogs=[{id:crypto.randomUUID(),actorId:actor.id,actorName:actor.fullName,action:'UPDATE',target:fields.join(', '),timestamp:new Date().toISOString()},...state.auditLogs].slice(0,200);
 return result;
}
export async function saveClub(env,revision,state,withNotice){
 const json=JSON.stringify(state);
 check(new TextEncoder().encode(json).length<1800000,413,'Workspace is full. Archive older data.');
 const write=env.DB.prepare('INSERT INTO club(id,revision,content) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,content=excluded.content WHERE club.revision=?').bind(revision+1,json,revision);
 const result=withNotice?await withNotice(write):await write.run();
 check(result.meta.changes===1,409,'The workspace has changed. Please reload before editing.');
 return revision+1;
}
