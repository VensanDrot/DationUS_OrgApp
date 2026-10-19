import type { ClassEnrollment } from "../types/class-enrollment.types";
/** Use the enrollment's branch time zone so reviews identify the actual class. */
export function enrollmentSessionLabel(enrollment:ClassEnrollment,sessionId:string,locale:string){
 const session=enrollment.series?.sessions?.find(s=>s.id===sessionId);
 if(!session||!Number.isFinite(Date.parse(session.starts_at)))return sessionId;
 return new Date(session.starts_at).toLocaleString(locale,{timeZone:enrollment.branch.timezone});
}
