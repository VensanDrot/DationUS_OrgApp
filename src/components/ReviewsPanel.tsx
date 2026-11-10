import { useEffect, useState } from "react";
import { Animated, View, useWindowDimensions } from "react-native";
import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { MessageSquareText, Star } from "lucide-react-native";
import { api, errorText, useSession } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { usePreferences } from "../lib/preferences";
import { useTheme } from "../design/theme";
import { useReducedMotion } from "../design/motion";
import { useT } from "../lib/i18n";
import { Card, Label, Muted } from "./ui";
import { ErrorState } from "./PageElements";
import { LoadingState } from "./LoadingState";
import { Pagination } from "./ListControls";
export type ReviewsPage = {items:{id:string;rating:number;description:string|null;submitted_at:string;booking:{customer_name_snapshot:string;service_name_snapshot:string;branch_name_snapshot:string;worker_name_snapshot:string}}[];page:number;pageSize:number;total:number;summary:{average:number|null;count:number;distribution:Record<string,number>}};
export function ReviewsPanel({kind,id}:{kind:"branches"|"workers";id:string}) {
 const org=useOrganization(s=>s.organization)!,actor=useSession(s=>s.user?.id),t=useT(),[page,setPage]=useState(1);
 const q=usePaginatedQuery({queryKey:["org",org.id,kind,id,"reviews",actor,page],queryFn:async({signal})=>(await api.get<ReviewsPage>(`/orgs/${org.id}/${kind}/${id}/reviews`,{params:{page,pageSize:10},signal})).data}, page, setPage, [org.id,kind,id,actor]);
 if(q.isPending)return <LoadingState/>;
 if(!q.data)return <ErrorState message={errorText(q.error,t("Reviews couldn't be loaded"))} onRetry={()=>void q.refetch()}/>;
 return <>{q.error ? <ErrorState message={errorText(q.error,t("Reviews couldn't be loaded"))} onRetry={()=>void q.refetch()}/> : null}<ReviewsContent kind={kind} data={q.data} page={q.displayPage} busy={q.isFetching} onPage={q.changePage}/></>;
}
export function ReviewsContent({kind,data,page,busy,onPage}:{kind:"branches"|"workers";data:ReviewsPage;page:number;busy:boolean;onPage:(page:number)=>void}) {
 const t=useT(),{colors}=useTheme(),{width}=useWindowDimensions(),locale=usePreferences(s=>s.locale),{summary,items}=data;
  const average = summary.average == null ? "—" : summary.average.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
 const heading=(text:string)=><Label accessibilityRole="header" style={{fontWeight:"600"}}>{t(text)}</Label>;
 if(!summary.count)return <Card>{heading("Reviews")}<View style={{minHeight:192,alignItems:"center",justifyContent:"center",gap:8}}><View style={{padding:12,borderRadius:12,backgroundColor:colors["surface-soft"]}}><MessageSquareText size={20} color={colors["text-subtle"]}/></View><Label style={{fontWeight:"600",textAlign:"center"}}>{t("No reviews yet")}</Label><Muted style={{fontSize:12,lineHeight:20,textAlign:"center"}}>{t("Completed appointments will appear here after customers submit their review.")}</Muted></View></Card>;
 return <View style={{gap:20}}>
  <View style={{flexDirection:width>=1024?"row":"column",gap:16}}>
   <Card style={{width:width>=1024?288:undefined}}>{heading("Rating summary")}<View style={{flexDirection:"row",alignItems:"baseline",gap:8}}><Label style={{fontSize:36,fontWeight:"700"}}>{average}</Label><Muted>{t("out of 5")}</Muted></View><View accessible accessibilityLabel={t("{{rating}} out of 5 stars",{rating:average})} style={{flexDirection:"row",gap:4}}>{[1,2,3,4,5].map(star=><Star key={star} size={16} color={star<=Math.round(summary.average??0)?colors.warning:colors.border} fill={star<=Math.round(summary.average??0)?colors.warning:"transparent"}/>)}</View><Muted style={{fontSize:12}}>{t("Verified appointment reviews: {{count}}", {count: summary.count})}</Muted></Card>
   <Card style={{flex:width>=1024?1:undefined}}>{heading("Distribution")}{[5,4,3,2,1].map(rating=><RatingBar key={rating} rating={rating} count={summary.distribution[String(rating)]??0} total={summary.count}/>)}</Card>
  </View>
  <Card>{heading("Customer feedback")}<Muted style={{fontSize:12}}>{t("Ratings come from completed appointments only.")}</Muted>{items.map((review,i)=><View key={review.id} style={{gap:8,paddingTop:i?16:0,borderTopWidth:i?1:0,borderColor:colors.border}}><View style={{flexDirection:"row",flexWrap:"wrap",gap:8,alignItems:"center"}}><Label style={{fontWeight:"600",flexShrink:1,maxWidth:"100%"}}>{review.booking.customer_name_snapshot}</Label><Star size={14} fill={colors.warning} color={colors.warning}/><Label style={{fontSize:12,color:colors.warning,fontWeight:"600"}}>{review.rating}</Label></View><Muted style={{fontSize:12}}>{review.booking.service_name_snapshot} · {kind==="branches"?review.booking.worker_name_snapshot:review.booking.branch_name_snapshot}</Muted><Muted style={{fontSize:12,color:colors["text-subtle"]}}>{new Date(review.submitted_at).toLocaleDateString(locale,{dateStyle:"medium"})}</Muted>{review.description?<Label style={{lineHeight:24}}>{review.description}</Label>:null}</View>)}</Card>
  <Pagination page={page} pageSize={data.pageSize} total={data.total} hasMore={page*data.pageSize<data.total} busy={busy} onChange={onPage}/>
 </View>;
}
function RatingBar({rating,count,total}:{rating:number;count:number;total:number}) {
 const t=useT(),{colors}=useTheme(),reduced=useReducedMotion(),[progress]=useState(()=>new Animated.Value(0));
 const percent=total?Math.min(100,Math.max(0,count/total*100)):0;
 useEffect(()=>{progress.stopAnimation();if(reduced){progress.setValue(percent);return;}const animation=Animated.timing(progress,{toValue:percent,duration:300,useNativeDriver:false});animation.start();return ()=>animation.stop();},[progress,percent,reduced]);
 return <View accessible accessibilityLabel={t("{{rating}} stars: {{count}} reviews",{rating,count})} style={{flexDirection:"row",alignItems:"center",gap:12}}><View style={{width:32,flexDirection:"row",gap:4,alignItems:"center"}}><Muted style={{fontSize:12}}>{rating}</Muted><Star size={12} color={colors.warning} fill={colors.warning}/></View><View style={{flex:1,height:8,borderRadius:99,overflow:"hidden",backgroundColor:colors["surface-soft"]}}><Animated.View style={{height:8,borderRadius:99,backgroundColor:colors.warning,width:progress.interpolate({inputRange:[0,100],outputRange:["0%","100%"]})}}/></View><Muted style={{minWidth:24,textAlign:"right",fontSize:12}}>{count}</Muted></View>;
}
