"use client";
import { useEffect,useState } from "react";

type Data={members:{id:string;name:string;email:string;role:string;status:string}[];clients:{id:string;name:string}[];cases:{id:string;title:string}[];tasks:{id:string;title:string}[];assignments:{kind:string;record_id:string;member_user_id:string}[]};
type InvitationData={invitations:{id:string;email:string;role:string;expires_at:string;accepted_at:string|null;revoked_at:string|null}[]};
export function ChamberTeamManager(){
 const [data,setData]=useState<Data|null>(null),[invites,setInvites]=useState<InvitationData|null>(null),[kind,setKind]=useState("client"),[recordId,setRecordId]=useState(""),[memberUserId,setMemberUserId]=useState(""),[email,setEmail]=useState(""),[role,setRole]=useState("MOHORI"),[permissions,setPermissions]=useState<string[]>(["clients:read","cases:read","tasks:read"]),[shareLink,setShareLink]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function reload(){const [a,b]=await Promise.all([fetch("/api/chamber/assignments"),fetch("/api/chamber/members")]);if(!a.ok||!b.ok)throw new Error("Unable to load chamber team data.");setData(await a.json());setInvites(await b.json());}
 useEffect(()=>{reload().catch(e=>setError(e.message));},[]);
 const records=kind==="client"?data?.clients:kind==="case"?data?.cases:data?.tasks;
 async function assign(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/chamber/assignments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,recordId,memberUserId})});const body=await r.json();if(!r.ok)throw new Error(body.error||"Assignment failed.");await reload();}catch(e){setError(e instanceof Error?e.message:"Request failed.");}finally{setBusy(false);}}
 async function invite(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setShareLink("");try{const r=await fetch("/api/chamber/members",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,role,permissions})});const body=await r.json();if(!r.ok)throw new Error(body.error||"Invitation failed.");setShareLink(window.location.origin+"/chamber/invitations/accept?token="+encodeURIComponent(body.token));setEmail("");await reload();}catch(e){setError(e instanceof Error?e.message:"Request failed.");}finally{setBusy(false);}}
 function togglePermission(p:string){setPermissions(old=>old.includes(p)?old.filter(x=>x!==p):[...old,p]);}
 return <main className="help-page">
  <p className="eyebrow">Private · Advocate controls</p><h1>Chamber team</h1><p>Invite existing citizen accounts, grant only the permissions required, and assign specific records.</p>
  {error&&<p role="alert">{error}</p>}
  <section><h2>Invite a staff member</h2><form onSubmit={invite}>
   <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
   <label>Role<select value={role} onChange={e=>setRole(e.target.value)}><option value="CHAMBER_MANAGER">Chamber manager</option><option value="MOHORI">Mohori</option><option value="READ_ONLY_ASSISTANT">Read-only assistant</option></select></label>
   <fieldset><legend>Permissions (default: none)</legend>
    {["clients:read","clients:create","clients:update","cases:read","cases:create","cases:update","tasks:read","tasks:create","tasks:update","documents:prepare","documents:approve","ledger:read","ledger:manage","members:manage"].map(p=><label key={p}><input type="checkbox" checked={permissions.includes(p)} onChange={()=>togglePermission(p)}/>{p}</label>)}
   </fieldset><button disabled={busy}>Create invitation</button>
  </form>{shareLink&&<p>Share this one-time invitation link securely. <input readOnly value={shareLink}/><button type="button" onClick={()=>navigator.clipboard.writeText(shareLink)}>Copy link</button></p>}</section>
  <section><h2>Assign records</h2><form onSubmit={assign}>
   <label>Staff member<select required value={memberUserId} onChange={e=>setMemberUserId(e.target.value)}><option value="">Choose staff</option>{data?.members.filter(m=>m.status==="ACTIVE").map(m=><option key={m.id} value={m.id}>{m.name} · {m.email}</option>)}</select></label>
   <label>Record type<select value={kind} onChange={e=>{setKind(e.target.value);setRecordId("");}}><option value="client">Client</option><option value="case">Case</option><option value="task">Task</option></select></label>
   <label>Record<select required value={recordId} onChange={e=>setRecordId(e.target.value)}><option value="">Choose record</option>{records?.map(r=><option key={r.id} value={r.id}>{("name" in r?r.name:r.title)}</option>)}</select></label>
   <button disabled={busy||!memberUserId||!recordId}>Assign</button>
  </form>
  <h3>Current assignments</h3>{data?.assignments.map((a,i)=><p key={a.kind+a.record_id+a.member_user_id+i}>{a.kind} · {a.record_id} · {data.members.find(m=>m.id===a.member_user_id)?.name||"Member"}</p>)}</section>
  <section><h2>Invitations</h2>{invites?.invitations.map(i=><p key={i.id}>{i.email} · {i.role} · {i.accepted_at?"Accepted":i.revoked_at?"Revoked":"Pending"} · expires {new Date(i.expires_at).toLocaleDateString("en-IN")}</p>)}</section>
 </main>;
}
