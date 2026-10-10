import type { ContentTranslation } from "./settings/contentTranslations";
export const translationLocales = [{value:"en",label:"English"},{value:"ru",label:"Russian"},{value:"es",label:"Spanish"}];
export const translationEntities = [{value:"",label:"All content"},{value:"SERVICE",label:"Services"},{value:"SERVICE_ADDON",label:"Add-ons"},{value:"WORKER",label:"Workers"},{value:"SERVICE_CATEGORY",label:"Categories"},{value:"BRANCH",label:"Branches"},{value:"ORGANIZATION",label:"Organization"}];
export const translationStatuses = [{value:"",label:"All statuses"},{value:"PENDING",label:"Pending"},{value:"MACHINE",label:"AI translated"},{value:"MANUAL",label:"Manually edited"},{value:"STALE",label:"Source changed"},{value:"FAILED",label:"Failed"}];
export const translationLocaleLabel = (locale:string) => translationLocales.find(l=>l.value===locale)?.label ?? locale.toUpperCase();
export function translationNotice(items:Pick<ContentTranslation,"status">[], sourceChanged=false) {
 const failed=items.some(i=>i.status==="FAILED"),stale=items.some(i=>i.status==="STALE"),pending=items.some(i=>i.status==="PENDING");
 if(!sourceChanged&&!failed&&!stale&&!pending)return null;
 return {warning:sourceChanged||failed||stale,title:sourceChanged?"Translations will be regenerated":failed?"Some translations need attention":stale?"Translations require regeneration":"Translations are being regenerated",description:sourceChanged?"Saving these customer-facing text changes will mark existing translations as outdated and queue replacements.":failed?"Some translated content could not be regenerated. Open the Translations tab to review it and try again.":"Customers see the original text until the updated translations are ready."};
}

export const translationEntityLabels:Record<ContentTranslation["entity_type"],string> = {ORGANIZATION:"Organization",BRANCH:"Branch",SERVICE_CATEGORY:"Service category",SERVICE:"Service",SERVICE_ADDON:"Service add-on",WORKER:"Worker"};
