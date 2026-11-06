import { Animated, Pressable, View } from "react-native";
import { RotateCcw, Sparkles } from "lucide-react-native";
import { Label, Muted } from "./ui";
import { useTheme } from "../design/theme";
import { usePressMotion } from "../design/motion";
import { useT } from "../lib/i18n";
export function ServiceActivationChoices({value,onChange,disabled=false,branch=false}: {
  value:string;onChange:(value:string)=>void;disabled?:boolean;branch?:boolean;
}) {
  const t=useT(), {colors}=useTheme();
  return <View accessibilityRole="radiogroup" accessibilityLabel={t("Activation setup")} style={{gap:8}}>
    <Muted>{t("Choose how this service should return. This choice is recorded in the audit history.")}</Muted>
    <Choice selected={value==="RESTORE"} disabled={disabled} title="Restore previous setup"
      description="Keep saved branch availability, worker assignments, prices, and overrides."
      onPress={()=>onChange("RESTORE")}/>
    <Choice selected={value==="START_FRESH"} disabled={disabled} danger title="Start fresh"
      description={branch ? "Clear this branch's worker assignments, price overrides, and service overrides." : "Clear all branch assignments, worker assignments, and scoped price overrides."}
      onPress={()=>onChange("START_FRESH")}/>
    {value==="START_FRESH" ? <View style={{padding:12,borderRadius:8,borderWidth:1,borderColor:colors.danger+"4d",backgroundColor:colors["danger-subtle"]}}>
      <Muted accessibilityRole="alert">{t("This removes the saved configuration for this scope. Existing bookings and audit history remain unchanged.")}</Muted>
    </View>:null}
  </View>;
}
function Choice({selected,disabled,danger=false,title,description,onPress}:{selected:boolean;disabled:boolean;danger?:boolean;title:string;description:string;onPress:()=>void}) {
  const t=useT(),{colors}=useTheme(),press=usePressMotion(disabled),Icon=danger?Sparkles:RotateCcw;
  return <Animated.View style={press.style}><Pressable accessibilityRole="radio" accessibilityLabel={t(title)}
    accessibilityHint={t(description)} accessibilityState={{checked:selected,disabled}} disabled={disabled}
    onPress={()=>{if(!disabled)onPress();}} onPressIn={press.onPressIn} onPressOut={press.onPressOut}
    style={{padding:12,borderRadius:8,borderWidth:1,borderColor:selected?(danger?colors.danger:colors.brand):colors.border,
      backgroundColor:selected?(danger?colors["danger-subtle"]:colors["brand-subtle"]):colors.surface,
      flexDirection:"row",alignItems:"flex-start",gap:12,opacity:disabled?0.55:1}}>
    <View style={{width:32,height:32,alignItems:"center",justifyContent:"center",borderRadius:8,backgroundColor:colors["surface-muted"]}}><Icon size={16} color={colors.text}/></View>
    <View style={{flex:1,gap:2}}><Label style={{fontSize:14,fontWeight:"600"}}>{t(title)}</Label><Muted style={{fontSize:12,lineHeight:20}}>{t(description)}</Muted></View>
  </Pressable></Animated.View>;
}
