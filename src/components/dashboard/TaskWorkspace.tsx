"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Columns3,
  GanttChart,
  List,
  MessageSquare,
  Plus,
  Send,
  Users,
} from "lucide-react";
import { useEnterprise } from "@/context/EnterpriseContext";
import {
  CommitteeAccount,
  EnterpriseTask,
  OperationalTeamId,
  TaskPriority,
  TaskStatus,
} from "@/types/enterprise";

const STATUS_COLUMNS: Array<{ id: TaskStatus; label: string; color: string }> = [
  { id: "assigned", label: "Assigned", color: "#0972D3" },
  { id: "in_progress", label: "In Progress", color: "#00CFFF" },
  { id: "under_review", label: "Under Review", color: "#FF9900" },
  { id: "revision_required", label: "Revision Required", color: "#D13212" },
  { id: "completed", label: "Completed", color: "#037F0C" },
];

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: "bg-slate-500/20 text-slate-300",
  medium: "bg-[#0972D3]/20 text-[#00CFFF]",
  high: "bg-[#FF9900]/20 text-[#FF9900]",
  urgent: "bg-[#D13212]/25 text-red-300",
};

const TEAMS: Array<{ id: OperationalTeamId; label: string }> = [
  { id: "executive", label: "Executive Committee" },
  { id: "project_innovation", label: "Project & Innovation Team" },
  { id: "technical_learning", label: "Technical & Learning Team" },
  { id: "membership_community", label: "Membership & Community Team" },
  { id: "events_workshop", label: "Events & Workshop Team" },
  { id: "public_relations", label: "Public Relation & Communication Team" },
  { id: "media", label: "Media Team" },
];

export function TaskWorkspace({
  account,
  canAssign,
  onlyMyTasks = false,
}: {
  account: CommitteeAccount;
  canAssign: boolean;
  onlyMyTasks?: boolean;
}) {
  const { state, updateState, logAudit, pushNotification, darkMode } =
    useEnterprise();

  const [view, setView] = useState<
    "kanban" | "list" | "calendar" | "timeline" | "team" | "workload"
  >("kanban");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [teamId, setTeamId] = useState<OperationalTeamId>(account.teamId);
  const [assigneeId, setAssigneeId] = useState<string>(account.id);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [deadline, setDeadline] = useState("");
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const visibleTasks = useMemo(() => {
    if (!onlyMyTasks) return state.tasks;
    return state.tasks.filter(
      (t) =>
        t.assignedMemberIds.includes(account.id) ||
        t.assignedTeamId === account.teamId
    );
  }, [state.tasks, onlyMyTasks, account.id, account.teamId]);

  const createTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newTask: EnterpriseTask = {
      id: `TSK-${Date.now().toString().slice(-5)}`,
      title: title.trim(),
      description: description.trim() || "Club operational task",
      assignedMemberIds: [assigneeId],
      assignedTeamId: teamId,
      priority,
      status: "assigned",
      progress: 0,
      startDate: new Date().toISOString().slice(0, 10),
      deadline: deadline || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      requiresApproval: true,
      checklist: [],
      comments: [],
      createdBy: account.fullName,
      createdAt: new Date().toISOString(),
    };

    updateState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    logAudit("CREATE_TASK", newTask.id, newTask.title);
    pushNotification(
      assigneeId,
      "New Task Assigned",
      `${newTask.title} (${newTask.priority.toUpperCase()})`,
      "task"
    );
    setTitle("");
    setDescription("");
  };

  const moveTask = (taskId: string, nextStatus: TaskStatus) => {
    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: nextStatus,
              progress: nextStatus === "completed" ? 100 : t.progress,
            }
          : t
      ),
    }));
    logAudit("UPDATE_TASK_STATUS", taskId, nextStatus);
  };

  const addComment = (taskId: string) => {
    const text = (commentInputs[taskId] || "").trim();
    if (!text) return;
    updateState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                {
                  id: `cmt-${Date.now()}`,
                  authorId: account.id,
                  authorName: account.fullName,
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : t
      ),
    }));
    setCommentInputs((prev) => ({ ...prev, [taskId]: "" }));
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/10 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/10 text-[#232F3E]";

  return (
    <div className="space-y-6">
      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "kanban", label: "Kanban", icon: <Columns3 className="w-3.5 h-3.5" /> },
              { id: "list", label: "List", icon: <List className="w-3.5 h-3.5" /> },
              { id: "calendar", label: "Calendar", icon: <Calendar className="w-3.5 h-3.5" /> },
              { id: "timeline", label: "Timeline", icon: <GanttChart className="w-3.5 h-3.5" /> },
              { id: "team", label: "By Team", icon: <Users className="w-3.5 h-3.5" /> },
              { id: "workload", label: "Workload", icon: <Users className="w-3.5 h-3.5" /> },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setView(v.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                view === v.id
                  ? "bg-[#FF9900] text-[#030B17]"
                  : `${cardClass} border opacity-80 hover:opacity-100`
              }`}
            >
              {v.icon}
              <span>{v.label}</span>
            </button>
          ))}
        </div>
        <div className="text-xs opacity-75">
          Showing {visibleTasks.length} task(s)
        </div>
      </div>

      {/* Create Task Form */}
      {canAssign && (
        <form
          onSubmit={createTask}
          className={`p-4 rounded-2xl border grid grid-cols-1 md:grid-cols-6 gap-3 ${cardClass}`}
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            className={`md:col-span-2 px-3 py-2 rounded-lg border text-xs ${innerClass}`}
          />
          <select
            value={teamId}
            onChange={(e) => setTeamId(e.target.value as OperationalTeamId)}
            className={`px-3 py-2 rounded-lg border text-xs ${innerClass}`}
          >
            {TEAMS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className={`px-3 py-2 rounded-lg border text-xs ${innerClass}`}
          >
            {state.committee.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className={`px-3 py-2 rounded-lg border text-xs ${innerClass}`}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
            <option value="urgent">Urgent</option>
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`flex-1 px-2 py-2 rounded-lg border text-xs ${innerClass}`}
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-[#FF9900] text-[#030B17] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Task instructions / deliverables..."
            className={`md:col-span-6 px-3 py-2 rounded-lg border text-xs ${innerClass}`}
          />
        </form>
      )}

      {/* KANBAN DRAG & DROP VIEW */}
      {view === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = visibleTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) moveTask(id, col.id);
                }}
                className={`rounded-2xl border p-3 space-y-3 min-h-[280px] ${cardClass}`}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-extrabold flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: col.color }}
                    />
                    {col.label}
                  </span>
                  <span className="text-[11px] font-mono opacity-70">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", task.id)
                      }
                      className={`p-3 rounded-xl border space-y-2 cursor-grab active:cursor-grabbing ${innerClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono opacity-65">
                          {task.id}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            PRIORITY_COLORS[task.priority]
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <div className="font-bold text-xs">{task.title}</div>
                      <div className="text-[11px] opacity-75 line-clamp-2">
                        {task.description}
                      </div>
                      <div className="flex items-center justify-between text-[10px] opacity-70 pt-1">
                        <span>Due {task.deadline}</span>
                        <span>{task.progress}%</span>
                      </div>
                      <div className="flex items-center gap-1 pt-1">
                        <input
                          type="text"
                          value={commentInputs[task.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((p) => ({
                              ...p,
                              [task.id]: e.target.value,
                            }))
                          }
                          placeholder="Comment..."
                          className="flex-1 px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px]"
                        />
                        <button
                          type="button"
                          onClick={() => addComment(task.id)}
                          className="p-1 rounded bg-[#0972D3] text-white cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                        </button>
                      </div>
                      {task.comments.length > 0 && (
                        <div className="text-[10px] opacity-75 flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#00CFFF]" />
                          <span>{task.comments.length} comment(s)</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIST / CALENDAR / TIMELINE / TEAM / WORKLOAD VIEWS */}
      {view !== "kanban" && (
        <div className={`rounded-2xl border p-4 space-y-3 ${cardClass}`}>
          {visibleTasks.length === 0 ? (
            <p className="text-xs opacity-70 text-center py-8">
              No tasks recorded yet.
            </p>
          ) : view === "workload" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {state.committee.map((m) => {
                const count = visibleTasks.filter((t) =>
                  t.assignedMemberIds.includes(m.id)
                ).length;
                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl border flex items-center justify-between ${innerClass}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.portraitUrl}
                        alt={m.fullName}
                        className="w-9 h-9 rounded-lg object-cover object-top"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {m.fullName}
                        </div>
                        <div className="text-[10px] opacity-70 truncate">
                          {m.position}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#FF9900]/20 text-[#FF9900] text-xs font-bold">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-white/10 opacity-70">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Title</th>
                    <th className="py-2 pr-3">Team</th>
                    <th className="py-2 pr-3">Priority</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {visibleTasks.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-3 font-mono opacity-75">{t.id}</td>
                      <td className="py-2.5 pr-3 font-bold">{t.title}</td>
                      <td className="py-2.5 pr-3">{t.assignedTeamId}</td>
                      <td className="py-2.5 pr-3 uppercase">{t.priority}</td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={t.status}
                          onChange={(e) =>
                            moveTask(t.id, e.target.value as TaskStatus)
                          }
                          className={`px-2 py-1 rounded border text-[11px] ${innerClass}`}
                        >
                          {STATUS_COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 pr-3">{t.deadline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
