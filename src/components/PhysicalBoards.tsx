import BoardViewport from './BoardViewport'
import {houses,labels} from '../game/yggdrasilV2'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'
import art from '../assets/yggdrasil-v2.png'

export const guardians=['Dáinn · cervo','Veðrfölnir · falcão','Ratatoskr · esquilo','Níðhöggr · serpente']
export const pigments=['#226da5','#288164','#c35345','#7957a6']
const silhouettes=[
 'M5 21l2-8 4-3 3-4-2-3 3 2 1-4 1 5 3-4-1 5 3-1-3 4-3 1-2 5 1 5h-2l-2-5-3 1-2 4z',
 'M1 6l8 4 3-4 4 1 3 2-4 1 1 2 7-6-3 8-6 2 2 6-5-4-4 3 2-6-5-2z',
 'M5 18C-2 10 3 1 9 3c5 1 5 7 2 8 1-4-4-5-4-1 0 3 4 5 5 5l2-4 2-2 1-5 2 4 3 3-2 2-3 1 3 4-4 1 2 2H8z',
 'M3 18c2 4 13 4 13-1 0-3-5-3-8-4-7-3-2-9 4-8l3-3 6 2 2 4-5 2-4-2c-6-2-9 3-2 4 12 2 10 11-1 11-5 0-8-2-8-5z',
]
export function Guardian({seat,size=24}:{seat:number;size?:number}){
 const i=seat-1
 return <svg width={size} height={size} viewBox="-2 -2 28 28" aria-label={guardians[i]} role="img"><title>{guardians[i]}</title><path d={silhouettes[i]} fill={pigments[i]} stroke="#fff3d4" strokeWidth="2.5" paintOrder="stroke" strokeLinejoin="round"/></svg>
}
export function PhysicalTree({pawns,targets,onMove,busy,focusedNodeId}:{pawns:{seat:number;nodeId:number}[];targets:number[];onMove:(id:number)=>void;busy:boolean;focusedNodeId:number}){
 const node=houses[focusedNodeId]??houses[0]
 return <section><BoardViewport label="árvore" width={960} focus={{x:node.x/600,y:node.y/637}}><svg role="group" viewBox="0 0 600 637" aria-label="Tabuleiro de exploração Yggdrasil"><image href={art} width="600" height="637"/>{houses.map(h=>{
 const active=!busy&&targets.includes(h.id)
 return <g key={h.id} role={active?'button':undefined} tabIndex={active?0:undefined} aria-label={'Casa '+(h.id+1)+' · '+(h.name||labels[h.kind])} onClick={()=>active&&onMove(h.id)} onKeyDown={e=>{if(active&&['Enter',' '].includes(e.key)){e.preventDefault();onMove(h.id)}}} style={{cursor:active?'pointer':undefined}}><title>{h.id+1} · {h.name||labels[h.kind]}</title><circle cx={h.x} cy={h.y} r={active?15:11} fill={active?'#fff5b644':'transparent'} stroke={active?'#175544':'none'} strokeWidth="3"/></g>
 })}{pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null;const stack=pawns.filter(q=>q.nodeId===p.nodeId);const i=stack.findIndex(q=>q.seat===p.seat);return <g key={p.seat} pointerEvents="none" transform={`translate(${h.x-13+(stack.length>1?(i%2?9:-9):0)} ${h.y-15+(stack.length>1?(i<2?-7:8):0)})`}><Guardian seat={p.seat} size={27}/></g>})}</svg></BoardViewport>{targets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{targets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}</section>
}
const portraits=['dainn','vedrfolnir','ratatoskr','nidhoggr']
function DomainMarker({seat,size}:{seat:number;size:number}){
 const i=seat-1
 return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={guardians[i]}>
   <title>{guardians[i]}</title>
   <image href={import.meta.env.BASE_URL+'peoes/'+portraits[i]+'.webp'} width="100" height="100" style={{clipPath:'circle(48%)'}}/>
   <circle cx="50" cy="50" r="47" fill="none" stroke={pigments[i]} strokeWidth="6"/>
 </svg>
}
export function PhysicalAtlas({marks}:{marks:{symbol:string;seat:number}[]}){
 const owners=new Map(marks.map(m=>[m.symbol,m.seat]))
 const playable=new Set(playableElements.map(e=>e.symbol))
 return <BoardViewport label="Atlas" width={1250}><svg viewBox="0 0 800 490" role="img" aria-label={'Atlas periódico, '+owners.size+' de 50 elementos conquistados'}>
   <rect width="800" height="490" rx="6" fill="#f8f2e4"/>
   <rect width="800" height="54" fill="#14251e"/>
   <text x="18" y="34" fontSize="21" fontFamily="Georgia,serif" fill="#f4dfb3">Atlas periódico de domínios</text>
   <text x="777" y="32" textAnchor="end" fill="#f4dfb3" fontSize="13">{owners.size} / 50</text>
   {Array.from({length:18},(_,i)=><text key={i} x={44+i*42} y="73" textAnchor="middle" fill="#60523d" fontSize="10">{i+1}</text>)}
   {atoms.map(a=>{
     const x=24+(a.col-1)*42,y=80+(a.row-1)*39
     const seat=owners.get(a.symbol),available=playable.has(a.symbol)
     return <g key={a.symbol} transform={`translate(${x} ${y})`}><title>{a.symbol} · {seat?guardians[seat-1]:available?'Livre':'Referência'}</title>
       <rect width="40" height="37" rx="3" fill={seat?'#fcf2dc':available?'#fffbf1':'#e3e6e2'} stroke={seat?pigments[seat-1]:available?'#b79866':'#c8cec6'}/>
       {seat&&<rect width="40" height="5" fill={pigments[seat-1]}/>}
       <text x="3" y="13" fontSize="8" fill="#595448">{a.z}</text>
       <text x="3" y="34" fontFamily="Georgia,serif" fontSize={seat?12:15} fill="#15231c">{a.symbol}</text>
       {seat&&<g transform="translate(18 5)"><DomainMarker seat={seat} size={21}/></g>}
     </g>
   })}
   <text x="160" y="120" fill="#263d2e" fontSize="15">Cada elemento jogável pertence a um único jogador.</text>
   <text x="160" y="143" fill="#574f3f" fontSize="11">Creme · livre　　Cor e peão · conquistado　　Cinza · referência</text>
   {guardians.map((name,i)=><g key={name} transform={`translate(${30+i*190} 446)`}><DomainMarker seat={i+1} size={30}/><text x="35" y="20" fill="#293729" fontSize="13">{name}</text></g>)}
 </svg></BoardViewport>
}
