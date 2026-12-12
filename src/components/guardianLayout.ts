// Positions in the canonical 600 × 637 board coordinate system.
export type BoardPawn={seat:number;nodeId:number;nickname?:string}
export const guardianIds=['dainn','vedrfolnir','ratatoskr','nidhoggr']
export const guardianColors=['#226da5','#288164','#c35345','#7957a6']
// The Pequizeiro has a narrow central path at the root; leave its entrance and the first houses free.
export function guardianBoardScale(mapId:string,isStart:boolean){return mapId==='pequizeiro'?(isStart?.70:.86):1}
export function guardianOffset(pawn:BoardPawn,pawns:BoardPawn[],regionalStart=false,mapId='yggdrasil'){
 const group=pawns.filter(p=>p.nodeId===pawn.nodeId).sort((a,b)=>a.seat-b.seat)
 const index=group.findIndex(p=>p.seat===pawn.seat)
 if(regionalStart&&mapId==='pequizeiro'){
  const slots:Record<number,number[][]>={1:[[-55,-14]],2:[[-55,-14],[65,-14]],3:[[-55,-14],[65,-14],[-55,-64]],4:[[-55,-14],[-55,-64],[65,-64],[65,-14]]}
  const [x,y]=slots[Math.min(group.length,4)]?.[index]??[-55,-14]
  return {x,y}
 }
 if(regionalStart){const spread=group.length===1?[[-0,-36]]:group.length===2?[[-37,-35],[37,-35]]:group.length===3?[[-42,-34],[0,-64],[42,-34]]:[[-52,-30],[-18,-63],[18,-63],[52,-30]];const [x,y]=spread[index]??[0,-36];return {x,y}}
 if(group.length===1)return {x:0,y:0}
 const layouts:Record<number,number[][]>={2:[[-29,0],[29,0]],3:[[0,-30],[-30,22],[30,22]],4:[[-30,-25],[30,-25],[-30,25],[30,25]]}
 const [x,y]=layouts[Math.min(group.length,4)]?.[index]??[0,0]
 return {x,y}
}
