import { parseUsd } from "./money";
import { LocalValidationError } from "./validationError";
export type AddonDraft = {name:string;description:string;duration:string;price:string;tax:string|null;reason:string};
export function addonEditorPayload(draft:AddonDraft,currency:string) {
 const duration=Number(draft.duration),price=parseUsd(draft.price);
 if(!draft.name.trim() || draft.name.trim().length>255 || draft.description.length>1000) throw new LocalValidationError("Enter a valid add-on name and description.");
 if(!draft.duration.trim() || !Number.isInteger(duration)||duration<0||duration>1440||price===null) throw new LocalValidationError("Check the price and duration.");
 if(draft.tax!==null&&!/^txcd_\d{8}$/.test(draft.tax)) throw new LocalValidationError("Choose a tax category.");
 if(draft.reason.trim().length<3 || draft.reason.length>500) throw new LocalValidationError("Enter a reason of at least 3 characters.");
 return {name:draft.name.trim(),description:draft.description.trim()||null,duration_minutes:duration,price_cents:price,currency,stripe_tax_code:draft.tax,reason:draft.reason.trim(),confirmation:true};
}
