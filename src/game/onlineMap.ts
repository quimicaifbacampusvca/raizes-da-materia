import {pilotBoard,regionalBoards,type BoardDefinition} from './boardDefinitions'
import {expeditions} from './expeditions'
import {neighbors,nodes} from './board'

export type OnlineMapIdentity={id:string;revision:number;boardVersion:1|2;definition:BoardDefinition}
type RoomMapFields={map_id?:string|null;map_revision?:number|null;board_version?:number|null}
export class OnlineMapError extends Error{
 constructor(message='Esta expedição usa um mapa ou revisão que este cliente não reconhece. Atualize o jogo antes de continuar.'){super(message);this.name='OnlineMapError'}
}
const isRegional=(id:string)=>Object.prototype.hasOwnProperty.call(regionalBoards,id)
export function onlineMapForCreation(id:string):OnlineMapIdentity|null{
 if(id==='yggdrasil')return {id,revision:2,boardVersion:2,definition:pilotBoard}
 if(isRegional(id))return {id,revision:1,boardVersion:2,definition:regionalBoards[id]}
 return null
}
// Disponibilidade da interface e disponibilidade no servidor são verificações distintas.
// A URL de teste local não habilita partidas online.
export function canCreateOnlineMap(id:string){
 return onlineMapForCreation(id)!==null&&expeditions.some(e=>e.id===id&&e.available)
}
export function resolveOnlineMap(room:RoomMapFields):OnlineMapIdentity{
 const absent=room.map_id===undefined&&room.map_revision===undefined
 // Salas anteriores à migração tinham apenas board_version. V1 é o padrão legado.
 if(absent&&(room.board_version===undefined||room.board_version===1||room.board_version===2)){
  const version=room.board_version===2?2:1
  return {id:'yggdrasil',revision:version,boardVersion:version,definition:pilotBoard}
 }
 if(room.map_id==='yggdrasil'&&room.map_revision===1&&room.board_version===1)return {id:'yggdrasil',revision:1,boardVersion:1,definition:pilotBoard}
 if(typeof room.map_id==='string'){
  const known=onlineMapForCreation(room.map_id)
  if(known&&room.map_revision===known.revision&&room.board_version===known.boardVersion)return known
 }
 throw new OnlineMapError()
}
export function sameOnlineMap(a:OnlineMapIdentity,b:OnlineMapIdentity){
 return a.id===b.id&&a.revision===b.revision&&a.boardVersion===b.boardVersion
}
export function isOnlineNode(identity:OnlineMapIdentity,node:number){
 // V1 usa o tabuleiro legado de 48 posições, não a arte V2.
 return Number.isInteger(node)&&(identity.boardVersion===1?nodes[node]?.id===node:identity.definition.houses[node]?.id===node)
}
export function onlineMovementTargets(identity:OnlineMapIdentity,node:number,dir:1|-1|0|null){
 if(!isOnlineNode(identity,node))return []
 if(identity.boardVersion===1)return neighbors(node)
 const adjacent=identity.definition.adjacent
 return [...new Set(dir?adjacent(node,dir):[...adjacent(node,1),...adjacent(node,-1)])].filter(n=>isOnlineNode(identity,n))
}
export function onlineShrineName(identity:OnlineMapIdentity,node:number|null){
 if(node===null)return null
 // Compatibilidade somente com o motor antigo; para V2, o nome pertence ao grafo.
 if(identity.boardVersion===1)return ({13:'Conhecimento',22:'Origem',30:'Transformação'} as Record<number,string>)[node]??null
 const house=identity.definition.houses[node]
 return house?.kind==='T'&&['Origem','Conhecimento','Transformação'].includes(house.name??'')?house.name!:null
}
type BackendError={code?:string;message?:string;details?:string}
export function missingMapColumns(error:BackendError|null|undefined){
 return !!error&&['42703','PGRST204'].includes(error.code??'')&&/\bmap_(?:id|revision)\b/.test(error.message??'')
}
export function missingMapCreationRpc(error:BackendError|null|undefined){
 return !!error&&['42883','PGRST202'].includes(error.code??'')&&/\bgame_create_room_for_map\b/.test(error.message??'')
}
