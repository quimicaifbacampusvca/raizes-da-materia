import UiIcon from './UiIcon'
import {useLayoutEffect,useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from 'react'
import {labels} from '../game/yggdrasilV2'
import {pilotBoard,type BoardDefinition} from '../game/boardDefinitions'
import {pigments} from './PhysicalBoards'
import {guardianFor} from './GuardianContext'
import './arena.css'
import SharedDecks from './SharedDecks'
import GuardianModel from './GuardianModel'
import {guardianOffset,guardianBoardScale,regionalTokenSize} from './guardianLayout'
import {fitWidth,normalizeCamera,zoomAt,projectPoint,type Camera} from '../game/arenaCamera'

const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
const initial:Camera={yaw:0,pitch:40,zoom:1,x:0,y:0}
type Pawn={seat:number;nodeId:number;nickname:string}
export default function Arena({pawns,targets,onMove,busy,counts,gestureOnly=false,hideDecks=false,focusNode,focusRevision=0,definition=pilotBoard}:{definition?:BoardDefinition;pawns:Pawn[];targets:number[];onMove:(id:number)=>void;busy:boolean;counts?:{C:number;D:number;A:number};gestureOnly?:boolean;hideDecks?:boolean;focusNode?:number;focusRevision?:number}){
 const {houses,art,width,height,name,start}=definition
 const defaultCamera=():Camera=>definition.id!=='yggdrasil'&&typeof window!=='undefined'&&window.matchMedia('(max-width: 767px)').matches?{...initial,pitch:25}:initial
 const [camera,setCamera]=useState<Camera>(defaultCamera),live=useRef(camera)
 const [dragging,setDragging]=useState(false)
 const stageRef=useRef<HTMLDivElement>(null),tableRef=useRef<HTMLDivElement>(null),mapRef=useRef<HTMLDivElement>(null)
 const [dimensions,setDimensions]=useState({w:0,h:0,ratio:height/width})
 const [mapBox,setMapBox]=useState({x:0,y:0,w:0,h:0})
 const view=useRef(dimensions);view.current=dimensions
 useLayoutEffect(()=>{
  const stage=stageRef.current,table=tableRef.current,map=mapRef.current;if(!stage||!table||!map)return
  const measure=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const ratio=table.offsetWidth?table.offsetHeight/table.offsetWidth:height/width
   setDimensions(prev=>prev.w===w&&prev.h===h&&Math.abs(prev.ratio-ratio)<.005?prev:{w,h,ratio})
   const box={x:map.offsetLeft-table.offsetWidth/2,y:map.offsetTop-table.offsetHeight/2,w:map.offsetWidth,h:map.offsetHeight}
   setMapBox(prev=>prev.x===box.x&&prev.y===box.y&&prev.w===box.w&&prev.h===box.h?prev:box)
  };const observer=new ResizeObserver(measure);observer.observe(stage);observer.observe(table);observer.observe(map);measure();return()=>observer.disconnect()
 },[])
 const fitted=dimensions.w&&dimensions.h?fitWidth(dimensions,camera):undefined
 const apply=(c:Camera)=>{const next=normalizeCamera(c,view.current);live.current=next;setCamera(next)}
 const patch=(p:Partial<Camera>)=>apply({...live.current,...p})
 const reset=()=>apply(defaultCamera())
 useEffect(()=>{if(dimensions.w&&dimensions.h){const next=normalizeCamera(live.current,dimensions);if(next.x!==live.current.x||next.y!==live.current.y){live.current=next;setCamera(next)}}},[dimensions])
 const drag=useRef<{x:number;y:number;camera:Camera;pan:boolean}|null>(null)
 const fingers=useRef(new Map<number,{x:number;y:number}>())
 const pinch=useRef<{distance:number;x:number;y:number;angle:number;camera:Camera;intent?:'scale-orbit'|'tilt'}|null>(null)
 useEffect(()=>{const stage=stageRef.current;const clear=()=>{for(const id of fingers.current.keys()){try{if(stage?.hasPointerCapture(id))stage.releasePointerCapture(id)}catch{}}fingers.current.clear();drag.current=null;pinch.current=null;setDragging(false)};window.addEventListener('resize',clear);return()=>window.removeEventListener('resize',clear)},[])
 const tap=useRef<{x:number;y:number;time:number}|null>(null)
 const tapped=useRef<{id:number;x:number;y:number;time:number}|null>(null)
 const pair=()=>{const [a,b]=Array.from(fingers.current.values());return a&&b?{distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null}
 function relative(x:number,y:number){const b=stageRef.current?.getBoundingClientRect();return {x:x-(b?.left??0)-(b?.width??0)/2,y:y-(b?.top??0)-(b?.height??0)/2}}
 function endDrag(e:ReactPointerEvent<HTMLDivElement>){
  if(!fingers.current.delete(e.pointerId))return
  const first=tapped.current
  if(e.type==='pointerup'&&e.pointerType==='touch'&&first?.id===e.pointerId&&!pinch.current&&Math.hypot(e.clientX-first.x,e.clientY-first.y)<8&&performance.now()-first.time<300){
   const now=performance.now(),previous=tap.current
   if(previous&&now-previous.time<320&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<24){reset();tap.current=null}
   else tap.current={x:e.clientX,y:e.clientY,time:now}
  }
  tapped.current=null;pinch.current=null
  const remaining=Array.from(fingers.current.values())[0]
  drag.current=remaining?{...remaining,camera:live.current,pan:true}:null
  setDragging(!!remaining)
 }
 useEffect(()=>{const stage=stageRef.current;if(!stage)return;const wheel=(e:WheelEvent)=>{e.preventDefault();apply(zoomAt(live.current,live.current.zoom*Math.exp(-e.deltaY*.0015),relative(e.clientX,e.clientY),view.current))};const menu=(e:MouseEvent)=>e.preventDefault();stage.addEventListener('wheel',wheel,{passive:false});stage.addEventListener('contextmenu',menu);return()=>{stage.removeEventListener('wheel',wheel);stage.removeEventListener('contextmenu',menu)}},[])
 const project=(x:number,y:number)=>projectPoint(mapBox.x+x/width*mapBox.w,mapBox.y+y/height*mapBox.h,camera)
 const focusApplied=useRef<string|null>(null)
 const previousReturn=useRef(focusRevision)
 useEffect(()=>{if(!dimensions.w||!dimensions.h||!mapBox.w)return;const returning=previousReturn.current!==focusRevision;previousReturn.current=focusRevision;const node=focusNode??(returning?start:undefined);if(node===undefined){focusApplied.current=null;return}const key=node+':'+focusRevision;if(focusApplied.current===key)return;const h=houses[node];if(!h)return;focusApplied.current=key;const c={...live.current,zoom:Math.max(1.65,live.current.zoom),x:0,y:0};const p=projectPoint(mapBox.x+h.x/width*mapBox.w,mapBox.y+h.y/height*mapBox.h,c);apply({...c,x:-p.x,y:-p.y})},[focusNode,focusRevision,dimensions.w,dimensions.h,mapBox])
 const validTargets=[...new Set(targets)].filter(id=>!!houses[id])
 return <section className="arena-room arena-camera-v3" aria-label={'Arena de '+name}>
 <header className="arena-heading"><div><span>Expedição · Mesa espacial</span><h2>Arena de {name}</h2></div><span className="arena-camera-state">{Math.round(camera.pitch)}° · {Math.round(camera.zoom*100)}%</span>{gestureOnly&&<button className="match-icon-control arena-reset-view" type="button" aria-label="Restaurar visualização" title="Restaurar visualização" onClick={reset}><UiIcon name="reset"/></button>}</header>
 <div ref={stageRef} className={'arena-stage'+(dragging?' is-dragging':'')} onDoubleClick={e=>{if(!(e.target as Element).closest('button'))reset()}} tabIndex={0} aria-label={gestureOnly?'Mesa 3D: arraste com um dedo para deslocar, pinça para zoom, torça dois dedos para girar, deslize dois dedos juntos na vertical para inclinar; toque duplo restaura. Teclado: setas, mais, menos e Home.':'Mesa espacial'} onKeyDown={e=>{if(e.target!==e.currentTarget)return;const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(k))return;e.preventDefault();const c=live.current;if(k==='Home')reset();else if(k==='+'||k==='='||k==='-')apply(zoomAt(c,c.zoom+(k==='-'?-.1:.1),{x:0,y:0},view.current));else if(e.shiftKey)patch({x:c.x+(k==='ArrowLeft'?24:k==='ArrowRight'?-24:0),y:c.y+(k==='ArrowUp'?24:k==='ArrowDown'?-24:0)});else if(k==='ArrowLeft'||k==='ArrowRight')patch({yaw:c.yaw+(k==='ArrowLeft'?-15:15)});else patch({pitch:clamp(c.pitch+(k==='ArrowUp'?8:-8),0,60)})}} onPointerDown={e=>{
 if((e.target as Element).closest('button')||e.pointerType==='mouse'&&![0,1,2].includes(e.button)||fingers.current.size>=2)return
 fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair();if(p){pinch.current={...p,camera:live.current};drag.current=null;tapped.current=null;tap.current=null}else{drag.current={x:e.clientX,y:e.clientY,camera:live.current,pan:e.pointerType!=='mouse'||e.shiftKey||e.button!==0};if(e.pointerType==='touch')tapped.current={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()}}
 setDragging(true);e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{if(!fingers.current.has(e.pointerId))return;fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pair(),pin=pinch.current;if(p&&pin){const anchor=relative(pin.x,pin.y),now=relative(p.x,p.y),ratio=p.distance/pin.distance,twist=((p.angle-pin.angle+180)%360+360)%360-180,dx=p.x-pin.x,dy=p.y-pin.y
  if(!pin.intent){if(Math.abs(Math.log(ratio))>.055||Math.abs(twist)>7)pin.intent='scale-orbit';else if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.5)pin.intent='tilt';else return}
  if(pin.intent==='tilt'){apply({...pin.camera,pitch:pin.camera.pitch-dy*.24});return}
  const zoom=clamp(pin.camera.zoom*ratio,1,3),scale=zoom/pin.camera.zoom;apply({...pin.camera,yaw:pin.camera.yaw+twist,zoom,x:now.x-(anchor.x-pin.camera.x)*scale,y:now.y-(anchor.y-pin.camera.y)*scale});return}const d=drag.current;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y
 if(Math.hypot(dx,dy)>8){tapped.current=null;tap.current=null}
 if(d.pan)apply({...d.camera,x:d.camera.x+dx,y:d.camera.y+dy})
 else apply({...d.camera,yaw:d.camera.yaw+dx*.35,pitch:d.camera.pitch-dy*.2})
 }} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
 <div className="arena-world" style={{width:fitted?fitted+'px':undefined,transform:'translate(-50%,-50%) translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.zoom+') rotateX('+camera.pitch+'deg) rotateZ('+camera.yaw+'deg)'}}>
 <div ref={tableRef} className="arena-table">
 <div className="arena-map" ref={mapRef} style={{aspectRatio:width+' / '+height}}><img src={art} width={width} height={height} loading="eager" alt={'Mapa de navegação de '+name} draggable={false}/></div>
 {!hideDecks&&<SharedDecks spatial counts={counts}/>}
 </div></div>
 <div className="arena-projected-pawns" aria-label="Guardiões no mapa">{pawns.map(p=>{const h=houses[p.nodeId];if(!h)return null;const atStart=p.nodeId===definition.start,scale=guardianBoardScale(definition.id,atStart),delta=guardianOffset(p,pawns,definition.id!=='yggdrasil'&&atStart,definition.id),pos=project(h.x+delta.x,h.y+delta.y),size=definition.id==='yggdrasil'?clamp(mapBox.w*camera.zoom*.115,30,92):regionalTokenSize(p,pawns,definition.id,definition.start,mapBox.w*camera.zoom/width,project)
 return <div key={p.seat} data-guardian={p.seat} data-board-scale={scale} data-offset-x={delta.x} data-offset-y={delta.y} data-node-id={p.nodeId} className="arena-pawn" role="img" aria-label={p.nickname+' · '+(guardianFor(definition.id,p.seat)?.name||'Guardião')} style={{filter:definition.id==='yggdrasil'?undefined:'drop-shadow(0 0 0.7px #241303) drop-shadow(0 0 0.7px #241303) drop-shadow(0 0 1px #fff2c7) drop-shadow(0 0 1px #fff2c7)',left:'calc(50% + '+pos.x+'px)',top:'calc(50% + '+pos.y+'px)',width:size+'px',height:size+'px','--pawn-color':pigments[p.seat-1]} as CSSProperties}><span className="arena-pawn-stand"><GuardianModel mapId={definition.id} seat={p.seat} yaw={camera.yaw} pitch={camera.pitch} nodeId={p.nodeId}/></span></div>})}</div>
 <div className="arena-projected-targets" aria-label="Destinos no mapa">{validTargets.map(id=>{const h=houses[id],pos=project(h.x,h.y),inside=dimensions.w>0&&Math.abs(pos.x)<=dimensions.w/2-22&&Math.abs(pos.y)<=dimensions.h/2-22;return <button key={id} className="arena-target" disabled={busy} hidden={!inside} style={{left:'calc(50% + '+pos.x+'px)',top:'calc(50% + '+pos.y+'px)'}} aria-label={'Mover para casa '+(id+1)} title={h.name||labels[h.kind]} onClick={()=>onMove(id)}><span aria-hidden="true"/></button>})}</div>
 </div>
 <p className="arena-hint">Arraste para deslocar; pinça para zoom; torça dois dedos para girar ou deslize-os juntos na vertical para inclinar. Toque duplo restaura a vista. Os destinos iluminados indicam os movimentos permitidos.</p>
 {validTargets.length>0&&<details className="arena-destination-list"><summary>Destinos disponíveis ({validTargets.length})</summary><div className="board-destinations" role="group" aria-label="Destinos disponíveis">{validTargets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div></details>}
 </section>
}
