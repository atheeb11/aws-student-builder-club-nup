import type {CommitteeAccount, DashboardModule, PermissionAction} from "../types/enterprise";

export type Rights=CommitteeAccount["permissions"];
export type Action=PermissionAction;
export const presidentId="AWS-NPU-EXE-001";
export const isPresident=(a:CommitteeAccount)=>a.id===presidentId && a.accessLevel==="super_admin";
export const rights:Partial<Record<DashboardModule,[string,Partial<Record<Action,string>>]>>={
  members:["Member directory",{view:"View records",create:"Add members",edit:"Enable review",export:"Export CSV"}],
  ktm_verification:["Student IDs (KTM)",{view:"View KTM",approve:"Approve or reopen",reject:"Reject or request a new KTM"}],
  builder_kit:["Builder Kits",{view:"View distribution",create:"Invite",edit:"Record pickup",manage:"Adjust stock or correct records"}],
  proposals:["My proposals",{view:"Track submissions",create:"Submit and revise"}],
  approvals:["Committee approvals",{view:"View all requests",approve:"Approve",reject:"Reject or request changes"}],
  tasks:["Tasks",{view:"View",create:"Create",assign:"Assign to others",edit:"Update and submit"}],
  events:["Events",{view:"View",create:"Propose",publish:"Publish approved events"}],
  meetings:["Meetings",{view:"View",create:"Schedule"}],
  finances:["Finances",{view:"View full ledger",create:"Submit a request",edit:"Treasurer review"}],
  documents:["Documents",{view:"View",create:"Add link"}],
  certificates:["Certificates",{view:"View own",create:"Issue",edit:"Revoke or restore"}],
  announcements:["Announcements",{view:"View",create:"Compose",publish:"Publish to committee"}],
  messages:["Messages",{view:"Read",create:"Send"}],
  notifications:["Notifications",{view:"Read and mark as read"}],
};
export const modules=Object.keys(rights) as DashboardModule[];
export function available(a:CommitteeAccount,m:DashboardModule,k:Action){
  return Object.hasOwn(rights,m) && Object.hasOwn(rights[m]![1],k) && !(m==="finances"&&k==="edit"&&a.accessLevel!=="financial_management");
}
export function permits(a:CommitteeAccount,m:DashboardModule,k:Action="view"):boolean{
  if(a.status!=="active")return false;
  if(isPresident(a))return true;
  const has=(mod:DashboardModule,act:Action)=>!!a.permissions?.[mod]?.includes(act);
  if(!has(m,k))return false;
  if(k!=="view" && !has(m,"view") && !(m==="finances"&&k==="create"))return false;
  if(m==="ktm_verification"&&(!has("members","view")||(k!=="view"&&!has("members","edit"))))return false;
  if(m==="finances"&&k==="edit"&&a.accessLevel!=="financial_management")return false;
  if(m==="announcements"&&k==="publish"&&!has(m,"create"))return false;
  if(m==="certificates"&&k==="edit"&&!has(m,"create"))return false;
  if(m==="tasks"&&k==="assign"&&!has(m,"create"))return false;
  return true;
}
export function changeGrant(input:Rights,m:DashboardModule,k:Action,checked:boolean){
 const next={...input};
 const mark=(key:DashboardModule,act:Action,on=true)=>{
   const list=new Set(next[key]||[]);
   if(on)list.add(act);else list.delete(act);
   next[key]=[...list];
 };
 mark(m,k,checked);
 if(checked){
   if(!(m==="finances"&&k==="create"))mark(m,"view");
   if(m==="ktm_verification"){mark("members","view");if(k!=="view")mark("members","edit");}
   if(k==="assign"||(m==="announcements"&&k==="publish")||(m==="certificates"&&k==="edit"))mark(m,"create");
 }else{
   if(k==="view"){
     next[m]=(next[m]||[]).filter(act=>m==="finances"&&act==="create");
     if(m==="members")next.ktm_verification=[];
   }
   if(m==="members"&&k==="edit")next.ktm_verification=(next.ktm_verification||[]).filter(act=>act==="view");
   if(k==="create"){
     if(m==="tasks")mark(m,"assign",false);
     if(m==="announcements")mark(m,"publish",false);
     if(m==="certificates")mark(m,"edit",false);
   }
 }
 return next;
}
export const requests={
 event_proposal:"Event proposal",project_proposal:"Project proposal",social_design:"Design or social post",
 sponsorship:"Sponsorship",meeting_minutes:"Meeting minutes",official_letter:"Official letter",
 deadline_extension:"Deadline extension",announcement:"Announcement",certificate:"Certificate"
};
export const kitReady=(m:{membershipStatus:string;ktmVerification:string;builderKitStatus:string})=>
 m.membershipStatus==="active"&&m.ktmVerification==="approved"&&m.builderKitStatus!=="not_eligible";
