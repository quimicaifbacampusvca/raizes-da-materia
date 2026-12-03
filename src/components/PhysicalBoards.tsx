import BoardViewport from './BoardViewport'
import {houses,labels} from '../game/yggdrasilV2'
import {playableElements} from '../game/board'
import art from '../assets/yggdrasil-v2.png'

export const guardians=['Cervo','Águia','Esquilo','Serpente']
export const pigments=['#226da5','#288164','#c35345','#7957a6']
const silhouettes=[
 'M5 21l2-8 4-3 3-4-2-3 3 2 1-4 1 5 3-4-1 5 3-1-3 4-3 1-2 5 1 5h-2l-2-5-3 1-2 4z',
 'M1 6l8 4 3-4 4 1 3 2-4 1 1 2 7-6-3 8-6 2 2 6-5-4-4 3 2-6-5-2z',
 'M5 18C-2 10 3 1 9 3c5 1 5 7 2 8 1-4-4-5-4-1 0 3 4 5 5 5l2-4 2-2 1-5 2 4 3 3-2 2-3 1 3 4-4 1 2 2H8z',
 'M3 18c2 4 13 4 13-1 0-3-5-3-8-4-7-3-2-9 4-8l3-3 6 2 2 4-5 2-4-2c-6-2-9 3-2 4 12 2 10 11-1 11-5 0-8-2-8-5z',
]
export function Guardian({seat,size=24}:{seat:number;size?:number}){
 const i=seat-1
 return <svg width={size} height={size} viewBox="-2 -2 28 28" aria-label={guardians[i]} role="img"><path d={silhouettes[i]} fill={pigments[i]} stroke="#fff3d4" strokeWidth="2.5" paintOrder="stroke" strokeLinejoin="round"/></svg>
}
export function PhysicalTree({pawns,targets,onMove,busy,focusedNodeId}:{pawns:{seat:number;nodeId:number}[];targets:number[];onMove:(id:number)=>void;busy:boolean;focusedNodeId:number}){
 const node=houses[focusedNodeId]??houses[0]
 return <section><BoardViewport label="árvore" width={960} focus={{x:node.x/600,y:node.y/637}}><svg role="group" viewBox="0 0 600 637" aria-label="Tabuleiro de exploração Yggdrasil"><image href={art} width="600" height="637"/>{houses.map(h=>{
 const active=!busy&&targets.includes(h.id)
 return <g key={h.id} role={active?'button':undefined} tabIndex={active?0:undefined} aria-label={'Casa '+(h.id+1)+' · '+(h.name||labels[h.kind])} onClick={()=>active&&onMove(h.id)} onKeyDown={e=>{if(active&&['Enter',' '].includes(e.key)){e.preventDefault();onMove(h.id)}}} style={{cursor:active?'pointer':undefined}}><title>{h.id+1} · {h.name||labels[h.kind]}</title><circle cx={h.x} cy={h.y} r={active?15:11} fill={active?'#fff5b644':'transparent'} stroke={active?'#175544':'none'} strokeWidth="3"/></g>
 })}{pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null;const stack=pawns.filter(q=>q.nodeId===p.nodeId);const i=stack.findIndex(q=>q.seat===p.seat);return <g key={p.seat} pointerEvents="none" transform={`translate(${h.x-13+(stack.length>1?(i%2?9:-9):0)} ${h.y-15+(stack.length>1?(i<2?-7:8):0)})`}><Guardian seat={p.seat} size={27}/></g>})}</svg></BoardViewport>{targets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{targets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}</section>
}
export function PhysicalAtlas({marks}:{marks:{symbol:string;seat:number}[]}){
 return <BoardViewport label="Atlas" width={1250}><svg viewBox="0 0 800 566" role="img" aria-label={'Atlas periódico de conquistas, '+marks.length+' fichas registradas'}><image href={import.meta.env.BASE_URL+'atlas-conquistas.webp'} width="800" height="566"/>{marks.map(m=>{
 const e=playableElements.find(a=>a.symbol===m.symbol);if(!e||m.seat<1||m.seat>4)return null
 const i=m.seat-1,x=45+(e.group-1)*41.92+(i%2)*13,y=92+(e.period-1)*46.4+Math.floor(i/2)*13
 return <g key={m.symbol+'-'+m.seat}><title>{e.name} · {guardians[i]}</title><rect x={x-6} y={y-6} width="12" height="12" rx="1" fill={pigments[i]}/><text x={x} y={y+3} textAnchor="middle" fontSize="8" fill="white">{['●','▲','■','◆'][i]}</text></g>
 })}</svg></BoardViewport>
}
