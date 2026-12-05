import type { Member, Worker } from "../../types/team.types";

/** Preserve the primary-first ordering on both hydration and discard. Never mutate query data. */
export function profileBranches(branches:{branch_id:string;branch_name:string;is_primary:boolean;is_active?:boolean}[]) {
 return branches.filter(b=>b.is_active!==false).sort((a,b)=>Number(b.is_primary)-Number(a.is_primary) || a.branch_id.localeCompare(b.branch_id)).map(b=>({id:b.branch_id,label:b.branch_name}));
}

/** Signed avatar URLs are renewed on reads. Compare the persisted team fields instead. */
export function profileSnapshot(person: Member | Worker) {
  return JSON.stringify({
    ...person,
    avatar_url: undefined,
    branches: [...person.branches].sort((a, b) => a.branch_id.localeCompare(b.branch_id)),
  });
}
