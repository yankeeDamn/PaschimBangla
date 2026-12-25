"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChamberTask } from "@/lib/chamber-tasks";
import type { ChamberData } from "@/lib/chamber";

type Props = { data: ChamberData };
const priorityLabel: Record<ChamberTask["priority"], string> = {
  LOW: "Low", NORMAL: "Normal", HIGH: "High", URGENT: "Urgent",
};
function dateLabel(value: string | null) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(new Date(value + "T00:00:00+05:30"));
}

export function ChamberTasks({ data }: Props) {
  const [tasks, setTasks] = useState<ChamberTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<ChamberTask["priority"]>("NORMAL");
  const [clientId, setClientId] = useState("");
  const [caseId, setCaseId] = useState("");

  async function refresh() {
    const response = await fetch("/api/chamber/tasks", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Could not load tasks.");
    setTasks(body.tasks);
  }
  useEffect(() => {
    refresh().catch((error) => setNotice(error instanceof Error ? error.message : "Could not load tasks."))
      .finally(() => setLoading(false));
  }, []);

  const openCount = tasks.filter((task) => task.status === "OPEN").length;
  const overdueCount = tasks.filter((task) => task.status === "OPEN" && task.due_date && task.due_date < new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })).length;
  const cases = useMemo(() => data.matters.filter((item) => !clientId || item.client === clientId), [data.matters, clientId]);

  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/chamber/tasks", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, dueDate: dueDate || null, priority, clientId: clientId || null, caseId: caseId || null }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save task.");
      setTitle(""); setDescription(""); setDueDate(""); setPriority("NORMAL"); setCaseId("");
      await refresh();
      setNotice("Task created.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save task.");
    } finally { setBusy(false); }
  }

  async function setTaskStatus(task: ChamberTask, status: ChamberTask["status"]) {
    if (busy) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/chamber/tasks", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: task.id, status }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not update task.");
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update task.");
    } finally { setBusy(false); }
  }

  return (
    <section id="chamber-tasks" className="office-card form-stack">
      <div>
        <h2>Daily task manager · দৈনিক কাজ</h2>
        <p>{openCount} open tasks · {overdueCount} overdue · {tasks.length - openCount} completed</p>
      </div>
      <form className="form-stack" onSubmit={createTask}>
        <h3>Add a chamber task</h3>
        <label>Task title<input required maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Prepare documents for hearing" /></label>
        <label>Details<textarea maxLength={2000} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <label>Due date<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
        <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as ChamberTask["priority"])}><option value="LOW">Low</option><option value="NORMAL">Normal</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label>
        <label>Related client (optional)<select value={clientId} onChange={(event) => { setClientId(event.target.value); setCaseId(""); }}><option value="">No client selected</option>{data.people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
        <label>Related case (optional)<select value={caseId} onChange={(event) => setCaseId(event.target.value)}><option value="">No case selected</option>{cases.map((matter) => <option key={matter.id} value={matter.id}>{matter.title}</option>)}</select></label>
        <button disabled={busy || !title.trim()}>{busy ? "Saving…" : "Create task"}</button>
      </form>
      <div className="form-stack">
        <h3>Task list</h3>
        {loading && <p>Loading tasks…</p>}
        {!loading && tasks.length === 0 && <p>No tasks yet. Add the first chamber task above.</p>}
        {tasks.map((task) => (
          <article key={task.id} className="office-card form-stack">
            <div className="bt-workspace-shortcuts">
              <strong>{task.title}</strong>
              <span>{priorityLabel[task.priority]} priority · {task.status === "DONE" ? "Completed" : "Open"}</span>
            </div>
            {task.description && <p>{task.description}</p>}
            <p>{dateLabel(task.due_date)}{task.client_name ? " · " + task.client_name : ""}{task.case_title ? " · " + task.case_title : ""}</p>
            <button type="button" disabled={busy} onClick={() => setTaskStatus(task, task.status === "DONE" ? "OPEN" : "DONE")}>{task.status === "DONE" ? "Reopen task" : "Mark complete"}</button>
          </article>
        ))}
      </div>
      <p role="status">{notice}</p>
    </section>
  );
}
