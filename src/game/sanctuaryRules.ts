import {atoms,type Atom} from './localAtoms'
export const domainFamilies=[1,2,13,14,15,16,17,18] as const
type DomainPlayer={owned:Set<number>}
const isFamily=(a:Atom)=>a.group!==null&&domainFamilies.some(g=>g===a.group)
const occupied=(players:DomainPlayer[],z:number)=>players.some(p=>p.owned.has(z))
export function knowledgeGroups(players:DomainPlayer[],pid:number){
 const owned=players[pid].owned
 const groups=new Set(atoms.filter(a=>owned.has(a.z)&&isFamily(a)).map(a=>a.group))
 return domainFamilies.filter(g=>(!owned.size||groups.has(g))&&atoms.some(a=>a.group===g&&!occupied(players,a.z)))
}
export function knowledgePool(players:DomainPlayer[],pid:number,group:number,rng=Math.random){
 if(!knowledgeGroups(players,pid).some(g=>g===group))return []
 const pool=atoms.filter(a=>a.group===group&&!occupied(players,a.z))
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return pool.slice(0,3)
}
export function duelTargets(players:DomainPlayer[],pid:number,protectedUntil:Map<number,number>,round:number){
 const groups=new Set(atoms.filter(a=>players[pid].owned.has(a.z)&&isFamily(a)).map(a=>a.group))
 return atoms.flatMap(atom=>{const owner=players.findIndex(p=>p.owned.has(atom.z));return owner>=0&&owner!==pid&&groups.has(atom.group)&&(protectedUntil.get(atom.z)??0)<=round?[{atom,owner}]:[]})
}
export function resolveDuel(players:DomainPlayer[],pid:number,defender:number,z:number,attack:number,defense:number,protectedUntil:Map<number,number>,round:number){
 if(![attack,defense].every(n=>Number.isInteger(n)&&n>=1&&n<=6)||attack<=defense||!duelTargets(players,pid,protectedUntil,round).some(t=>t.atom.z===z&&t.owner===defender))return false
 players[defender].owned.delete(z);players[pid].owned.add(z);protectedUntil.set(z,round+1);return true
}
