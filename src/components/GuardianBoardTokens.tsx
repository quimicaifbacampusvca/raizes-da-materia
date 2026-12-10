import {useEffect,useState} from 'react'
import {houses} from '../game/yggdrasilV2'
import {guardianIds,guardianOffset,type BoardPawn} from './guardianLayout'
import {guardianFinish,renderGuardianToken} from './GuardianModel'
const names=['Dáinn','Veðrfölnir','Ratatoskr','Níðhöggr']
function Token({pawn,pawns}:{pawn:BoardPawn;pawns:BoardPawn[]}){
 const [art,setArt]=useState<string|null>(null)
 useEffect(()=>{let live=true;setArt(null);renderGuardianToken(pawn.seat).then(url=>{if(live)setArt(url)},()=>{});return()=>{live=false}},[pawn.seat])
 const house=houses[pawn.nodeId];if(!house)return null
 const delta=guardianOffset(pawn,pawns),x=Math.min(572,Math.max(28,house.x+delta.x)),y=Math.min(606,Math.max(28,house.y+delta.y))
 return <g className="board-model-token" data-guardian={pawn.seat} data-node-id={pawn.nodeId} data-token-status={art?'ready':'fallback'} data-guardian-finish={art?guardianFinish.name:'legacy-pending-original'} role="img" aria-label={(pawn.nickname?pawn.nickname+' · ':'')+names[pawn.seat-1]} pointerEvents="none" transform={`translate(${x} ${y})`} style={{transform:`translate(${x}px,${y}px)`}}>
  <title>{names[pawn.seat-1]} · casa {pawn.nodeId+1}</title>
  {art?<image href={art} x="-27" y="-28" width="54" height="54"/>:<image href={import.meta.env.BASE_URL+'peoes/'+guardianIds[pawn.seat-1]+'.webp'} x="-22" y="-22" width="44" height="44" preserveAspectRatio="xMidYMid meet"/>}
 </g>
}
export default function GuardianBoardTokens({pawns}:{pawns:BoardPawn[]}){
 return <g className="board-model-tokens">{[...pawns].sort((a,b)=>a.nodeId-b.nodeId||a.seat-b.seat).map(pawn=><Token key={pawn.seat} pawn={pawn} pawns={pawns}/>)}</g>
}
