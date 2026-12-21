import {subscribe,manageSubscription,publicEvents,eventStats,publication,deliverEvents} from './events.js';
import {issueCard,verifyCard} from './cards.js';
import {ensureKit,matchMember,verification,validateKit,kitWrite,kitDetails} from './kit.js';
import {activationNotices,deliver,noticesOn,queueWrite,signedNotice} from './notices.js';
import {operate,registerKit,inviteOnApproval} from './operations.js';
import {reviewRegistration} from './review.js';
import {ingest,uploader} from './registrations.js';
import {check,identify,projection,readClub,saveClub,university,update} from './access.js';
import {committeeSignIn,dashboardURL,hasKitAccess,legacyMemberURL,legacySignIn,signInDestination} from '../src/lib/portalRoutes.ts';
import {clubNumber} from '../src/lib/signIn.ts';
import {KIT_URL} from '../src/lib/constants.ts';
const pages=PAGES;
const json=(body,status=200,headers={})=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async str=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str))),x=>x.toString(16).padStart(2,'0')).join('');
const cookie=(name,value,age)=>'__Host-nup-'+name+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age='+age;
const readCookie=(r,name)=>(r.headers.get('Cookie')||'').split(/;\s*/).find(x=>x.startsWith('__Host-nup-'+name+'='))?.split('=')[1]||'';
const now=()=>Math.floor(Date.now()/1000);
const configured=env=>university(env.PRESIDENT_EMAIL)&&/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(env.MAILER_URL||'');
const readBody=async req=>{
 const raw=await req.text();check(raw.length<=1750000,413);
 try{return JSON.parse(raw)}catch{check(false,400,'Invalid JSON.')}
};
async function mailer(env,params){
 check(configured(env),503,'University email sign-in is temporarily unavailable.');
 const r=await fetch(env.MAILER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params),redirect:'follow',signal:AbortSignal.timeout(18000)});
 check(r.ok&&r.headers.get('content-type')?.includes('application/json'),503,'The email service is temporarily unavailable.');
 const data=await r.json();
 check(data.error!=='limited',429,'Please wait before requesting another code.');
 check(!['busy','unavailable'].includes(data.error),503,'The email service is busy. Please try again later.');
 return data;
}
async function limit(db,key,seconds,maximum){
 const keyHash=await hash(key+':'+Math.floor(now()/seconds));
 const hit=await db.prepare('INSERT INTO throttle(key,hits,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits').bind(keyHash,now()+seconds).first();
 check(hit.hits<=maximum,429,'Please wait before requesting another code.');
}
// Only a unique personal registration can select a mailbox. Officer IDs, kit
// submissions and contact emails are never consulted when sending a code.
function registrationEmail(state,number){
 const matches=state.members.filter(m=>clubNumber(m.registrationNumber)===number);
 if(matches.length!==1)return '';
 const email=matches[0].email;
 if(!university(email)||state.members.filter(m=>m.email===email).length!==1)return '';
 return identify(email,state).role?email:'';
}
const challengeId=(token,number)=>hash(number?'member:'+number+':'+token:token);
async function resolveIdentity(req,env){
 const token=readCookie(req,'session');
 if(/^[a-f0-9]{64}$/.test(token)){
  const s=await env.DB.prepare('SELECT email FROM sessions WHERE digest=? AND expires>?').bind(await hash(token),now()).first();
  if(s)return {email:s.email,provider:'email'};
 }
 return {};
}
async function route(req,env,ctx){
 const commit=async (state,revision,jobs,before=[])=>{
  // Keep activation mail queued even during temporary mail configuration outages.
  if(!jobs.length||(!noticesOn(env)&&!jobs.some(job=>job.kind==='committee'))){
   return saveClub(env,revision,state,before.length?async write=>(await env.DB.batch([...before,write])).at(-1):undefined);
  }
  const saved=await saveClub(env,revision,state,write=>queueWrite(env,state,revision,write,jobs,before));
  const send=deliver(env,mailer,Math.min(jobs.length,2)).catch(()=>console.warn('Club notice will retry at next sync'));
  if(ctx?.waitUntil)ctx.waitUntil(send);else await send;
  return saved;
 };
 const url=new URL(req.url), path=url.pathname.replace(/\/+$/,'')||'/',method=req.method;
 const get=method==='GET'||method==='HEAD', api=path.startsWith('/api/');
 if(path==='/api/registrations/deliver'){
  await uploader(req,env,hash);
  check(noticesOn(env),503,'Not configured.');
  const result=await deliver(env,mailer,3);
  result.sent+=await deliverEvents(env,mailer,8);
  return json(result);
 }
 if(path==='/api/registrations/import')return json(await ingest(req,env,hash,readBody));
 if(!get) {
  check(api&&['POST','PATCH'].includes(method),405);
  check(req.headers.get('Origin')===url.origin && (req.headers.get('content-type')||'').split(';')[0]==='application/json',403,'Request origin rejected.');
 }
 if(!api&&!['/admin','/member','/committee'].includes(path)){
  return env.ASSETS.fetch(req);
 }
 if(get&&path==='/api/events')return json({events:await publicEvents(env.DB)});
 if(method==='POST'&&path.startsWith('/api/events/')){
  check(Number(req.headers.get('Content-Length')||0)<2048,413);
  const body=await readBody(req);
  if(path==='/api/events/subscribe'){
   check(configured(env),503,'Email unavailable.');
   return json(await subscribe(env,mailer,body,await resolveIdentity(req,env),limit,req.headers.get('CF-Connecting-IP')||'unknown'));
  }
  if(path==='/api/events/manage')return json(await manageSubscription(env.DB,body));
 }
 if(get&&path==='/api/health'){
  await env.DB.prepare('SELECT (SELECT nim FROM member_registrations LIMIT 1), (SELECT revision FROM club WHERE id=1), (SELECT expires FROM sessions LIMIT 1), (SELECT attempts FROM challenges LIMIT 1), (SELECT hits FROM throttle LIMIT 1)').first();
  const ok=configured(env);
  return json({ok,database:'connected',storage:'cloudflare-d1',backend:'pages-worker',authentication:ok?['university-email']:[]},ok?200:503);
 }
 if(get&&path==='/api/health/kit'){
  await ensureKit(env.DB);
  await env.DB.prepare('SELECT member_id,personal_email,building_number,rt,rw,postal_code,tshirt,hoodie,confirmed_at FROM kit_registrations LIMIT 0').all();
  const ok=Boolean(configured(env)&&noticesOn(env));
  return json({ok,storage:'cloudflare-d1',kitForm:true},ok?200:503);
 }
 if(get&&path==='/api/health/email'){
  check(configured(env),503,'Email codes are not configured.');
  const enabled=noticesOn(env);
  const result=await mailer(env,enabled?await signedNotice(env):{op:'ready'});
  const notices=Boolean(enabled&&result.notices);
  const ok=Boolean(result.ready&&result.emailAvailable&&(!enabled||notices));
  return json({ok,notices,branded:result.branded===true,committee:notices&&result.committee===true,events:notices&&result.events===true},ok?200:503);
 }
 if(method==='POST'&&path==='/api/logout'){
  await env.DB.prepare('DELETE FROM sessions WHERE digest=?').bind(await hash(readCookie(req,'session'))).run();
  return json({ok:true},200,{'Set-Cookie':cookie('session','',0)});
 }
 if(path==='/api/auth/send'&&method==='POST'){
  const input=await readBody(req);
  const byNumber=input?.registrationNumber!==undefined;
  const number=clubNumber(input?.registrationNumber);
  let email=typeof input?.email==='string'?input.email.trim().toLowerCase():'';
  if(byNumber)check(number&&input.email===undefined,400,'Enter your full club registration number.');
  else check(university(email),400,'Use your @nusaputra.ac.id university email.');
  check(configured(env),503,'Email codes are not yet enabled.');
  await limit(env.DB,'addr:'+ (req.headers.get('CF-Connecting-IP')||'unknown'),600,18);
  if(byNumber){
   await limit(env.DB,'reg:'+number,60,1);
   email=registrationEmail((await readClub(env)).state,number);
  }
  await env.DB.batch(['throttle','sessions','challenges'].map(table=>env.DB.prepare('DELETE FROM '+table+' WHERE expires<=?').bind(now())));
  const challenge=random(),id=await challengeId(challenge,number);
  const sendCode=async()=>{
   await limit(env.DB,'e:'+email,60,1);
   const sent=await mailer(env,{op:'send',email,challenge:id});
   check(sent.sent===true,503,'The email could not be sent. Please try again.');
  };
  if(!byNumber)await sendCode();
  // Use the same response and browser cookie for unknown or blocked numbers.
  // Their empty mailbox cannot pass verification or receive any mail.
  await env.DB.prepare('INSERT INTO challenges(digest,email,expires) VALUES(?,?,?)').bind(id,email,now()+600).run();
  if(byNumber&&email){
   const delivery=sendCode().catch(async error=>{
    await env.DB.prepare("UPDATE challenges SET email='' WHERE digest=?").bind(id).run();
    if(error.status!==429)console.warn('Registration sign-in email unavailable');
   });
   if(ctx?.waitUntil)ctx.waitUntil(delivery);else await delivery;
  }
  return json({sent:true},200,{'Set-Cookie':cookie('challenge',challenge,600)});
 }
 if(path==='/api/auth/verify'&&method==='POST'){
  check(configured(env),503,'The email service is temporarily unavailable.');
  const input=await readBody(req);
  const code=String(input?.code||'');
  check(/^\d{8}$/.test(code),400,'Enter all eight digits.');
  const token=readCookie(req,'challenge');
  check(/^[a-f0-9]{64}$/.test(token),401,'Request a new code in this browser.');
  const number=clubNumber(input?.registrationNumber);
  const digest=await challengeId(token,number);
  const attempt=await env.DB.prepare('UPDATE challenges SET attempts=attempts+1 WHERE digest=? AND expires>? AND attempts<5 RETURNING email').bind(digest,now()).first();
  check(attempt,401,'Request a new code in this browser.');
  check(university(attempt.email),401,'Invalid or expired code. Please try again.');
  const answer=await mailer(env,{op:'verify',code,email:attempt.email,challenge:digest});
  check(answer.verified===attempt.email&&answer.challenge===digest,401,'Invalid or expired code. Please try again.');
  const consumed=await env.DB.prepare('DELETE FROM challenges WHERE digest=? AND expires>? RETURNING email').bind(digest,now()).first();
  check(consumed,401,'Request a new code.');
  const {state}=await readClub(env);
  if(number)check(registrationEmail(state,number)===consumed.email,401,'Request a new code.');
  const who=identify(consumed.email,state);
  check(who.role,403,'Account access is suspended. Please contact the president.');
  const session=random(),life=who.accountId?14400:43200;
  await env.DB.prepare('INSERT INTO sessions(digest,email,expires) VALUES(?,?,?)').bind(await hash(session),consumed.email,now()+life).run();
  const result=json({destination:signInDestination(who,number?'member':input?.intent)});
  result.headers.append('Set-Cookie',cookie('session',session,life));
  result.headers.append('Set-Cookie',cookie('challenge','',0));
  return result;
 }
 if(method==='POST'&&path==='/api/cards/verify')return json(await verifyCard(env,await readBody(req),hash));
 const identity=configured(env)?await resolveIdentity(req,env):{};
 const {state,revision}=university(identity.email)?await readClub(env):{state:null};
 const person=identify(identity.email,state);
 if(path==='/api/session'&&get)return json({...person,provider:identity.provider,direct:configured(env)});
 if(!api){
  const oldLink=path===legacyMemberURL&&url.searchParams.get('view')!=='dashboard';
  if(path===legacyMemberURL){
   if(!person.role)return redirect(oldLink?legacySignIn:'/login');
   if(oldLink&&hasKitAccess(person.member))return redirect(KIT_URL);
   return html('member');
  }
  if(!person.role||(path==='/committee'&&!person.accountId))return redirect(committeeSignIn);
  if(path==='/admin'&&person.role!=='admin')return redirect(dashboardURL(person.role));
  return html(path.slice(1));
 }
 check(person.role,identity.email?403:401,'University sign-in required.');
 if(method==='POST'&&path==='/api/cards/issue')return json(await issueCard(env.DB,state,person,await readBody(req),hash));
 if(method==='POST'&&['/api/kit/verify','/api/kit/register'].includes(path)){
   check(Number(req.headers.get('Content-Length')||0)<16000,413,'Form too large.');
   const body=await readBody(req);
   const m=matchMember(state,person.email,body);
   const session=readCookie(req,'session');
   if(path==='/api/kit/verify')return json(await verification(env.DB,session,state,m));
   const data=await validateKit(session,state,m,body);
   registerKit(state,person.email,{registrationNumber:m.registrationNumber,formUrl:body.formUrl});
   const insert=await kitWrite(env.DB,state,revision,m,data);
   const version=await commit(state,revision,[{kind:'registered',member:m.id}],[insert]);
   return json({member:identify(person.email,state).member,revision:version});
 }
 check(person.accountId);
 const actor=state.committee.find(c=>c.id===person.accountId);
 if(path==='/api/kit/details'&&method==='POST')return json(await kitDetails(env.DB,state,actor,await readBody(req)));
 if(path==='/api/events/stats'&&get){
  check(person.role==='admin'||actor.permissions.events?.includes('publish'));
  return json(await eventStats(env.DB));
 }
 if(path==='/api/operations'&&method==='POST'){
   const body=await readBody(req);
   check(body?.revision===revision,409,'The workspace changed. Refresh the dashboard and try again.');
   const previous=state.committee;
   const next=operate(state,actor,body);
   let jobs=[];
   if(body.op==='access')jobs=activationNotices(previous,next,revision);
   if(body.op==='access.resend')jobs=[{kind:'committee',member:body.id,resend:true}];
   if(body.op==='kit.invite')jobs=[{kind:'kit',member:body.id}];
   if(body.op==='kit.resend'){
    check(noticesOn(env)&&configured(env),503,'Kit email is temporarily unavailable. Please try again later.');
    jobs=[{kind:'kit',member:body.id,resend:true}];
   }
   if(body.op==='member.add')jobs=[{kind:'receipt',member:body.member.id}];
   const publishing=body.op==='event.advance'&&body.status==='published';
   const before=publishing?[await publication(env,next.events.find(e=>e.id===body.id),revision)]:[];
   const version=await commit(next,revision,jobs,before);
   if(publishing){
    const send=deliverEvents(env,mailer,5).catch(()=>console.warn('Event delivery deferred to next sync'));
    if(ctx?.waitUntil)ctx.waitUntil(send);else await send;
   }
   return json({state:projection(next,actor),revision:version});
 }
 if(path==='/api/workspace'&&get)return json({state:projection(state,actor),revision});
 if(path==='/api/workspace'&&method==='PATCH'){
   const body=await readBody(req);
   check(body?.revision===revision,409,'Another update was saved. Reload before editing.');
   const next=update(state,body.changes,actor);
   const jobs=body.changes.committee?activationNotices(state.committee,next,revision):[];
   return json({revision:await commit(next,revision,jobs)});
 }
 if(path==='/api/registrations/review'&&method==='POST'){
   const body=await readBody(req);
   const next=reviewRegistration(state,actor,body);
   const m=next.members.find(x=>x.id===body.id);
   const invited=noticesOn(env)&&body.decision==='approved'&&inviteOnApproval(next,m);
   const saved=await commit(next,revision,[{kind:invited?'kit':'review',member:m.id}]);
   return json({state:projection(next,actor),revision:saved});
 }
 if(path==='/api/registrations/sync'&&method==='POST'){
  check(person.role==='admin'||actor.permissions.members?.includes('view'));
  const status=await env.DB.prepare('SELECT checked_at, last_issues FROM registration_sync WHERE id=1').first();
  return json({state:projection(state,actor),registered:state.members.length,revision,checked:status?.checked_at,issues:status?.last_issues});
 }
 return json({error:'Not found'},404);
}
function redirect(path){return new Response(null,{status:302,headers:{Location:path,'Cache-Control':'private, no-store'}})}
function html(name,status=200){
 return new Response(pages[name],{status,headers:{'X-Frame-Options':'SAMEORIGIN','Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'strict-origin-when-cross-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':"base-uri 'self'; object-src 'none'; form-action 'self'"}})
}
const portal={async fetch(req,env,ctx){
 try{return await route(req,env,ctx)}catch(error){
  if(error.status)return json({error:error.message},error.status);
  console.error('Portal request failed',error.name);
  return json({error:'Service temporarily unavailable. Please try again.'},503);
 }
}};
export default portal;
