// Board units use a width of 600. Height follows the artwork.
export type BoardPawn={seat:number;nodeId:number;nickname?:string}
export const guardianIds=['dainn','vedrfolnir','ratatoskr','nidhoggr']
export const guardianColors=['#226da5','#288164','#c35345','#7957a6']
// Keep the trunk free and size regional pieces against the map, including on phones.
export function guardianBoardScale(mapId:string,isStart:boolean){
 if(mapId==='yggdrasil')return 1
 return isStart ? .68 : .75
}
export function regionalTokenSize(pawn:BoardPawn,pawns:BoardPawn[],mapId:string,start:number,unit:number,project:(x:number,y:number)=>{x:number;y:number}){
 const atStart=pawn.nodeId===start
 const offset=guardianOffset(pawn,pawns,atStart,mapId)
 const center=project(offset.x,offset.y)
 let size=Math.min(88,60*guardianBoardScale(mapId,atStart)*unit)
 // The models face the viewer even when the map rotates underneath them.
 for(const other of pawns){
  if(other.nodeId!==pawn.nodeId||other.seat===pawn.seat)continue
  const delta=guardianOffset(other,pawns,atStart,mapId)
  const peer=project(delta.x,delta.y)
  size=Math.min(size,.95*Math.max(Math.abs(center.x-peer.x),Math.abs(center.y-peer.y)))
 }
 return size
}
export function guardianOffset(pawn:BoardPawn,pawns:BoardPawn[],regionalStart=false,mapId='yggdrasil'){
 const group=pawns.filter(p=>p.nodeId===pawn.nodeId).sort((a,b)=>a.seat-b.seat)
 const index=group.findIndex(p=>p.seat===pawn.seat)
 if(regionalStart){
  // Split the group across the trunk. Leave the start label and first step visible.
  if(mapId==='samauma'){
   const side=index<2?82:128
   return {x:index%2===0?-side:side,y:index<2?-6:-62}
  }
  const side=mapId==='pequizeiro'?62:64
  return {x:index%2===0?-side:side,y:index<2?-10:-76}
 }
 if(group.length===1)return {x:0,y:0}
 const layouts:Record<number,number[][]>={2:[[-29,0],[29,0]],3:[[0,-30],[-30,22],[30,22]],4:[[-30,-25],[30,-25],[-30,25],[30,25]]}
 const [x,y]=layouts[Math.min(group.length,4)]?.[index]??[0,0]
 return {x,y}
}
