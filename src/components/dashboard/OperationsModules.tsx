"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FileText,
  Gift,
  Plus,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { formatIDR, formatJakartaDate, useEnterprise } from "@/context/EnterpriseContext";
import {
  ApprovalDecision,
  CommitteeAccount,
  EnterpriseEvent,
  EventLifecycleStatus,
} from "@/types/enterprise";

export function ApprovalCenterModule({ account }: { account: CommitteeAccount }) {
  const { state, updateState, logAudit, pushNotification, darkMode } =
    useEnterprise();
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const decide = (id: string, decision: ApprovalDecision) => {
    const note = commentMap[id] || "";
    const target = state.approvals.find((a) => a.id === id);
    updateState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              decision,
              reviewerId: account.id,
              reviewerComment: note,
              updatedAt: new Date().toISOString(),
              history: [
                ...a.history,
                {
                  action: decision,
                  actor: account.fullName,
                  timestamp: new Date().toISOString(),
                  note,
                },
              ],
            }
          : a
      ),
    }));
    if (target) {
      logAudit("APPROVAL_DECISION", id, `${decision} on ${target.title}`);
      pushNotification(
        target.submittedById,
        `Submission ${decision.replace("_", " ")}`,
        `${target.title}: ${note || decision}`,
        "approval"
      );
    }
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/10 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/10 text-[#232F3E]";

  return (
    <div className="space-y-4">
      {state.approvals.length === 0 ? (
        <div className={`p-10 rounded-2xl border text-center space-y-2 ${cardClass}`}>
          <ShieldCheck className="w-8 h-8 mx-auto text-[#FF9900]" />
          <div className="font-bold text-sm">Approval Queue Clear</div>
          <p className="text-xs opacity-75">
            Pending proposals, task submissions, meeting minutes, and design
            requests from committee teams will appear here.
          </p>
        </div>
      ) : (
        state.approvals.map((item) => (
          <div
            key={item.id}
            className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded bg-[#0972D3]/20 text-[#00CFFF] text-[10px] font-bold uppercase">
                  {item.type.replace("_", " ")}
                </span>
                <h3 className="text-base font-bold mt-1.5">{item.title}</h3>
                <p className="text-xs opacity-75 mt-1">{item.description}</p>
                <div className="text-[11px] opacity-65 mt-1">
                  Submitted by {item.submittedByName} •{" "}
                  {formatJakartaDate(item.createdAt)}
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  item.decision === "approved"
                    ? "bg-[#037F0C]/25 text-emerald-300"
                    : item.decision === "rejected"
                    ? "bg-[#D13212]/25 text-red-300"
                    : "bg-[#FF9900]/20 text-[#FF9900]"
                }`}
              >
                {item.decision.replace("_", " ")}
              </span>
            </div>

            {item.decision === "pending" && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                <input
                  type="text"
                  value={commentMap[item.id] || ""}
                  onChange={(e) =>
                    setCommentMap((p) => ({ ...p, [item.id]: e.target.value }))
                  }
                  placeholder="Reviewer comment..."
                  className={`flex-1 min-w-[200px] px-3 py-2 rounded-lg border text-xs ${innerClass}`}
                />
                <button
                  type="button"
                  onClick={() => decide(item.id, "revision_required")}
                  className="px-3 py-2 rounded-lg bg-[#FF9900]/20 text-[#FF9900] text-xs font-bold cursor-pointer"
                >
                  Request Revision
                </button>
                <button
                  type="button"
                  onClick={() => decide(item.id, "rejected")}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#D13212] text-white text-xs font-bold cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  onClick={() => decide(item.id, "approved")}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#037F0C] text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export function BuilderKitModule({ account }: { account: CommitteeAccount }) {
  const { state, updateState, logAudit, darkMode } = useEnterprise();
  const [inventoryInput, setInventoryInput] = useState(
    String(state.builderKitInventory)
  );

  const eligibleMembers = state.members.filter(
    (m) => m.ktmVerification === "approved"
  );
  const collectedCount = state.members.filter(
    (m) => m.builderKitStatus === "collected"
  ).length;

  const updateKitStatus = (
    memberId: string,
    status: "invited" | "registered" | "collected"
  ) => {
    const member = state.members.find((m) => m.id === memberId);
    if (!member) return;
    if (status === "collected" && member.builderKitStatus === "collected") return;

    updateState((prev) => ({
      ...prev,
      builderKitInventory:
        status === "collected"
          ? Math.max(0, prev.builderKitInventory - 1)
          : prev.builderKitInventory,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, builderKitStatus: status } : m
      ),
    }));
    logAudit("BUILDER_KIT_STATUS", memberId, `${status} by ${account.fullName}`);
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <div className="text-xs opacity-70">Eligible Verified Members</div>
          <div className="text-2xl font-extrabold mt-1">
            {eligibleMembers.length}
          </div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <div className="text-xs opacity-70">Available Inventory</div>
          <div className="text-2xl font-extrabold mt-1 text-[#FF9900]">
            {state.builderKitInventory}
          </div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <div className="text-xs opacity-70">Kits Collected</div>
          <div className="text-2xl font-extrabold mt-1 text-emerald-400">
            {collectedCount}
          </div>
        </div>
        <div className={`p-4 rounded-2xl border flex items-center gap-2 ${cardClass}`}>
          <input
            type="number"
            min={0}
            value={inventoryInput}
            onChange={(e) => setInventoryInput(e.target.value)}
            className={`w-24 px-2.5 py-2 rounded-lg border text-xs ${innerClass}`}
          />
          <button
            type="button"
            onClick={() => {
              const val = Math.max(0, Number(inventoryInput) || 0);
              updateState((prev) => ({ ...prev, builderKitInventory: val }));
              logAudit("SET_KIT_INVENTORY", "builderKits", String(val));
            }}
            className="px-3 py-2 rounded-lg bg-[#0972D3] text-white text-xs font-bold cursor-pointer"
          >
            Set Stock
          </button>
        </div>
      </div>

      <div className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}>
        <div className="flex items-center gap-2 font-bold text-sm">
          <Gift className="w-4 h-4 text-[#FF9900]" />
          <span>AWS Student Builder Kit Distribution Control</span>
        </div>
        {eligibleMembers.length === 0 ? (
          <p className="text-xs opacity-75">
            No verified members yet. Approve student KTM registrations first to
            unlock Builder Kit invitations.
          </p>
        ) : (
          <div className="space-y-2">
            {eligibleMembers.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 text-xs ${innerClass}`}
              >
                <div>
                  <div className="font-bold">{m.fullName}</div>
                  <div className="opacity-70">
                    {m.registrationNumber} • {m.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-white/10 uppercase text-[10px] font-bold">
                    {m.builderKitStatus}
                  </span>
                  {m.builderKitStatus === "eligible" && (
                    <button
                      type="button"
                      onClick={() => updateKitStatus(m.id, "invited")}
                      className="px-3 py-1 rounded bg-[#0972D3] text-white font-bold cursor-pointer"
                    >
                      Send Kit Link
                    </button>
                  )}
                  {m.builderKitStatus !== "collected" && (
                    <button
                      type="button"
                      onClick={() => updateKitStatus(m.id, "collected")}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#037F0C] text-white font-bold cursor-pointer"
                    >
                      <QrCode className="w-3 h-3" />
                      <span>Verify Collection</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function EventsAndMeetingsModule({
  account,
  canApprove,
}: {
  account: CommitteeAccount;
  canApprove: boolean;
}) {
  const { state, updateState, logAudit, darkMode } = useEnterprise();
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<EnterpriseEvent["category"]>("Workshop");
  const [mode, setMode] = useState<EnterpriseEvent["mode"]>("In-Person");
  const [venue, setVenue] = useState("Nusa Putra University Auditorium");
  const [startDate, setStartDate] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [budget, setBudget] = useState("0");

  const createEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDate) return;
    const ev: EnterpriseEvent = {
      id: `EVT-${Date.now().toString().slice(-5)}`,
      title: title.trim(),
      description: `Organized by ${account.teamName}`,
      category,
      mode,
      venue,
      startDate,
      endDate: startDate,
      speakerName: speaker.trim() || "TBD",
      budgetIDR: Number(budget) || 0,
      organizingTeamId: account.teamId,
      status: "submitted",
      attendeeCount: 0,
      createdBy: account.fullName,
    };
    updateState((prev) => ({
      ...prev,
      events: [ev, ...prev.events],
      approvals: [
        {
          id: `APR-${Date.now().toString().slice(-5)}`,
          type: "event_proposal",
          title: `Event Proposal: ${ev.title}`,
          description: `${ev.category} (${ev.mode}) • Budget ${formatIDR(ev.budgetIDR)}`,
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
    logAudit("SUBMIT_EVENT", ev.id, ev.title);
    setTitle("");
    setSpeaker("");
  };

  const setLifecycle = (id: string, status: EventLifecycleStatus) => {
    updateState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, status } : ev)),
    }));
    logAudit("EVENT_LIFECYCLE", id, status);
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="space-y-5">
      <form
        onSubmit={createEvent}
        className={`p-5 rounded-2xl border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs ${cardClass}`}
      >
        <input
          required
          placeholder="Event / Workshop Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`sm:col-span-2 px-3 py-2 rounded-lg border ${innerClass}`}
        />
        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as EnterpriseEvent["category"])
          }
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        >
          <option value="Workshop">Workshop</option>
          <option value="Tech Talk">Tech Talk</option>
          <option value="Hackathon">Hackathon</option>
          <option value="Study Jam">Study Jam</option>
          <option value="Community">Community</option>
        </select>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as EnterpriseEvent["mode"])}
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        >
          <option value="In-Person">In-Person</option>
          <option value="Online">Online</option>
          <option value="Hybrid">Hybrid</option>
        </select>
        <input
          type="datetime-local"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        />
        <input
          placeholder="Venue / Link"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        />
        <input
          placeholder="Speaker Name"
          value={speaker}
          onChange={(e) => setSpeaker(e.target.value)}
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        />
        <input
          type="number"
          min={0}
          placeholder="Budget (IDR)"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className={`px-3 py-2 rounded-lg border ${innerClass}`}
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF9900] text-[#030B17] font-extrabold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Event Proposal</span>
        </button>
      </form>

      <div className="space-y-3">
        {state.events.length === 0 ? (
          <div className={`p-8 rounded-2xl border text-center text-xs opacity-70 ${cardClass}`}>
            No events planned yet.
          </div>
        ) : (
          state.events.map((ev) => (
            <div
              key={ev.id}
              className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 text-xs ${cardClass}`}
            >
              <div>
                <div className="font-bold text-sm">{ev.title}</div>
                <div className="opacity-75 mt-0.5">
                  {ev.category} • {ev.mode} • {ev.venue} •{" "}
                  {formatIDR(ev.budgetIDR)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-[#0972D3]/20 text-[#00CFFF] uppercase font-bold text-[10px]">
                  {ev.status}
                </span>
                {canApprove && (
                  <select
                    value={ev.status}
                    onChange={(e) =>
                      setLifecycle(ev.id, e.target.value as EventLifecycleStatus)
                    }
                    className={`px-2 py-1 rounded border text-[11px] ${innerClass}`}
                  >
                    <option value="draft">Draft</option>
                    <option value="submitted">Submitted</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="published">Published</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DocumentsAndCertificatesModule({
  account,
  canIssueCertificates,
}: {
  account: CommitteeAccount;
  canIssueCertificates: boolean;
}) {
  const { state, updateState, logAudit, darkMode } = useEnterprise();
  const [docTitle, setDocTitle] = useState("");
  const [docFolder, setDocFolder] = useState<
    | "Official Letters"
    | "Event Proposals"
    | "Meeting Minutes"
    | "Financial Documents"
    | "Project Reports"
    | "Appointment Letters"
    | "Creative Assets"
  >("Official Letters");
  const [docUrl, setDocUrl] = useState("");

  const [certRecipient, setCertRecipient] = useState("");
  const [certTrack, setCertTrack] = useState("AWS Cloud Fundamentals");

  const addDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docUrl.trim()) return;
    updateState((prev) => ({
      ...prev,
      documents: [
        {
          id: `DOC-${Date.now().toString().slice(-5)}`,
          title: docTitle.trim(),
          folder: docFolder,
          fileType: "PDF / Link",
          fileUrl: docUrl.trim(),
          uploadedById: account.id,
          uploadedByName: account.fullName,
          version: "v1.0",
          createdAt: new Date().toISOString(),
        },
        ...prev.documents,
      ],
    }));
    logAudit("UPLOAD_DOCUMENT", docTitle.trim());
    setDocTitle("");
    setDocUrl("");
  };

  const issueCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certRecipient.trim()) return;
    const certNumber = `AWS-NPU-CERT-${String(
      state.certificates.length + 1
    ).padStart(4, "0")}`;
    updateState((prev) => ({
      ...prev,
      certificates: [
        {
          id: `CRT-${Date.now().toString().slice(-5)}`,
          certificateNumber: certNumber,
          recipientName: certRecipient.trim(),
          title: "Certificate of Achievement",
          eventOrTrack: certTrack.trim(),
          issuedAt: new Date().toISOString(),
          revoked: false,
        },
        ...prev.certificates,
      ],
    }));
    logAudit("ISSUE_CERTIFICATE", certNumber, certRecipient.trim());
    setCertRecipient("");
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="space-y-6">
      {/* Documents */}
      <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
        <div className="flex items-center gap-2 font-bold text-sm">
          <FileText className="w-4 h-4 text-[#00CFFF]" />
          <span>Document Repository</span>
        </div>
        <form
          onSubmit={addDocument}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs"
        >
          <input
            required
            placeholder="Document Title"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <select
            value={docFolder}
            onChange={(e) =>
              setDocFolder(e.target.value as typeof docFolder)
            }
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          >
            <option value="Official Letters">Official Letters</option>
            <option value="Event Proposals">Event Proposals</option>
            <option value="Meeting Minutes">Meeting Minutes</option>
            <option value="Financial Documents">Financial Documents</option>
            <option value="Project Reports">Project Reports</option>
            <option value="Appointment Letters">Appointment Letters</option>
            <option value="Creative Assets">Creative Assets</option>
          </select>
          <input
            required
            type="url"
            placeholder="Document URL"
            value={docUrl}
            onChange={(e) => setDocUrl(e.target.value)}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#FF9900] text-[#030B17] font-bold cursor-pointer"
          >
            Upload Document
          </button>
        </form>

        <div className="space-y-2">
          {state.documents.map((d) => (
            <div
              key={d.id}
              className={`p-3 rounded-xl border flex items-center justify-between text-xs ${innerClass}`}
            >
              <div>
                <div className="font-bold">{d.title}</div>
                <div className="opacity-70">
                  {d.folder} • {d.version} • by {d.uploadedByName}
                </div>
              </div>
              <a
                href={d.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00CFFF] font-bold hover:underline"
              >
                Open
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Certificates */}
      {canIssueCertificates && (
        <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="font-bold text-sm">Certificate Management</div>
          <form
            onSubmit={issueCertificate}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"
          >
            <input
              required
              placeholder="Recipient Full Name"
              value={certRecipient}
              onChange={(e) => setCertRecipient(e.target.value)}
              className={`px-3 py-2 rounded-lg border ${innerClass}`}
            />
            <input
              required
              placeholder="Event or Learning Track"
              value={certTrack}
              onChange={(e) => setCertTrack(e.target.value)}
              className={`px-3 py-2 rounded-lg border ${innerClass}`}
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0972D3] text-white font-bold cursor-pointer"
            >
              Issue Certificate
            </button>
          </form>

          <div className="space-y-2">
            {state.certificates.map((c) => (
              <div
                key={c.id}
                className={`p-3 rounded-xl border flex items-center justify-between text-xs ${innerClass}`}
              >
                <div>
                  <div className="font-bold">
                    {c.recipientName} — {c.eventOrTrack}
                  </div>
                  <div className="font-mono text-[10px] text-[#FF9900]">
                    {c.certificateNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      certificates: prev.certificates.map((x) =>
                        x.id === c.id ? { ...x, revoked: !x.revoked } : x
                      ),
                    }))
                  }
                  className="px-2.5 py-1 rounded border border-white/15 text-[11px] cursor-pointer"
                >
                  {c.revoked ? "Revoked" : "Active (Revoke)"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
