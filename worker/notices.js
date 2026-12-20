// Mail is queued in the same D1 transaction as its business event. Nothing in
// the browser supplies the recipient, subject, link or HTML of an invitation.
import {check,readClub,university} from './access.js';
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
 if(kind==='kit'&&m.builderKitStatus==='invited')return kit?.invitedAt;
 if(kind==='registered'&&m.builderKitStatus==='registered')return kit?.registeredAt;
};
export async function queueWrite(env,state,revision,write,{kind,member},before=[]){
 const m=state.members.find(m=>m.id===member);
 const tag=marker(state,m,kind);
 check(tag,409,'Refresh and check the registration before sending.');
 const db=env.DB;
 await db.prepare(schema).run();
 const item=db.prepare(`INSERT INTO club_outbox (id,kind,member,address,marker,created,due)
 SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT revision FROM club WHERE id=1),0)=?`)
  .bind(crypto.randomUUID(),kind,m.id,m.email,tag,time(),time(),revision);
 // A failed optimistic lock must not generate mail. All statements run together.
 const results=await db.batch([...before,item,write]);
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
  const m=state.members.find(x=>x.id===job.member&&x.email===job.address);
  if(now-job.created<604800 && marker(state,m,job.kind)===job.marker){
   try{
    const number=/^[A-Za-z0-9_-]{1,80}$/.test(m.registrationNumber)?m.registrationNumber:'';
    const result=await mailer(env,await signedNotice(env,job.kind,job.id,m.email,number));
    if(result.sent!==true||result.id!==job.id)throw Error('No receipt');
    sent++;
   }catch{
    await db.prepare('UPDATE club_outbox SET due=? WHERE id=?').bind(time()+Math.min(3600,60*2**Math.min(job.attempts,6)),job.id).run();
    console.warn('Club notice deferred',job.kind,job.attempts);
    break;
   }
  }
  await db.prepare('DELETE FROM club_outbox WHERE id=?').bind(job.id).run();
 }
 return {ok:true,sent};
}
