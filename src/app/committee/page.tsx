"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Coins,
  CreditCard,
  FileCheck2,
  FileText,
  FolderGit2,
  Gift,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Plus,
  Send,
  Settings,
  UserCircle,
  Users,
  Video,
} from "lucide-react";
import { formatJakartaDate, useEnterprise } from "@/context/EnterpriseContext";
import {
  DashboardShell,
  SidebarNavGroup,
} from "@/components/dashboard/DashboardShell";
import { TaskWorkspace } from "@/components/dashboard/TaskWorkspace";
import { MemberManagement } from "@/components/dashboard/MemberManagement";
import { FinanceWorkspace } from "@/components/dashboard/FinanceWorkspace";
import { CommunicationHub } from "@/components/dashboard/CommunicationHub";
import {
  ApprovalCenterModule,
  BuilderKitModule,
  DocumentsAndCertificatesModule,
  EventsAndMeetingsModule,
} from "@/components/dashboard/OperationsModules";
import { DigitalIdCard } from "@/components/dashboard/DigitalIdCard";
import { ApprovalType } from "@/types/enterprise";

export default function CommitteeDashboardPage() {
  const router = useRouter();
  const {
    state,
    activeAccount,
    updateState,
    logAudit,
    pushNotification,
    darkMode,
  } = useEnterprise();

  const [now] = useState<number>(() => Date.now());
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [viewingMemberId, setViewingMemberId] = useState<string | null>(null);
  const [proposalTitle, setProposalTitle] = useState("");
  const [proposalType, setProposalType] =
    useState<ApprovalType>("event_proposal");
  const [proposalDesc, setProposalDesc] = useState("");
  const [proposalMsg, setProposalMsg] = useState("");

  useEffect(() => {
    if (!activeAccount) {
      router.replace("/login");
    }
  }, [activeAccount, router]);

  const isPresident = activeAccount?.accessLevel === "super_admin";
  // Only the President can inspect any committee member's dashboard; everyone else is locked to their own account
  const account =
    (isPresident && viewingMemberId
      ? state.committee.find((c) => c.id === viewingMemberId)
      : activeAccount) ||
    activeAccount ||
    state.committee[0];

  const personalStats = useMemo(() => {
    const myTasks = state.tasks.filter(
      (t) =>
        t.assignedMemberIds.includes(account.id) ||
        t.assignedTeamId === account.teamId
    );
    const completed = myTasks.filter((t) => t.status === "completed").length;
    const pending = myTasks.filter(
      (t) => t.status !== "completed" && t.status !== "cancelled"
    ).length;
    const overdue = myTasks.filter(
      (t) =>
        t.status !== "completed" &&
        new Date(t.deadline).getTime() < now
    ).length;
    const mySubmissions = state.approvals.filter(
      (a) => a.submittedById === account.id && a.decision === "pending"
    ).length;

    return {
      assigned: myTasks.length,
      completed,
      pending,
      overdue,
      events: state.events.filter((e) => e.organizingTeamId === account.teamId)
        .length,
      submissions: mySubmissions,
      certificates: state.certificates.filter(
        (c) => c.recipientName === account.fullName && !c.revoked
      ).length,
    };
  }, [state, account, now]);

  const roleWorkspaceItems = useMemo(() => {
    const items: Array<{ id: string; label: string; icon: React.ReactNode }> = [];
    if (account.accessLevel === "executive_management") {
      items.push({
        id: "approvals",
        label: "Delegated Approvals",
        icon: <CheckCircle2 className="w-4 h-4" />,
      });
    }
    if (account.accessLevel === "financial_management") {
      items.push({
        id: "finances",
        label: "Treasury & Cash Flow",
        icon: <Coins className="w-4 h-4" />,
      });
    }
    if (account.accessLevel === "membership_community") {
      items.push(
        {
          id: "ktm_verification",
          label: "KTM Verification",
          icon: <FileCheck2 className="w-4 h-4" />,
        },
        {
          id: "builder_kit",
          label: "Builder Kit Distribution",
          icon: <Gift className="w-4 h-4" />,
        }
      );
    }
    return items;
  }, [account.accessLevel]);

  const navGroups: SidebarNavGroup[] = [
    {
      group: "WORKSPACE",
      items: [
        { id: "dashboard", label: "My Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: "tasks", label: "My Tasks", icon: <ClipboardList className="w-4 h-4" /> },
        { id: "team", label: "My Team", icon: <Users className="w-4 h-4" /> },
        { id: "calendar", label: "My Calendar", icon: <Calendar className="w-4 h-4" /> },
        { id: "projects", label: "My Projects", icon: <FolderGit2 className="w-4 h-4" /> },
        { id: "events", label: "Events & Workshops", icon: <Calendar className="w-4 h-4" /> },
        { id: "meetings", label: "Meetings", icon: <Video className="w-4 h-4" /> },
        ...roleWorkspaceItems,
      ],
    },
    {
      group: "SUBMISSIONS & RECORDS",
      items: [
        { id: "proposal", label: "Submit Proposal", icon: <Send className="w-4 h-4" /> },
        { id: "budget", label: "Budget Requests", icon: <Coins className="w-4 h-4" /> },
        { id: "documents", label: "Documents", icon: <FileText className="w-4 h-4" /> },
        { id: "id_card", label: "Digital ID Card", icon: <CreditCard className="w-4 h-4" /> },
        { id: "certificates", label: "My Certificates", icon: <Award className="w-4 h-4" /> },
      ],
    },
    {
      group: "COMMUNICATION",
      items: [
        { id: "messages", label: "Internal Messages", icon: <MessageSquare className="w-4 h-4" /> },
        { id: "announcements", label: "Announcements", icon: <Megaphone className="w-4 h-4" /> },
        { id: "notifications", label: "Notifications", icon: <Bell className="w-4 h-4" /> },
      ],
    },
    {
      group: "ACCOUNT",
      items: [
        { id: "profile", label: "My Profile", icon: <UserCircle className="w-4 h-4" /> },
        { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const submitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      approvals: [
        {
          id: `APR-${Date.now().toString().slice(-5)}`,
          type: proposalType,
          title: proposalTitle.trim(),
          description: proposalDesc.trim() || "Submitted for review",
          submittedById: account.id,
          submittedByName: account.fullName,
          teamId: account.teamId,
          decision: "pending",
          history: [
            {
              action: "submitted",
              actor: account.fullName,
              timestamp: new Date().toISOString(),
            },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...prev.approvals,
      ],
    }));
    logAudit("SUBMIT_PROPOSAL", proposalTitle.trim(), proposalType);
    pushNotification(
      "AWS-NPU-EXE-001",
      "New Proposal Submitted",
      `${account.fullName} submitted ${proposalTitle.trim()}`,
      "approval"
    );
    setProposalTitle("");
    setProposalDesc("");
    setProposalMsg("Submitted to the President's Approval Center.");
  };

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

  if (!activeAccount) {
    return (
      <div className="min-h-screen bg-[#030B17] text-white flex items-center justify-center text-xs text-[#B6C2D1]">
        Redirecting to secure login...
      </div>
    );
  }

  return (
    <DashboardShell
      title="Committee Workspace"
      portalLabel={account.teamName}
      navGroups={navGroups}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      account={activeAccount}
      viewingId={account.id}
      onSwitchAccount={isPresident ? (id) => setViewingMemberId(id) : undefined}
    >
      {/* 1. PERSONALIZED WELCOME & OVERVIEW */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="relative rounded-2xl bg-gradient-to-r from-[#071426] via-[#0B223E] to-[#071426] border border-[#0972D3]/35 p-6 sm:p-8 text-white overflow-hidden">
            <div className="absolute inset-0 bg-aws-grid opacity-35 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest text-[#00CFFF]">
                  {todayJakarta} • {account.id}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold">
                  Welcome back, {account.fullName}!
                </h1>
                <p className="text-sm text-[#FF9900] font-semibold">
                  {account.position} • {account.teamName} • Nusa Putra University
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {account.responsibilities.map((r) => (
                    <span
                      key={r}
                      className="px-3 py-1 rounded-full bg-white/8 border border-white/10 text-[11px] text-[#B6C2D1]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={account.portraitUrl}
                alt={account.fullName}
                className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl object-cover object-top border-2 border-[#00CFFF]/60 shadow-2xl shrink-0"
              />
            </div>
          </div>

          {/* Personal Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Assigned Tasks", val: personalStats.assigned },
              { label: "Completed Tasks", val: personalStats.completed },
              { label: "Pending Tasks", val: personalStats.pending },
              { label: "Overdue Tasks", val: personalStats.overdue },
              { label: "Pending Submissions", val: personalStats.submissions },
              { label: "Earned Certificates", val: personalStats.certificates },
            ].map((s) => (
              <div key={s.label} className={`p-4 rounded-2xl border ${cardClass}`}>
                <div className="text-[11px] opacity-70">{s.label}</div>
                <div className="text-2xl font-extrabold mt-1">{s.val}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
            <div className="text-xs font-bold uppercase tracking-wider opacity-70">
              Quick Actions
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: "Update Task", tab: "tasks" },
                { label: "Submit Proposal", tab: "proposal" },
                { label: "Request Budget", tab: "budget" },
                { label: "Upload Document", tab: "documents" },
                { label: "View Digital ID Card", tab: "id_card" },
                { label: "Team Chat", tab: "messages" },
              ].map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => setActiveTab(qa.tab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0972D3]/15 border border-[#0972D3]/35 hover:bg-[#FF9900] hover:text-[#030B17] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{qa.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Announcements & Approval Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
              <div className="font-bold text-sm">Recent Announcements</div>
              {state.announcements.length === 0 ? (
                <p className="text-xs opacity-70 py-6 text-center">
                  No announcements broadcast yet.
                </p>
              ) : (
                state.announcements.slice(0, 4).map((a) => (
                  <div
                    key={a.id}
                    className={`p-3 rounded-xl border text-xs ${innerClass}`}
                  >
                    <div className="font-bold text-[#FF9900]">{a.title}</div>
                    <p className="mt-1 opacity-85">{a.body}</p>
                  </div>
                ))
              )}
            </div>

            <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
              <div className="font-bold text-sm">My Submission Status</div>
              {state.approvals.filter((a) => a.submittedById === account.id)
                .length === 0 ? (
                <p className="text-xs opacity-70 py-6 text-center">
                  No proposals or work submitted yet.
                </p>
              ) : (
                state.approvals
                  .filter((a) => a.submittedById === account.id)
                  .slice(0, 5)
                  .map((a) => (
                    <div
                      key={a.id}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between ${innerClass}`}
                    >
                      <span className="font-bold">{a.title}</span>
                      <span className="uppercase text-[10px] font-bold text-[#00CFFF]">
                        {a.decision}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. MY TASKS */}
      {activeTab === "tasks" && (
        <TaskWorkspace
          account={account}
          canAssign={account.accessLevel === "executive_management"}
          onlyMyTasks={account.accessLevel !== "executive_management"}
        />
      )}

      {/* 3. MY TEAM */}
      {activeTab === "team" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.committee
            .filter((c) => c.teamId === account.teamId)
            .map((peer) => (
              <div
                key={peer.id}
                className={`p-4 rounded-2xl border flex items-center gap-4 ${cardClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={peer.portraitUrl}
                  alt={peer.fullName}
                  className="w-16 h-20 rounded-xl object-cover object-top"
                />
                <div>
                  <div className="font-bold text-sm">{peer.fullName}</div>
                  <div className="text-xs text-[#FF9900]">{peer.position}</div>
                  <div className="text-[10px] font-mono opacity-65 mt-1">
                    {peer.id}
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* 4. ROLE-BASED WORKSPACES */}
      {activeTab === "approvals" &&
        account.accessLevel === "executive_management" && (
          <ApprovalCenterModule account={account} />
        )}
      {activeTab === "finances" &&
        account.accessLevel === "financial_management" && (
          <FinanceWorkspace account={account} />
        )}
      {activeTab === "ktm_verification" &&
        account.accessLevel === "membership_community" && (
          <MemberManagement account={account} ktmFocusOnly />
        )}
      {activeTab === "builder_kit" &&
        account.accessLevel === "membership_community" && (
          <BuilderKitModule account={account} />
        )}

      {/* 5. BUDGET REQUESTS */}
      {activeTab === "budget" && (
        <FinanceWorkspace account={account} readOnlyRequestMode />
      )}

      {/* 6. EVENTS & MEETINGS */}
      {(activeTab === "events" ||
        activeTab === "meetings" ||
        activeTab === "calendar" ||
        activeTab === "projects") && (
        <EventsAndMeetingsModule account={account} canApprove={false} />
      )}

      {/* 7. SUBMIT PROPOSAL */}
      {activeTab === "proposal" && (
        <form
          onSubmit={submitProposal}
          className={`max-w-2xl p-6 rounded-2xl border space-y-4 ${cardClass}`}
        >
          <h2 className="text-lg font-bold">
            Submit Proposal / Deliverable for Approval
          </h2>
          {proposalMsg && (
            <div className="p-3 rounded-xl bg-[#037F0C]/20 border border-[#037F0C]/40 text-xs text-emerald-200">
              {proposalMsg}
            </div>
          )}
          <select
            value={proposalType}
            onChange={(e) => setProposalType(e.target.value as ApprovalType)}
            className={`w-full px-3 py-2.5 rounded-xl border text-xs ${innerClass}`}
          >
            <option value="event_proposal">Event Proposal</option>
            <option value="project_proposal">Project Proposal</option>
            <option value="social_design">Social Media / Design Approval</option>
            <option value="sponsorship">Sponsorship Proposal</option>
            <option value="meeting_minutes">Meeting Minutes</option>
            <option value="official_letter">Official Letter</option>
            <option value="deadline_extension">Deadline Extension Request</option>
          </select>
          <input
            required
            placeholder="Proposal Title"
            value={proposalTitle}
            onChange={(e) => setProposalTitle(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border text-xs ${innerClass}`}
          />
          <textarea
            rows={4}
            placeholder="Detailed proposal summary, goals, or attachment links..."
            value={proposalDesc}
            onChange={(e) => setProposalDesc(e.target.value)}
            className={`w-full px-3 py-2.5 rounded-xl border text-xs ${innerClass}`}
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold cursor-pointer"
          >
            Submit for Review
          </button>
        </form>
      )}

      {/* 8. DOCUMENTS & CERTIFICATES */}
      {(activeTab === "documents" || activeTab === "certificates") && (
        <DocumentsAndCertificatesModule
          account={account}
          canIssueCertificates={
            account.accessLevel === "administration_documentation"
          }
        />
      )}

      {/* 9. DIGITAL ID CARD */}
      {(activeTab === "id_card" || activeTab === "profile" || activeTab === "settings") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={`lg:col-span-6 p-6 rounded-2xl border space-y-4 ${cardClass}`}>
            <h2 className="text-lg font-bold">Committee Officer Profile</h2>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={account.portraitUrl}
                alt={account.fullName}
                className="w-20 h-24 rounded-xl object-cover object-top"
              />
              <div>
                <div className="font-extrabold text-base">{account.fullName}</div>
                <div className="text-xs text-[#FF9900] font-semibold">
                  {account.position}
                </div>
                <div className="text-xs opacity-75">{account.teamName}</div>
                <div className="text-[11px] font-mono text-[#00CFFF] mt-1">
                  {account.id}
                </div>
              </div>
            </div>
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-bold uppercase opacity-70">
                Assigned Responsibilities
              </div>
              <ul className="list-disc pl-5 text-xs space-y-1 opacity-85">
                {account.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="lg:col-span-6">
            <DigitalIdCard member={account} />
          </div>
        </div>
      )}

      {/* 10. INTERNAL MESSAGES */}
      {activeTab === "messages" && <CommunicationHub account={account} />}

      {/* 11. ANNOUNCEMENTS & NOTIFICATIONS */}
      {(activeTab === "announcements" || activeTab === "notifications") && (
        <div className="space-y-3">
          {state.announcements.map((a) => (
            <div key={a.id} className={`p-4 rounded-2xl border ${cardClass}`}>
              <div className="font-bold text-sm">{a.title}</div>
              <p className="text-xs opacity-80 mt-1">{a.body}</p>
              <div className="text-[10px] opacity-60 mt-2">
                {a.authorName} • {formatJakartaDate(a.createdAt)}
              </div>
            </div>
          ))}
          {state.announcements.length === 0 && (
            <div className={`p-8 rounded-2xl border text-center text-xs opacity-70 ${cardClass}`}>
              No announcements or alerts yet.
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
