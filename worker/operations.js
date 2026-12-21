import {check,identify,projection,update} from './access.js';
import {permits,isPresident,presidentId,kitReady,requests} from '../src/lib/permissions.ts';

const id=()=>crypto.randomUUID();
const stamp=()=>new Date().toISOString();
function text(v,max=180,required=true){
 check(typeof v==='string'&&v.trim().length<=max&&(!required||v.trim()),400,'Complete the required fields and check their length.');
 return v.trim();
}
function link(v){
 if(!v)return '';
 let url;
 try{url=new URL(text(v,1500))}catch{check(false,400,'Provide a complete HTTPS link.')}
 check(url.protocol==='https:'&&!url.username&&!url.password,400,'Use a secure HTTPS link.');
 return url.href;
}
function choice(v,keys){
 check(keys.includes(v),400,'Choose a valid option.');return v;
}
function number(v,min=0){
 check(Number.isSafeInteger(v)&&v>=min,400,'Enter a valid whole number.');return v;
}
function date(v){
 check(typeof v==='string'&&Number.isFinite(Date.parse(v)),400,'Choose a valid date.');
 return new Date(v).toISOString();
}
function audit(state,actor,action,target,details){
 state.auditLogs=[{id:id(),actorId:actor.id,actorName:actor.fullName,action,target,details,timestamp:stamp()},...state.auditLogs].slice(0,200);
}
function recordResend(state,actor,action,person){
 const last=state.auditLogs.find(row=>row.action===action&&row.target===person.id);
 const kit=action==='RESEND_KIT_LINK';
 check(!last||Date.now()-Date.parse(last.timestamp)>=60000,429,'Please wait one minute between resends to this '+(kit?'member.':'officer.'));
 audit(state,actor,action,person.id,(kit?'Builder Kit':'Dashboard')+' email queued for '+person.fullName);
}
function alert(state,recipientId,title,message,category='approval'){
 state.notifications=[{id:id(),recipientId,title,message,category,read:false,createdAt:stamp()},...state.notifications].slice(0,500);
}
function recordKit(state,m,status,extra={}){
 const previous=state.kitDistributions.find(d=>d.memberId===m.id);
 const row={id:id(),memberId:m.id,memberName:m.fullName,registrationNumber:m.registrationNumber,...previous,status,...extra};
 state.kitDistributions=[row,...state.kitDistributions.filter(d=>d.memberId!==m.id)];
 m.builderKitStatus=status;
}
export function registerKit(state,email,body){
 const m=state.members.find(r=>r.email===email);
 check(m&&kitReady(m)&&m.registrationNumber===body?.registrationNumber,403,'No matching invitation.');
 check(m.builderKitStatus==='invited',409,'This invitation has changed. Refresh your dashboard.');
 check((state.kitFormUrl||'')===(body.formUrl||''),409,'The registration form changed. Refresh and try again.');
 recordKit(state,m,'registered',{registeredAt:stamp()});
 audit(state,{id:m.id,fullName:m.fullName},'KIT_REGISTERED',m.registrationNumber,'Confirmed by member');
}
export function inviteOnApproval(state,m){
 if(!kitReady(m)||m.builderKitStatus!=='eligible')return false;
 recordKit(state,m,'invited',{invitedAt:stamp()});
 audit(state,{id:'club',fullName:'Club portal'},'KIT_INVITE',m.registrationNumber,'Automatic invitation on KTM approval');
 return true;
}
function kit(state,a,b){
 if(b.op==='kit.stock'){
  check(permits(a,'builder_kit','manage'));
  const before=state.builderKitInventory;
  state.builderKitInventory=number(b.stock);
  audit(state,a,'KIT_STOCK','Builder Kits',before+' → '+b.stock+' · '+text(b.note,300));
  return;
 }
 if(b.op==='kit.form'){
  check(isPresident(a));
  state.kitFormUrl=link(b.url);
  audit(state,a,'KIT_FORM','Builder Kits',state.kitFormUrl?'External form updated':'Club registration enabled');
  return;
 }
 const op=choice(b.op,['kit.invite','kit.resend','kit.collect','kit.undo']);
 if(op==='kit.resend')check(isPresident(a));
 else check(permits(a,'builder_kit',op==='kit.collect'?'edit':op==='kit.invite'?'create':'manage'));
 const m=state.members.find(x=>x.id===b.id);
 check(m&&kitReady(m),409,'Only active members with an approved KTM are eligible.');
 const previous=m.builderKitStatus;
 check(previous===b.previous,409,'This record changed. Refresh before continuing.');
 if(op==='kit.resend'){
  check(previous==='invited',409,'Only members still waiting to register can receive another invitation.');
  check(m.email===b.expectedEmail&&m.registrationNumber===b.expectedNumber,409,'Member details changed. Refresh and check the recipient again.');
  check(identify(m.email,state).member?.registrationNumber===m.registrationNumber,409,'Check that the member can sign in with their university email.');
  recordResend(state,a,'RESEND_KIT_LINK',m);
  return;
 }
 const item=state.kitDistributions.find(x=>x.memberId===m.id);
 let note='';
 if(op==='kit.invite'){
  check(previous==='eligible',409,'This member was already invited.');
  recordKit(state,m,'invited',{invitedAt:stamp()});
 }else if(op==='kit.collect'){
  check(m.email!==a.email,403,'Ask another officer to verify your collection.');
  check(previous==='registered',409,'The member must register before pickup.');
  check(text(b.confirm,128).toUpperCase()===m.registrationNumber.toUpperCase(),400,'Registration number does not match.');
  check(state.builderKitInventory>0,409,'No stock available. Update stock before collection.');
  state.builderKitInventory--;
  recordKit(state,m,'collected',{collectedAt:stamp(),verifiedBy:a.id,adjustedStock:true});
 }else{
  note=text(b.note,300);
  check(['collected','invited','registered'].includes(previous),409,'Nothing to undo.');
  if(previous==='collected'){
   if(item?.adjustedStock)state.builderKitInventory++;
   recordKit(state,m,item?.registeredAt?'registered':'eligible',{adjustedStock:false,collectedAt:undefined,verifiedBy:undefined});
  }else if(previous==='registered')recordKit(state,m,'invited',{registeredAt:undefined,invitedAt:stamp()});
  else recordKit(state,m,'eligible',{invitedAt:undefined});
 }
 audit(state,a,op.replace('.','_').toUpperCase(),m.registrationNumber,previous+' → '+m.builderKitStatus+(note?' · '+note:''));
}
function submit(state,a,fields){
 const now=stamp();
 const item={id:id(),...fields,submittedById:a.id,submittedByName:a.fullName,teamId:a.teamId,decision:'pending',
  history:[{action:'submitted',actor:a.fullName,timestamp:now}],createdAt:now,updatedAt:now};
 state.approvals.unshift(item);
 if(a.id!==presidentId)alert(state,presidentId,'New submission',a.fullName+' · '+fields.title);
 audit(state,a,'SUBMIT',item.id,fields.title);
}
function review(state,a,b){
 const q=state.approvals.find(x=>x.id===b.id);
 check(q&&(q.submittedById===a.id||permits(a,'approvals')));
 const task=q.taskId&&state.tasks.find(x=>x.id===q.taskId);
 const legacy=!q.eventId&&q.type==='event_proposal'?state.events.filter(e=>q.title==='Event Proposal: '+e.title&&e.createdBy===q.submittedByName&&e.status==='submitted'):[];
 const event=q.eventId?state.events.find(x=>x.id===q.eventId):legacy.length===1?legacy[0]:null;
 const now=stamp();
 if(b.op==='request.revise'){
  check(q.submittedById===a.id&&q.decision==='revision_required');
  check(task?permits(a,'tasks','edit'):event?permits(a,'events','create'):permits(a,'proposals','create'));
  q.description=text(b.description,3000);
  if(!task&&!event)q.title=text(b.title);
  if(task){check(task.status==='revision_required',409,'Task status changed.');task.status='under_review';}
  if(event){check(event.status==='revision_required',409,'Event status changed.');event.status='submitted';event.description=q.description;}
  q.decision='pending';
  q.history.push({action:'resubmitted',actor:a.fullName,timestamp:now,note:q.description});
  alert(state,q.reviewerId||presidentId,'Revised submission',q.title);
  delete q.reviewerId;delete q.reviewerComment;
 }else{
  const decision=choice(b.decision,['approved','rejected','revision_required','pending']);
  const reopen=decision==='pending';
  check(reopen?isPresident(a):permits(a,'approvals',decision==='approved'?'approve':'reject'));
  check(a.id!==q.submittedById,403,'Another reviewer must decide on your submission.');
  check(reopen?q.decision==='rejected':q.decision==='pending',409,'This request is no longer available for that action.');
  const note=text(b.note||'',1200,decision!=='approved');
  if(event){
   check(event.status===(reopen?'rejected':'submitted'),409,'The event has already changed.');
   event.status=reopen?'submitted':decision;q.eventId=event.id;
  }
  if(task){
   check(task.status===(reopen?'cancelled':'under_review'),409,'The task has already changed.');
   task.status=({approved:'completed',rejected:'cancelled',revision_required:'revision_required',pending:'under_review'})[decision];
   if(decision==='approved')task.progress=100;
  }
  q.decision=decision;q.reviewerId=a.id;q.reviewerComment=note;
  q.history.push({action:reopen?'reopened':decision,actor:a.fullName,timestamp:now,note});
  alert(state,q.submittedById,reopen?'Submission reopened':'Submission '+decision.replaceAll('_',' '),q.title+(note?' · '+note:''));
 }
 q.updatedAt=now;
 audit(state,a,'REQUEST_'+q.decision.toUpperCase(),q.id,q.title);
}
function finance(state,a,b){
 if(b.op==='finance.create'){
  check(permits(a,'finances','create'));
  const row={id:id(),title:text(b.title),amountIDR:number(b.amount,1),type:choice(b.type,['income','expense']),
  category:choice(b.category,['Event Budget','Division Budget','Sponsorship','Reimbursement','Operations']),
  notes:text(b.notes||'',1200,false),receiptUrl:link(b.receiptUrl),teamId:a.teamId,requestedById:a.id,requestedByName:a.fullName,status:'submitted',createdAt:stamp()};
  state.finances.unshift(row);
  alert(state,'AWS-NPU-EXE-004','New finance request',row.title,'finance');
  audit(state,a,'FINANCE_SUBMIT',row.id,row.title);
  return;
 }
 const row=state.finances.find(x=>x.id===b.id);
 const admin=isPresident(a),treasurer=a.accessLevel==='financial_management'&&permits(a,'finances','edit');
 check(row&&(admin||treasurer)&&row.requestedById!==a.id,403,'An independent reviewer is required.');
 const next=b.status;
 if(next==='treasurer_reviewed'&&row.status==='submitted'&&treasurer){
  row.reviewedByTreasurerId=a.id;
  alert(state,presidentId,'Finance request ready',row.title,'finance');
 }else if(next==='president_approved'&&row.status==='treasurer_reviewed'&&admin){
  row.approvedByPresidentId=a.id;
 }else check((next==='completed'&&row.status==='president_approved')||(next==='rejected'&&['submitted','treasurer_reviewed'].includes(row.status)),403,'This finance step is not available.');
 row.status=next;
 alert(state,row.requestedById,'Finance request updated',row.title+' · '+next.replaceAll('_',' '),'finance');
 audit(state,a,'FINANCE_'+next.toUpperCase(),row.id,row.title);
}
function taskAction(state,a,b){
 if(b.op==='task.create'){
  check(permits(a,'tasks','create')&&(b.assignee===a.id||permits(a,'tasks','assign')));
  const to=state.committee.find(x=>x.id===b.assignee);
  check(to&&permits(to,'tasks')&&permits(to,'tasks','edit'),400,'Choose an active assignee who can update tasks.');
  const row={id:id(),title:text(b.title),description:text(b.description,2000),assignedMemberIds:[to.id],assignedTeamId:to.teamId,
    priority:choice(b.priority,['low','medium','high','urgent']),status:'assigned',progress:0,startDate:stamp().slice(0,10),deadline:date(b.deadline).slice(0,10),
    requiresApproval:true,checklist:[],comments:[],createdBy:a.fullName,createdAt:stamp()};
  state.tasks.unshift(row);alert(state,to.id,'New task',row.title,'task');audit(state,a,'ASSIGN_TASK',row.id,to.fullName);return;
 }
 const row=state.tasks.find(x=>x.id===b.id);
 check(row&&permits(a,'tasks','edit')&&(row.assignedMemberIds.includes(a.id)||row.assignedTeamId===a.teamId||permits(a,'tasks','assign')));
 if(b.op==='task.comment'){
  row.comments.push({id:id(),authorId:a.id,authorName:a.fullName,text:text(b.note,1000),createdAt:stamp()});
 }else{
  check(['assigned','in_progress'].includes(row.status),409,'This task is already in review or closed.');
  if(b.op==='task.start'){check(row.status==='assigned',409);row.status='in_progress';}
  else{
   check(b.op==='task.submit',400);
   row.status='under_review';submit(state,a,{type:'task_submission',taskId:row.id,title:row.title,description:text(b.note,3000)});
  }
 }
 audit(state,a,b.op.toUpperCase(),row.id,row.title);
}
export function operate(state,a,b){
 check(typeof b?.op==='string',400,'Choose an action.');
 if(b.op.startsWith('kit.'))kit(state,a,b);
 else if(b.op.startsWith('task.'))taskAction(state,a,b);
 else if(b.op==='request.submit'){
  check(permits(a,'proposals','create'));
  submit(state,a,{type:choice(b.type,Object.keys(requests)),title:text(b.title),description:text(b.description,3000),attachmentUrl:link(b.url)});
 }else if(b.op==='request.review'||b.op==='request.revise')review(state,a,b);
 else if(b.op==='finance.create'||b.op==='finance.review')finance(state,a,b);
 else if(b.op==='event.create'){
  check(permits(a,'events','create'));
  const start=date(b.start),event={id:id(),title:text(b.title),category:choice(b.category,['Workshop','Tech Talk','Hackathon','Study Jam','Community']),
   mode:choice(b.mode,['In-Person','Online','Hybrid']),venue:text(b.venue,400),speakerName:text(b.speaker||'To be confirmed'),budgetIDR:number(b.amount),
   startDate:start,endDate:start,description:text(b.description,1800),status:'submitted',organizingTeamId:a.teamId,attendeeCount:0,createdBy:a.fullName};
  state.events.unshift(event);
  submit(state,a,{type:'event_proposal',title:event.title,eventId:event.id,description:[event.description,start,event.venue,event.speakerName,'IDR '+event.budgetIDR].join('\n')});
 }else if(b.op==='event.advance'){
  const e=state.events.find(x=>x.id===b.id);
  check(e&&permits(a,'events','publish'));
  const next=({approved:'published',published:'completed',completed:'archived'})[e.status];
  check(next&&b.status===next,409,'This event is not ready for that change.');
  if(next==='published'){
   check(Date.parse(e.startDate)>Date.now(),400,'Choose a future event to publish.');
   const registrationUrl=link(b.registrationUrl);
   check(registrationUrl&&registrationUrl.length<=1500&&!registrationUrl.includes('@')&&new URL(registrationUrl).hostname.includes('.'),400,'Provide a public HTTPS registration link.');
   const publicVenue=text(b.publicVenue,240);
   check(!/https?:[/][/]|www[.]/i.test(publicVenue),400,'Give the room or online platform only. Meeting links stay private.');
   e.registrationUrl=registrationUrl;
   e.publicVenue=publicVenue;
   e.feeIDR=number(b.feeIDR);
   e.publishedAt=stamp();
  }
  e.status=next;audit(state,a,'EVENT_STATUS',e.id,next);
 }else if(b.op==='meeting.create'){
  check(permits(a,'meetings','create'));
  const row={id:id(),title:text(b.title),dateISO:date(b.start),teamId:b.all&&isPresident(a)?'all':a.teamId,
    mode:choice(b.mode,['In-Person','Online','Hybrid']),locationOrLink:text(b.venue,400),agenda:text(b.description,1600),attendeeIds:[],createdBy:a.id};
  state.meetings.unshift(row);audit(state,a,'MEETING',row.id,row.title);
 }else if(b.op==='document.create'){
  check(permits(a,'documents','create'));
  const row={id:id(),title:text(b.title),fileUrl:link(text(b.url,1500)),fileType:'Link',folder:choice(b.folder,['Official Letters','Event Proposals','Meeting Minutes','Financial Documents','Project Reports','Appointment Letters','Creative Assets']),uploadedById:a.id,uploadedByName:a.fullName,version:'v1.0',createdAt:stamp()};
  state.documents.unshift(row);audit(state,a,'ADD_DOCUMENT',row.id,row.title);
 }else if(b.op==='certificate.issue'){
  check(permits(a,'certificates','create'));
  const row={id:id(),certificateNumber:'AWS-NPU-CERT-'+String(state.certificates.length+1).padStart(4,'0'),title:'Certificate of Achievement',recipientName:text(b.name),eventOrTrack:text(b.title),issuedAt:stamp(),revoked:false};
  state.certificates.unshift(row);audit(state,a,'ISSUE_CERTIFICATE',row.id,row.recipientName);
 }else if(b.op==='certificate.toggle'){
  const cert=state.certificates.find(x=>x.id===b.id);
  check(cert&&permits(a,'certificates','edit'));cert.revoked=!cert.revoked;audit(state,a,'CERTIFICATE',cert.id,cert.revoked?'Revoked':'Restored');
 }else if(b.op==='announce'){
  check(permits(a,'announcements','publish'));
  const row={id:id(),title:text(b.title),body:text(b.description,3000),authorName:a.fullName,createdAt:stamp(),audience:'all_committee',pinned:false};
  state.announcements.unshift(row);alert(state,'all',row.title,row.body,'announcement');audit(state,a,'PUBLISH',row.id,row.title);
 }else if(b.op==='access.resend'){
  check(isPresident(a)&&b.id!==a.id);
  const person=state.committee.find(c=>c.id===b.id);
  check(person,404,'Unknown committee account.');
  const identity=identify(person.email,state);
  check(person.status==='active'&&identity.role==='committee'&&identity.accountId===person.id,
   409,'Only active committee members who can sign in can receive a dashboard link.');
  check(person.email===b.expectedEmail,409,'The university email changed. Refresh and check the address again.');
  recordResend(state,a,'RESEND_COMMITTEE_LINK',person);
 }else if(b.op==='access'){
  check(isPresident(a)&&b.id!==a.id);
  const person=state.committee.find(c=>c.id===b.id);
  check(person,404,'Unknown committee account.');
  const group=state.committee.map(c=>c!==person?c:{...c,status:b.status,email:text(b.email||'',104,false).toLowerCase()||undefined,permissions:b.permissions});
  const changed=update(state,{committee:group},a);
  const details=[person.status!==b.status?person.status+' → '+b.status:'', (person.email||'')!==b.email?'Login email changed':'', ...Object.keys({...person.permissions,...b.permissions}).filter(k=>JSON.stringify(person.permissions[k])!==JSON.stringify(b.permissions[k])).map(k=>k+' ('+(b.permissions[k]||[]).join(', ')+')')].filter(Boolean);
  state.committee=changed.committee;
  audit(state,a,'ACCOUNT_ACCESS',person.id,details.join(' · ')||'Account saved');
 }else if(b.op==='message'){
  const m={id:id(),senderId:a.id,senderName:a.fullName,senderPortrait:a.portraitUrl,channelId:text(b.channelId,100),text:text(b.text,3000),createdAt:stamp(),readBy:[a.id]};
  const changed=update(state,{messages:[...projection(state,a).messages,m]},a);
  state.messages=changed.messages;
 }else if(b.op==='member.add'){
  check(b.member?.ktmVerification==='pending' && b.member.membershipStatus==='pending' && !b.member.verifiedAt && !state.members.some(m=>m.id===b.member.id),400,'Add a new pending registration.');
  const changed=update(state,{members:[b.member,...projection(state,a).members]},a);
  state.members=changed.members;audit(state,a,'MEMBER_ADD',b.member.id,b.member.fullName);
 }else check(false,400,'Unsupported operation.');
 return state;
}
