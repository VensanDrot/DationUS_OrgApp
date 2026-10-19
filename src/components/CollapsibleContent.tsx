import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, View } from "react-native";
import { useReducedMotion, motion } from "../design/motion";
/** Keep content mounted through exit and remeasure when width or text size changes. */
export function CollapsibleContent({open,children,lazy=false}:{open:boolean;children:ReactNode;lazy?:boolean}){
 const reduced=useReducedMotion(),[progress]=useState(()=>new Animated.Value(open?1:0)),[height,setHeight]=useState<number|null>(null);
 const [visited,setVisited]=useState(open);
 if(open&&!visited)setVisited(true);
 useEffect(()=>{
  const animation=Animated.timing(progress,{toValue:open?1:0,duration:reduced?0:motion.page,easing:Easing.out(Easing.cubic),useNativeDriver:false});
  let active = true;
  animation.start(({finished}) => {
   if (active && finished && !open && lazy) {
    setVisited(false);
    setHeight(null);
   }
  });
  return()=>{ active = false; animation.stop(); };
 },[open,reduced,progress,lazy]);
 if(lazy&&!open&&!visited)return null;
 return <Animated.View pointerEvents={open?"auto":"none"} accessibilityElementsHidden={!open} importantForAccessibility={open?"auto":"no-hide-descendants"}
  style={{overflow:"hidden",height:height===null?(open?undefined:0):progress.interpolate({inputRange:[0,1],outputRange:[0,height]}),opacity:progress}}>
  <View onLayout={e=>setHeight(e.nativeEvent.layout.height)} style={height===null&&open?undefined:{position:"absolute",left:0,right:0}}>{children}</View>
 </Animated.View>;
}
