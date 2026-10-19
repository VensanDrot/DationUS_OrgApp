import type { OrgRoleAuditEvent } from "../types/permissions.types";
export type RoleAuditBatch = {id:string;events:OrgRoleAuditEvent[];changedAt:string;reason:string|null;actor:OrgRoleAuditEvent["actor"]};
export function roleAuditBatches(events:OrgRoleAuditEvent[]):RoleAuditBatch[] {
 const batches:RoleAuditBatch[]=[],byId=new Map<string,RoleAuditBatch>();
 for(const event of [...events].sort((a,b)=>Date.parse(b.changed_at)-Date.parse(a.changed_at))){
  const existing=event.batch_id?byId.get(event.batch_id):undefined;
  if(existing){existing.events.push(event);continue;}
  const previous=batches[batches.length-1];
  if(!event.batch_id&&previous&&(previous.actor?.id??null)===(event.actor?.id??null)&&(previous.reason??null)===(event.reason??null)&&Math.abs(Date.parse(previous.changedAt)-Date.parse(event.changed_at))<=500){previous.events.push(event);continue;}
  const batch={id:event.batch_id??event.id,events:[event],changedAt:event.changed_at,reason:event.reason,actor:event.actor};
  batches.push(batch);if(event.batch_id)byId.set(event.batch_id,batch);
 }
 return batches;
}
export const roleName=(name:string|null)=>name?name.replace(/^ORG_/,"").replace(/_/g," ").toLowerCase().replace(/^./,s=>s.toUpperCase()):"None";
export function roleAuditDetails(batch:RoleAuditBatch,t:(s:string,values?:Record<string,string|number>)=>string){
 return batch.events.filter(e=>e.kind==="ROLE").flatMap(e=>{
  if(e.action==="CREATED")return[t("Created {{role}}",{role:roleName(e.new_name)})];
  if(e.action==="DEACTIVATED")return[t("Role retired")];
  if(e.action==="REACTIVATED")return[t("Role restored")];
  if(e.action!=="UPDATED")return[];
  return [
   ...(e.old_name!==e.new_name?[t("Name: {{from}} to {{to}}",{from:roleName(e.old_name),to:roleName(e.new_name)})]:[]),
   ...(e.old_description!==e.new_description?[t("Description: {{from}} to {{to}}",{from:e.old_description||t("Empty"),to:e.new_description||t("Empty")})]:[]),
  ];
 });
}
export function roleAuditCategory(batch:RoleAuditBatch){
 const role=batch.events.filter(e=>e.kind==="ROLE");
 if(role.some(e=>["CREATED","DEACTIVATED","REACTIVATED"].includes(e.action)))return "LIFECYCLE";
 return role.some(e=>e.action==="UPDATED"&&(e.old_name!==e.new_name||e.old_description!==e.new_description))?"DETAILS":"PERMISSIONS";
}
