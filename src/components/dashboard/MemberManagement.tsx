"use client";

import React, { useMemo, useState, useRef, useLayoutEffect } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileCheck2,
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
import {universityEmail} from "@/lib/signIn";
import {Popup,StatusFilters} from "./WorkspaceUI";
import {Initials,Status} from "./PortalUI";
import { reviewLabels } from "@/lib/memberStatus";
import { ClubMemberRecord, CommitteeAccount, MemberVerificationStatus } from "@/types/enterprise";

function manualRegistrationNumber(total: number) {
  const year = new Intl.DateTimeFormat("en", { year:"numeric", timeZone:"Asia/Jakarta" }).format(new Date());
  const suffix = crypto.randomUUID().slice(0,8).toUpperCase();
  return ["AWS","UNP",year,String(total+1).padStart(4,"0"),suffix].join("-");
}

const columns = [["fullName","Student"],["registrationNumber","Registration"],["nim","NIM"],["studyProgram","Program"]] as const;
type SortKey = (typeof columns)[number][0];

export function MemberManagement({
  ktmFocusOnly = false, initialFilter, initialMember,
}: {
  account: CommitteeAccount;
  ktmFocusOnly?: boolean;
  initialFilter?: string; initialMember?: ClubMemberRecord;
}) {
  const { state, activeAccount, operate, logAudit, reviewMember, refreshRegistrations, hasPermission, darkMode } =
    useEnterprise();

  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(initialFilter??(ktmFocusOnly?"pending":"all"));
  const [sortKey, setSortKey] = useState<SortKey>("registrationNumber");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const list = useRef<HTMLDivElement>(null);
  const changePage = (next:number) => {
    setPage(next);
    list.current?.scrollIntoView({block:"start",behavior:"instant"});
  };
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  // KTM Verification Modal
  const [ktmMember, setKtmMember] = useState<ClubMemberRecord | null>(initialMember??null);
  const [ktmZoom, setKtmZoom] = useState(1);
  const [ktmRotate, setKtmRotate] = useState(0);
  const [ktmNote, setKtmNote] = useState(initialMember?.ktmNotes||"");

  const reviewDialog = useRef<HTMLDialogElement>(null);
  const savingRef = useRef(false);
  const [pendingAction, setPendingAction] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [receipt, setReceipt] = useState("");
  const [adding,setSaving]=useState(false);
  const saving=!!pendingAction||adding;
  const canEdit=hasPermission("members","edit");
  const canApprove=canEdit && hasPermission("ktm_verification","approve");
  const canReject=canEdit && hasPermission("ktm_verification","reject");
  const reviewAllowed=ktmMember?.email!==activeAccount?.email && (canApprove||canReject) && ktmMember?.membershipStatus!=="suspended" && ktmMember?.ktmVerification!=="approved";
  useLayoutEffect(()=>{
    const dialog=reviewDialog.current;
    if(!dialog || !ktmMember)return;
    if(!dialog.open)dialog.showModal();
    return ()=>dialog.close();
  },[ktmMember]);

  // Add Member Modal
  const [addOpen, setAddOpen] = useState(false);
  const [existingNumber,setExistingNumber]=useState("");
  const [newName, setNewName] = useState("");
  const [newNim, setNewNim] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCountry, setNewCountry] = useState("Indonesia");
  const [newFaculty, setNewFaculty] = useState("Engineering & Computer Science");
  const [newProgram, setNewProgram] = useState("Informatics Engineering");
  const [newKtmUrl, setNewKtmUrl] = useState("");

  const filterOptions = [
    ["pending","Pending"],
    ["rejected","Rejected"],
    ["resubmit_required","Resubmission required"],
    ["active",ktmFocusOnly?"Approved":"Active"],
    ["suspended","Suspended"],
    ["all","All"],
  ] as const;
  const counts=useMemo(()=>{
    const byStatus: Record<string, number> = {all:state.members.length};
    for (const member of state.members) {
      const key=member.membershipStatus;
      byStatus[key]=(byStatus[key]||0)+1;
    }
    return byStatus;
  },[state.members]);
  const filteredData = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    return state.members
      .filter((m) => {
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
  }, [state.members, statusFilter, globalFilter, sortKey, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const visiblePage = Math.min(page, pageCount-1);
  const pagedData = filteredData.slice(
    visiblePage * pageSize,
    (visiblePage + 1) * pageSize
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
    setPage(0);
    if (sortKey === key) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const toggleSelectAll = () => {
    setSelectedIds(previous => {
      const next = new Set(previous);
      const remove = pagedData.every(member => next.has(member.id));
      for (const member of pagedData) {
        if (remove) next.delete(member.id);
        else next.add(member.id);
      }
      return next;
    });
  };

  const handleSyncFromGoogle = async () => {
    setSyncing(true);
    setSyncMessage("");
    try {
      const json=await refreshRegistrations();
      setSelectedIds(new Set());
      setReceipt("");
      const last=json.checked ? " Last Google Sheets transfer was "+new Date(json.checked.replace(" ","T")+"Z").toLocaleString("en-GB",{timeZone:"Asia/Jakarta"})+" WIB." : "";
      setSyncMessage(`Updated from Cloudflare. ${json.registered} registrations.${last}${json.issues ? " Some records need review." : ""}`);
    } catch(error) {
      setSyncMessage(error instanceof Error && !(error instanceof TypeError) ? error.message : "Unable to refresh registrations. Check your connection.");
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
    const rows = filteredData.filter(m=>!selectedIds.size||selectedIds.has(m.id)).map((m) =>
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
        .map((v) => `"${String(v).replace(/^[\s]*[=+@-]/, prefix => "'"+prefix).replace(/"/g, '""')}"`)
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
    logAudit("EXPORT_MEMBERS_CSV", "members", `${rows.length} rows`);
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!universityEmail(newEmail.trim())) {
      setSyncMessage("University email must end with @nusaputra.ac.id");
      return;
    }
    if(state.members.some(m=>m.email===newEmail.trim().toLowerCase())){setSyncMessage("This email is already linked."); return;}
    if (![newName,newNim,newPhone,newCountry,newFaculty,newProgram].every(value=>value.trim())) {
      setSyncMessage("Complete all required fields.");return;
    }
    if (state.members.some(m=>m.nim.trim().toLowerCase()===newNim.trim().toLowerCase())) {
      setSyncMessage("This NIM is already registered. Check the existing record first.");return;
    }
    if (existingNumber.trim() && state.members.some(m=>m.registrationNumber.toUpperCase()===existingNumber.trim().toUpperCase())) {
      setSyncMessage("This registration number is already linked.");return;
    }
    const record: ClubMemberRecord = {
      id: `MEM-${crypto.randomUUID()}`,
      registrationNumber: existingNumber.trim() || manualRegistrationNumber(state.members.length),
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
    if(saving)return;
    setSaving(true);
    try{await operate({op:"member.add",member:record});}
    catch(e){setSyncMessage(e instanceof Error?e.message:"Could not save this member.");return;}
    finally{setSaving(false);}
    setAddOpen(false);
    setGlobalFilter("");setStatusFilter("pending");setPage(0);setSelectedIds(new Set());
    setSyncMessage("");setReceipt(record.fullName+" was added for review. "+record.registrationNumber);
    setExistingNumber("");
    setNewName("");
    setNewNim("");
    setNewEmail("");
    setNewPhone("");
    setNewKtmUrl("");
    setNewCountry("Indonesia");setNewFaculty("Engineering & Computer Science");setNewProgram("Informatics Engineering");
  };

  const startReview=(member:ClubMemberRecord)=>{
    setKtmMember(member);
    setKtmNote(member.ktmNotes || "");
    setReviewError("");setReceipt("");setSyncMessage("");
    setKtmRotate(0);setKtmZoom(1);
  };
  const closeReview=()=>{if(!savingRef.current)setKtmMember(null);};
  const verifyKtm = async (
    member: ClubMemberRecord,
    decision: MemberVerificationStatus
  ) => {
    if (savingRef.current) return;
    savingRef.current=true;
    setPendingAction(decision);setReviewError("");
    try {
      await reviewMember(member,decision,ktmNote);
      setReceipt(member.fullName + (decision==="approved" ? " is approved and active." :
        decision==="rejected" ? " was marked as rejected." : decision==="pending" ? " was returned to pending review." : " was marked for KTM resubmission."));
      setSelectedIds(ids=>{const next=new Set(ids);next.delete(member.id);return next;});
      setKtmMember(null);
    } catch(error) {
      setReviewError(error instanceof Error && !(error instanceof TypeError) && !(error instanceof SyntaxError) && !(error instanceof DOMException)
        ? error.message : "Could not confirm the save. Check your connection and reload.");
    } finally {
      setPendingAction("");savingRef.current=false;
    }
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="club-directory">
      <StatusFilters label="Registration status" value={statusFilter}
        options={filterOptions.filter(([key])=>key!=="suspended"||counts[key]||statusFilter===key)
          .map(([value,label])=>({value,label,count:counts[value]||0}))}
        onChange={value=>{setStatusFilter(value);setPage(0);setSelectedIds(new Set());setReceipt("")}}/>
      <div className="club-directory-tools">
        <label><Search size={16}/><input type="search" aria-label="Search registrations" placeholder="Search name, NIM, email or ID" value={globalFilter}
          onChange={e=>{setGlobalFilter(e.target.value);setSelectedIds(new Set());setPage(0);}}/></label>
        <div className="club-actions">
          <button type="button" onClick={handleSyncFromGoogle} disabled={syncing} className="club-btn" title="Refresh registrations" aria-label="Refresh registrations">
            <RefreshCw size={15} className={syncing?"animate-spin":""}/><span>Refresh registrations</span>
          </button>
          {hasPermission("members","export")&&<button type="button" className="club-btn" onClick={handleExportCSV}><Download size={15}/>{selectedIds.size?"Export ("+selectedIds.size+")":"Export CSV"}</button>}
          {hasPermission("members","create")&&<button type="button" className="club-btn primary" onClick={()=>{setSyncMessage("");setAddOpen(true)}}><UserPlus size={16}/>Add member</button>}
        </div>
      </div>

      {syncMessage && !addOpen && (
        <div className="club-note" role="status">
          {syncMessage}
        </div>
      )}

      {receipt && <div role="status" className={`flex items-center gap-2 p-3 rounded-xl text-sm font-semibold ${darkMode?"bg-emerald-500/15 text-emerald-200":"bg-emerald-50 text-emerald-900"}`}>
        <CheckCircle2 className="shrink-0 w-4 h-4"/>{receipt}
      </div>}

      {/* Table */}
      <div className="club-panel club-directory-panel" ref={list}>
        {filteredData.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-8 h-8 mx-auto text-[#FF9900]" />
            <div className="font-bold text-sm">{!globalFilter && statusFilter==="pending" ? "No pending KTM reviews" : "No matching registrations"}</div>
            <p className="text-xs opacity-75 max-w-md mx-auto">
              {statusFilter==="pending" ? "New registrations awaiting review appear here." : "Check your search and status filters."}
            </p>
          </div>
        ) : (
          <div className="club-gridtable">
            <div className="club-sort">
              <label>
                <input type="checkbox" aria-label="Select this page" checked={pagedData.every(m=>selectedIds.has(m.id))} onChange={toggleSelectAll}/>
              </label>
              <select aria-label="Sort registrations by" value={sortKey} onChange={e=>toggleSort(e.target.value as SortKey)}>
                {columns.map(([key,label])=><option key={key} value={key}>{label}</option>)}
              </select>
              <button className="club-icon" onClick={()=>toggleSort(sortKey)} aria-label={sortAsc?"Sort descending":"Sort ascending"}>
                {sortAsc?<ArrowUp size={17}/>:<ArrowDown size={17}/>}
              </button>
            </div>
            <table>
              <thead><tr>
                <th><input type="checkbox" aria-label="Select this page" checked={pagedData.length>0&&pagedData.every(m=>selectedIds.has(m.id))} onChange={toggleSelectAll}/></th>
                {(columns).map(([key,title])=>
                  <th key={key} aria-sort={sortKey===key?(sortAsc?"ascending":"descending"):"none"}>
                    <button onClick={()=>toggleSort(key)}>{title}<ArrowUpDown size={12}/></button>
                  </th>
                )}
                <th>Status</th><th>Builder Kit</th><th><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody>{pagedData.map(m=>(
                <tr key={m.id} data-selected={selectedIds.has(m.id)}>
                  <td><label><input type="checkbox" aria-label={"Select "+m.fullName} checked={selectedIds.has(m.id)}
                    onChange={()=>setSelectedIds(ids=>{const next=new Set(ids);if(next.has(m.id))next.delete(m.id);else next.add(m.id);return next;})}/></label></td>
                  <td><button className="club-person" aria-label={"View KTM for "+m.fullName} onClick={()=>startReview(m)}>
                    <Initials name={m.fullName}/><span><strong>{m.fullName}{duplicateNims.has(m.nim)&&<AlertTriangle size={13} aria-label="Duplicate NIM" className="inline ml-1 text-amber-600"/>}</strong><small>{m.email}</small></span>
                  </button></td>
                  <td>{m.registrationNumber}</td><td>{m.nim}</td><td>{m.studyProgram}</td>
                  <td><Status value={m.membershipStatus} label={m.membershipStatus==="resubmit_required"?"Resubmit":undefined}/></td>
                  <td>{m.builderKitStatus.replaceAll("_"," ")}</td>
                  <td>{m.ktmVerification!=="approved" && m.membershipStatus!=="suspended" && m.email!==activeAccount?.email && (canApprove||canReject) ?
                    <button className="club-link" type="button" onClick={()=>startReview(m)}>
                      {m.ktmVerification!=="pending"?"Review again":canApprove?"Review & approve":"Review"}
                    </button>:<button className="club-link" onClick={()=>startReview(m)}>View</button>}</td>
                </tr>))}</tbody>
            </table>
          </div>
        )}

        {filteredData.length > 0 && (
          <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span>
              {filteredData.length} {filteredData.length===1?"student":"students"} · Page {visiblePage + 1} of {pageCount}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => changePage(Math.max(0, visiblePage - 1))}
                disabled={visiblePage === 0}
                className="px-3 py-1 rounded border border-white/15 disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => changePage(Math.min(pageCount - 1, visiblePage + 1))}
                disabled={visiblePage >= pageCount - 1}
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
        <Popup title="Add member" busy={adding} close={()=>{setAddOpen(false);setSyncMessage("")}}>
          <form onSubmit={handleCreateMember}>
            <p>The club will send a registration receipt to the university email you enter.</p>
            <fieldset disabled={adding} className="grid min-w-0 gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">Existing registration number (optional)
                <input maxLength={72} placeholder="Auto-generated if blank" value={existingNumber} onChange={e=>setExistingNumber(e.target.value)}/>
              </label>
              <label>Full name<input required maxLength={160} value={newName} onChange={e=>setNewName(e.target.value)}/></label>
              <label>NIM<input required maxLength={64} value={newNim} onChange={e=>setNewNim(e.target.value)}/></label>
              <label className="sm:col-span-2">University email<input required type="email" maxLength={104} placeholder="name@nusaputra.ac.id" value={newEmail} onChange={e=>setNewEmail(e.target.value)}/></label>
              <label>Phone<input required type="tel" maxLength={32} placeholder="+62…" value={newPhone} onChange={e=>setNewPhone(e.target.value)}/></label>
              <label>Country<input required maxLength={100} value={newCountry} onChange={e=>setNewCountry(e.target.value)}/></label>
              <label className="sm:col-span-2">Faculty<input required maxLength={180} value={newFaculty} onChange={e=>setNewFaculty(e.target.value)}/></label>
              <label className="sm:col-span-2">Study program<input required maxLength={180} value={newProgram} onChange={e=>setNewProgram(e.target.value)}/></label>
              <label className="sm:col-span-2">KTM document link (optional)
                <input type="url" pattern="https://.+" title="Enter an HTTPS link" placeholder="https://" value={newKtmUrl} onChange={e=>setNewKtmUrl(e.target.value)}/>
              </label>
            </fieldset>
            {syncMessage&&<p className="ws-error" role="alert">{syncMessage}</p>}
            <button type="submit" disabled={saving} className="club-btn primary">
              <UserPlus size={16}/>{adding?"Saving…":"Save Member Record"}
            </button>
          </form>
        </Popup>
      )}

      {/* KTM Verification Workspace Modal */}
      {ktmMember && (
        <dialog
          ref={reviewDialog}
          aria-labelledby="ktm-heading"
          onCancel={e => {e.preventDefault(); closeReview();}}
          className={`club-review fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border p-0 shadow-2xl backdrop:bg-black/75 ${cardClass}`}
        >
          <div className="club-review-heading">
            <h3 id="ktm-heading" className="font-bold text-lg">Review registration</h3>
            <button type="button" aria-label="Close review" onClick={closeReview} disabled={saving} className="club-icon"><X size={19}/></button>
          </div>
          <div className="px-5 pb-3">
            <div className="min-w-0">
              <p className="mt-1 break-words text-sm font-semibold">{ktmMember.fullName}</p>
              <p className="mt-1 text-xs opacity-80 break-all">{ktmMember.email}</p>
              <p className="mt-1 text-xs opacity-80">NIM {ktmMember.nim} · {ktmMember.registrationNumber}</p>
              <p className="mt-2 text-xs font-semibold">{ktmMember.studyProgram} · {ktmMember.faculty}</p>
              <p className="mt-2 text-xs">KTM · {reviewLabels[ktmMember.ktmVerification]} &nbsp; / &nbsp; Builder Kit · {ktmMember.builderKitStatus.replaceAll("_"," ")}</p>
            </div>

          </div>
          <div className="space-y-4 p-5 pt-1">
            <div className={`rounded-xl border p-3 text-sm ${innerClass}`}>
              {!hasPermission("ktm_verification") ? <p className="club-note">Student ID access is restricted.</p> : ktmMember.ktmUrl?.startsWith("https://drive.google.com/") ? (
                <a href={ktmMember.ktmUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-semibold bg-[#FF9900] text-slate-950 hover:bg-amber-400">
                  <FileCheck2 className="w-4 h-4" /> Open private KTM in Google Drive ↗
                </a>
              ) : ktmMember.ktmUrl ? (
                <>
                  <div className="flex flex-wrap gap-2 mb-2 items-center">
                    <a className="font-semibold underline mr-auto" target="_blank" rel="noopener noreferrer" href={ktmMember.ktmUrl}>View original KTM ↗</a>
                    <button type="button" className="club-icon" aria-label="Zoom in" onClick={()=>setKtmZoom(z=>Math.min(2.5,z+.25))}><ZoomIn size={18}/></button>
                    <button type="button" className="club-icon" aria-label="Zoom out" onClick={()=>setKtmZoom(z=>Math.max(.5,z-.25))}><ZoomOut size={18}/></button>
                    <button type="button" className="club-icon" aria-label="Rotate" onClick={()=>setKtmRotate(r=>(r+90)%360)}><RotateCw size={18}/></button>
                  </div>
                  <div className="h-[min(28dvh,16rem)] overflow-auto grid place-items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ktmMember.ktmUrl} alt="Student KTM" className="max-h-full" style={{transform:`scale(${ktmZoom}) rotate(${ktmRotate}deg)`}} />
                  </div>
                </>
              ) : <p>No KTM is attached to this registration.</p>}
            </div>
            <label className="block text-xs font-semibold">Verification notes (optional)
              <textarea rows={2} maxLength={1500} value={ktmNote}
                readOnly={saving || !reviewAllowed} onChange={e=>setKtmNote(e.target.value)}
                className={`block mt-2 w-full px-3 py-2 rounded-xl border text-sm font-normal ${innerClass}`} />
            </label>
            {!reviewAllowed && <p className="text-sm">{ktmMember.membershipStatus==="suspended" ? "This membership is suspended." :
              ktmMember.ktmVerification==="approved" ? "Approved" + (ktmMember.verifiedBy ? " by "+ktmMember.verifiedBy : "") : "You have read-only access."}</p>}
          </div>
          {reviewAllowed && <div className={`club-decision border-t px-4 py-3 space-y-2 ${cardClass}`}>
            <p className="text-xs">Members receive a status update by email. {canApprove && "Approval also opens Builder Kit registration and emails the link. "}Verification notes stay private.</p>
            {reviewError && <p role="alert" className="text-sm text-red-700 bg-red-50 p-2 rounded-md">{reviewError}
              <button className="ml-2 underline cursor-pointer" onClick={()=>location.reload()} type="button">Reload</button></p>}
            <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-bold">
              {canApprove && <button type="button" disabled={saving} onClick={()=>verifyKtm(ktmMember,"approved")}
                className="inline-flex justify-center items-center gap-2 rounded-lg bg-[#037F0C] hover:bg-green-700 text-white px-4 py-3 cursor-pointer disabled:opacity-60 w-full sm:w-auto sm:order-last">
                <CheckCircle2 className="w-4 h-4" />{pendingAction==="approved" ? "Saving…" : "Approve member"}
              </button>}
              {canApprove && ktmMember.ktmVerification!=="pending" && (
                <button type="button" disabled={saving} onClick={()=>verifyKtm(ktmMember,"pending")}
                  className="rounded-lg px-3 py-3 border border-current cursor-pointer disabled:opacity-60">
                  {pendingAction==="pending" ? "Saving…" : "Return to pending"}
                </button>
              )}
              {canReject && ktmMember.ktmVerification!=="resubmit_required" && (
                <button type="button" disabled={saving} onClick={()=>verifyKtm(ktmMember,"resubmit_required")}
                  className="rounded-lg px-3 py-3 bg-amber-400/15 text-amber-600 dark:text-amber-400 cursor-pointer disabled:opacity-60">
                  {pendingAction==="resubmit_required" ? "Saving…" : "Request resubmission"}
                </button>
              )}
              {canReject && ktmMember.ktmVerification!=="rejected" && (
                <button type="button" disabled={saving} onClick={()=>verifyKtm(ktmMember,"rejected")}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-3 bg-[#B32B11] text-white cursor-pointer disabled:opacity-60">
                  <XCircle className="w-4 h-4" />{pendingAction==="rejected" ? "Saving…" : "Reject"}
                </button>
              )}
            </div>
          </div>}
        </dialog>
      )}
    </div>
  );
}
