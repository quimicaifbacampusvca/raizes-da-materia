// Positions in the canonical 600 × 637 board coordinate system.
export type BoardPawn={seat:number;nodeId:number;nickname?:string}
export const guardianIds=['dainn','vedrfolnir','ratatoskr','nidhoggr']
export const guardianColors=['#226da5','#288164','#c35345','#7957a6']
export function guardianOffset(pawn:BoardPawn,pawns:BoardPawn[],regionalStart=false){
 const group=pawns.filter(p=>p.nodeId===pawn.nodeId).sort((a,b)=>a.seat-b.seat)
 const index=group.findIndex(p=>p.seat===pawn.seat)
 if(regionalStart){const spread=group.length===1?[[-0,-36]]:group.length===2?[[-37,-35],[37,-35]]:group.length===3?[[-42,-34],[0,-64],[42,-34]]:[[-52,-30],[-18,-63],[18,-63],[52,-30]];const [x,y]=spread[index]??[0,-36];return {x,y}}
 if(group.length===1)return {x:0,y:0}
 const layouts:Record<number,number[][]>={2:[[-29,0],[29,0]],3:[[0,-30],[-30,22],[30,22]],4:[[-30,-25],[30,-25],[-30,25],[30,25]]}
 const [x,y]=layouts[Math.min(group.length,4)]?.[index]??[0,0]
 return {x,y}
}
