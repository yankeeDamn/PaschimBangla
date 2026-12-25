"use client";
import { useState } from "react";
import { useRouter,useSearchParams } from "next/navigation";
export function AcceptChamberInvitation(){
 const params=useSearchParams(),router=useRouter(),token=params.get("token")||"",[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function accept(){setBusy(true);setError("");try{const r=await fetch("/api/chamber/invitations/accept",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});const body=await r.json();if(!r.ok)throw new Error(body.error||"Invitation could not be accepted.");router.replace("/chamber/staff");}catch(e){setError(e instanceof Error?e.message:"Request failed.");}finally{setBusy(false);}}
 return <main className="help-page"><h1>Accept chamber invitation</h1><p>Sign in with the account email that received this invitation.</p>{error&&<p role="alert">{error}</p>}<button disabled={!token||busy} onClick={accept}>{busy?"Accepting…":"Accept invitation"}</button></main>;
}
