"use client";

import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Coins,
  Plus,
  Receipt,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { formatIDR, useEnterprise } from "@/context/EnterpriseContext";
import { CommitteeAccount, FinanceRecord } from "@/types/enterprise";

export function FinanceWorkspace({
  account,
  readOnlyRequestMode = false,
}: {
  account: CommitteeAccount;
  readOnlyRequestMode?: boolean;
}) {
  const { state, updateState, logAudit, pushNotification, darkMode } =
    useEnterprise();

  const [title, setTitle] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] =
    useState<FinanceRecord["category"]>("Event Budget");
  const [amount, setAmount] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const isPresident = account.accessLevel === "super_admin";
  const isTreasurer = account.accessLevel === "financial_management";

  const totals = useMemo(() => {
    const completed = state.finances.filter((f) => f.status === "completed");
    const income = completed
      .filter((f) => f.type === "income")
      .reduce((acc, f) => acc + f.amountIDR, 0);
    const expenses = completed
      .filter((f) => f.type === "expense")
      .reduce((acc, f) => acc + f.amountIDR, 0);
    const pending = state.finances.filter(
      (f) => f.status !== "completed" && f.status !== "rejected"
    ).length;
    return {
      balance: income - expenses,
      income,
      expenses,
      pending,
    };
  }, [state.finances]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, { month: string; income: number; expense: number }>();
    state.finances
      .filter((f) => f.status === "completed")
      .forEach((f) => {
        const month = new Date(f.createdAt).toLocaleString("en-US", {
          month: "short",
          year: "2-digit",
        });
        const entry = map.get(month) || { month, income: 0, expense: 0 };
        if (f.type === "income") entry.income += f.amountIDR;
        else entry.expense += f.amountIDR;
        map.set(month, entry);
      });
    return [...map.values()];
  }, [state.finances]);

  const submitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) {
      setErrorMsg("Provide a valid title and IDR amount.");
      return;
    }

    const record: FinanceRecord = {
      id: `FIN-${Date.now().toString().slice(-5)}`,
      title: title.trim(),
      type,
      category,
      amountIDR: num,
      teamId: account.teamId,
      requestedById: account.id,
      requestedByName: account.fullName,
      status: "submitted",
      receiptUrl: receiptUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    updateState((prev) => ({
      ...prev,
      finances: [record, ...prev.finances],
    }));
    logAudit("SUBMIT_FINANCE_REQUEST", record.id, `${record.title} (${formatIDR(num)})`);
    pushNotification(
      "AWS-NPU-EXE-004",
      "New Financial Request",
      `${account.fullName} submitted ${record.title} (${formatIDR(num)})`,
      "finance"
    );
    setTitle("");
    setAmount("");
    setReceiptUrl("");
    setNotes("");
  };

  const advanceWorkflow = (
    item: FinanceRecord,
    action: "treasurer_review" | "president_approve" | "complete" | "reject"
  ) => {
    setErrorMsg("");
    if (
      item.requestedById === account.id &&
      (action === "treasurer_review" || action === "president_approve")
    ) {
      setErrorMsg(
        "Segregation of duties: You cannot approve your own financial request."
      );
      return;
    }

    updateState((prev) => ({
      ...prev,
      finances: prev.finances.map((f) => {
        if (f.id !== item.id) return f;
        if (action === "treasurer_review") {
          return {
            ...f,
            status: "treasurer_reviewed",
            reviewedByTreasurerId: account.id,
          };
        }
        if (action === "president_approve") {
          return {
            ...f,
            status: "president_approved",
            approvedByPresidentId: account.id,
          };
        }
        if (action === "complete") {
          return { ...f, status: "completed" };
        }
        return { ...f, status: "rejected" };
      }),
    }));

    logAudit("FINANCE_WORKFLOW", item.id, `${action} by ${account.fullName}`);
    pushNotification(
      item.requestedById,
      "Financial Request Updated",
      `${item.title}: ${action.replace("_", " ")}`,
      "finance"
    );
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/15 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/15 text-[#232F3E]";

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border ${cardClass}`}>
          <div className="flex items-center justify-between text-xs opacity-75">
            <span>Available Balance</span>
            <Coins className="w-4 h-4 text-[#FF9900]" />
          </div>
          <div className="text-2xl font-extrabold mt-2">
            {formatIDR(totals.balance)}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${cardClass}`}>
          <div className="flex items-center justify-between text-xs opacity-75">
            <span>Total Income</span>
            <TrendingUp className="w-4 h-4 text-[#037F0C]" />
          </div>
          <div className="text-2xl font-extrabold mt-2 text-emerald-400">
            {formatIDR(totals.income)}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${cardClass}`}>
          <div className="flex items-center justify-between text-xs opacity-75">
            <span>Total Expenses</span>
            <TrendingDown className="w-4 h-4 text-[#D13212]" />
          </div>
          <div className="text-2xl font-extrabold mt-2 text-red-400">
            {formatIDR(totals.expenses)}
          </div>
        </div>
        <div className={`p-5 rounded-2xl border ${cardClass}`}>
          <div className="flex items-center justify-between text-xs opacity-75">
            <span>Pending Workflow</span>
            <Receipt className="w-4 h-4 text-[#00CFFF]" />
          </div>
          <div className="text-2xl font-extrabold mt-2">{totals.pending}</div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#D13212]/15 border border-[#D13212]/40 text-xs text-red-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Cash Flow Chart */}
      <div className={`p-5 rounded-2xl border ${cardClass}`}>
        <h3 className="text-sm font-bold mb-4">
          Monthly Cash Flow (Indonesian Rupiah — IDR)
        </h3>
        {monthlyData.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs opacity-70">
            No completed financial transactions recorded yet.
          </div>
        ) : (
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="#B6C2D1" fontSize={11} />
                <YAxis stroke="#B6C2D1" fontSize={11} />
                <Tooltip />
                <Bar dataKey="income" name="Income (IDR)" fill="#037F0C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense (IDR)" fill="#FF9900" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Submit Budget / Reimbursement / Sponsorship Request */}
      <form
        onSubmit={submitRequest}
        className={`p-5 rounded-2xl border space-y-3 ${cardClass}`}
      >
        <h3 className="text-sm font-bold">
          {readOnlyRequestMode
            ? "Submit Budget / Reimbursement Request"
            : "Record Transaction / Submit Financial Request"}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <input
            required
            placeholder="Description / Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "income" | "expense")}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          >
            <option value="expense">Expense / Budget</option>
            <option value="income">Income / Sponsorship</option>
          </select>
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as FinanceRecord["category"])
            }
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          >
            <option value="Event Budget">Event Budget</option>
            <option value="Division Budget">Division Budget</option>
            <option value="Sponsorship">Sponsorship</option>
            <option value="Reimbursement">Reimbursement</option>
            <option value="Operations">Operations</option>
          </select>
          <input
            required
            type="number"
            min={1000}
            placeholder="Amount (IDR)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <input
            type="url"
            placeholder="Receipt / Invoice URL (optional)"
            value={receiptUrl}
            onChange={(e) => setReceiptUrl(e.target.value)}
            className={`sm:col-span-2 px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <input
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`px-3 py-2 rounded-lg border ${innerClass}`}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF9900] text-[#030B17] font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Request</span>
          </button>
        </div>
      </form>

      {/* Transactions & Approval Trail */}
      <div className={`rounded-2xl border overflow-hidden ${cardClass}`}>
        <div className="p-4 border-b border-white/10 font-bold text-sm">
          Financial Audit Trail
        </div>
        {state.finances.length === 0 ? (
          <div className="p-8 text-center text-xs opacity-70">
            No financial requests or transactions yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-white/10 opacity-70">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Requested By</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {state.finances.map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-mono">{f.id}</td>
                    <td className="px-4 py-3 font-bold">{f.title}</td>
                    <td className="px-4 py-3">{f.category}</td>
                    <td
                      className={`px-4 py-3 font-bold ${
                        f.type === "income" ? "text-emerald-400" : "text-[#FF9900]"
                      }`}
                    >
                      {f.type === "income" ? "+" : "-"}
                      {formatIDR(f.amountIDR)}
                    </td>
                    <td className="px-4 py-3">{f.requestedByName}</td>
                    <td className="px-4 py-3 uppercase text-[10px] font-bold">
                      {f.status.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3 flex flex-wrap gap-1.5">
                      {f.status === "submitted" && (isTreasurer || isPresident) && (
                        <button
                          type="button"
                          onClick={() => advanceWorkflow(f, "treasurer_review")}
                          className="px-2.5 py-1 rounded bg-[#0972D3] text-white text-[10px] font-bold cursor-pointer"
                        >
                          Treasurer Review
                        </button>
                      )}
                      {f.status === "treasurer_reviewed" && isPresident && (
                        <button
                          type="button"
                          onClick={() => advanceWorkflow(f, "president_approve")}
                          className="px-2.5 py-1 rounded bg-[#FF9900] text-[#030B17] text-[10px] font-bold cursor-pointer"
                        >
                          President Approve
                        </button>
                      )}
                      {f.status === "president_approved" &&
                        (isTreasurer || isPresident) && (
                          <button
                            type="button"
                            onClick={() => advanceWorkflow(f, "complete")}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#037F0C] text-white text-[10px] font-bold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Mark Paid</span>
                          </button>
                        )}
                      {f.status !== "completed" &&
                        f.status !== "rejected" &&
                        (isTreasurer || isPresident) && (
                          <button
                            type="button"
                            onClick={() => advanceWorkflow(f, "reject")}
                            className="px-2.5 py-1 rounded bg-[#D13212]/25 text-red-300 text-[10px] font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
