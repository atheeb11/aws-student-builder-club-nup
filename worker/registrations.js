// Immutable registration snapshots. Only the club workspace owns review decisions.
import {check,university} from './access.js';
const norm = value => String(value || '').trim().toLowerCase();
const keyOf = row => [norm(row.registrationNumber), norm(row.email), norm(row.nim)];
const keys = rows => {
  const index = [new Map(),new Map(),new Map()];
  for (const row of rows) keyOf(row).forEach((key,i)=>{if(key)index[i].set(key,row)});
  return index;
};
function classify(index, row) {
  const found = keyOf(row).map((k,i)=>index[i].get(k));
  if (found.every(v=>!v)) return 'new';
  return found[0] && found.every(x=>x===found[0]) ? 'match' : 'conflict';
}
function toMember(values) {
  if (!Array.isArray(values) || values.length!==16 || !values.every(x=>typeof x==='string'&&x.length<=10000)) return;
  const [date,reg,nim,mail,fullName,,country,dial,phone,faculty,studyProgram,,,,ktmUrl]=values.map(v=>v.trim());
  const email=norm(mail);
  if(!university(email)||!/^AWS-UNP-[0-9]{4}-[0-9]{4,}-[a-zA-Z0-9]+$/.test(reg)||!nim||!fullName) return;
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(date) || !Number.isFinite(Date.parse(date+'+07:00'))) return;
  if(ktmUrl && !/^https:\/\/drive\.google\.com\/(file\/d\/|open\?id=)[\w-]+/.test(ktmUrl)) return;
  const prefix=dial.match(/^\+\d{1,4}/)?.[0] || '';
  return {id:'SHEET-'+reg,registrationNumber:reg,nim,email,fullName,country,phone:phone.startsWith('+')?phone:(prefix+' '+phone).trim(),
    faculty,studyProgram,ktmUrl,registeredAt:date+'+07:00',ktmVerification:'pending',membershipStatus:'pending',builderKitStatus:'not_eligible'};
}
export async function mergeRegistrations(env,state) {
  const {results}=await env.DB.prepare("SELECT payload FROM member_registrations ORDER BY registration_number DESC").all();
  const index=keys(state.members), added=[];
  for(const item of results) {
    const record=toMember(JSON.parse(item.payload));
    if (record && classify(index,record)==='new') added.push(record);
  }
  if(added.length)state.members=[...added,...state.members];
  state.googleSheetsConnected=results.length>0;
}
export async function uploader(req,env,hash) {
  check(req.method==='POST',405,'POST required.');
  const token=req.headers.get('Authorization')?.match(/^Bearer ([0-9a-f]{96})$/)?.[1];
  check(token,401,'Uploader authorization required.');
  const config=await env.DB.prepare('SELECT verifier FROM registration_sync WHERE id=1').first();
  check(config && config.verifier===await hash(token),401,'Uploader authorization required.');
  check(req.headers.get('content-type')?.split(';')[0]==='application/json',415,'JSON required.');
  check(Number(req.headers.get('content-length')||0)<=750000,413);
}
export async function ingest(req,env,hash,readBody) {
  await uploader(req,env,hash);
  const {rows}=await readBody(req);
  check(Array.isArray(rows)&&rows.length>0&&rows.length<=25,400,'Invalid batch.');
  const workspace=await env.DB.prepare('SELECT content FROM club WHERE id=1').first();
  const index=keys(workspace?JSON.parse(workspace.content).members:[]);
  const positions=[], mutations=[], accepted=[];
  for(let i=0;i<rows.length;i++){
    const row=rows[i], record=toMember(row);
    if(!record || classify(index,record)==='conflict'){positions.push(i+1);continue}
    const {registrationNumber,email,nim}=record;
    accepted.push({i,record});
    mutations.push(env.DB.prepare('INSERT INTO member_registrations(registration_number,university_email,nim,payload) VALUES(?,?,?,?) ON CONFLICT DO NOTHING').bind(registrationNumber,email,nim,JSON.stringify(row)));
    mutations.push(env.DB.prepare('SELECT 1 AS present FROM member_registrations WHERE registration_number=? AND university_email=? AND nim=?').bind(registrationNumber,email,nim));
  }
  let added=0,matched=0;
  if(mutations.length){
    const outcomes=await env.DB.batch(mutations);
    for(const [j,{i}] of accepted.entries()){
      if(outcomes[2*j].meta.changes===1)added++;
      else if(outcomes[2*j+1].results.length)matched++;
      else positions.push(i+1);
    }
  }
  await env.DB.prepare('UPDATE registration_sync SET checked_at=CURRENT_TIMESTAMP,batches=batches+1,last_issues=? WHERE id=1').bind(positions.length).run();
  return {ok:true,added,matched,issues:positions.length,positions:positions.sort((a,b)=>a-b)};
}
