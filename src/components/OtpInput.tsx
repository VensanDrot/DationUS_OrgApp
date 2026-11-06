import {useRef,useState} from "react";
import {TextInput,View,type TextInputProps} from "react-native";
import {Label} from "./ui";
import {useTheme,fonts} from "../design/theme";

// Six visible cells share one native input so paste, autofill and screen readers
// operate on a complete code without six competing keyboard focus targets.
// Normalize before limiting digits: a native maxLength of six truncates formatted pastes.
export function OtpInput({label,value="",onChangeText,editable=true,autoFocus=true}:TextInputProps & {label:string}) {
 const {colors}=useTheme();const input=useRef<TextInput>(null);const [focused,setFocused]=useState(false);
 const code=String(value).replace(/\D/g,"").slice(0,6);
 return <View style={{gap:8}}><Label>{label}</Label><View style={{position:"relative",minHeight:56}}>
 <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{flexDirection:"row",gap:8}}>
 {Array.from({length:6},(_,i)=><View key={i} style={{flex:1,minWidth:0,minHeight:56,paddingVertical:12,borderWidth:1,borderRadius:12,alignItems:"center",justifyContent:"center",backgroundColor:colors.surface,borderColor:focused&&i===Math.min(code.length,5)?colors.brand:colors["border-strong"],opacity:editable?1:0.6}}><Label style={{fontFamily:fonts.bold,fontSize:24,lineHeight:30}}>{code[i]||" "}</Label></View>)}
 </View>
 <TextInput ref={input} accessibilityLabel={label} value={code} onChangeText={v=>onChangeText?.(v.replace(/\D/g,"").slice(0,6))} editable={editable} autoFocus={autoFocus} keyboardType="number-pad" autoComplete="one-time-code" caretHidden selectTextOnFocus onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} style={{position:"absolute",top:0,left:0,right:0,bottom:0,color:"transparent",backgroundColor:"transparent",fontSize:24}}/>
 </View></View>;
}
