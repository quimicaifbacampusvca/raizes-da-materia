import {useEffect,useState} from 'react'
import {renderGuardianToken,guardianFinish} from './GuardianModel'
import {pilotBoard,type BoardDefinition} from '../game/boardDefinitions'
import {guardianIds,guardianOffset,type BoardPawn} from './guardianLayout'
const names=['Dáinn','Veðrfölnir','Ratatoskr','Níðhöggr']
function Token({pawn,pawns,definition}:{pawn:BoardPawn;pawns:BoardPawn[];definition:BoardDefinition}){
 const {houses,width,height}=definition
 const [art,setArt]=useState<string|null>(null)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  let live=true
  setArt(null);setFailed(false)
  renderGuardianToken(pawn.seat).then(url=>{if(live)setArt(url)},()=>{if(live)setFailed(true)})
  return()=>{live=false}
 },[pawn.seat])
 const house=houses[pawn.nodeId];if(!house)return null
 const delta=guardianOffset(pawn,pawns),x=Math.min(width-28,Math.max(28,house.x+delta.x)),y=Math.min(height-31,Math.max(28,house.y+delta.y))
 return <g className="board-model-token" data-guardian={pawn.seat} data-node-id={pawn.nodeId} data-token-status={art?'ready':failed?'fallback':'loading'} data-guardian-finish={guardianFinish.name} data-pedestal="none" data-portrait-status={art?'model-render':'official-gold'} role="img" aria-label={(pawn.nickname?pawn.nickname+' · ':'')+names[pawn.seat-1]} pointerEvents="none" transform={`translate(${x} ${y})`} style={{transform:`translate(${x}px,${y}px)`}}>
  <title>{names[pawn.seat-1]} · casa {pawn.nodeId+1}</title>
  <image href={art??(import.meta.env.BASE_URL+'peoes/'+guardianIds[pawn.seat-1]+'.webp')} x="-27" y="-28" width="54" height="54" preserveAspectRatio="xMidYMid meet"/>
 </g>
}
export default function GuardianBoardTokens({pawns,definition=pilotBoard}:{pawns:BoardPawn[];definition?:BoardDefinition}){
 return <g className="board-model-tokens">{[...pawns].sort((a,b)=>a.nodeId-b.nodeId||a.seat-b.seat).map(pawn=><Token key={pawn.seat} pawn={pawn} pawns={pawns} definition={definition}/>)}</g>
}
