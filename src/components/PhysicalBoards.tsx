import BoardViewport from './BoardViewport'
import {houses,labels} from '../game/yggdrasilV2'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'
import art from '../assets/yggdrasil-v2.png'

export const guardians=['Dáinn · cervo','Veðrfölnir · falcão','Ratatoskr · esquilo','Níðhöggr · serpente']
export const pigments=['#226da5','#288164','#c35345','#7957a6']
export function PhysicalTree({pawns,targets,onMove,busy,focusedNodeId}:{pawns:{seat:number;nodeId:number}[];targets:number[];onMove:(id:number)=>void;busy:boolean;focusedNodeId:number}){
 const node=houses[focusedNodeId]??houses[0]
 return <section><BoardViewport label="árvore" width={960} focus={{x:node.x/600,y:node.y/637}}><svg role="group" viewBox="0 0 600 637" preserveAspectRatio="xMidYMid meet" aria-label="Tabuleiro de exploração Yggdrasil"><image href={art} width="600" height="637"/>{houses.map(h=>{
 const active=!busy&&targets.includes(h.id)
 return <g key={h.id} role={active?'button':undefined} tabIndex={active?0:undefined} aria-label={'Casa '+(h.id+1)+' · '+(h.name||labels[h.kind])} onClick={()=>active&&onMove(h.id)} onKeyDown={e=>{if(active&&['Enter',' '].includes(e.key)){e.preventDefault();onMove(h.id)}}} style={{cursor:active?'pointer':undefined}}><title>{h.id+1} · {h.name||labels[h.kind]}</title><circle cx={h.x} cy={h.y} r={active?15:11} fill={active?'#fff5b644':'transparent'} stroke={active?'#175544':'none'} strokeWidth="3"/></g>
 })}{pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null;const stack=pawns.filter(q=>q.nodeId===p.nodeId);const i=stack.findIndex(q=>q.seat===p.seat);return <g key={p.seat} pointerEvents="none" transform={`translate(${h.x-13+(stack.length>1?(i%2?9:-9):0)} ${h.y-15+(stack.length>1?(i<2?-7:8):0)})`}><Guardian seat={p.seat} size={27}/></g>})}</svg></BoardViewport>{targets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{targets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}</section>
}
const portraits=['dainn','vedrfolnir','ratatoskr','nidhoggr']
export function Guardian({seat,size=24}:{seat:number;size?:number}){
 const i=seat-1
 return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={guardians[i]}>
   <title>{guardians[i]}</title>
   <image href={import.meta.env.BASE_URL+'peoes/'+portraits[i]+'.webp'} width="100" height="100" style={{clipPath:'circle(48%)'}}/>
   <circle cx="50" cy="50" r="47" fill="none" stroke={pigments[i]} strokeWidth="6"/>
 </svg>
}
export function GuardianPicker({value,onChange,label}:{value:number;onChange:(v:number)=>void;label:string}){
 return <fieldset className="my-3"><legend>{label}</legend><div className="grid grid-cols-2 gap-2">
 {guardians.map((name,i)=><button type="button" key={name} aria-pressed={value===i+1} onClick={()=>onChange(i+1)} className="flex items-center gap-2 rounded-lg border p-2 text-left text-sm" style={{borderColor:value===i+1?pigments[i]:undefined,boxShadow:value===i+1?'inset 0 0 0 2px '+pigments[i]:undefined}}>
 <Guardian seat={i+1} size={48}/><span>{name}</span></button>)}</div></fieldset>
}
export function PhysicalAtlas({marks}:{marks:{symbol:string;seat:number}[]}){
 const owners=new Map(marks.map(m=>[m.symbol,m.seat]))
 const playable=new Set(playableElements.map(e=>e.symbol))
 return <BoardViewport label="Atlas" width={1250}><svg viewBox="0 0 800 490" preserveAspectRatio="xMidYMid meet" role="img" aria-label={'Atlas periódico, '+owners.size+' de 50 elementos conquistados'}>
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
       {seat&&<><g transform="translate(5 0)"><Guardian seat={seat} size={36}/></g>
       <rect x="1" y="24" width={a.symbol.length===1?12:18} height="12" rx="2" fill="#fff9e9"/></>}
       <text x="3" y="13" fontSize="8" fill="#595448">{a.z}</text>
       <text x="3" y="34" fontFamily="Georgia,serif" fontSize={seat?12:15} fill="#15231c">{a.symbol}</text>

     </g>
   })}
   <text x="160" y="120" fill="#263d2e" fontSize="15">Cada elemento jogável pertence a um único jogador.</text>
   <text x="160" y="143" fill="#574f3f" fontSize="11">Creme · livre　　Cor e peão · conquistado　　Cinza · referência</text>
   {guardians.map((name,i)=><g key={name} transform={`translate(${30+i*190} 446)`}><Guardian seat={i+1} size={30}/><text x="35" y="20" fill="#293729" fontSize="13">{name}</text></g>)}
 </svg></BoardViewport>
}
