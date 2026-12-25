type StaffData = {
  chamber:string; role:string; permissions:string[];
  clients:{id:string;name:string;phone:string|null}[];
  cases:{id:string;title:string;status:string;hearing:string|null}[];
  tasks:{id:string;title:string;description:string;due_date:string|null;priority:string;status:string}[];
};
export function StaffWorkspace({data}:{data:StaffData}) {
  return <main className="help-page">
    <p className="eyebrow">Private chamber workspace</p>
    <h1>{data.chamber}</h1>
    <p>{data.role.replaceAll("_"," ")} · Assigned records only</p>
    <section><h2>My tasks</h2>{data.permissions.includes("tasks:read") ? data.tasks.length ? <ul>{data.tasks.map(t=><li key={t.id}><strong>{t.title}</strong> · {t.status} · {t.priority}{t.due_date ? " · Due "+t.due_date : ""}{t.description && <p>{t.description}</p>}</li>)}</ul> : <p>No tasks assigned.</p> : <p>Task access not granted.</p>}</section>
    <section><h2>My cases</h2>{data.permissions.includes("cases:read") ? data.cases.length ? <ul>{data.cases.map(c=><li key={c.id}><strong>{c.title}</strong> · {c.status}{c.hearing ? " · Hearing "+c.hearing : ""}</li>)}</ul> : <p>No cases assigned.</p> : <p>Case access not granted.</p>}</section>
    <section><h2>My clients</h2>{data.permissions.includes("clients:read") ? data.clients.length ? <ul>{data.clients.map(c=><li key={c.id}><strong>{c.name}</strong>{c.phone ? " · "+c.phone : ""}</li>)}</ul> : <p>No clients assigned.</p> : <p>Client access not granted.</p>}</section>
    <p><a href="/dashboard">Return to dashboard</a></p>
  </main>;
}
