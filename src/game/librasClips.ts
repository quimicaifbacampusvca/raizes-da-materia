import manifest from './librasClips.json' with {type:'json'}
import {investigationByAtomicNumber} from './encounterCatalog'
import {playableElements} from './board'
import names from './elementNames.json' with {type:'json'}
const playableNumbers=new Set(playableElements.map(e=>e.atomic))
export const elementNameForAtomicNumber=(z:number)=>(names as Record<string,string>)[String(z)]
export const librasClips=manifest.filter(c=>playableNumbers.has(c.z))
export const clipForAtomicNumber=(z:number)=>librasClips.find(c=>c.z===z)
export function atomicNumberForCard(id:string){
 const match=/^elemento-A(\d+)_/.exec(id)
 if(match)return Number(match[1])
 const entry=Object.entries(investigationByAtomicNumber).find(([,value])=>value===id)
 return entry?Number(entry[0]):undefined
}
