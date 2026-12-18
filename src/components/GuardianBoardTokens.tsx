import {useEffect,useState} from 'react'
import {renderGuardianToken,guardianFinish} from './GuardianModel'
import {pilotBoard,type BoardDefinition} from '../game/boardDefinitions'
import {guardianOffset,guardianBoardScale,type BoardPawn} from './guardianLayout'
import {guardianFor,pilotPortrait} from './GuardianContext'
function Token({pawn,pawns,definition}:{pawn:BoardPawn;pawns:BoardPawn[];definition:BoardDefinition}){
 const {houses,width,height}=definition
 const identity=guardianFor(definition.id,pawn.seat)
 const [art,setArt]=useState<string|null>(null)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  let live=true
  setArt(null);setFailed(false)
  renderGuardianToken(pawn.seat,definition.id).then(url=>{if(live)setArt(url)},()=>{if(live)setFailed(true)})
  return()=>{live=false}
 },[pawn.seat,definition.id])
 const house=houses[pawn.nodeId];if(!house||!identity)return null
 const atStart=pawn.nodeId===definition.start,scale=guardianBoardScale(definition.id,atStart),size=(definition.id==='yggdrasil'?54:60)*scale
 const delta=guardianOffset(pawn,pawns,definition.id!=='yggdrasil'&&atStart,definition.id),x=Math.min(width-28,Math.max(28,house.x+delta.x)),y=Math.min(height-31,Math.max(28,house.y+delta.y))
 return <g className="board-model-token" data-guardian={pawn.seat} data-board-scale={scale} data-offset-x={delta.x} data-offset-y={delta.y} data-model={identity.id} data-node-id={pawn.nodeId} data-token-status={art?'ready':failed?'fallback':'loading'} data-guardian-finish={guardianFinish.name} data-pedestal="none" data-portrait-status={art?'model-render':definition.id==='yggdrasil'?'official-gold':'pending'} role="img" aria-label={(pawn.nickname?pawn.nickname+' · ':'')+identity.name} pointerEvents="none" transform={`translate(${x} ${y})`} style={{filter:definition.id==='yggdrasil'?undefined:'drop-shadow(0 0 0.7px #241303) drop-shadow(0 0 0.7px #241303) drop-shadow(0 0 1px #fff2c7) drop-shadow(0 0 1px #fff2c7)',transform:`translate(${x}px,${y}px)`}}>
  <title>{identity.name} · casa {pawn.nodeId+1}</title>
  {art||definition.id==='yggdrasil'?<image href={art??pilotPortrait(identity.id)} x={-size/2} y={definition.id==='yggdrasil'?-28:-size/2} width={size} height={size} preserveAspectRatio="xMidYMid meet"/>:<path d="M0 -15L14 0L0 15L-14 0Z" fill="#a98a49" stroke="#584222"/>}
 </g>
}
export default function GuardianBoardTokens({pawns,definition=pilotBoard}:{pawns:BoardPawn[];definition?:BoardDefinition}){
 return <g className="board-model-tokens">{[...pawns].sort((a,b)=>a.nodeId-b.nodeId||a.seat-b.seat).map(pawn=><Token key={pawn.seat} pawn={pawn} pawns={pawns} definition={definition}/>)}</g>
}
