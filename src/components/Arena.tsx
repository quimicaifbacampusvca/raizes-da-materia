import {useLayoutEffect,useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react'
import art from '../assets/yggdrasil-v2.png'
import {houses,labels} from '../game/yggdrasilV2'
import {guardians,pigments} from './PhysicalBoards'
import './arena.css'
import SharedDecks from './SharedDecks'
import GuardianModel from './GuardianModel'
import {guardianOffset} from './guardianLayout'
import UiIcon from './UiIcon'
import {fitWidth,normalizeCamera,zoomAt,projectPoint,type Camera} from '../game/arenaCamera'

const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
const initial:Camera={yaw:0,pitch:40,zoom:1,x:0,y:0}
type Pawn={seat:number;nodeId:number;nickname:string}
export default function Arena({pawns,targets,onMove,busy,counts,gestureOnly=false,hideDecks=false,focusedNodeId}:{pawns:Pawn[];targets:number[];onMove:(id:number)=>void;busy:boolean;counts?:{C:number;D:number;A:number};gestureOnly?:boolean;hideDecks?:boolean;focusedNodeId?:number}){
 const [camera,setCamera]=useState<Camera>(initial),live=useRef(initial)
 const [mode,setMode]=useState<'auto'|'pan'|'orbit'>('auto')
 const [dragging,setDragging]=useState(false)
 const stageRef=useRef<HTMLDivElement>(null),tableRef=useRef<HTMLDivElement>(null),mapRef=useRef<HTMLDivElement>(null)
 const [dimensions,setDimensions]=useState({w:0,h:0,ratio:637/600})
 const [mapBox,setMapBox]=useState({x:0,y:0,w:0,h:0})
 const view=useRef(dimensions);view.current=dimensions
 useLayoutEffect(()=>{
  const stage=stageRef.current,table=tableRef.current,map=mapRef.current;if(!stage||!table||!map)return
  const measure=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const ratio=table.offsetWidth?table.offsetHeight/table.offsetWidth:637/600
   setDimensions(prev=>prev.w===w&&prev.h===h&&Math.abs(prev.ratio-ratio)<.005?prev:{w,h,ratio})
   const box={x:map.offsetLeft-table.offsetWidth/2,y:map.offsetTop-table.offsetHeight/2,w:map.offsetWidth,h:map.offsetHeight}
   setMapBox(prev=>prev.x===box.x&&prev.y===box.y&&prev.w===box.w&&prev.h===box.h?prev:box)
  };const observer=new ResizeObserver(measure);observer.observe(stage);observer.observe(table);observer.observe(map);measure();return()=>observer.disconnect()
 },[])
 const fitted=dimensions.w&&dimensions.h?fitWidth(dimensions,camera):undefined
 const apply=(c:Camera)=>{const next=normalizeCamera(c,view.current);live.current=next;setCamera(next)}
 const patch=(p:Partial<Camera>)=>apply({...live.current,...p})
 const reset=()=>apply(initial)
 useEffect(()=>{if(dimensions.w&&dimensions.h){const next=normalizeCamera(live.current,dimensions);if(next.x!==live.current.x||next.y!==live.current.y){live.current=next;setCamera(next)}}},[dimensions])
 const drag=useRef<{x:number;y:number;camera:Camera;pan:boolean}|null>(null)
 const fingers=useRef(new Map<number,{x:number;y:number}>())
 const pinch=useRef<{distance:number;x:number;y:number;camera:Camera}|null>(null)
 const pair=()=>{const [a,b]=Array.from(fingers.current.values());return a&&b?{distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null}
 function relative(x:number,y:number){const b=stageRef.current?.getBoundingClientRect();return {x:x-(b?.left??0)-(b?.width??0)/2,y:y-(b?.top??0)-(b?.height??0)/2}}
 function endDrag(e:ReactPointerEvent<HTMLDivElement>){if(!fingers.current.delete(e.pointerId))return;pinch.current=null;const remaining=Array.from(fingers.current.values())[0];drag.current=remaining?{...remaining,camera:live.current,pan:mode!=='orbit'}:null;setDragging(!!remaining)}
 useEffect(()=>{const stage=stageRef.current;if(!stage)return;const wheel=(e:WheelEvent)=>{e.preventDefault();apply(zoomAt(live.current,live.current.zoom*Math.exp(-e.deltaY*.0015),relative(e.clientX,e.clientY),view.current))};const menu=(e:MouseEvent)=>e.preventDefault();stage.addEventListener('wheel',wheel,{passive:false});stage.addEventListener('contextmenu',menu);return()=>{stage.removeEventListener('wheel',wheel);stage.removeEventListener('contextmenu',menu)}},[])
 const project=(x:number,y:number)=>projectPoint(mapBox.x+x/600*mapBox.w,mapBox.y+y/637*mapBox.h,camera)
 const zoomBy=(factor:number)=>apply(zoomAt(live.current,live.current.zoom*factor,{x:0,y:0},view.current))
 const focus=()=>{const h=houses[focusedNodeId??pawns[0]?.nodeId??0];if(!h)return;const c={...live.current,zoom:Math.max(1.8,live.current.zoom),x:0,y:0};const p=projectPoint(mapBox.x+h.x/600*mapBox.w,mapBox.y+h.y/637*mapBox.h,c);apply({...c,x:-p.x,y:-p.y})}
 const control=(name:Parameters<typeof UiIcon>[0]['name'],label:string,action:()=>void,pressed?:boolean)=><button type="button" className="ui-icon-button" aria-label={label} title={label} aria-pressed={pressed} onClick={action}><UiIcon name={name}/></button>
 const validTargets=[...new Set(targets)].filter(id=>!!houses[id])
 return <section className="arena-room arena-camera-v3" aria-label="Arena de Yggdrasil">
 <header className="arena-heading"><div><span>Expedição · Mesa espacial</span><h2>Arena de Yggdrasil</h2></div><span className="arena-camera-state">{Math.round(camera.pitch)}° · {Math.round(camera.zoom*100)}%</span></header>
 <div className="arena-camera-controls" role="group" aria-label="Controles de câmera">{control('hand','Deslocar mapa',()=>{setMode('pan');if(live.current.zoom===1)zoomBy(1.25)},mode!=='orbit')}{control('orbit','Girar e inclinar',()=>setMode('orbit'),mode==='orbit')}{control('minus','Reduzir zoom',()=>zoomBy(.8))}{control('plus','Ampliar zoom',()=>zoomBy(1.25))}{control('map','Vista superior',()=>apply({...initial,pitch:0}))}{control('focus','Focar guardião atual',focus)}{control('reset','Restaurar câmera',reset)}</div>
 <div ref={stageRef} className={'arena-stage'+(dragging?' is-dragging':'')} onDoubleClick={e=>{if(!(e.target as Element).closest('button'))reset()}} tabIndex={gestureOnly?0:undefined} aria-label={gestureOnly?'Mesa 3D: toque arrasta o mapa, pinça amplia; use os controles para girar e restaurar. Teclado: setas, mais, menos e Home.':'Mesa espacial'} onKeyDown={e=>{if(!gestureOnly||e.target!==e.currentTarget)return;const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(k))return;e.preventDefault();if(k==='Home')reset();else if(k==='+'||k==='='||k==='-')patch({zoom:clamp(camera.zoom+(k==='-'?-.1:.1),1,3)});else if(k==='ArrowLeft'||k==='ArrowRight')patch({yaw:camera.yaw+(k==='ArrowLeft'?-15:15)});else patch({pitch:clamp(camera.pitch+(k==='ArrowUp'?8:-8),0,60)})}} onPointerDown={e=>{
 if((e.target as Element).closest('button')||e.pointerType==='mouse'&&![0,1,2].includes(e.button)||fingers.current.size>=2)return
 fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair();if(p){pinch.current={...p,camera:live.current};drag.current=null}else drag.current={x:e.clientX,y:e.clientY,camera:live.current,pan:mode==='pan'||mode==='auto'&&(e.pointerType!=='mouse'||e.shiftKey||e.button!==0)}
 setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{if(!fingers.current.has(e.pointerId))return;fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair(),pin=pinch.current;if(p&&pin){const anchor=relative(pin.x,pin.y),now=relative(p.x,p.y),zoom=clamp(pin.camera.zoom*p.distance/pin.distance,1,3),scale=zoom/pin.camera.zoom;apply({...pin.camera,zoom,x:now.x-(anchor.x-pin.camera.x)*scale,y:now.y-(anchor.y-pin.camera.y)*scale});return}const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(d.pan)apply({...d.camera,zoom:d.camera.zoom===1&&Math.hypot(dx,dy)>8?1.15:d.camera.zoom,x:d.camera.x+dx,y:d.camera.y+dy})
 else apply({...d.camera,yaw:d.camera.yaw+dx*.35,pitch:d.camera.pitch-dy*.2})
 }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
 <div className="arena-world" style={{width:fitted?fitted+'px':undefined,transform:'translate(-50%,-50%) translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.zoom+') rotateX('+camera.pitch+'deg) rotateZ('+camera.yaw+'deg)'}}>
 <div ref={tableRef} className="arena-table">
 <div className="arena-map" ref={mapRef}><img src={art} alt="Mapa de navegação de Yggdrasil" draggable={false}/></div>
 {!hideDecks&&<SharedDecks spatial counts={counts}/>}
 </div></div>
 <div className="arena-projected-pawns" aria-label="Guardiões no mapa">{pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null;const delta=guardianOffset(p,pawns),pos=project(h.x+delta.x,h.y+delta.y),size=clamp(mapBox.w*camera.zoom*.115,30,92)
 return <div key={p.seat} data-guardian={p.seat} data-node-id={p.nodeId} className="arena-pawn" role="img" aria-label={p.nickname+' · '+(guardians[p.seat-1]||'Guardião')} style={{left:'calc(50% + '+pos.x+'px)',top:'calc(50% + '+pos.y+'px)',width:size+'px',height:size+'px','--pawn-color':pigments[p.seat-1]} as CSSProperties}><span className="arena-pawn-stand"><GuardianModel seat={p.seat} yaw={camera.yaw} pitch={camera.pitch} nodeId={p.nodeId}/></span></div>})}</div>
 <div className="arena-projected-targets" aria-label="Destinos no mapa">{validTargets.map(id=>{const h=houses[id],pos=project(h.x,h.y),inside=dimensions.w>0&&Math.abs(pos.x)<=dimensions.w/2-22&&Math.abs(pos.y)<=dimensions.h/2-22;return <button key={id} className="arena-target" disabled={busy} hidden={!inside} style={{left:'calc(50% + '+pos.x+'px)',top:'calc(50% + '+pos.y+'px)'}} aria-label={'Mover para casa '+(id+1)} title={h.name||labels[h.kind]} onClick={()=>onMove(id)}><span aria-hidden="true"/></button>})}</div>
 </div>
 <p className="arena-hint">No toque, arraste para deslocar e use a pinça para ampliar. Para girar, selecione o modo de rotação. Os destinos iluminados são os movimentos permitidos.</p>
 {validTargets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{validTargets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}
 </section>
}
