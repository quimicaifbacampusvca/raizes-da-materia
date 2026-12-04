import {useRef,useState,type CSSProperties} from 'react'
import art from '../assets/yggdrasil-v2.png'
import {houses,labels} from '../game/yggdrasilV2'
import {guardians,pigments} from './PhysicalBoards'
import './arena.css'

const animals=['dainn','vedrfolnir','ratatoskr','nidhoggr']
const decks=[['C','Cotidiano'],['D','Desafio'],['A','Acontecimento']]
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
type Camera={yaw:number;pitch:number;zoom:number;x:number;y:number}
const initial:Camera={yaw:0,pitch:40,zoom:1,x:0,y:0}
type Pawn={seat:number;nodeId:number;nickname:string}
export default function Arena({pawns,targets,onMove,busy}:{pawns:Pawn[];targets:number[];onMove:(id:number)=>void;busy:boolean}){
 const [camera,setCamera]=useState<Camera>(initial)
 const [panMode,setPanMode]=useState(false)
 const [dragging,setDragging]=useState(false)
 const drag=useRef<{x:number;y:number;camera:Camera;pan:boolean}|null>(null)
 const patch=(p:Partial<Camera>)=>setCamera(c=>({...c,...p}))
 function reset(){setCamera(initial)}
 function endDrag(){drag.current=null;setDragging(false)}
 const validTargets=[...new Set(targets)].filter(id=>!!houses[id])
 return <section className="arena-room" aria-label="Arena de Yggdrasil">
 <header className="arena-heading"><div><span>Expedição · Mesa espacial</span><h2>Arena de Yggdrasil</h2></div><span className="arena-camera-state">{Math.round(camera.pitch)}° · {Math.round(camera.zoom*100)}%</span></header>
 <div className={'arena-stage'+(dragging?' is-dragging':'')} onDoubleClick={e=>{if(!(e.target as Element).closest('button'))reset()}} onPointerDown={e=>{
 if(e.button!==0||(e.target as Element).closest('button'))return
 drag.current={x:e.clientX,y:e.clientY,camera:{...camera},pan:panMode||e.shiftKey};setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(d.pan)patch({x:clamp(d.camera.x+dx,-220,220),y:clamp(d.camera.y+dy,-180,180)})
 else patch({yaw:d.camera.yaw+dx*.45,pitch:clamp(d.camera.pitch-dy*.23,0,68)})
 }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
 <div className="arena-world" style={{transform:'translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.zoom+') rotateX('+camera.pitch+'deg) rotateZ('+camera.yaw+'deg)'}}>
 <div className="arena-table">
 <div className="arena-face arena-front" aria-hidden="true"/><div className="arena-face arena-back" aria-hidden="true"/><div className="arena-face arena-left" aria-hidden="true"/><div className="arena-face arena-right" aria-hidden="true"/><div className="arena-face arena-bottom" aria-hidden="true"/>
 <div className="arena-map"><img src={art} alt="Mapa de navegação de Yggdrasil" draggable={false}/>
 {validTargets.map(id=>{const h=houses[id];return <button key={id} className="arena-target" disabled={busy} style={{left:h.x/6+'%',top:h.y/6.37+'%'}} aria-label={'Mover para casa '+(id+1)} title={h.name||labels[h.kind]} onClick={()=>onMove(id)}/>})}
 {pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null
 const stack=pawns.filter(q=>q.nodeId===p.nodeId),i=stack.findIndex(q=>q.seat===p.seat)
 const offsetX=stack.length>1?(i%2?3:-3):0,offsetY=stack.length>2?(i<2?-2:2):0
 return <div key={p.seat} data-guardian={p.seat} data-node-id={p.nodeId} className="arena-pawn" role="img" aria-label={p.nickname+' · '+(guardians[p.seat-1]||'Guardião')} style={{left:(h.x/6+offsetX)+'%',top:(h.y/6.37+offsetY)+'%','--pawn-color':pigments[p.seat-1]||'#b9a16b','--yaw':camera.yaw+'deg','--pitch':camera.pitch+'deg'} as CSSProperties}><span className="arena-pawn-base"/><span className="arena-pawn-stand"><img alt="" draggable={false} src={import.meta.env.BASE_URL+'peoes/'+animals[p.seat-1]+'.webp'}/></span></div>})}</div>
 <aside className="arena-decks" aria-label="Baralhos compartilhados">{decks.map(([id,name])=><figure key={id} className="arena-stack"><div className="arena-stack-body"><img draggable={false} alt={'Baralho de '+name} src={import.meta.env.BASE_URL+'cartas/efeitos/'+id+'-back.webp'}/></div><figcaption>{name}</figcaption></figure>)}</aside>
 </div></div></div>
 <div className="arena-tools" aria-label="Câmera da mesa">
 <button onClick={()=>patch({yaw:camera.yaw-15})} aria-label="Girar à esquerda">↶</button><button onClick={()=>patch({yaw:camera.yaw+15})} aria-label="Girar à direita">↷</button>
 <button onClick={()=>patch({pitch:clamp(camera.pitch+8,0,68)})} aria-label="Inclinar câmera">↑</button><button onClick={()=>patch({pitch:clamp(camera.pitch-8,0,68)})} aria-label="Reduzir inclinação">↓</button>
 <button onClick={()=>patch({zoom:clamp(camera.zoom-.1,.6,1.6)})} aria-label="Reduzir zoom">−</button><button onClick={()=>patch({zoom:clamp(camera.zoom+.1,.6,1.6)})} aria-label="Ampliar zoom">+</button>
 <button aria-pressed={panMode} onClick={()=>setPanMode(v=>!v)}>Mover câmera</button><button onClick={()=>setCamera({...initial,pitch:0})}>Vista superior</button><button onClick={reset}>Centralizar</button></div>
 <p className="arena-hint">{panMode?'Arraste para deslocar a câmera.':'Arraste para girar e inclinar a mesa.'} Os destinos iluminados são os movimentos permitidos.</p>
 {validTargets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{validTargets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}
 </section>
}
