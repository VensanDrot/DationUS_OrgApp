/** Preserve the primary-first ordering on both hydration and discard. Never mutate query data. */
export function profileBranches(branches:{branch_id:string;branch_name:string;is_primary:boolean;is_active?:boolean}[]) {
 return branches.filter(b=>b.is_active!==false).sort((a,b)=>Number(b.is_primary)-Number(a.is_primary)).map(b=>({id:b.branch_id,label:b.branch_name}));
}
