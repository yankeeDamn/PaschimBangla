"use client";

import { useMemo, useState } from "react";
import { request, message } from "@/lib/client";
import { LanguageToggle, useLanguagePreference } from "./language-preference";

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
  const { language } = useLanguagePreference();
  const bn = language === "bn";
  const t = (en: string, bengali: string) => bn ? bengali : en;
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
      setNotice(status === "DONE" ? t("Task marked complete.", "কাজটি সম্পন্ন হয়েছে।") : t("Task reopened.", "কাজটি আবার চালু হয়েছে।"));
    } catch (error) {
      setNotice(message(error));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="help-page form-stack bt-workspace-page">
      <div className="row-between" style={{ flexWrap: "wrap" }}><p className="eyebrow">{t("Private chamber workspace", "ব্যক্তিগত চেম্বার কর্মক্ষেত্র")}</p><LanguageToggle /></div>
      <h1>{data.chamber}</h1>
      <p>{data.role.replaceAll("_", " ")} · {t("Assigned records only", "শুধুমাত্র বরাদ্দ করা নথি")}</p>

      <section className="office-card form-stack" aria-labelledby="staff-overview-title">
        <h2 id="staff-overview-title">{t("My work overview", "আমার কাজের সারসংক্ষেপ")}</h2>
        <div className="bt-workspace-shortcuts">
          <a href="#staff-tasks">{t("Tasks", "কাজ")} · {openCount} {t("open", "বাকি")}</a>
          <a href="#staff-cases">{t("Cases", "মামলা")} · {data.cases.length}</a>
          <a href="#staff-clients">{t("Clients", "মক্কেল")} · {data.clients.length}</a>
        </div>
        <p>{openCount} {t("open tasks", "অসম্পূর্ণ কাজ")} · {doneCount} {t("completed", "সম্পন্ন")} · {data.cases.length} {t("assigned cases", "বরাদ্দ মামলা")} · {data.clients.length} {t("assigned clients", "বরাদ্দ মক্কেল")}</p>
      </section>

      <section id="staff-tasks" className="office-card form-stack">
        <h2>{t("My assigned tasks", "আমার বরাদ্দ কাজ")}</h2>
        <label>{t("Show tasks", "কাজ দেখান")}
          <select value={filter} onChange={(event) => setFilter(event.target.value as TaskFilter)}>
            <option value="OPEN">{t("Pending / in progress", "বাকি / চলমান")}</option>
            <option value="DONE">{t("Completed", "সম্পন্ন")}</option>
            <option value="ALL">{t("All assigned tasks", "সব বরাদ্দ কাজ")}</option>
          </select>
        </label>
        {!visibleTasks.length && <p>{t("No tasks in this view.", "এই তালিকায় কোনও কাজ নেই।")}</p>}
        {visibleTasks.map((task) => (
          <article key={task.id} className="office-card form-stack">
            <div>
              <strong>{task.title}</strong>
              <p>{task.status === "DONE" ? t("Completed", "সম্পন্ন") : t("Open", "বাকি")} · {task.priority}{task.due_date ? " · " + t("Due", "শেষ তারিখ") + " " + task.due_date : ""}</p>
              {task.description && <p>{task.description}</p>}
            </div>
            {canUpdateTasks && (
              <button type="button" disabled={busyId !== null} onClick={() => updateTask(task.id, task.status === "DONE" ? "OPEN" : "DONE")}>
                {busyId === task.id ? t("Saving…", "সংরক্ষণ হচ্ছে…") : task.status === "DONE" ? t("Reopen task", "আবার খুলুন") : t("Mark complete", "সম্পন্ন করুন")}
              </button>
            )}
          </article>
        ))}
        {!canUpdateTasks && <p>{t("Task updates are read-only because your chamber manager has not granted tasks:update permission.", "চেম্বার ম্যানেজার tasks:update অনুমতি দেননি, তাই কাজের অবস্থা বদলানো যাবে না।")}</p>}
        <p role="status" aria-live="polite">{notice}</p>
      </section>

      <section id="staff-cases" className="office-card form-stack">
        <h2>{t("My assigned cases", "আমার বরাদ্দ মামলা")}</h2>
        {!data.permissions.includes("cases:read") ? <p>{t("Case access has not been granted.", "মামলা দেখার অনুমতি দেওয়া হয়নি।")}</p> : !data.cases.length ? <p>{t("No cases assigned.", "কোনও মামলা বরাদ্দ নেই।")}</p> : data.cases.map((item) => (
          <article key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.status === "OPEN" ? t("Open", "চলমান") : t("Closed", "নিষ্পত্তি")} {item.hearing ? " · " + t("Next hearing", "পরবর্তী শুনানি") + " " + item.hearing : ""}</p>
          </article>
        ))}
      </section>

      <section id="staff-clients" className="office-card form-stack">
        <h2>{t("My assigned clients", "আমার বরাদ্দ মক্কেল")}</h2>
        {!data.permissions.includes("clients:read") ? <p>{t("Client access has not been granted.", "মক্কেলের তথ্য দেখার অনুমতি দেওয়া হয়নি।")}</p> : !data.clients.length ? <p>{t("No clients assigned.", "কোনও মক্কেল বরাদ্দ নেই।")}</p> : data.clients.map((item) => (
          <article key={item.id}>
            <strong>{item.name}</strong>
            {item.phone && <p>{item.phone}</p>}
          </article>
        ))}
      </section>
      <p><a href="/dashboard">{t("Return to dashboard", "ড্যাশবোর্ডে ফিরুন")}</a></p>
    </main>
  );
}
