"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Download,
  FileCheck2,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  UserPlus,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEnterprise } from "@/context/EnterpriseContext";
import { ClubMemberRecord, CommitteeAccount } from "@/types/enterprise";

type SortKey = "registrationNumber" | "fullName" | "nim" | "studyProgram";

export function MemberManagement({
  account,
  ktmFocusOnly = false,
}: {
  account: CommitteeAccount;
  ktmFocusOnly?: boolean;
}) {
  const { state, updateState, logAudit, pushNotification, darkMode } =
    useEnterprise();

  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("registrationNumber");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  // KTM Verification Modal
  const [ktmMember, setKtmMember] = useState<ClubMemberRecord | null>(null);
  const [ktmZoom, setKtmZoom] = useState(1);
  const [ktmRotate, setKtmRotate] = useState(0);
  const [ktmNote, setKtmNote] = useState("");

  // Add Member Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNim, setNewNim] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCountry, setNewCountry] = useState("Indonesia");
  const [newFaculty, setNewFaculty] = useState("Engineering & Computer Science");
  const [newProgram, setNewProgram] = useState("Informatics Engineering");
  const [newKtmUrl, setNewKtmUrl] = useState("");

  const filteredData = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    return state.members
      .filter((m) => {
        if (ktmFocusOnly && m.ktmVerification !== "pending") return false;
        if (statusFilter !== "all" && m.membershipStatus !== statusFilter)
          return false;
        if (
          q &&
          !m.fullName.toLowerCase().includes(q) &&
          !m.nim.toLowerCase().includes(q) &&
          !m.email.toLowerCase().includes(q) &&
          !m.registrationNumber.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a[sortKey].localeCompare(b[sortKey]);
        return sortAsc ? cmp : -cmp;
      });
  }, [state.members, ktmFocusOnly, statusFilter, globalFilter, sortKey, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const pagedData = filteredData.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  const duplicateNims = useMemo(() => {
    const counts = new Map<string, number>();
    state.members.forEach((m) => {
      counts.set(m.nim, (counts.get(m.nim) || 0) + 1);
    });
    return new Set(
      [...counts.entries()].filter(([, c]) => c > 1).map(([nim]) => nim)
    );
  }, [state.members]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === pagedData.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pagedData.map((m) => m.id)));
    }
  };

  const handleSyncFromGoogle = async () => {
    setSyncing(true);
    setSyncMessage("");
    try {
      const res = await fetch("/api/registrations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appsScriptUrl: state.googleAppsScriptUrl }),
      });
      const json = await res.json();
      if (json.connected && Array.isArray(json.records)) {
        updateState((prev) => ({ ...prev, googleSheetsConnected: true }));
        setSyncMessage(`Synced ${json.records.length} record(s).`);
      } else {
        setSyncMessage(
          json.message || "Google Apps Script connected for form submissions."
        );
      }
      logAudit("SYNC_REGISTRATIONS", "GoogleAppsScript", "Checked sync");
    } catch {
      setSyncMessage("Unable to reach registration sync endpoint.");
    } finally {
      setSyncing(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "RegNumber",
      "FullName",
      "NIM",
      "Email",
      "Country",
      "Phone",
      "Faculty",
      "StudyProgram",
      "KTMVerification",
      "Status",
      "BuilderKit",
    ];
    const rows = filteredData.map((m) =>
      [
        m.registrationNumber,
        m.fullName,
        m.nim,
        m.email,
        m.country,
        m.phone,
        m.faculty,
        m.studyProgram,
        m.ktmVerification,
        m.membershipStatus,
        m.builderKitStatus,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aws-sbc-members-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logAudit("EXPORT_MEMBERS_CSV", "members", `${filteredData.length} rows`);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.toLowerCase().endsWith("@nusaputra.ac.id")) {
      setSyncMessage("University email must end with @nusaputra.ac.id");
      return;
    }
    const record: ClubMemberRecord = {
      id: `MEM-${Date.now().toString().slice(-6)}`,
      registrationNumber: `AWS-NPU-${String(state.members.length + 1).padStart(
        4,
        "0"
      )}`,
      fullName: newName.trim(),
      nim: newNim.trim(),
      email: newEmail.trim().toLowerCase(),
      country: newCountry.trim(),
      phone: newPhone.trim(),
      faculty: newFaculty.trim(),
      studyProgram: newProgram.trim(),
      ktmUrl: newKtmUrl.trim() || undefined,
      ktmVerification: "pending",
      membershipStatus: "pending",
      builderKitStatus: "not_eligible",
      registeredAt: new Date().toISOString(),
    };
    updateState((prev) => ({ ...prev, members: [record, ...prev.members] }));
    logAudit("ADD_MEMBER", record.id, record.fullName);
    setAddOpen(false);
    setNewName("");
    setNewNim("");
    setNewEmail("");
    setNewPhone("");
    setNewKtmUrl("");
  };

  const verifyKtm = (
    member: ClubMemberRecord,
    decision: "approved" | "rejected" | "resubmit_required"
  ) => {
    updateState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === member.id
          ? {
              ...m,
              ktmVerification: decision,
              ktmNotes: ktmNote || m.ktmNotes,
              membershipStatus:
                decision === "approved" ? "active" : m.membershipStatus,
              builderKitStatus:
                decision === "approved" && m.builderKitStatus === "not_eligible"
                  ? "eligible"
                  : m.builderKitStatus,
              verifiedBy: account.fullName,
              verifiedAt: new Date().toISOString(),
            }
          : m
      ),
    }));
    logAudit("VERIFY_KTM", member.id, `${decision} by ${account.fullName}`);
    pushNotification(
      "all",
      "KTM Verification Updated",
      `${member.fullName} (${member.registrationNumber}): ${decision}`,
      "approval"
    );
    setKtmMember(null);
    setKtmNote("");
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div
        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${cardClass}`}
      >
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search className="w-4 h-4 opacity-60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value);
                setPage(0);
              }}
              placeholder="Search name, NIM, email..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${innerClass}`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            className={`px-3 py-2 rounded-xl border text-xs ${innerClass}`}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncFromGoogle}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0972D3]/20 border border-[#0972D3]/40 text-xs font-bold text-[#00CFFF] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>Sync Google Form</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3 rounded-xl bg-[#0972D3]/15 border border-[#0972D3]/35 text-xs text-[#00CFFF]">
          {syncMessage}
        </div>
      )}

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        {filteredData.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-8 h-8 mx-auto text-[#FF9900]" />
            <div className="font-bold text-sm">No Member Records Found</div>
            <p className="text-xs opacity-75 max-w-md mx-auto">
              Verified club registrations synced from Google Sheets or added by
              authorized officers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-white/10 opacity-75">
                <tr>
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={
                        pagedData.length > 0 &&
                        selectedIds.size === pagedData.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th
                    onClick={() => toggleSort("registrationNumber")}
                    className="px-4 py-3 font-bold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1">
                      Reg # <ArrowUpDown className="w-3 h-3" />
                    </span>
                  </th>
                  <th
                    onClick={() => toggleSort("fullName")}
                    className="px-4 py-3 font-bold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1">
                      Student <ArrowUpDown className="w-3 h-3" />
                    </span>
                  </th>
                  <th
                    onClick={() => toggleSort("nim")}
                    className="px-4 py-3 font-bold cursor-pointer"
                  >
                    NIM
                  </th>
                  <th
                    onClick={() => toggleSort("studyProgram")}
                    className="px-4 py-3 font-bold cursor-pointer"
                  >
                    Program
                  </th>
                  <th className="px-4 py-3 font-bold">KTM</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Builder Kit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pagedData.map((m) => (
                  <tr key={m.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(m.id)}
                        onChange={() => {
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(m.id)) next.delete(m.id);
                            else next.add(m.id);
                            return next;
                          });
                        }}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">
                      {m.registrationNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold flex items-center gap-1.5">
                        <span>{m.fullName}</span>
                        {duplicateNims.has(m.nim) && (
                          <AlertTriangle
                            className="w-3.5 h-3.5 text-[#FF9900]"
                            aria-label="Duplicate NIM detected"
                          />
                        )}
                      </div>
                      <div className="text-[11px] opacity-70">{m.email}</div>
                    </td>
                    <td className="px-4 py-3">{m.nim}</td>
                    <td className="px-4 py-3">{m.studyProgram}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          setKtmMember(m);
                          setKtmZoom(1);
                          setKtmRotate(0);
                          setKtmNote(m.ktmNotes || "");
                        }}
                        className="px-2 py-1 rounded-md bg-[#0972D3]/20 text-[#00CFFF] text-[11px] font-bold hover:underline cursor-pointer"
                      >
                        {m.ktmVerification}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          m.membershipStatus === "active"
                            ? "bg-[#037F0C]/25 text-emerald-300"
                            : m.membershipStatus === "suspended"
                            ? "bg-[#D13212]/25 text-red-300"
                            : "bg-[#FF9900]/20 text-[#FF9900]"
                        }`}
                      >
                        {m.membershipStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">{m.builderKitStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredData.length > 0 && (
          <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span>
              Page {page + 1} of {pageCount} ({selectedIds.size} selected)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1 rounded border border-white/15 disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                disabled={page >= pageCount - 1}
                className="px-3 py-1 rounded border border-white/15 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setAddOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateMember}
            className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Register Verified Member</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                required
                placeholder="Full Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                required
                placeholder="NIM"
                value={newNim}
                onChange={(e) => setNewNim(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                required
                type="email"
                placeholder="email@nusaputra.ac.id"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                required
                placeholder="Phone (+62...)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                placeholder="Country"
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                placeholder="Faculty"
                value={newFaculty}
                onChange={(e) => setNewFaculty(e.target.value)}
                className={`px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                placeholder="Study Program"
                value={newProgram}
                onChange={(e) => setNewProgram(e.target.value)}
                className={`sm:col-span-2 px-3 py-2 rounded-lg border ${innerClass}`}
              />
              <input
                type="url"
                placeholder="KTM Document URL (optional)"
                value={newKtmUrl}
                onChange={(e) => setNewKtmUrl(e.target.value)}
                className={`sm:col-span-2 px-3 py-2 rounded-lg border ${innerClass}`}
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Save Member Record</span>
            </button>
          </form>
        </div>
      )}

      {/* KTM Verification Workspace Modal */}
      {ktmMember && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setKtmMember(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl rounded-2xl border p-6 space-y-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">KTM Verification Workspace</h3>
                <p className="text-xs opacity-75">
                  {ktmMember.fullName} • NIM {ktmMember.nim} • {ktmMember.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKtmMember(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setKtmZoom((z) => Math.min(2.5, z + 0.25))}
                className="p-2 rounded-lg border border-white/15 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setKtmZoom((z) => Math.max(0.5, z - 0.25))}
                className="p-2 rounded-lg border border-white/15 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setKtmRotate((r) => (r + 90) % 360)}
                className="p-2 rounded-lg border border-white/15 cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>

            <div className="h-64 rounded-xl bg-[#030B17] border border-white/10 flex items-center justify-center overflow-hidden">
              {ktmMember.ktmUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={ktmMember.ktmUrl}
                  alt="Student KTM"
                  style={{
                    transform: `scale(${ktmZoom}) rotate(${ktmRotate}deg)`,
                  }}
                  className="max-h-full transition-transform"
                />
              ) : (
                <span className="text-xs opacity-65">
                  No KTM preview URL attached to this record.
                </span>
              )}
            </div>

            <textarea
              rows={2}
              value={ktmNote}
              onChange={(e) => setKtmNote(e.target.value)}
              placeholder="Verification notes or correction instructions..."
              className={`w-full px-3 py-2 rounded-xl border text-xs ${innerClass}`}
            />

            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => verifyKtm(ktmMember, "resubmit_required")}
                className="px-4 py-2 rounded-lg bg-[#FF9900]/20 text-[#FF9900] text-xs font-bold cursor-pointer"
              >
                Request Resubmission
              </button>
              <button
                type="button"
                onClick={() => verifyKtm(ktmMember, "rejected")}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#D13212] text-white text-xs font-bold cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </button>
              <button
                type="button"
                onClick={() => verifyKtm(ktmMember, "approved")}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#037F0C] text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve KTM</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
