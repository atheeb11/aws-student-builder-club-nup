import schema from '../drizzle/0002_kit.sql';
import {check} from './access.js';
import {kitReady,isPresident,permits} from '../src/lib/permissions.ts';
import {keys,invalidField,sizes} from '../src/lib/kit.ts';

const distribution=(s,m)=>s.kitDistributions.find(k=>k.memberId===m.id);
const confirmed=m=>['registered','collected'].includes(m.builderKitStatus);
export async function ensureKit(db){
 await db.prepare(schema.trim()).run();
}
export function matchMember(state,email,input){
 const m=state.members.find(r=>r.email===email);
 check(m&&kitReady(m)&&['invited','registered','collected'].includes(m.builderKitStatus),403,'An approved membership and a kit invitation are required.');
 check(typeof input?.registrationNumber==='string'&&m.registrationNumber.toUpperCase()===input.registrationNumber.trim().toUpperCase(),403,'This number does not match your signed-in account. Check your club registration email.');
 return m;
}
// A short-lived proof belongs to one signed-in session and one specific invitation.
// Never return the session key or put verification or address details in a URL.
async function sign(session,state,m,expires){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(session),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const scope=JSON.stringify(['nup-kit-v1',m.id,m.email,m.registrationNumber,distribution(state,m)?.invitedAt||null,state.kitFormUrl||'',expires]);
 const result=await crypto.subtle.sign('HMAC',key,enc.encode(scope));
 return Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function verification(db,session,state,m){
 await ensureKit(db);
 if(confirmed(m)){
  const saved=await currentDetails(db,state,m,false);
  return {complete:true,status:m.builderKitStatus,saved};
 }
 const expires=Date.now()+30*60*1000;
 return {expires,proof:await sign(session,state,m,expires)};
}
export async function validateKit(session,state,m,body){
 check(!confirmed(m),409,'You have already registered for this kit. Reload to see your confirmation.');
 check(Number.isSafeInteger(body.expires)&&body.expires>Date.now()&&body.proof===await sign(session,state,m,body.expires),409,'Verify your member number again before continuing.');
 check(body.confirmed===true,400,'Confirm your details before submitting.');
 const d={};
 for(const k of keys){
  const val=body[k]??(k==='unit'?'':null);
  check(typeof val==='string',400,'Complete your contact and address details.');
  d[k]=val.trim();
  const error=invalidField(k,d[k],m.email);
  check(!error,400,error);
 }
 d.phone=d.phone.replace(/[ ().-]/g,'');
 d.rt=d.rt.padStart(3,'0');d.rw=d.rw.padStart(3,'0');
 check(sizes.includes(body.tshirt)&&sizes.includes(body.hoodie),400,'Select both garment sizes.');
 return {...d,tshirt:body.tshirt,hoodie:body.hoodie};
}
export async function kitWrite(db,state,revision,m,data){
 await ensureKit(db);
 const values=[m.id,m.registrationNumber,m.email,m.fullName,...keys.map(k=>data[k]),data.tshirt,data.hoodie,distribution(state,m).registeredAt];
 const columns=['member_id','registration_number','university_email','full_name','personal_email','phone','street','building_number','unit','rt','rw','postal_code','village','district','city','province','tshirt','hoodie','confirmed_at'];
 // Only an explicitly reopened registration can reach this write a second time.
 // A concurrent change cancels the whole batch by making every write a no-op.
 return db.prepare('INSERT INTO kit_registrations ('+columns.join(',')+') SELECT '+values.map(()=>'?').join(',')+
  ' WHERE COALESCE((SELECT revision FROM club WHERE id=1),0)=? ON CONFLICT(member_id) DO UPDATE SET '+
  columns.slice(1).map(c=>c+'=excluded.'+c).join(',')).bind(...values,revision);
}
async function currentDetails(db,state,m,privateFields){
 const timestamp=distribution(state,m)?.registeredAt;
 if(!timestamp)return null;
 const cols=privateFields?',personal_email AS personalEmail,phone,street,building_number AS buildingNumber,unit,rt,rw,postal_code AS postalCode,village,district,city,province':'';
 return await db.prepare('SELECT tshirt,hoodie,confirmed_at AS confirmedAt'+cols+
  ' FROM kit_registrations WHERE member_id=? AND university_email=? AND registration_number=? AND confirmed_at=?')
  .bind(m.id,m.email,m.registrationNumber,timestamp).first()||null;
}
export async function kitDetails(db,state,actor,body){
 check(permits(actor,'builder_kit','edit')||permits(actor,'builder_kit','manage'));
 const m=state.members.find(r=>r.id===body?.id);
 check(m&&kitReady(m)&&confirmed(m),404,'No active kit registration found.');
 await ensureKit(db);
 return {details:await currentDetails(db,state,m,isPresident(actor))};
}
