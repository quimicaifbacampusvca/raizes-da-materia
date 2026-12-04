import {useRef,useState} from 'react'
import art from '../assets/yggdrasil-v2.png'
import {houses,labels} from '../game/yggdrasilV2'
import './arena.css'

const animals=['dainn','vedrfolnir','ratatoskr','nidhoggr']
const decks=[['C','Cotidiano'],['D','Desafio'],['A','Acontecimento']]
export default function Arena({pawns,targets,onMove,busy}:{pawns:{seat:number;nodeId:number;nickname:string}[];targets:number[];onMove:(id:number)=>void;busy:boolean}){
 const [angle,rotate]=useState(0),[zoom,scale]=useState(1)
 const drag=useRef<{x:number;angle:number}|null>(null)
 function reset(){rotate(0);scale(1)}
 return <section aria-label="Arena de Yggdrasil">
 <div className="arena-stage" onDoubleClick={reset} onPointerDown={e=>{
 if((e.target as Element).closest('button'))return
 drag.current={x:e.clientX,angle};e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{if(drag.current)rotate(drag.current.angle+(e.clientX-drag.current.x)*0.3)}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
 <div className="arena-table" style={{transform:'rotateX(38deg) scale('+zoom+') rotateZ('+angle+'deg)'}}>
 <div className="arena-map"><img src={art} alt="Mapa de navegação de Yggdrasil" draggable={false}/>
 {targets.map(id=>{const h=houses[id];return <button key={id} className="arena-target" disabled={busy} style={{left:h.x/6+'%',top:h.y/6.37+'%'}} aria-label={'Mover para casa '+(id+1)} onClick={()=>onMove(id)}/>})}
 {pawns.map((p,i)=>{const h=houses[p.nodeId];if(!h)return null
 const stack=pawns.filter(q=>q.nodeId===p.nodeId),offset=stack.indexOf(p)-(stack.length-1)/2
 return <img key={i} className="arena-pawn" alt={p.nickname} draggable={false} style={{left:(h.x/6+offset*4)+'%',top:h.y/6.37+'%',transform:'translate(-50%,-100%) rotateZ('+(-angle)+'deg) rotateX(-38deg)'}} src={import.meta.env.BASE_URL+'peoes/'+animals[p.seat-1]+'.webp'}/>})}</div>
 <div className="arena-decks">{decks.map(([id,name])=><img key={id} draggable={false} alt={'Baralho de '+name} src={import.meta.env.BASE_URL+'cartas/efeitos/'+id+'-back.webp'}/>)}</div></div></div>
 <div className="arena-tools" aria-label="Câmera da mesa"><button onClick={()=>rotate(angle-15)} aria-label="Girar à esquerda">↶</button><button onClick={()=>rotate(angle+15)} aria-label="Girar à direita">↷</button><button onClick={()=>scale(Math.max(.7,zoom-.1))} aria-label="Reduzir zoom">−</button><button onClick={()=>scale(Math.min(1.7,zoom+.1))} aria-label="Ampliar zoom">+</button><button onClick={reset}>Centralizar</button></div>
 {targets.length>0&&<div className="board-destinations">{targets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}</section>
}
