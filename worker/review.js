import {permits} from '../src/lib/permissions.ts';
import {membershipForReview} from '../src/lib/memberStatus.ts';
import {check} from './access.js';

// A single decision is saved together with its audit trail and an in-app receipt.
// Keep the rest of the current workspace, including any newly arrived registrations.
export function reviewRegistration(state,actor,body) {
  const {id, decision, note, previous, verifiedAt, registrationNumber} = body ?? {};
  check(['approved','rejected','resubmit_required','pending'].includes(decision),400,'Choose a review decision.');
  const reopen = decision === 'pending';
  const operation = decision === 'approved' || reopen ? 'approve' : 'reject';
  check(permits(actor,'ktm_verification',operation),
    403,'Your account cannot make this verification decision.');
  check(typeof note==='string' && note.length<=1500,400,'Use at most 1,500 characters for notes.');
  const m=state.members.find(row=>row.id===id && row.registrationNumber===registrationNumber);
  check(m,404,'Registration not found. Refresh the member list.');
  check(m.email!==actor.email,403,'Ask another reviewer to verify your own registration.');
  check(m.membershipStatus!=='suspended',409,'Membership is suspended. Resolve the suspension before reviewing the KTM.');
  check(m.ktmVerification===previous && (m.verifiedAt??null)===verifiedAt,
    409,'This registration has already changed. Reload to see its latest status.');
  check(m.ktmVerification!=='approved',409,'This registration has already been approved.');
  check(decision!==m.ktmVerification,409,'That decision has already been saved.');
  if(reopen)check(['rejected','resubmit_required'].includes(m.ktmVerification),409,'This registration cannot be reopened.');
  const now=new Date().toISOString();
  const approved=decision==='approved';
  const updated={...m,ktmVerification:decision,ktmNotes:note.trim(),verifiedAt:now,verifiedBy:actor.fullName,
    membershipStatus:membershipForReview[decision],
    builderKitStatus:approved&&m.builderKitStatus==='not_eligible'?'eligible':
      (!approved&&m.builderKitStatus==='eligible'?'not_eligible':m.builderKitStatus)};
  const audit={id:crypto.randomUUID(),actorId:actor.id,actorName:actor.fullName,action:reopen?'REOPEN_KTM':'VERIFY_KTM',
    target:m.id,details:decision,timestamp:now};
  const receipt={id:crypto.randomUUID(),recipientId:actor.id,title:reopen?'Registration reopened':'Registration reviewed',
    message:m.registrationNumber+' · '+decision.replaceAll('_',' '),category:'approval',read:false,createdAt:now};
  return {...state,members:state.members.map(item=>item===m?updated:item),
    auditLogs:[audit,...state.auditLogs].slice(0,200),notifications:[receipt,...state.notifications].slice(0,500)};
}
