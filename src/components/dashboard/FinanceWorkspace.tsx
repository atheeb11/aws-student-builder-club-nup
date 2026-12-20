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
import {Plus,ChevronRight} from "lucide-react";
import {formatIDR,formatJakartaDate,useEnterprise} from "@/context/EnterpriseContext";
import {isPresident,permits} from "@/lib/permissions";
import type {CommitteeAccount} from "@/types/enterprise";
import {data,Field,Panel,Popup,SaveButton,StateLabel,useSave} from "./WorkspaceUI";

export function FinanceWorkspace({account:a}:{account:CommitteeAccount}){
  const {state}=useEnterprise();
  const save=useSave();
  const [active,show]=useState("");
  const current=state.finances.find(f=>f.id===active);
  const admin=isPresident(a),treasurer=permits(a,"finances","edit")&&!admin;
  const ledger=permits(a,"finances");
  const canReview=current&&(admin||treasurer)&&current.requestedById!==a.id;
  const next=current?.status==="submitted"&&treasurer?"treasurer_reviewed":current?.status==="treasurer_reviewed"&&admin?"president_approved":current?.status==="president_approved"?"completed":"";
  const [decision,select]=useState("");
  const close=()=>{show("");select("");save.clear();};
  const labels:Record<string,string>={treasurer_reviewed:"Complete treasurer review",president_approved:"Approve as president",completed:"Mark completed",rejected:"Reject request"};
  const nameOf=(id:string)=>state.committee.find(c=>c.id===id)?.fullName;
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


  return <div className="club-directory">
   <div className="ws-between"><small>Amounts in Indonesian rupiah</small><div className="club-actions">{save.refresh}
   {permits(a,"finances","create")&&<button className="club-btn primary" onClick={()=>{save.clear();show("new")}}><Plus size={16}/>New request</button>}</div></div>
   {!active&&save.feedback}
   {ledger&&<>
   <section className="ws-stock club-panel">{Object.entries(totals).map(([k,v])=><div key={k}><div><small>{k==="pending"?"Open requests":k==="balance"?"Balance":k==="income"?"Income":"Expenses"}</small><b>{k==="pending"?v:formatIDR(v)}</b></div></div>)}</section>
   {!!monthlyData.length&&<Panel title="Monthly cash flow">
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

   </Panel>}</>}
   <Panel title={ledger?"Finance requests":"My requests"}>
    {state.finances.map(f=><button className="ws-row" key={f.id} onClick={()=>{save.clear();show(f.id)}}>
      <span className="ws-title"><strong>{f.title}</strong><small>{f.requestedByName} · {f.category} · {formatJakartaDate(f.createdAt)}</small></span>
      <b>{f.type==="income"?"+":"−"}{formatIDR(f.amountIDR)}</b><StateLabel value={f.status}/><ChevronRight size={15}/>
    </button>)}
    {!state.finances.length&&<p className="club-empty">No finance requests yet.</p>}
   </Panel>
   {active&&<Popup title={current?"Finance request":"New request"} close={close} busy={save.saving}>
    {current?<><div className="ws-snapshot"><b>{current.title} · {formatIDR(current.amountIDR)}</b><small>{current.requestedByName} · {current.category}</small><StateLabel value={current.status}/></div>
    <p>{current.notes}</p>{current.receiptUrl?.startsWith("https://")&&<a className="club-link" href={current.receiptUrl} target="_blank" rel="noreferrer">View receipt</a>}
    {current.reviewedByTreasurerId&&<p>Treasurer review · {nameOf(current.reviewedByTreasurerId)}</p>}
    {current.approvedByPresidentId&&<p>Approved by · {nameOf(current.approvedByPresidentId)}</p>}
    {canReview&&current.status!=="completed"&&current.status!=="rejected"&&<form onSubmit={async e=>{
      e.preventDefault();if(await save.run({op:"finance.review",id:current.id,status:decision},"Request updated.")){show("");select("");}
    }}><label>Next step<select required value={decision} onChange={e=>select(e.target.value)}><option value="">Choose an action</option>{next&&<option value={next}>{labels[next]}</option>}
     {current.status!=="president_approved"&&<option value="rejected">Reject request</option>}</select></label>
     {decision&&<SaveButton busy={save.saving} text={labels[decision]}/>}</form>}
    </>:<form onSubmit={async e=>{
     e.preventDefault();const f=data(e.currentTarget);
     if(await save.run({...f,op:"finance.create",amount:Number(f.amount)},"Sent for treasurer review."))show("");
    }}>
     <Field label="Request title" name="title"/>
     <Field label="Type" name="type" choices={[["expense","Expense"],["income","Income"]]}/>
     <Field label="Category" name="category" choices={["Event Budget","Division Budget","Sponsorship","Reimbursement","Operations"].map(k=>[k,k])}/>
     <Field name="amount" kind="number" label="Amount in IDR"/>
     <Field name="receiptUrl" kind="url" label="Receipt link (optional)" limit={1500} optional/>
     <Field name="notes" kind="textarea" label="Notes (optional)" limit={1200} optional/>
     <small>Requests need independent treasurer and president reviews. Neither can review their own request.</small>
     <SaveButton busy={save.saving} text="Submit request"/>
    </form>}
    {save.feedback}
   </Popup>}
  </div>;
}
