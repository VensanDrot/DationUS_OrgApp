export type OrganizationDraft = {company_name:string;email:string;phone:string;website:string;slug:string};
export type OrganizationErrors = Partial<Record<keyof OrganizationDraft,string>>;
export function organizationBusinessErrors(form: OrganizationDraft): OrganizationErrors {
  const errors: OrganizationErrors = {};
  if (!form.company_name.trim()) errors.company_name="Business name is required.";
  const email=form.email.trim();
  if (email && !/^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/.test(email)) errors.email="Enter a valid email address.";
  const phone=form.phone.trim();
  if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || phone.replace(/\D/g,"").length<7 || phone.replace(/\D/g,"").length>15)) errors.phone="Enter a valid phone number, including the country code.";
  if (form.website.trim()) { try { const url=new URL(form.website.trim()); if(!["http:","https:"].includes(url.protocol)||!url.hostname)throw Error(); } catch { errors.website="Enter a website starting with http:// or https://."; } }
  return errors;
}
export function organizationSlugError(slug:string) { return /^[a-z0-9-]{3,50}$/.test(slug) ? undefined : "Use 3–50 lowercase letters, numbers or hyphens."; }
export function organizationServerErrors(error:unknown): {fields:OrganizationErrors;policyChanged:boolean} {
  const body=(error as {response?:{data?:{code?:string;issues?:{path?:unknown[];field?:unknown;message?:unknown}[]}}})?.response?.data;
  const fields:OrganizationErrors={};
  for(const issue of Array.isArray(body?.issues)?body.issues:[]) { if(!issue || typeof issue!=="object")continue; const key=issue.path?.[0] ?? issue.field; if(typeof key==="string" && ["company_name","email","phone","website","slug"].includes(key) && typeof issue.message==="string") fields[key as keyof OrganizationDraft]=issue.message; }
  return {fields,policyChanged:body?.code==="LEGAL_VERSION_OUTDATED"};
}
