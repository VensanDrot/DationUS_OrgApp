import { inviteDelivery } from "../../lib/team/inviteDelivery";
import { useState } from "react";
import { View } from "react-native";
import { Mail, Send } from "lucide-react-native";
import { useTheme } from "../../design/theme";
import { useT } from "../../lib/i18n";
import { useSession } from "../../lib/session";
import { useOrganization } from "../../lib/organizations";
import { teamShortcutAllowed } from "../../lib/team/shortcuts";
import { LocalValidationError } from "../../lib/validationError";
import { requestLeave } from "../../lib/unsavedChanges";
import { useWorkspaceAction } from "../../hooks/useWorkspaceAction";
import type { Worker } from "../../types/team.types";
import { Button, Label, Muted } from "../ui";
import { Sheet } from "../Sheet";
import { SheetPresence } from "../SheetPresence";
import { ActionFeedback } from "../ActionFeedback";
export function WorkerInvitationBanner({worker,onNotice}:{worker:Worker;onNotice:(message:string)=>void}) {
 const t=useT(),{colors}=useTheme(),action=useWorkspaceAction(["INVITE_WORKER"]),[confirm,setConfirm]=useState(false);
 if(worker.invite_status==="ACCEPTED"||!worker.latest_invite)return null;
 const pending=worker.invite_status==="PENDING",allowed=teamShortcutAllowed(action.org,action.user.id,"worker",worker,"resend"),locked=action.busy||action.uncertain;
 const send=()=>void action.run(async()=>{
  const latest=(await action.api.get<Worker>(`/orgs/${action.org.id}/workers/${worker.id}`)).data;
  const state=useOrganization.getState();
  if(useSession.getState().user?.id!==action.user.id||state.mode!=="management"||state.organization?.id!==action.org.id||!teamShortcutAllowed(state.organization,action.user.id,"worker",latest,"resend"))throw new LocalValidationError(t("Your access changed. Refresh and try again."));
  if(latest.latest_invite?.id!==worker.latest_invite?.id||latest.latest_invite?.last_sent_at!==worker.latest_invite?.last_sent_at)throw new LocalValidationError(t("This record changed. Refresh and try again."));
  return inviteDelivery(action.api.post(`/orgs/${action.org.id}/team/invites/${latest.latest_invite!.id}/resend`));
 }).then(result=>{if(result){setConfirm(false);onNotice(result === "saved" ? "The invitation was saved, but email delivery could not be confirmed. Use Resend invite to try again." : "Invitation sent again");}});
 return <View style={{padding:16,borderRadius:16,borderWidth:1,borderColor:pending?colors.warning:colors.border,backgroundColor:pending?colors["warning-subtle"]:colors["surface-soft"],gap:12}}>
  <View style={{flexDirection:"row",gap:12,alignItems:"flex-start"}}><Mail size={20} color={pending?colors.warning:colors["text-muted"]}/><View style={{flex:1,gap:4}}><Label style={{fontWeight:"600"}}>{t(pending?"Worker invitation pending":"Invitation declined")}</Label><Muted style={{fontSize:12,lineHeight:20}}>{t(pending?"Waiting for {{name}} to accept. Not shown publicly yet.":"{{name}} declined. You can invite them again.",{name:worker.user.first_name})}</Muted>{worker.latest_invite.decline_reason?<Muted>{worker.latest_invite.decline_reason}</Muted>:null}</View></View>
  {allowed?<Button label={t(pending?"Resend":"Invite again")} variant="secondary" size="sm" leading={<Send size={14} color={colors["text-muted"]}/>} disabled={locked} onPress={()=>requestLeave(()=>{onNotice("");setConfirm(true);})}/>:null}
  <ActionFeedback action={action}/>
  <SheetPresence>{confirm?<Sheet title={t("Send invitation")} busy={action.busy} onClose={()=>setConfirm(false)}><Muted>{t("An invitation email will be sent to this person.")}</Muted><Label>{worker.user.first_name} {worker.user.last_name}</Label><ActionFeedback action={action}/><Button label={t("Confirm")} disabled={locked} loading={action.busy} onPress={send}/></Sheet>:null}</SheetPresence>
 </View>;
}
