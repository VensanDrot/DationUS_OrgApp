import { useLayoutEffect, useState, type PropsWithChildren } from "react";
import { Animated, Easing, Platform, type ViewStyle } from "react-native";
import { useReducedMotion, motion } from "../design/motion";

export function TabPanel({ children, value, style }: PropsWithChildren<{value:string;style?:ViewStyle}>) {
  const reduced=useReducedMotion();
  const [progress]=useState(()=>new Animated.Value(1));
  useLayoutEffect(()=>{
    progress.stopAnimation();
    if(reduced){progress.setValue(1);return;}
    progress.setValue(0);
    const animation=Animated.timing(progress,{toValue:1,duration:motion.tab,easing:Easing.bezier(0,0,0.58,1),useNativeDriver:Platform.OS!=="web"});
    animation.start();
    return ()=>animation.stop();
  },[value,reduced,progress]);
  // Render the active panel immediately. Never hide the whole pane while waiting
  // for an exit callback or a busy JS thread to mount its replacement.
  return <Animated.View pointerEvents="auto" style={{...style,opacity:progress.interpolate({inputRange:[0,1],outputRange:[0.92,1]}),transform:[{translateY:progress.interpolate({inputRange:[0,1],outputRange:[3,0]})}]}}>{children}</Animated.View>;
}
