import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react'
import art from '../assets/yggdrasil-v2.png'
import {houses,labels} from '../game/yggdrasilV2'
import {guardians,pigments} from './PhysicalBoards'
import './arena.css'
import SharedDecks from './SharedDecks'
import GuardianModel from './GuardianModel'
import {guardianOffset} from './guardianLayout'

const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
type Camera={yaw:number;pitch:number;zoom:number;x:number;y:number}
const initial:Camera={yaw:0,pitch:40,zoom:1,x:0,y:0}
// Fit the projected table, not its unrotated DOM width. Manual zoom/pan remain intentional.
function fitWidth(w:number,h:number,ratio:number,yaw:number,pitch:number){
 const z=yaw*Math.PI/180,a=pitch*Math.PI/180,perspective=1800
 let low=0,high=Math.max(w,h)*2
 for(let i=0;i<22;i++){
  const width=(low+high)/2;let fits=true
  for(const x of [-width/2,width/2])for(const y of [-width*ratio/2,width*ratio/2]){
   const rx=x*Math.cos(z)-y*Math.sin(z),ry=x*Math.sin(z)+y*Math.cos(z),depth=ry*Math.sin(a)+12
   const factor=perspective/Math.max(1,perspective-depth)
   if(depth>=perspective*.8||Math.abs(rx*factor)>w*.46||Math.abs(ry*Math.cos(a)*factor)>h*.43)fits=false
  }
  if(fits)low=width;else high=width
 }
 return Math.max(1,Math.floor(low))
}
type Pawn={seat:number;nodeId:number;nickname:string}
export default function Arena({pawns,targets,onMove,busy,counts,gestureOnly=false,hideDecks=false}:{pawns:Pawn[];targets:number[];onMove:(id:number)=>void;busy:boolean;counts?:{C:number;D:number;A:number};gestureOnly?:boolean;hideDecks?:boolean}){
 const [camera,setCamera]=useState<Camera>(initial)
 const [panMode,setPanMode]=useState(false)
 const [dragging,setDragging]=useState(false)
 const stageRef=useRef<HTMLDivElement>(null),tableRef=useRef<HTMLDivElement>(null)
 const [dimensions,setDimensions]=useState({w:0,h:0,ratio:.84})
 useEffect(()=>{
  const stage=stageRef.current,table=tableRef.current;if(!stage||!table)return
  const measure=()=>{const w=stage.clientWidth,h=stage.clientHeight,ratio=table.offsetWidth?table.offsetHeight/table.offsetWidth:.84;setDimensions(prev=>prev.w===w&&prev.h===h&&Math.abs(prev.ratio-ratio)<.005?prev:{w,h,ratio})}
  const observer=new ResizeObserver(measure);observer.observe(stage);observer.observe(table);measure();return()=>observer.disconnect()
 },[])
 const fitted=dimensions.w&&dimensions.h?fitWidth(dimensions.w,dimensions.h,dimensions.ratio,camera.yaw,camera.pitch):undefined
 const drag=useRef<{x:number;y:number;camera:Camera;pan:boolean}|null>(null)
 const patch=(p:Partial<Camera>)=>setCamera(c=>({...c,...p}))
 function reset(){setCamera(initial)}
 const fingers=useRef(new Map<number,{x:number;y:number}>())
 const pinch=useRef<{distance:number;x:number;y:number;camera:Camera}|null>(null)
 const pair=()=>{const [a,b]=Array.from(fingers.current.values());return a&&b?{distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null}
 function endDrag(e?:ReactPointerEvent<HTMLDivElement>){if(e)fingers.current.delete(e.pointerId);else fingers.current.clear();pinch.current=null;const remaining=Array.from(fingers.current.values())[0];drag.current=remaining?{...remaining,camera:{...camera},pan:false}:null;setDragging(!!remaining)}
 useEffect(()=>{if(!gestureOnly)return;const stage=stageRef.current;if(!stage)return
 const wheel=(e:WheelEvent)=>{e.preventDefault();setCamera(c=>({...c,zoom:clamp(c.zoom*Math.exp(-e.deltaY*.0015),.6,2.4)}))}
 const menu=(e:MouseEvent)=>e.preventDefault()
 stage.addEventListener('wheel',wheel,{passive:false});stage.addEventListener('contextmenu',menu)
 return()=>{stage.removeEventListener('wheel',wheel);stage.removeEventListener('contextmenu',menu)}
 },[gestureOnly])
 const validTargets=[...new Set(targets)].filter(id=>!!houses[id])
 return <section className="arena-room" aria-label="Arena de Yggdrasil">
 <header className="arena-heading"><div><span>Expedição · Mesa espacial</span><h2>Arena de Yggdrasil</h2></div><span className="arena-camera-state">{Math.round(camera.pitch)}° · {Math.round(camera.zoom*100)}%</span></header>
 <div ref={stageRef} className={'arena-stage'+(dragging?' is-dragging':'')} onDoubleClick={e=>{if(!(e.target as Element).closest('button'))reset()}} tabIndex={gestureOnly?0:undefined} aria-label={gestureOnly?'Mesa 3D: arraste para girar, roda para zoom, Shift ou botão direito para mover; no toque, pinça para zoom.':'Mesa espacial'} onKeyDown={e=>{if(!gestureOnly||e.target!==e.currentTarget)return;const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(k))return;e.preventDefault();if(k==='Home')reset();else if(k==='+'||k==='='||k==='-')patch({zoom:clamp(camera.zoom+(k==='-'?-.1:.1),.6,2.4)});else if(k==='ArrowLeft'||k==='ArrowRight')patch({yaw:camera.yaw+(k==='ArrowLeft'?-15:15)});else patch({pitch:clamp(camera.pitch+(k==='ArrowUp'?8:-8),0,68)})}} onPointerDown={e=>{
 if((e.button!==0&&!(gestureOnly&&(e.button===1||e.button===2)))||(e.target as Element).closest('button'))return
 if(gestureOnly&&e.pointerType==='touch'){fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair();if(p){pinch.current={...p,camera:{...camera}};drag.current=null;setDragging(true);e.currentTarget.setPointerCapture(e.pointerId);return}}
 drag.current={x:e.clientX,y:e.clientY,camera:{...camera},pan:panMode||e.shiftKey||e.button!==0};setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{if(fingers.current.has(e.pointerId))fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair(),pin=pinch.current;if(p&&pin){patch({zoom:clamp(pin.camera.zoom*p.distance/pin.distance,.6,2.4),x:clamp(pin.camera.x+p.x-pin.x,-220,220),y:clamp(pin.camera.y+p.y-pin.y,-180,180)});return}const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(d.pan)patch({x:clamp(d.camera.x+dx,-220,220),y:clamp(d.camera.y+dy,-180,180)})
 else patch({yaw:d.camera.yaw+dx*.45,pitch:clamp(d.camera.pitch-dy*.23,0,68)})
 }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
 <div className="arena-world" style={{width:fitted?fitted+'px':undefined,transform:'translate(-50%,-50%) translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.zoom+') rotateX('+camera.pitch+'deg) rotateZ('+camera.yaw+'deg)'}}>
 <div ref={tableRef} className="arena-table">
 <div className="arena-face arena-front" aria-hidden="true"/><div className="arena-face arena-back" aria-hidden="true"/><div className="arena-face arena-left" aria-hidden="true"/><div className="arena-face arena-right" aria-hidden="true"/><div className="arena-face arena-bottom" aria-hidden="true"/>
 <div className="arena-map"><img src={art} alt="Mapa de navegação de Yggdrasil" draggable={false}/>
 {validTargets.map(id=>{const h=houses[id];return <button key={id} className="arena-target" disabled={busy} style={{left:h.x/6+'%',top:h.y/6.37+'%'}} aria-label={'Mover para casa '+(id+1)} title={h.name||labels[h.kind]} onClick={()=>onMove(id)}/>})}
 {pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null
 const delta=guardianOffset(p,pawns),offsetX=delta.x/6,offsetY=delta.y/6.37
 return <div key={p.seat} data-guardian={p.seat} data-node-id={p.nodeId} className="arena-pawn" role="img" aria-label={p.nickname+' · '+(guardians[p.seat-1]||'Guardião')} style={{left:clamp(h.x/6+offsetX,4,96)+'%',top:clamp(h.y/6.37+offsetY,4,96)+'%','--pawn-color':pigments[p.seat-1]||'#b9a16b','--yaw':camera.yaw+'deg','--pitch':camera.pitch+'deg'} as CSSProperties}><span className="arena-pawn-base"/><span className="arena-pawn-stand"><GuardianModel seat={p.seat} yaw={camera.yaw} pitch={camera.pitch} nodeId={p.nodeId}/></span></div>})}</div>
 {!hideDecks&&<SharedDecks spatial counts={counts}/>}
 </div></div></div>
 {!gestureOnly&&<div className="arena-tools" aria-label="Câmera da mesa">
 <button onClick={()=>patch({yaw:camera.yaw-15})} aria-label="Girar à esquerda">↶</button><button onClick={()=>patch({yaw:camera.yaw+15})} aria-label="Girar à direita">↷</button>
 <button onClick={()=>patch({pitch:clamp(camera.pitch+8,0,68)})} aria-label="Inclinar câmera">↑</button><button onClick={()=>patch({pitch:clamp(camera.pitch-8,0,68)})} aria-label="Reduzir inclinação">↓</button>
 <button onClick={()=>patch({zoom:clamp(camera.zoom-.1,.6,1.6)})} aria-label="Reduzir zoom">−</button><button onClick={()=>patch({zoom:clamp(camera.zoom+.1,.6,1.6)})} aria-label="Ampliar zoom">+</button>
 <button aria-pressed={panMode} onClick={()=>setPanMode(v=>!v)}>Mover câmera</button><button onClick={()=>setCamera({...initial,pitch:0})}>Vista superior</button><button onClick={reset}>Centralizar</button></div>}
 <p className="arena-hint">{gestureOnly?'Arraste para girar; roda ou pinça para zoom; Shift ou botão direito para mover. Duplo clique para centralizar.':panMode?'Arraste para deslocar a câmera.':'Arraste para girar e inclinar a mesa.'} Os destinos iluminados são os movimentos permitidos.</p>
 {validTargets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{validTargets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}
 </section>
}
