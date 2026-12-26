"use client";

import { useMemo, useState } from "react";
import { request, message } from "@/lib/client";

type StaffData = {
  chamber: string;
  role: string;
  permissions: string[];
  clients: { id: string; name: string; phone: string | null }[];
  cases: { id: string; title: string; status: string; hearing: string | null }[];
  tasks: { id: string; title: string; description: string; due_date: string | null; priority: string; status: string }[];
};

type TaskFilter = "ALL" | "OPEN" | "DONE";

export function StaffWorkspace({ data }: { data: StaffData }) {
  const [tasks, setTasks] = useState(data.tasks);
  const [filter, setFilter] = useState<TaskFilter>("OPEN");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const canUpdateTasks = data.permissions.includes("tasks:update");
  const visibleTasks = useMemo(
    () => tasks.filter((task) => filter === "ALL" || task.status === filter),
    [filter, tasks],
  );
  const openCount = tasks.filter((task) => task.status === "OPEN").length;
  const doneCount = tasks.filter((task) => task.status === "DONE").length;

  async function updateTask(taskId: string, status: "OPEN" | "DONE") {
    if (busyId) return;
    setBusyId(taskId);
    setNotice("");
    try {
      await request("/api/chamber/staff-workspace", "PATCH", { taskId, status });
      setTasks((current) => current.map((task) => task.id === taskId ? { ...task, status } : task));
      setNotice(status === "DONE" ? "Task marked complete." : "Task reopened.");
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="help-page form-stack bt-workspace-page">
      <p className="eyebrow">Private chamber workspace</p>
      <h1>{data.chamber}</h1>
      <p>{data.role.replaceAll("_", " ")} · Assigned records only</p>

      <section className="office-card form-stack" aria-labelledby="staff-overview-title">
        <h2 id="staff-overview-title">My work overview</h2>
        <div className="bt-workspace-shortcuts">
          <a href="#staff-tasks">Tasks · {openCount} open</a>
          <a href="#staff-cases">Cases · {data.cases.length}</a>
          <a href="#staff-clients">Clients · {data.clients.length}</a>
        </div>
        <p>{openCount} open tasks · {doneCount} completed · {data.cases.length} assigned cases · {data.clients.length} assigned clients</p>
      </section>

      <section id="staff-tasks" className="office-card form-stack">
        <h2>My assigned tasks</h2>
        <label>Show tasks
          <select value={filter} onChange={(event) => setFilter(event.target.value as TaskFilter)}>
            <option value="OPEN">Pending / in progress</option>
            <option value="DONE">Completed</option>
            <option value="ALL">All assigned tasks</option>
          </select>
        </label>
        {!visibleTasks.length && <p>No tasks in this view.</p>}
        {visibleTasks.map((task) => (
          <article key={task.id} className="office-card form-stack">
            <div>
              <strong>{task.title}</strong>
              <p>{task.status} · {task.priority}{task.due_date ? " · Due " + task.due_date : ""}</p>
              {task.description && <p>{task.description}</p>}
            </div>
            {canUpdateTasks && (
              <button type="button" disabled={busyId !== null} onClick={() => updateTask(task.id, task.status === "DONE" ? "OPEN" : "DONE")}>
                {busyId === task.id ? "Saving…" : task.status === "DONE" ? "Reopen task" : "Mark complete"}
              </button>
            )}
          </article>
        ))}
        {!canUpdateTasks && <p>Task updates are read-only because your chamber manager has not granted tasks:update permission.</p>}
        <p role="status" aria-live="polite">{notice}</p>
      </section>

      <section id="staff-cases" className="office-card form-stack">
        <h2>My assigned cases</h2>
        {!data.permissions.includes("cases:read") ? <p>Case access has not been granted.</p> : !data.cases.length ? <p>No cases assigned.</p> : data.cases.map((item) => (
          <article key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.status}{item.hearing ? " · Next hearing " + item.hearing : ""}</p>
          </article>
        ))}
      </section>

      <section id="staff-clients" className="office-card form-stack">
        <h2>My assigned clients</h2>
        {!data.permissions.includes("clients:read") ? <p>Client access has not been granted.</p> : !data.clients.length ? <p>No clients assigned.</p> : data.clients.map((item) => (
          <article key={item.id}>
            <strong>{item.name}</strong>
            {item.phone && <p>{item.phone}</p>}
          </article>
        ))}
      </section>
      <p><a href="/dashboard">Return to dashboard</a></p>
    </main>
  );
}
