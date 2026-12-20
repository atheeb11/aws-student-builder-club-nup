// Mail is queued in the same D1 transaction as its business event. Nothing in
// the browser supplies the recipient, subject, link or HTML of an invitation.
import {check,identify,readClub,university} from './access.js';
import {kitReady} from '../src/lib/permissions.ts';

const schema=`CREATE TABLE IF NOT EXISTS club_outbox (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL, member TEXT NOT NULL,
 address TEXT NOT NULL, marker TEXT NOT NULL, created INTEGER NOT NULL,
 due INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0)`;
export const noticesOn=env=>/^[a-f0-9]{64}$/.test(env.CLUB_NOTICE_KEY||'');
const time=()=>Math.floor(Date.now()/1000);
const marker=(state,m,kind)=>{
 if(!m||!university(m.email)||m.membershipStatus==='suspended')return;
 if(kind==='receipt')return m.ktmVerification==='pending'&&!m.verifiedAt?m.registrationNumber:undefined;
 if(kind==='review')return m.ktmVerification+':'+m.verifiedAt;
 if(!kitReady(m))return;
 const kit=state.kitDistributions.find(k=>k.memberId===m.id);
 // Older invitations may have no timestamp. Keep their marker stable until
 // the invitation is withdrawn, completed or replaced by a new one.
 if(kind==='kit'&&m.builderKitStatus==='invited'&&(!kit||kit.status==='invited'))return kit?.invitedAt||'legacy';
 if(kind==='registered'&&m.builderKitStatus==='registered')return kit?.registeredAt;
};
// Compare validated server accounts, including changes through the workspace API.
// A new revision invalidates retries even if the same email is later reactivated.
export function activationNotices(previous,state,revision){
 const jobs=[];
 for(const account of state.committee){
  const prior=previous.find(c=>c.id===account.id);
  if(account.status!=='active'||(prior?.status==='active'&&prior.email===account.email))continue;
  check(identify(account.email,state).role==='committee',409,'This university account cannot sign in. Check its suspension status first.');
  account.activationRevision=revision+1;
  account.activatedAt=new Date().toISOString();
  jobs.push({kind:'committee',member:account.id},{kind:'committee_admin',member:account.id});
 }
 return jobs;
}
function noticeDetails(env,state,{kind,member}){
 if(kind==='committee'||kind==='committee_admin'){
  const officer=state.committee.find(c=>c.id===member);
  if(officer?.status!=='active')return;
  const identity=identify(officer.email,state);
  if(identity.role!=='committee'||identity.accountId!==officer.id)return;
  const admin=kind==='committee_admin';
  // Officers activated before invitations existed have no activation revision.
  // A later activation or address change replaces this marker automatically.
  const tag=String(officer.activationRevision??'legacy');
  return {address:admin?env.PRESIDENT_EMAIL:officer.email,tag,number:admin?officer.email:officer.id};
 }
 const m=state.members.find(m=>m.id===member);
 const tag=marker(state,m,kind);
 if(tag)return {address:m.email,tag,number:/^[A-Za-z0-9_-]{1,80}$/.test(m.registrationNumber)?m.registrationNumber:''};
}
export async function queueWrite(env,state,revision,write,jobs,before=[]){
 const db=env.DB;
 await db.prepare(schema).run();
 const items=[];
 for(const job of jobs){
  const notice=noticeDetails(env,state,job);
  check(notice&&university(notice.address),409,'Refresh and check the account before sending.');
  // A pending invitation already has a stable delivery ID. Do not duplicate
  // it while the original message is in flight or waiting for a retry.
  if(job.resend){
   const pending=await db.prepare(`SELECT id FROM club_outbox
    WHERE kind=? AND member=? AND address=? AND marker=? AND created>? LIMIT 1`)
    .bind(job.kind,job.member,notice.address,notice.tag,time()-604800).first();
   check(!pending,409,(job.kind==='kit'?'A kit invitation':'A dashboard email')+' is already queued for this address. Delivery retries automatically.');
  }
  items.push(db.prepare(`INSERT INTO club_outbox (id,kind,member,address,marker,created,due)
   SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT revision FROM club WHERE id=1),0)=?`)
   .bind(crypto.randomUUID(),job.kind,job.member,notice.address,notice.tag,time(),time(),revision));
 }
 // A failed optimistic lock must not generate mail. All statements run together.
 const results=await db.batch([...before,...items,write]);
 return results.at(-1);
}
export async function signedNotice(env,kind='probe',id=crypto.randomUUID(),email='',number=''){
 const ts=Date.now(),enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(env.CLUB_NOTICE_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const signature=await crypto.subtle.sign('HMAC',key,enc.encode(JSON.stringify([kind,id,email,number,ts])));
 const mac=Array.from(new Uint8Array(signature),b=>b.toString(16).padStart(2,'0')).join('');
 return {op:'notice',kind,id,email,number,ts,mac};
}
export async function deliver(env,mailer,limit=1){
 if(!noticesOn(env))return {ok:false};
 const db=env.DB;
 await db.prepare(schema).run();
 let sent=0;
 for(let i=0;i<limit;i++){
  const now=time();
  // Lease one job. A timeout is retried with the same idempotency key.
  const job=await db.prepare(`UPDATE club_outbox SET due=? , attempts=attempts+1
    WHERE id=(SELECT id FROM club_outbox WHERE due<=? ORDER BY created,id LIMIT 1) RETURNING *`).bind(now+90,now).first();
  if(!job)break;
  const {state}=await readClub(env);
  const notice=noticeDetails(env,state,job);
  const blocked=job.kind==='kit'&&identify(job.address,state).blocked;
  if(!blocked && now-job.created<604800 && notice && notice.tag===job.marker && notice.address===job.address){
   try{
    const result=await mailer(env,await signedNotice(env,job.kind,job.id,notice.address,notice.number));
    if(result.sent!==true||result.id!==job.id)throw Error('No receipt');
    sent++;
   }catch{
    await db.prepare('UPDATE club_outbox SET due=? WHERE id=?').bind(time()+Math.min(3600,60*2**Math.min(job.attempts,6)),job.id).run();
    console.warn('Club notice deferred',job.kind,job.attempts);
    if(job.kind!=='committee'&&job.kind!=='committee_admin')break;
    continue;
   }
  }
  await db.prepare('DELETE FROM club_outbox WHERE id=?').bind(job.id).run();
 }
 return {ok:true,sent};
}
