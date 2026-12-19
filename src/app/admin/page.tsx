"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Coins,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderGit2,
  Gift,
  Handshake,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  Megaphone,
  MessageSquare,
  Plus,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  UserCheck,
  UserCog,
  Users,
  Video,
} from "lucide-react";
import {
  formatIDR,
  formatJakartaDate,
  hashSecret,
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
  ApprovalCenterModule,
  BuilderKitModule,
  DocumentsAndCertificatesModule,
  EventsAndMeetingsModule,
} from "@/components/dashboard/OperationsModules";
import { DigitalIdCard } from "@/components/dashboard/DigitalIdCard";
import {
  CommitteeAccount,
  DashboardModule,
  PermissionAction,
} from "@/types/enterprise";

const ALL_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
  "assign",
  "approve",
  "reject",
  "export",
  "publish",
  "manage",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    state,
    activeAccount,
    updateState,
    logAudit,
    pushNotification,
    darkMode,
  } = useEnterprise();

  const [activeTab, setActiveTab] = useState<string>("overview");
  const [dateRange, setDateRange] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  const [selectedCommitteeProfile, setSelectedCommitteeProfile] =
    useState<CommitteeAccount | null>(null);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [inviteEmails, setInviteEmails] = useState<Record<string, string>>({});
  const [invitePasswords, setInvitePasswords] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!activeAccount) {
      router.replace("/login");
    }
  }, [activeAccount, router]);

  const effectiveAccount = activeAccount;
  const isSuperAdmin = effectiveAccount?.accessLevel === "super_admin";

  const metrics = useMemo(() => {
    const totalMembers = state.members.length;
    const verifiedMembers = state.members.filter(
      (m) => m.ktmVerification === "approved"
    ).length;
    const pendingRegs = state.members.filter(
      (m) => m.ktmVerification === "pending"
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
      activeTeams: 6,
      upcomingEvents: state.events.filter((e) => e.status === "published").length,
      pendingTasks,
      completedTasks,
      pendingApprovals,
      kitsDistributed,
      balance,
    };
  }, [state]);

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
    return teams.map((t) => ({
      team: t.replace("_", " "),
      assigned: state.tasks.filter((x) => x.assignedTeamId === t).length,
      completed: state.tasks.filter(
        (x) => x.assignedTeamId === t && x.status === "completed"
      ).length,
    }));
  }, [state.tasks]);

  if (!effectiveAccount) {
    return (
      <div className="min-h-screen bg-[#030B17] text-white flex items-center justify-center text-xs text-[#B6C2D1]">
        Redirecting to secure login...
      </div>
    );
  }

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

  const navGroups: SidebarNavGroup[] = [
    {
      group: "OVERVIEW",
      items: [
        { id: "overview", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
        {
          id: "approvals",
          label: "Approval Center",
          icon: <ShieldCheck className="w-4 h-4" />,
          badge: metrics.pendingApprovals,
        },
        { id: "calendar", label: "Calendar", icon: <Calendar className="w-4 h-4" /> },
      ],
    },
    {
      group: "PEOPLE MANAGEMENT",
      items: [
        { id: "members", label: "Registered Members", icon: <Users className="w-4 h-4" /> },
        {
          id: "ktm_verification",
          label: "Registration Verification",
          icon: <FileCheck2 className="w-4 h-4" />,
          badge: metrics.pendingRegs,
        },
        { id: "committee", label: "Committee Members", icon: <UserCheck className="w-4 h-4" /> },
        { id: "teams", label: "Team Management", icon: <Users className="w-4 h-4" /> },
        { id: "attendance", label: "Attendance", icon: <CheckCircle2 className="w-4 h-4" /> },
        { id: "builder_kit", label: "AWS Builder Kit", icon: <Gift className="w-4 h-4" /> },
      ],
    },
    {
      group: "OPERATIONS",
      items: [
        { id: "tasks", label: "Task Management", icon: <Sliders className="w-4 h-4" /> },
        { id: "projects", label: "Projects", icon: <FolderGit2 className="w-4 h-4" /> },
        { id: "events", label: "Events & Workshops", icon: <Calendar className="w-4 h-4" /> },
        { id: "meetings", label: "Meetings", icon: <Video className="w-4 h-4" /> },
        { id: "learning", label: "Learning Management", icon: <BookOpen className="w-4 h-4" /> },
        { id: "proposals", label: "Proposals", icon: <FileText className="w-4 h-4" /> },
      ],
    },
    {
      group: "ADMINISTRATION",
      items: [
        { id: "finances", label: "Financial Management", icon: <Coins className="w-4 h-4" /> },
        { id: "sponsorships", label: "Sponsorships", icon: <Handshake className="w-4 h-4" /> },
        { id: "documents", label: "Documents", icon: <FileText className="w-4 h-4" /> },
        { id: "certificates", label: "Certificates", icon: <Award className="w-4 h-4" /> },
        { id: "reports", label: "Reports", icon: <FileSpreadsheet className="w-4 h-4" /> },
        { id: "announcements", label: "Announcements", icon: <Megaphone className="w-4 h-4" /> },
      ],
    },
    {
      group: "COMMUNICATION",
      items: [
        { id: "messages", label: "Internal Messages", icon: <MessageSquare className="w-4 h-4" /> },
        { id: "emails", label: "Email Management", icon: <Mail className="w-4 h-4" /> },
        { id: "notifications", label: "Notifications", icon: <Megaphone className="w-4 h-4" /> },
        { id: "feedback", label: "Feedback & Support", icon: <HelpCircle className="w-4 h-4" /> },
      ],
    },
    {
      group: "SYSTEM",
      items: [
        { id: "accounts", label: "Account Management", icon: <UserCog className="w-4 h-4" /> },
        { id: "roles", label: "Roles & Permissions", icon: <KeyRound className="w-4 h-4" /> },
        { id: "audit_logs", label: "Activity Logs", icon: <Activity className="w-4 h-4" /> },
        { id: "security", label: "Security", icon: <Shield className="w-4 h-4" /> },
        { id: "settings", label: "System Settings", icon: <Settings className="w-4 h-4" /> },
        { id: "profile", label: "My Profile", icon: <UserCheck className="w-4 h-4" /> },
      ],
    },
  ];

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  const todayJakarta = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    dateStyle: "full",
  }).format(new Date());

  const togglePermission = (
    memberId: string,
    mod: DashboardModule,
    action: PermissionAction
  ) => {
    updateState((prev) => ({
      ...prev,
      committee: prev.committee.map((c) => {
        if (c.id !== memberId) return c;
        const current = c.permissions[mod] || [];
        const next = current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action];
        return {
          ...c,
          permissions: { ...c.permissions, [mod]: next },
        };
      }),
    }));
    logAudit("UPDATE_PERMISSION", memberId, `${mod}:${action}`);
  };

  return (
    <DashboardShell
      title="AWS SBC Admin Console"
      portalLabel="Super Admin Console"
      navGroups={navGroups}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      account={effectiveAccount}
    >
      {/* 1. OVERVIEW HOMEPAGE */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Executive Welcome Banner */}
          <div className="relative rounded-2xl bg-gradient-to-r from-[#071426] via-[#0D213D] to-[#071426] border border-[#FF9900]/35 p-6 sm:p-8 overflow-hidden text-white">
            <div className="absolute inset-0 bg-aws-grid opacity-40 pointer-events-none" />
            <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[#FF9900]/15 blur-[90px] pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-widest text-[#00CFFF]">
                  {todayJakarta} • Asia/Jakarta
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back, {effectiveAccount.fullName}!
                </h1>
                <p className="text-sm text-[#B6C2D1]">
                  President • AWS Student Builder Club • Nusa Putra University
                </p>
                <div className="flex flex-wrap gap-2 pt-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-[#FF9900]/20 text-[#FF9900] font-bold">
                    {metrics.pendingApprovals} Pending Approvals
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#0972D3]/25 text-[#00CFFF] font-bold">
                    {metrics.pendingRegs} Pending KTM Verifications
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={effectiveAccount.portraitUrl}
                  alt={effectiveAccount.fullName}
                  className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl object-cover object-top border-2 border-[#FF9900]/60 shadow-2xl"
                />
              </div>
            </div>
          </div>

          {/* Primary Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {[
              { label: "Total Registered", val: metrics.totalMembers, tab: "members" },
              { label: "Verified Members", val: metrics.verifiedMembers, tab: "members" },
              { label: "Pending Regs", val: metrics.pendingRegs, tab: "ktm_verification" },
              { label: "Committee", val: metrics.committeeCount, tab: "committee" },
              { label: "Active Teams", val: metrics.activeTeams, tab: "teams" },
              { label: "Upcoming Events", val: metrics.upcomingEvents, tab: "events" },
              { label: "Pending Tasks", val: metrics.pendingTasks, tab: "tasks" },
              { label: "Completed Tasks", val: metrics.completedTasks, tab: "tasks" },
              { label: "Pending Approvals", val: metrics.pendingApprovals, tab: "approvals" },
              { label: "Kits Distributed", val: metrics.kitsDistributed, tab: "builder_kit" },
              { label: "Club Balance", val: formatIDR(metrics.balance), tab: "finances" },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setActiveTab(s.tab)}
                className={`p-4 rounded-2xl border text-left hover:border-[#FF9900]/50 transition-colors cursor-pointer ${cardClass}`}
              >
                <div className="text-[11px] opacity-70 truncate">{s.label}</div>
                <div className="text-xl font-extrabold mt-1 truncate">
                  {s.val}
                </div>
              </button>
            ))}
          </div>

          {/* Quick Actions */}
          <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">
              Quick Actions
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: "Add Member", tab: "members" },
                { label: "Assign Task", tab: "tasks" },
                { label: "Create Event", tab: "events" },
                { label: "Review Approvals", tab: "approvals" },
                { label: "Send Announcement", tab: "announcements" },
                { label: "Create Certificate", tab: "certificates" },
                { label: "Manage Accounts", tab: "accounts" },
              ].map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => setActiveTab(qa.tab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0972D3]/15 border border-[#0972D3]/35 hover:bg-[#FF9900] hover:text-[#030B17] hover:border-[#FF9900] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{qa.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Audit Activity & Pending Approvals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
              <div className="font-bold text-sm">Recent Committee Activity</div>
              {state.auditLogs.length === 0 ? (
                <p className="text-xs opacity-70 py-6 text-center">
                  No activity logged yet. Actions across both dashboards are
                  recorded here.
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {state.auditLogs.slice(0, 8).map((log) => (
                    <div
                      key={log.id}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${innerClass}`}
                    >
                      <div>
                        <span className="font-bold text-[#FF9900]">
                          {log.actorName}
                        </span>{" "}
                        • {log.action} ({log.target})
                      </div>
                      <span className="text-[10px] opacity-60 shrink-0">
                        {formatJakartaDate(log.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
              <div className="font-bold text-sm">Committee Roster Status</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className={`p-3 rounded-xl border ${innerClass}`}>
                  <div className="opacity-70">Total Officers</div>
                  <div className="text-lg font-extrabold">
                    {state.committee.length}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${innerClass}`}>
                  <div className="opacity-70">Activated</div>
                  <div className="text-lg font-extrabold text-emerald-400">
                    {state.committee.filter((c) => c.status === "active").length}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${innerClass}`}>
                  <div className="opacity-70">Pending</div>
                  <div className="text-lg font-extrabold text-[#FF9900]">
                    {
                      state.committee.filter(
                        (c) => c.status === "pending_activation"
                      ).length
                    }
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("accounts")}
                className="w-full py-2.5 rounded-xl bg-[#0972D3] text-white text-xs font-bold cursor-pointer"
              >
                Open Account Activation & Permissions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Interactive Club Analytics</h2>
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
                    <XAxis dataKey="team" stroke="#B6C2D1" fontSize={10} />
                    <YAxis stroke="#B6C2D1" fontSize={11} />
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
                  No verified member records yet.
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
        <ApprovalCenterModule account={effectiveAccount} />
      )}

      {/* 4. MEMBERS & KTM VERIFICATION */}
      {(activeTab === "members" || activeTab === "ktm_verification") && (
        <MemberManagement
          account={effectiveAccount}
          ktmFocusOnly={activeTab === "ktm_verification"}
        />
      )}

      {/* 5. COMMITTEE & TEAM MANAGEMENT */}
      {(activeTab === "committee" || activeTab === "teams") && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {state.committee.map((member) => (
              <div
                key={member.id}
                onClick={() => setSelectedCommitteeProfile(member)}
                className={`rounded-2xl border overflow-hidden cursor-pointer hover:border-[#FF9900] transition-colors ${cardClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={member.portraitUrl}
                  alt={member.fullName}
                  className="w-full h-56 object-cover object-top"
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
              </div>
            ))}
          </div>

          {selectedCommitteeProfile && (
            <div className={`p-6 rounded-2xl border grid grid-cols-1 lg:grid-cols-12 gap-6 ${cardClass}`}>
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold">
                    {selectedCommitteeProfile.fullName}
                  </h3>
                  <span className="text-xs font-mono text-[#FF9900]">
                    {selectedCommitteeProfile.id}
                  </span>
                </div>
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
              <div className="lg:col-span-6">
                <DigitalIdCard member={selectedCommitteeProfile} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. BUILDER KIT */}
      {activeTab === "builder_kit" && (
        <BuilderKitModule account={effectiveAccount} />
      )}

      {/* 7. TASKS */}
      {activeTab === "tasks" && (
        <TaskWorkspace account={effectiveAccount} canAssign />
      )}

      {/* 8. EVENTS & MEETINGS */}
      {(activeTab === "events" ||
        activeTab === "meetings" ||
        activeTab === "calendar") && (
        <EventsAndMeetingsModule account={effectiveAccount} canApprove />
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
          canIssueCertificates
        />
      )}

      {/* 11. ANNOUNCEMENTS */}
      {activeTab === "announcements" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!announcementTitle.trim() || !announcementBody.trim()) return;
              updateState((prev) => ({
                ...prev,
                announcements: [
                  {
                    id: `ANN-${Date.now()}`,
                    title: announcementTitle.trim(),
                    body: announcementBody.trim(),
                    audience: "all_committee",
                    authorName: effectiveAccount.fullName,
                    pinned: true,
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.announcements,
                ],
              }));
              pushNotification(
                "all",
                announcementTitle.trim(),
                announcementBody.trim(),
                "announcement"
              );
              logAudit("PUBLISH_ANNOUNCEMENT", announcementTitle.trim());
              setAnnouncementTitle("");
              setAnnouncementBody("");
            }}
            className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}
          >
            <h3 className="font-bold text-sm">
              Publish Organization Announcement
            </h3>
            <input
              required
              placeholder="Announcement Title"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs ${innerClass}`}
            />
            <textarea
              required
              rows={3}
              placeholder="Announcement message for all 15 committee members..."
              value={announcementBody}
              onChange={(e) => setAnnouncementBody(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs ${innerClass}`}
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold cursor-pointer"
            >
              Broadcast Announcement
            </button>
          </form>

          <div className="space-y-3">
            {state.announcements.map((a) => (
              <div key={a.id} className={`p-4 rounded-2xl border ${cardClass}`}>
                <div className="font-bold text-sm">{a.title}</div>
                <p className="text-xs opacity-80 mt-1">{a.body}</p>
                <div className="text-[10px] opacity-60 mt-2">
                  By {a.authorName} • {formatJakartaDate(a.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12. INTERNAL MESSAGES */}
      {activeTab === "messages" && (
        <CommunicationHub account={effectiveAccount} />
      )}

      {/* 13. ACCOUNT MANAGEMENT & ROLES / PERMISSIONS */}
      {(activeTab === "accounts" || activeTab === "roles") && (
        <div className="space-y-6">
          <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
            <div>
              <h3 className="font-bold text-sm">
                Committee Account Activation & Status (15 Official Profiles)
              </h3>
              <p className="text-xs opacity-75 mt-1">
                Assign verified @nusaputra.ac.id emails, activate accounts, or
                suspend/archive access.
              </p>
            </div>
            <div className="space-y-2.5">
              {state.committee.map((c) => (
                <div
                  key={c.id}
                  className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs ${innerClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.portraitUrl}
                      alt={c.fullName}
                      className="w-10 h-12 rounded-lg object-cover object-top"
                    />
                    <div>
                      <div className="font-bold">
                        {c.fullName}{" "}
                        <span className="font-mono text-[10px] text-[#00CFFF]">
                          ({c.id})
                        </span>
                      </div>
                      <div className="opacity-75">
                        {c.position} • {c.accessLabel}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="email"
                      value={inviteEmails[c.id] ?? c.email ?? ""}
                      onChange={(e) =>
                        setInviteEmails((p) => ({ ...p, [c.id]: e.target.value }))
                      }
                      placeholder="member@nusaputra.ac.id"
                      className={`px-2.5 py-1.5 rounded-lg border text-xs w-48 ${cardClass}`}
                    />
                    <input
                      type="password"
                      value={invitePasswords[c.id] ?? ""}
                      onChange={(e) =>
                        setInvitePasswords((p) => ({ ...p, [c.id]: e.target.value }))
                      }
                      placeholder="Set / Reset Password"
                      className={`px-2.5 py-1.5 rounded-lg border text-xs w-40 ${cardClass}`}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const mail = (inviteEmails[c.id] ?? c.email ?? "").trim().toLowerCase();
                        const rawPass = invitePasswords[c.id] ?? "";
                        const passDigest = rawPass ? await hashSecret(rawPass) : c.passwordHash;
                        updateState((prev) => ({
                          ...prev,
                          committee: prev.committee.map((x) =>
                            x.id === c.id
                              ? {
                                  ...x,
                                  email: mail,
                                  passwordHash: passDigest,
                                  status: "active",
                                }
                              : x
                          ),
                        }));
                        setInvitePasswords((p) => ({ ...p, [c.id]: "" }));
                        logAudit("ACTIVATE_ACCOUNT", c.id, mail);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#037F0C] text-white font-bold cursor-pointer"
                    >
                      Activate
                    </button>
                    {c.accessLevel !== "super_admin" && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus =
                            c.status === "suspended" ? "active" : "suspended";
                          updateState((prev) => ({
                            ...prev,
                            committee: prev.committee.map((x) =>
                              x.id === c.id ? { ...x, status: nextStatus } : x
                            ),
                          }));
                          logAudit("ACCOUNT_STATUS", c.id, nextStatus);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#D13212]/20 text-red-300 font-bold cursor-pointer"
                      >
                        {c.status === "suspended" ? "Reactivate" : "Suspend"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeTab === "roles" && (
            <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
              <h3 className="font-bold text-sm">
                Granular Module Permissions (President Control)
              </h3>
              <div className="space-y-3">
                {state.committee
                  .filter((c) => c.accessLevel !== "super_admin")
                  .slice(0, 6)
                  .map((c) => (
                    <div
                      key={c.id}
                      className={`p-3 rounded-xl border space-y-2 text-xs ${innerClass}`}
                    >
                      <div className="font-bold">
                        {c.fullName} — {c.position}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(["tasks", "events", "finances", "members"] as DashboardModule[]).map(
                          (mod) => (
                            <div
                              key={mod}
                              className="p-2 rounded-lg border border-white/10 space-y-1"
                            >
                              <div className="font-mono text-[10px] text-[#FF9900] uppercase">
                                {mod}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {ALL_ACTIONS.slice(0, 6).map((act) => {
                                  const enabled = (
                                    c.permissions[mod] || []
                                  ).includes(act);
                                  return (
                                    <button
                                      key={act}
                                      type="button"
                                      onClick={() =>
                                        togglePermission(c.id, mod, act)
                                      }
                                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer ${
                                        enabled
                                          ? "bg-[#0972D3] text-white"
                                          : "bg-white/5 opacity-50"
                                      }`}
                                    >
                                      {act}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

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

      {/* 15. PROFILE & SETTINGS */}
      {(activeTab === "profile" ||
        activeTab === "settings" ||
        activeTab === "projects" ||
        activeTab === "learning" ||
        activeTab === "proposals" ||
        activeTab === "attendance" ||
        activeTab === "emails" ||
        activeTab === "notifications" ||
        activeTab === "feedback") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 p-6 rounded-2xl border space-y-4 ${cardClass}`}>
            <h3 className="font-bold text-base capitalize">
              {activeTab.replace("_", " ")} Configuration
            </h3>
            <p className="text-xs opacity-75 leading-relaxed">
              Connected Google Apps Script Registration Endpoint:
            </p>
            <input
              type="url"
              value={state.googleAppsScriptUrl}
              onChange={(e) =>
                updateState((prev) => ({
                  ...prev,
                  googleAppsScriptUrl: e.target.value,
                }))
              }
              className={`w-full px-3 py-2.5 rounded-xl border text-xs font-mono ${innerClass}`}
            />
          </div>
          <div className="lg:col-span-5">
            <DigitalIdCard member={effectiveAccount} />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
