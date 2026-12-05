import manifest from './librasClips.json' with {type:'json'}
import {investigationByAtomicNumber} from './encounterCatalog'
export const librasClips=manifest
export const clipForAtomicNumber=(z:number)=>librasClips.find(c=>c.z===z)
export function atomicNumberForCard(id:string){
 const match=/^elemento-A(\d+)_/.exec(id)
 if(match)return Number(match[1])
 const entry=Object.entries(investigationByAtomicNumber).find(([,value])=>value===id)
 return entry?Number(entry[0]):undefined
}
