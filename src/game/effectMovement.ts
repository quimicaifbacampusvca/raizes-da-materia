import {houses} from './yggdrasilV2'

// A destination is a server-supplied effect choice, not a normal dice step.
// Preserve its original array index for game_choose_effect.
export type EffectChoice={label:string;node?:number;deck?:string;save?:boolean;consume?:boolean}
export type PendingEffect={id:string;room_id:string;turn_index:number;player_id:string;node_id:number;effect_choices:EffectChoice[]|null;card_id?:string;verdict:'correct'|'incorrect'|null}
export function effectDestinations(challenge:PendingEffect|null|undefined){
 const options=Array.isArray(challenge?.effect_choices)?challenge.effect_choices:[]
 const candidates=options.flatMap((option,index)=>Number.isInteger(option?.node)&&houses[option.node!]&&option.node!==challenge?.node_id?[{node:option.node!,index}]:[])
 // A single map location cannot safely represent two distinct choices.
 return candidates.filter(c=>candidates.filter(other=>other.node===c.node).length===1)
}
export function effectMapOnly(challenge:PendingEffect|null|undefined){
 const destinations=effectDestinations(challenge)
 return destinations.length>0&&destinations.length===challenge?.effect_choices?.length
}

// Keep presentation separate from the server phase (challenge still owns its RPC).
export function effectPhaseLabel(challenge:PendingEffect|null|undefined,onMap:boolean){
 if(!challenge)return null
 if(effectDestinations(challenge).length&&onMap)return 'Movimentação por efeito'
 if(challenge.effect_choices?.length)return 'Resolução de efeito'
 if(challenge.verdict&&/^[CDA](0[1-9]|1[0-2])$/.test(challenge.card_id??''))return 'Efeito concluído'
 return null
}
