"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ClubOverview } from "@/components/dashboard/ClubOverview";
import { LoadingPortal } from "@/components/dashboard/PortalUI";
import type { ClubMemberRecord, MembershipStatus } from "@/types/enterprise";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity, BarChart3, Calendar, Coins, FileCheck2, FileText, Gift,
  KeyRound, LayoutDashboard, Lock, Megaphone, MessageSquare, ShieldCheck, Sliders,
  UserCheck, UserCog, Users, UserRound, ArrowUpRight,
} from "lucide-react";
import {
  formatJakartaDate,
  useEnterprise,
} from "@/context/EnterpriseContext";
import {
  DashboardShell,
  SidebarNavGroup,
} from "@/components/dashboard/DashboardShell";
import { MemberManagement } from "@/components/dashboard/MemberManagement";
import { TaskWorkspace } from "@/components/dashboard/TaskWorkspace";
import { FinanceWorkspace } from "@/components/dashboard/FinanceWorkspace";
import { CommunicationHub } from "@/components/dashboard/CommunicationHub";
import {
  Announcements,
  ApprovalCenterModule,
  BuilderKitModule,
  DocumentsAndCertificatesModule,
  EventsAndMeetingsModule,
} from "@/components/dashboard/OperationsModules";
import {MyKit} from "@/components/dashboard/BuilderKits";
import {AccessManager} from "@/components/dashboard/AccessManager";
import { DigitalIdCard } from "@/components/dashboard/DigitalIdCard";
import { Popup } from "@/components/dashboard/WorkspaceUI";

export default function AdminDashboardPage() {

  const {
    state,
    activeAccount,
    loading, problem,
    darkMode,
  } = useEnterprise();

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [entry,setEntry]=useState<{filter?:MembershipStatus|"all";member?:ClubMemberRecord}>({});
  function go(page:string,filter?:MembershipStatus|"all",member?:ClubMemberRecord){
    openRequest("");setEntry({filter,member});setActiveTab(page);
  }
  const [dateRange, setDateRange] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  const [profileId, setProfileId] = useState("");
  const selectedCommitteeProfile = state.committee.find(person=>person.id===profileId);
  const [approvalId,openRequest]=useState("");
  useEffect(() => {
    if (!loading && !activeAccount && !problem) {
      window.location.replace("/login");
    }
  }, [activeAccount, loading, problem]);

  const effectiveAccount = activeAccount;
  const isSuperAdmin = effectiveAccount?.accessLevel === "super_admin";

  const [asOf, setAsOf] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setAsOf(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const metrics = useMemo(() => {
    const totalMembers = state.members.length;
    const verifiedMembers = state.members.filter(
      (m) => m.ktmVerification === "approved" && m.membershipStatus === "active"
    ).length;
    const pendingRegs = state.members.filter(
      (m) => m.ktmVerification === "pending" && m.membershipStatus === "pending"
    ).length;
    const pendingTasks = state.tasks.filter(
      (t) => t.status !== "completed" && t.status !== "cancelled"
    ).length;
    const completedTasks = state.tasks.filter(
      (t) => t.status === "completed"
    ).length;
    const pendingApprovals = state.approvals.filter(
      (a) => a.decision === "pending"
    ).length;
    const kitsDistributed = state.members.filter(
      (m) => m.builderKitStatus === "collected"
    ).length;
    const completedFinances = state.finances.filter(
      (f) => f.status === "completed"
    );
    const balance =
      completedFinances
        .filter((f) => f.type === "income")
        .reduce((a, b) => a + b.amountIDR, 0) -
      completedFinances
        .filter((f) => f.type === "expense")
        .reduce((a, b) => a + b.amountIDR, 0);

    return {
      totalMembers,
      verifiedMembers,
      pendingRegs,
      committeeCount: state.committee.length,

      upcomingEvents: state.events.filter((e) => e.status === "published" && Date.parse(e.startDate) >= asOf).length,
      pendingTasks,
      completedTasks,
      pendingApprovals,
      kitsDistributed,
      balance,
    };
  }, [state, asOf]);

  const facultyChartData = useMemo(() => {
    const counts = new Map<string, number>();
    state.members.forEach((m) => {
      counts.set(m.faculty, (counts.get(m.faculty) || 0) + 1);
    });
    return [...counts.entries()].map(([name, value]) => ({ name, value }));
  }, [state.members]);

  const teamTaskChartData = useMemo(() => {
    const teams = [
      "executive",
      "project_innovation",
      "technical_learning",
      "membership_community",
      "events_workshop",
      "public_relations",
      "media",
    ] as const;
    const now=new Date(asOf);
    const since=new Date(now);
    since.setDate(now.getDate()-({daily:1,weekly:7,monthly:30,yearly:365})[dateRange]);
    const tasks=state.tasks.filter(x=>Date.parse(x.createdAt)>=since.getTime());
    return teams.map((t) => ({
      team: t.replaceAll("_", " "),
      assigned: tasks.filter((x) => x.assignedTeamId === t).length,
      completed: tasks.filter(
        (x) => x.assignedTeamId === t && x.status === "completed"
      ).length,
    }));
  }, [state.tasks,dateRange,asOf]);

  if(!effectiveAccount)return <LoadingPortal message={problem||"Opening dashboard…"}/>;

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-[#030B17] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#071426] border border-[#D13212]/40 p-8 text-center space-y-4">
          <Lock className="w-10 h-10 text-[#FF9900] mx-auto" />
          <h1 className="text-xl font-extrabold">Restricted Administrator Area</h1>
          <p className="text-xs text-[#B6C2D1] leading-relaxed">
            You are currently signed in as{" "}
            <strong className="text-white">{effectiveAccount.fullName}</strong> (
            {effectiveAccount.position}). Super Administrator privileges are
            reserved for the Club President.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/committee"
              className="py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold"
            >
              Go to My Committee Dashboard
            </Link>
            <Link
              href="/login"
              className="py-2.5 rounded-xl border border-white/15 text-xs font-semibold text-[#B6C2D1]"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navGroups:SidebarNavGroup[]=[
    {group:"Workspace",items:[
      {id:"overview",label:"Overview",icon:<LayoutDashboard/>},
      {id:"analytics",label:"Analytics",icon:<BarChart3/>},
      {id:"approvals",label:"Approval center",icon:<ShieldCheck/>,badge:metrics.pendingApprovals},
    ]},
    {group:"Membership",items:[
      {id:"members",label:"Registered members",icon:<Users/>},
      {id:"ktm_verification",label:"Registration verification",icon:<FileCheck2/>,badge:metrics.pendingRegs},
      {id:"committee",label:"Committee",icon:<UserCheck/>},
      {id:"builder_kit",label:"Builder Kits",icon:<Gift/>},
    ]},
    {group:"Operations",items:[
      {id:"tasks",label:"Tasks",icon:<Sliders/>,badge:metrics.pendingTasks},
      {id:"events",label:"Events & meetings",icon:<Calendar/>},
      {id:"announcements",label:"Announcements",icon:<Megaphone/>},
      {id:"messages",label:"Messages",icon:<MessageSquare/>},
      {id:"finances",label:"Finances",icon:<Coins/>},
      {id:"documents",label:"Files & certificates",icon:<FileText/>},
    ]},
    {group:"Administration",items:[
      {id:"accounts",label:"Accounts",icon:<UserCog/>},
      {id:"roles",label:"Roles & permissions",icon:<KeyRound/>},
      {id:"audit_logs",label:"Activity log",icon:<Activity/>},
      {id:"profile",label:"My profile",icon:<UserRound/>},
    ]},
  ];

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <DashboardShell
      title="Administration"
      portalLabel="Administrator"
      navGroups={navGroups}
      activeTab={activeTab}
      onSelectTab={go}
      account={effectiveAccount}
    >
      {activeTab==="overview"&&<ClubOverview stats={metrics} go={go}/>}

      {/* 2. ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Tasks and registrations</h2>
            <div className="flex gap-1.5">
              {(["daily", "weekly", "monthly", "yearly"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDateRange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    dateRange === r
                      ? "bg-[#FF9900] text-[#030B17]"
                      : `${cardClass} border`
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`p-5 rounded-2xl border ${cardClass}`}>
              <h3 className="text-sm font-bold mb-4">
                Team Task Activity ({dateRange})
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={teamTaskChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="team" stroke={darkMode?"#a1afbe":"#5a6b7e"} fontSize={10} />
                    <YAxis stroke={darkMode?"#a1afbe":"#5a6b7e"} fontSize={11} />
                    <Tooltip />
                    <Area type="monotone" dataKey="assigned" stroke="#0972D3" fill="#0972D3" fillOpacity={0.25} />
                    <Area type="monotone" dataKey="completed" stroke="#FF9900" fill="#FF9900" fillOpacity={0.25} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border ${cardClass}`}>
              <h3 className="text-sm font-bold mb-4">Faculty Distribution</h3>
              {facultyChartData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-xs opacity-70">
                  No registrations yet.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={facultyChartData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        label
                      >
                        {facultyChartData.map((_, i) => (
                          <Cell
                            key={i}
                            fill={["#FF9900", "#0972D3", "#00CFFF", "#8C4FFF"][i % 4]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. APPROVAL CENTER */}
      {activeTab === "approvals" && (
        <div className="space-y-4">
          {metrics.pendingRegs>0 &&
            <button type="button" onClick={()=>go("ktm_verification")} className="rounded-xl px-4 py-3 bg-[#FF9900] text-slate-950 font-bold cursor-pointer">
              Review new registrations ({metrics.pendingRegs}) →
            </button>}
          <ApprovalCenterModule account={effectiveAccount} initial={approvalId}/>
        </div>
      )}

      {/* 4. MEMBERS & KTM VERIFICATION */}
      {(activeTab === "members" || activeTab === "ktm_verification") && (
        <MemberManagement key={activeTab}
          initialFilter={entry.filter} initialMember={entry.member}
          account={effectiveAccount}
          ktmFocusOnly={activeTab === "ktm_verification"}
        />
      )}

      {/* 5. COMMITTEE & TEAM MANAGEMENT */}
      {(activeTab === "committee" || activeTab === "teams") && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {state.committee.map((member) => (
              <button type="button" aria-haspopup="dialog"
                key={member.id} aria-label={"View profile for "+member.fullName}
                onClick={() => setProfileId(member.id)}
                className={`rounded-2xl text-left border overflow-hidden cursor-pointer hover:border-[#FF9900] transition-colors ${cardClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={member.portraitUrl}
                  alt={member.fullName}
                  loading="lazy" className="w-full h-56 object-cover object-top"
                />
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#00CFFF]">
                      {member.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        member.status === "active"
                          ? "bg-[#037F0C]/25 text-emerald-300"
                          : member.status === "suspended"
                          ? "bg-[#D13212]/25 text-red-300"
                          : "bg-[#FF9900]/20 text-[#FF9900]"
                      }`}
                    >
                      {member.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="font-bold text-sm">{member.fullName}</div>
                  <div className="text-xs text-[#FF9900] font-semibold">
                    {member.position}
                  </div>
                  <div className="text-[11px] opacity-70">{member.teamName}</div>
                </div>
              </button>
            ))}
          </div>

          {selectedCommitteeProfile && (
            <Popup title={selectedCommitteeProfile.fullName} busy={false} close={()=>setProfileId("")}>
              <div className="space-y-3">
                <code>{selectedCommitteeProfile.id}</code>
                <p className="text-xs opacity-80">
                  {selectedCommitteeProfile.position} •{" "}
                  {selectedCommitteeProfile.accessLabel}
                </p>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase opacity-70">
                    Authorized Responsibilities
                  </div>
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    {selectedCommitteeProfile.responsibilities.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <DigitalIdCard key={selectedCommitteeProfile.id} member={selectedCommitteeProfile} />
            </Popup>
          )}
        </div>
      )}

      {/* 6. BUILDER KIT */}
      {activeTab === "builder_kit" && (
        <BuilderKitModule account={effectiveAccount} />
      )}

      {/* 7. TASKS */}
      {activeTab === "tasks" && (
        <TaskWorkspace account={effectiveAccount} onReview={id=>{openRequest(id);setActiveTab("approvals")}}/>
      )}

      {/* 8. EVENTS & MEETINGS */}
      {(activeTab === "events" ||
        activeTab === "meetings" ||
        activeTab === "calendar") && (
        <EventsAndMeetingsModule account={effectiveAccount} />
      )}

      {/* 9. FINANCES & SPONSORSHIPS */}
      {(activeTab === "finances" || activeTab === "sponsorships") && (
        <FinanceWorkspace account={effectiveAccount} />
      )}

      {/* 10. DOCUMENTS & CERTIFICATES */}
      {(activeTab === "documents" ||
        activeTab === "certificates" ||
        activeTab === "reports") && (
        <DocumentsAndCertificatesModule
          account={effectiveAccount}
        />
      )}

      {activeTab==="announcements"&&<Announcements account={effectiveAccount}/>}
      {activeTab==="messages"&&<CommunicationHub account={effectiveAccount}/>}
      {(activeTab==="accounts"||activeTab==="roles")&&<AccessManager key={activeTab} roles={activeTab==="roles"}/>}
      {/* 14. AUDIT LOGS & SECURITY */}
      {(activeTab === "audit_logs" || activeTab === "security") && (
        <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
          <h3 className="font-bold text-sm">Security & Audit Logs</h3>
          {state.auditLogs.length === 0 ? (
            <p className="text-xs opacity-70">No security events logged yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {state.auditLogs.map((l) => (
                <div
                  key={l.id}
                  className={`p-3 rounded-xl border text-xs flex justify-between ${innerClass}`}
                >
                  <span>
                    <strong>{l.actorName}</strong> — {l.action} ({l.target}){" "}
                    {l.details ? `• ${l.details}` : ""}
                  </span>
                  <span className="opacity-60">
                    {formatJakartaDate(l.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab==="profile"&&<div className="club-columns">
        <section className="club-panel club-profile">
          <h2>{effectiveAccount.fullName}</h2>
          <p>{effectiveAccount.position} · {effectiveAccount.teamName}</p>
          <dl>
            <div><dt>University email</dt><dd>{effectiveAccount.email}</dd></div>
            <div><dt>Committee ID</dt><dd>{effectiveAccount.id}</dd></div>
            <div><dt>Access</dt><dd>{effectiveAccount.accessLabel}</dd></div>
          </dl>
          <MyKit/>
          <a href={state.googleAppsScriptUrl} target="_blank" rel="noreferrer" className="club-link">Club registration form <ArrowUpRight size={16}/></a>
        </section>
        <DigitalIdCard member={effectiveAccount}/>
      </div>}
    </DashboardShell>
  );
}
