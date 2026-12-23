import {houses,type House} from './yggdrasilV2'

// A destination is a server-supplied effect choice, not a normal dice step.
// Preserve its original array index for game_choose_effect.
export type EffectChoice={label:string;node?:number;deck?:string;save?:boolean;consume?:boolean}
export type PendingEffect={id:string;room_id:string;turn_index:number;player_id:string;node_id:number;effect_choices:EffectChoice[]|null;card_id?:string;verdict:'correct'|'incorrect'|null}
export function effectChoiceSupported(option:EffectChoice,boardHouses:readonly House[]=houses){
 return !!option&&(option.node===undefined||Number.isInteger(option.node)&&boardHouses[option.node]?.id===option.node)
}
export function effectDestinations(challenge:PendingEffect|null|undefined,boardHouses:readonly House[]=houses){
 const options=Array.isArray(challenge?.effect_choices)?challenge.effect_choices:[]
 const candidates=options.flatMap((option,index)=>Number.isInteger(option?.node)&&effectChoiceSupported(option,boardHouses)&&option.node!==challenge?.node_id?[{node:option.node!,index}]:[])
 // A single map location cannot safely represent two distinct choices.
 return candidates.filter(c=>candidates.filter(other=>other.node===c.node).length===1)
}
export function effectMapOnly(challenge:PendingEffect|null|undefined,boardHouses:readonly House[]=houses){
 const destinations=effectDestinations(challenge,boardHouses)
 return destinations.length>0&&destinations.length===challenge?.effect_choices?.length
}

// Keep presentation separate from the server phase (challenge still owns its RPC).
export function effectPhaseLabel(challenge:PendingEffect|null|undefined,onMap:boolean,boardHouses:readonly House[]=houses){
 if(!challenge)return null
 if(effectDestinations(challenge,boardHouses).length&&onMap)return 'Movimentação por efeito'
 if(challenge.effect_choices?.length)return 'Resolução de efeito'
 if(challenge.verdict&&/^[CDA](0[1-9]|1[0-2])$/.test(challenge.card_id??''))return 'Efeito concluído'
 return null
}
