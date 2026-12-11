import {atoms} from './localAtoms'
import {playableElements} from './board'
import {encounterPair} from './encounterCatalog'
import {clipForAtomicNumber} from './librasClips'

// The server's stable card ID is el_<symbol>, not a printed B-card ID.
// Never derive B numbering from atomic number; the official deck is shuffled.
export function onlineIdentification(card:{id:string;category:string;symbol:string|null}){
 if(card.category!=='identificacao')return undefined
 const legacy=/^el_([A-Z][a-z]?)$/.exec(card.id)?.[1]
 if(legacy&&card.symbol&&legacy!==card.symbol)return undefined
 const symbol=legacy??card.symbol
 const element=playableElements.find(e=>e.symbol===symbol)
 const atom=element&&atoms.find(a=>a.z===element.atomic&&a.symbol===element.symbol)
 if(!atom)return undefined
 const {b}=encounterPair(atom)
 if(!b)return undefined
 return {z:atom.z,card:b,clip:clipForAtomicNumber(atom.z)}
}

// The official A card is revealed only after the server reports an acquired claim.
export function onlineConquestCard(symbol:string){
 const element=playableElements.find(e=>e.symbol===symbol)
 const atom=element&&atoms.find(a=>a.z===element.atomic&&a.symbol===element.symbol)
 return atom?encounterPair(atom).a:undefined
}
