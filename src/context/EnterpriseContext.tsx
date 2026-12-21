"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
  useSyncExternalStore,
} from "react";
import { readPreference, savePreference } from "@/lib/preferences";
import { KIT_URL } from "@/lib/constants";
import { committeeSignIn } from "@/lib/portalRoutes";
import type { Card } from "@/lib/cards";
import { permits } from "@/lib/permissions";
import { membershipForReview } from "@/lib/memberStatus";
import { INITIAL_ENTERPRISE_STATE } from "@/data/committeeSeed";
import {
  AuditLogEntry,
  CommitteeAccount,
  ClubMemberRecord,
  MemberVerificationStatus,
  DashboardModule,
  EnterpriseState,
  NotificationItem,
  PermissionAction,
} from "@/types/enterprise";

const THEME_STORAGE_KEY = "aws_sbc_dash_theme";

const storeListeners = new Set<() => void>();
function subscribeStore(cb: () => void) {
  storeListeners.add(cb);
  return () => {
    storeListeners.delete(cb);
  };
}
function notifyStore() {
  storeListeners.forEach((l) => l());
}

function getThemeSnapshot(): boolean {
  return readPreference(THEME_STORAGE_KEY) === "dark";
}

interface EnterpriseContextValue {
  state: EnterpriseState;
  loading: boolean;
  activeAccount: CommitteeAccount | null;
  logout: () => Promise<void>;
  session: PortalSession | null;
  problem: string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  hasPermission: (module: DashboardModule, action?: PermissionAction) => boolean;
  operate: (body: Record<string,unknown>)=>Promise<void>;
  updateState: (updater: (prev: EnterpriseState) => EnterpriseState) => void;
  refreshRegistrations: () => Promise<{registered:number;checked?:string;issues?:number}>;
  reviewMember: (member: ClubMemberRecord, decision: MemberVerificationStatus, note: string) => Promise<void>;
  logAudit: (action: string, target: string, details?: string) => void;
  pushNotification: (
    recipientId: string,
    title: string,
    message: string,
    category: NotificationItem["category"]
  ) => void;
}

const EnterpriseContext = createContext<EnterpriseContextValue | null>(null);

let rupiah: Intl.NumberFormat | undefined;
let jakarta: Intl.DateTimeFormat | undefined;

export function formatIDR(amount: number): string {
  rupiah ??= new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
  return rupiah.format(amount);
}

export function formatJakartaDate(iso?: string): string {
  const timestamp = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(timestamp)) return "—";
  jakarta ??= new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return jakarta.format(timestamp);
}

export interface PortalSession {
  email?:string;
  role?:"admin"|"committee"|"member";
  accountId?:string;
  member?:Pick<ClubMemberRecord,"fullName"|"registrationNumber"|"membershipStatus"|"ktmVerification"|"builderKitStatus"|"faculty"|"studyProgram"|"registeredAt"> & {activatedAt?:string;kitFormUrl?:string};
  officer?:{card:Card;status:"active"|"pending_activation";activatedAt?:string};
  provider?:"email";
  direct:boolean;
  wrongDomain?:boolean;
  blocked?:boolean;
}
export function EnterpriseProvider({children}:{children:React.ReactNode}) {
  const [state,setState]=useState<EnterpriseState>(INITIAL_ENTERPRISE_STATE);
  const [session,setSession]=useState<PortalSession|null>(null);
  const [loading,setLoading]=useState(true);
  const [problem,setProblem]=useState("");
  const latest=useRef(state);
  const revision=useRef(0);
  const queue=useRef(Promise.resolve());
  const failed=useRef(false);
  useEffect(()=>{
    let live=true;
    async function open(){
      try {
        const res=await fetch("/api/session",{cache:"no-store",signal:AbortSignal.timeout(18000)});
        if(!res.ok) throw Error();
        const profile:PortalSession=await res.json();
        if(!live)return;
        // Public team profiles and kit registration do not need the officers' workspace.
        const route = window.location.pathname.replace(/\/+$/, "");
        if(profile.accountId && (route === "/admin" || route === "/committee")){
          const reply=await fetch("/api/workspace",{cache:"no-store",signal:AbortSignal.timeout(25000)});
          if(!reply.ok)throw Error();
          const snapshot=await reply.json();
          if(!live)return;
          revision.current=snapshot.revision;
          latest.current=snapshot.state;
          setState(snapshot.state);
        }
        setSession(profile);
      }catch{if(live)setProblem("Could not open your session. Refresh the page to try again.")}
      finally{if(live)setLoading(false)}
    }
    void open();
    const restore=(event:PageTransitionEvent)=>{if(event.persisted) location.reload()};
    window.addEventListener("pageshow",restore);
    return ()=>{live=false;window.removeEventListener("pageshow",restore)};
  },[]);
  useEffect(()=>{
    if(!session?.role)return;
    let pending:AbortController | undefined;
    const refreshSession=async()=>{
      pending?.abort();
      const controller=new AbortController();
      pending=controller;
      try {
        const response=await fetch("/api/session",{cache:"no-store",signal:controller.signal});
        if(!response.ok)return;
        const profile:PortalSession=await response.json();
        if(controller.signal.aborted)return;
        if(profile.role!==session.role || profile.email!==session.email || profile.accountId!==session.accountId){location.reload();return;}
        // Opening the keyboard or returning from another app can refocus the tab.
        // Keep the existing context when the session payload is unchanged.
        setSession(current=>JSON.stringify(current)===JSON.stringify(profile)?current:profile);
      }catch{ /* Keep the previous view if offline. */ }
    };
    window.addEventListener("focus",refreshSession);
    return ()=>{pending?.abort();window.removeEventListener("focus",refreshSession);};
  },[session?.email,session?.role,session?.accountId]);
  const logout=useCallback(async()=>{
    await queue.current;
    try{
      const out=await fetch("/api/logout",{method:"POST",signal:AbortSignal.timeout(15000),headers:{"Content-Type":"application/json"},body:"{}"});
      if(!out.ok)throw Error();
      setState(INITIAL_ENTERPRISE_STATE);setSession(null);
      const path=window.location.pathname.replace(/\/+$/,"");
      const committee=["/committee","/admin"].includes(path)||
        (path==="/login"&&new URLSearchParams(window.location.search).get("portal")==="committee");
      location.replace(path===KIT_URL?KIT_URL:committee?committeeSignIn:"/login");
    }catch{setProblem("Sign-out could not be confirmed. Please try again.")}
  },[]);
  const darkMode = useSyncExternalStore(subscribeStore,getThemeSnapshot,()=>false);
  const toggleDarkMode=useCallback(()=>{
    savePreference(THEME_STORAGE_KEY,getThemeSnapshot()?"light":"dark");notifyStore();
  },[]);
  const updateState = useCallback((updater:(prev:EnterpriseState)=>EnterpriseState)=>{
    if(!session?.accountId || failed.current)return;
    const prev=latest.current;
    const next=updater(prev);
    const changes=Object.fromEntries(Object.entries(next).filter(([k,v])=>prev[k as keyof EnterpriseState]!==v));
    if(Object.keys(changes).length===0)return;
    latest.current=next;
    setState(next);
    if(Object.keys(changes).every(k=>k==="auditLogs"))return;
    queue.current=queue.current.then(async()=>{
      if(failed.current)return;
      try {
        const res=await fetch("/api/workspace",{method:"PATCH",signal:AbortSignal.timeout(25000),headers:{"Content-Type":"application/json"},body:JSON.stringify({revision:revision.current,changes})});
        const reply=await res.json();
        if(!res.ok)throw Error(reply.error||"Your update could not be saved.");
        revision.current=reply.revision;
      }catch(error){
        failed.current=true;
        setProblem((error instanceof Error?error.message:"Unable to save.")+" Reload to see the saved version.");
      }
    });
  },[session]);
  const refreshRegistrations = useCallback(async()=>{
    const prior=queue.current;
    await prior;
    if(!session?.accountId || failed.current)throw Error("Reload before refreshing registrations.");
    const response=await fetch("/api/registrations/sync",{
      method:"POST",headers:{"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(25000)
    });
    const snapshot=await response.json();
    if(!response.ok || !snapshot.state)throw Error(snapshot.error || "Unable to refresh registrations.");
    if(prior!==queue.current)throw Error("Another update is being saved. Refresh registrations again.");
    revision.current=snapshot.revision;
    latest.current=snapshot.state;
    setState(snapshot.state);
    return {registered:snapshot.registered,checked:snapshot.checked,issues:snapshot.issues};
  },[session]);
  const reviewMember = useCallback<EnterpriseContextValue["reviewMember"]>((member, decision, note) => {
    // Serialize behind any pending edits. Do not show success until D1 confirms the save.
    const operation = queue.current.then(async () => {
      if (!session?.accountId || failed.current) throw Error("Reload the dashboard before reviewing this registration.");
      const response = await fetch("/api/registrations/review", {
        signal: AbortSignal.timeout(25000),
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({id:member.id,registrationNumber:member.registrationNumber,decision,note,
          previous:member.ktmVerification,verifiedAt:member.verifiedAt ?? null}),
      });
      if (response.status===401) throw Error("Your session has expired. Sign in again to review this member.");
      const reply = await response.json();
      if (!response.ok) throw Error(reply.error || "The decision could not be saved. Please try again.");
      const saved:EnterpriseState=reply.state;
      const changed=saved?.members?.find(item=>item.id===member.id);
      if (!changed || changed.ktmVerification!==decision || changed.membershipStatus!==membershipForReview[decision])
        throw Error("The saved status could not be confirmed. Reload before trying again.");
      revision.current=reply.revision;
      latest.current=saved;
      setState(saved);
    });
    queue.current=operation.catch(()=>{});
    return operation;
  },[session]);
  const activeAccount=state.committee.find(c=>c.id===session?.accountId)||null;
  const hasPermission = useCallback(
    (module: DashboardModule, action: PermissionAction = "view") => !!activeAccount && permits(activeAccount,module,action),
    [activeAccount]
  );
  const operate = useCallback<EnterpriseContextValue["operate"]>((body)=>{
    const operation=queue.current.then(async()=>{
      if(!session?.accountId||failed.current)throw Error("Reload before making changes.");
      const prior=latest.current;
      const lastRevision=revision.current;
      const refresh=body.op==="refresh";
      const response=await fetch(refresh?"/api/workspace":"/api/operations",{
        cache:"no-store",method:refresh?"GET":"POST",signal:AbortSignal.timeout(25000),
        headers:{"Content-Type":"application/json"},
        body:refresh?undefined:JSON.stringify({...body,revision:lastRevision})
      });
      if(response.status===401)throw Error("Sign in again to continue.");
      const reply=await response.json();
      if(!response.ok)throw Error(reply.error||"Unable to save this change.");
      if(!reply.state||!Number.isInteger(reply.revision)||(!refresh&&reply.revision!==lastRevision+1))
        throw Error("Could not confirm the save. Refresh before retrying.");
      if(latest.current!==prior && latest.current.notifications!==prior.notifications){
        // Keep read receipts queued during the round trip without dropping new items.
        const seen=new Set(latest.current.notifications.filter(n=>n.read).map(n=>n.id));
        reply.state.notifications=reply.state.notifications.map((n:NotificationItem)=>seen.has(n.id)?{...n,read:true}:n);
      }
      revision.current=reply.revision;
      latest.current=reply.state;
      setState(reply.state);
    });
    queue.current=operation.catch(()=>{});
    return operation;
  },[session]);
  const logAudit = useCallback(
    (action: string, target: string, details?: string) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}`,
        actorId: activeAccount?.id || "SYSTEM",
        actorName: activeAccount?.fullName || "System",
        action,
        target,
        details,
        timestamp: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        auditLogs: [entry, ...prev.auditLogs].slice(0, 200),
      }));
    },
    [activeAccount, updateState]
  );

  const pushNotification = useCallback(
    (
      recipientId: string,
      title: string,
      message: string,
      category: NotificationItem["category"]
    ) => {
      const item: NotificationItem = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipientId,
        title,
        message,
        category,
        read: false,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications].slice(0, 100),
      }));
    },
    [updateState]
  );

  return (
    <EnterpriseContext.Provider
      value={{
        state,
        loading,
        activeAccount,
        logout, session, problem,
        darkMode,
        toggleDarkMode,
        hasPermission, operate,
        updateState,
        reviewMember,
        refreshRegistrations,
        logAudit,
        pushNotification,
      }}
    >
      {children}
      {problem && session?.role && <aside className="fixed bottom-5 left-5 right-5 z-[9999] bg-red-950 p-4 text-sm text-white" role="alert">{problem} <button onClick={()=>location.reload()} className="underline">Reload</button></aside>}
    </EnterpriseContext.Provider>
  );
}

export function useEnterprise() {
  const ctx = useContext(EnterpriseContext);
  if (!ctx) {
    throw new Error("useEnterprise must be used within an EnterpriseProvider");
  }
  return ctx;
}
