// Subscriber addresses only live in D1. A public event is an explicit subset
// of the approved proposal. No review notes, internal budget or meeting link.
import {check,university} from './access.js';
import {signedNotice,noticesOn} from './notices.js';

const now=()=>Math.floor(Date.now()/1000);
const newToken=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const validEmail=value=>value.length<=254&&/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(value)&&value.indexOf('@')<=64;
const schema=[
 'CREATE TABLE IF NOT EXISTS event_subscriptions (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, lang TEXT NOT NULL, token TEXT UNIQUE NOT NULL, requested INTEGER NOT NULL, confirmed INTEGER)',
 'CREATE TABLE IF NOT EXISTS event_outbox (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, subscriber INTEGER NOT NULL REFERENCES event_subscriptions(id) ON DELETE CASCADE, due INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, UNIQUE(event_id,subscriber))',
 'CREATE INDEX IF NOT EXISTS event_due ON event_outbox(due)'
];
export async function ensureEvents(db){
 for(const sql of schema)await db.prepare(sql).run();
}

export async function subscribe(env,mailer,body,identity,limit,ip){
 const db=env.DB;
 check(noticesOn(env),503,'Event mail is unavailable.');
 const email=typeof body?.email==='string'?body.email.trim().toLowerCase():'';
 check(validEmail(email),400,'Enter a valid email address.');
 const lang=body.lang==='id'?'id':'en';
 const verified=university(identity.email)&&identity.email===email;
 await limit(db,'events-ip:'+ip,600,12);
 await limit(db,'events-address:'+email,60,1);
 await ensureEvents(db);
 await db.prepare('DELETE FROM event_subscriptions WHERE confirmed IS NULL AND requested<=?').bind(now()-86400).run();
 if(verified){
  await db.prepare(`INSERT INTO event_subscriptions(email,lang,token,requested,confirmed) VALUES(?,?,?,?,?)
   ON CONFLICT(email) DO UPDATE SET lang=excluded.lang,confirmed=excluded.confirmed,
   token=CASE WHEN confirmed IS NULL THEN excluded.token ELSE token END`).bind(email,lang,newToken(),now(),now()).run();
  return {subscribed:true};
 }
 // A public request never replaces an existing subscription or invalidates a
 // pending confirmation. Respond identically for already-confirmed addresses.
 const row=await db.prepare(`INSERT INTO event_subscriptions(email,lang,token,requested) VALUES(?,?,?,?)
  ON CONFLICT(email) DO UPDATE SET requested=excluded.requested WHERE confirmed IS NULL RETURNING token,lang`)
  .bind(email,lang,newToken(),now()).first();
 if(row){
  await limit(db,'event-confirmations',3600,24);
  const job=await signedNotice(env,'event_confirm',crypto.randomUUID(),email,JSON.stringify({lang:row.lang,token:row.token}));
  const result=await mailer(env,job);
  check(result.sent===true&&result.id===job.id,503,'Confirmation unavailable. Please try again later.');
 }
 return {pending:true};
}
export async function manageSubscription(db,body){
 const {action,token}=body||{};
 check(typeof token==='string'&&/^[a-f0-9]{64}$/.test(token),400,'Invalid link.');
 await ensureEvents(db);
 if(action==='unsubscribe'){
  await db.batch([
   db.prepare('DELETE FROM event_outbox WHERE subscriber IN (SELECT id FROM event_subscriptions WHERE token=? AND confirmed IS NOT NULL)').bind(token),
   db.prepare('DELETE FROM event_subscriptions WHERE token=? AND confirmed IS NOT NULL').bind(token)
  ]);
  return {unsubscribed:true};
 }
 check(action==='confirm',400,'Invalid action.');
 const result=await db.prepare('UPDATE event_subscriptions SET confirmed=?,token=? WHERE token=? AND confirmed IS NULL AND requested>?')
  .bind(now(),newToken(),token,now()-86400).run();
 check(result.meta.changes===1,410,'This link has expired or has already been used.');
 return {subscribed:true};
}

export function publicEvent(e){
 if(!e||e.status!=='published'||!(Date.parse(e.startDate)>Date.now())||!e.publishedAt||!e.registrationUrl||!Number.isSafeInteger(e.feeIDR))return null;
 const {id,title,category,mode,startDate,publicVenue,description,registrationUrl,feeIDR}=e;
 return {id,title,category,mode,startDate,venue:publicVenue,description,registrationUrl,feeIDR,
  speaker:e.speakerName==='To be confirmed'?'':e.speakerName};
}
export async function publicEvents(db){
 const row=await db.prepare("SELECT json_extract(content,'$.events') AS events FROM club WHERE id=1").first();
 return JSON.parse(row?.events||'[]').map(publicEvent).filter(Boolean).sort((a,b)=>Date.parse(a.startDate)-Date.parse(b.startDate));
}
export async function eventStats(db){
 await ensureEvents(db);
 const [counts,queued]=await db.batch([
  db.prepare('SELECT COUNT(*) AS active FROM event_subscriptions WHERE confirmed IS NOT NULL'),
  db.prepare('SELECT event_id AS id,COUNT(*) AS pending FROM event_outbox GROUP BY event_id')
 ]);
 return {subscribers:counts.results[0].active,queue:queued.results};
}

// INSERT ... SELECT snapshots confirmed subscribers in the same transaction
// as publication. Duplicate submissions or a lost revision race cannot fan out.
export async function publication(env,e,revision){
 check(noticesOn(env),503,'Event email is unavailable.');
 check(publicEvent(e),400,'Check the event registration details.');
 await ensureEvents(env.DB);
 return env.DB.prepare(`INSERT INTO event_outbox(id,event_id,subscriber,due)
  SELECT lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-8'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),?,id,?
  FROM event_subscriptions WHERE confirmed IS NOT NULL AND (SELECT revision FROM club WHERE id=1)=?
  ON CONFLICT(event_id,subscriber) DO NOTHING`).bind(e.id,now(),revision);
}
function messageFor(event,subscriber){
 const id=subscriber.lang==='id';
 const when=new Intl.DateTimeFormat(id?'id-ID':'en-GB',{dateStyle:'full',timeStyle:'short',timeZone:'Asia/Jakarta',hourCycle:'h23'}).format(new Date(event.startDate))+' WIB';
 const cost=event.feeIDR===0?(id?'Gratis':'Free'):'Rp'+event.feeIDR.toLocaleString('id-ID');
 const mode=id?({'In-Person':'Tatap muka',Online:'Daring',Hybrid:'Hibrida'}[event.mode]):event.mode;
 return JSON.stringify({...event,when,cost,mode,lang:subscriber.lang,token:subscriber.token});
}
export async function deliverEvents(env,mailer,limit=5){
 if(!noticesOn(env))return 0;
 const db=env.DB;
 await ensureEvents(db);
 await db.prepare('DELETE FROM event_subscriptions WHERE confirmed IS NULL AND requested<=?').bind(now()-86400).run();
 let sent=0;
 for(let i=0;i<limit;i++){
  const job=await db.prepare(`UPDATE event_outbox SET due=?,attempts=attempts+1
    WHERE id=(SELECT id FROM event_outbox WHERE due<=? ORDER BY due,rowid LIMIT 1) RETURNING *`).bind(now()+120,now()).first();
  if(!job)break;
  // Recheck publication, start time and opt-in immediately before delivery.
  const event=(await publicEvents(db)).find(e=>e.id===job.event_id);
  const sub=await db.prepare('SELECT email,lang,token FROM event_subscriptions WHERE id=? AND confirmed IS NOT NULL').bind(job.subscriber).first();
  if(event&&sub){
   try{
    const result=await mailer(env,await signedNotice(env,'event',job.id,sub.email,messageFor(event,sub)));
    if(result.sent!==true||result.id!==job.id)throw Error('No receipt');
    sent++;
   }catch(error){
    await db.prepare('UPDATE event_outbox SET due=? WHERE id=?').bind(now()+Math.min(3600,60*2**Math.min(job.attempts,6)),job.id).run();
    if(error.status===429||error.status===503)break;
    continue;
   }
  }
  await db.prepare('DELETE FROM event_outbox WHERE id=?').bind(job.id).run();
 }
 return sent;
}
