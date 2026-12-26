export type GrievanceChannel = "x" | "facebook" | "instagram";
export type GrievanceDraftInput = { category:string; district:string; locality:string; details:string; officialHandles:string; language:"en"|"bn" };
function cleanHandles(value:string) {
  return value.split(/[\s,]+/).map(v=>v.trim().replace(/^@/,"")).filter(v=>/^[A-Za-z0-9_]{1,30}$/.test(v)).slice(0,8).map(v=>"@"+v).join(" ");
}
function fitX(text:string) { return Array.from(text).slice(0,280).join(""); }
export function buildGrievanceDrafts(input:GrievanceDraftInput) {
  const location=[input.locality.trim(),input.district.trim()].filter(Boolean).join(", ");
  const handles=cleanHandles(input.officialHandles);
  if(input.language==="bn") {
    const base=`বিষয়: ${input.category}\nস্থান: ${location}\n\n${input.details.trim()}\n\nসংশ্লিষ্ট কর্তৃপক্ষের দৃষ্টি আকর্ষণ করছি। বিষয়টি যাচাই করে প্রয়োজনীয় পদক্ষেপ ও অগ্রগতির তথ্য জানানোর অনুরোধ করছি।`;
    return {x:fitX([base,handles].filter(Boolean).join("\n")),facebook:[base,handles,"#জনস্বার্থ #পশ্চিমবঙ্গ"].filter(Boolean).join("\n\n"),instagram:[base,handles,"#জনস্বার্থ #পশ্চিমবঙ্গ #PublicGrievance"].filter(Boolean).join("\n\n")};
  }
  const base=`Concern: ${input.category}\nLocation: ${location}\n\n${input.details.trim()}\n\nRequesting the concerned authority to review this matter, take appropriate action, and share an update.`;
  return {x:fitX([base,handles].filter(Boolean).join("\n")),facebook:[base,handles,"#PublicGrievance #WestBengal"].filter(Boolean).join("\n\n"),instagram:[base,handles,"#PublicGrievance #WestBengal #CivicHelp"].filter(Boolean).join("\n\n")};
}
export function platformShareUrl(channel:GrievanceChannel,text:string) {
  const encoded=encodeURIComponent(text);
  if(channel==="x") return `https://twitter.com/intent/tweet?text=${encoded}`;
  if(channel==="facebook") return `https://www.facebook.com/sharer/sharer.php?quote=${encoded}`;
  return null;
}
