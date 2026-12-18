import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

import {guardianFor,useGuardianMap,pilotPortrait} from './GuardianContext'
// One antique-gold material for every guardian; identity comes from the silhouette.
export const guardianFinish={name:'ouro-envelhecido',body:'#a98a49',metalness:.64,roughness:.56} as const
type Asset=Awaited<ReturnType<GLTFLoader['loadAsync']>>
const cache=new Map<string,Promise<Asset>>()
function getModel(id:string){
 let task=cache.get(id)
 if(!task){task=new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'guardioes-3d/'+id+'.glb');cache.set(id,task);task.catch(()=>cache.delete(id))}
 return task
}
// Use the same normalized antique-gold miniature in live 3D and the flat-board sprite.
function lights(scene:THREE.Scene,regional=false){
 scene.add(new THREE.HemisphereLight(0xfff0da,0x46505a,regional?2.0:1.45))
 const key=new THREE.DirectionalLight(0xfff1d9,regional?2.65:2.1);key.position.set(3,5,4);scene.add(key)
 const fill=new THREE.DirectionalLight(0xd8e8ff,1.0);fill.position.set(-4,2,-3);scene.add(fill)
 const rim=new THREE.DirectionalLight(0xffffff,regional?1.45:0.75);rim.position.set(0,4,-4);scene.add(rim)
}
function miniature(asset:Asset,id:string){
 const regional=id.startsWith('regionais/'),snake=id==='regionais/samauma/sucuri'
 const geometry=clone(asset.scene),pivot=new THREE.Group(),offset=new THREE.Group(),swing=new THREE.Group()
 const materials:THREE.Material[]=[]
 geometry.traverse(o=>{
  const mesh=o as THREE.Mesh
  if(!mesh.isMesh)return
  const tint=(source:THREE.Material)=>{
   const mat=source.clone();materials.push(mat)
   if(mat instanceof THREE.MeshStandardMaterial){
    mat.color.set(guardianFinish.body)
    mat.map=null;mat.metalnessMap=null;mat.roughnessMap=null
    mat.metalness=guardianFinish.metalness;mat.roughness=guardianFinish.roughness;mat.vertexColors=false;mat.needsUpdate=true
    mat.emissive.set(0x000000)
   }
   return mat
  }
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(tint):tint(mesh.material)
 })
 // Rotate a parent, not the source vertices or skeleton. The coiled snake is displayed upright.
 const pose=new THREE.Group();pose.add(geometry);if(snake){
  pose.rotation.x=THREE.MathUtils.degToRad(-32)
  pose.scale.y=1.18
 }
 offset.add(pose);pivot.add(offset);swing.add(pivot)
 pose.updateMatrixWorld(true)
 const box=new THREE.Box3().setFromObject(pose),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3())
 const extent=Math.max(size.x,size.y,size.z)
 if(!Number.isFinite(extent)||extent<=0)throw Error('Malha sem dimensão')
 pivot.scale.setScalar((regional?1.76:1.48)/extent)
 offset.position.set(-center.x,snake ? .5/pivot.scale.y-center.y : -box.min.y,-center.z)
 // The original guardian silhouette is the miniature: no synthetic pedestal or rim.
 const group=new THREE.Group();group.add(swing)
 return {geometry,group,swing,dispose:()=>{materials.forEach(m=>m.dispose())}}
}
// Tight alpha crop for regional icons: preserve aspect, remove unused transparent canvas.
function regionalPortrait(canvas:HTMLCanvasElement){
 const source=document.createElement('canvas');source.width=canvas.width;source.height=canvas.height
 const ctx=source.getContext('2d');if(!ctx)throw Error('Canvas 2D indisponível');ctx.drawImage(canvas,0,0)
 const {width:w,height:h}=source,d=ctx.getImageData(0,0,w,h).data
 let left=w,right=-1,top=h,bottom=-1
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>20){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
 if(right<left||bottom<top)throw Error('Retrato vazio')
 const sw=right-left+1,sh=bottom-top+1,out=document.createElement('canvas');out.width=512;out.height=512
 const c=out.getContext('2d');if(!c)throw Error('Canvas 2D indisponível')
 const scale=466/Math.max(sw,sh),dw=sw*scale,dh=sh*scale
 c.drawImage(source,left,top,sw,sh,(512-dw)/2,(512-dh)/2,dw,dh)
 return out.toDataURL('image/webp',.96)
}
function configureRenderer(renderer:THREE.WebGLRenderer){
 renderer.setClearColor(0x000000,0)
 renderer.outputColorSpace=THREE.SRGBColorSpace
 renderer.toneMapping=THREE.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.05
}
function pointCamera(camera:THREE.OrthographicCamera,yaw:number,pitch:number){
 const az=THREE.MathUtils.degToRad(36-yaw),polar=THREE.MathUtils.degToRad(Math.max(25,Math.min(80,pitch)))
 camera.position.set(4*Math.sin(polar)*Math.sin(az),.5+4*Math.cos(polar),4*Math.sin(polar)*Math.cos(az));camera.lookAt(0,.5,0)
}
const tokenCache=new Map<string,Promise<string>>()
let tokenQueue=Promise.resolve()
// Render once at 384×384, not a screenshot of a low-resolution on-board canvas.
// Sequential rendering avoids allocating dozens of GPU contexts on the Atlas or map.
export function renderGuardianToken(seat:number,map='yggdrasil'):Promise<string>{
 const id=guardianFor(map,seat)?.id
 if(!id)return Promise.reject(Error('Guardião inválido'))
 const cached=tokenCache.get(id);if(cached)return cached
 const task=tokenQueue.then(async()=>{
  const asset=await getModel(id),renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
  let figure:ReturnType<typeof miniature>|undefined
  try{
   configureRenderer(renderer);renderer.setPixelRatio(1);renderer.setSize(map==='yggdrasil'?384:768,map==='yggdrasil'?384:768,false)
   const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1.15,1.15,1.15,-1.15,.01,20)
   lights(scene,map!=='yggdrasil');figure=miniature(asset,id);scene.add(figure.group);pointCamera(camera,id==='regionais/samauma/sucuri'?-29:0,id==='regionais/samauma/sucuri'?80:map==='yggdrasil'?54:68)
   const idle=asset.animations.find(c=>/idle|rest|stand/i.test(c.name))
   if(idle){const mixer=new THREE.AnimationMixer(figure.geometry);mixer.clipAction(idle).play();mixer.update(.08);renderer.render(scene,camera);mixer.stopAllAction();mixer.uncacheRoot(figure.geometry)}
   else renderer.render(scene,camera)
   return map==='yggdrasil'?renderer.domElement.toDataURL('image/png'):regionalPortrait(renderer.domElement)
  }finally{figure?.dispose();renderer.dispose();renderer.forceContextLoss()}
 })
 tokenQueue=task.then(()=>{},()=>{});tokenCache.set(id,task);task.catch(()=>tokenCache.delete(id))
 return task
}
type Props={mapId?:string;seat:number;yaw?:number;pitch?:number;nodeId?:number;preview?:boolean}
export default function GuardianModel({seat,yaw=0,pitch=40,nodeId,preview=false,mapId}:Props){
 const host=useRef<HTMLSpanElement>(null),live=useRef({yaw,pitch,nodeId})
 const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading')
 const contextMap=useGuardianMap(),map=mapId??contextMap
 const identity=guardianFor(map,seat),id=identity?.id
 const [portrait,setPortrait]=useState<string|null>(null)
 useEffect(()=>{let live=true;setPortrait(null);if(map!=='yggdrasil')renderGuardianToken(seat,map).then(v=>{if(live)setPortrait(v)},()=>{});return()=>{live=false}},[seat,map])
 useEffect(()=>{live.current={yaw,pitch,nodeId}},[yaw,pitch,nodeId])
 useEffect(()=>{
  const el=host.current;if(!el||!id)return
  let cancelled=false,frame=0,renderer:THREE.WebGLRenderer|undefined,geometry:THREE.Object3D|undefined,mixer:THREE.AnimationMixer|undefined
  let observer:ResizeObserver|undefined
  let detach:(()=>void)|undefined,disposeFigure:(()=>void)|undefined
  setStatus('loading')
  const init=async()=>{
   try{
    const asset=await getModel(id);if(cancelled)return
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
    configureRenderer(renderer)
    renderer.domElement.setAttribute('aria-hidden','true')
    renderer.domElement.addEventListener('webglcontextlost',lost)
    detach=()=>renderer?.domElement.removeEventListener('webglcontextlost',lost)
    el.appendChild(renderer.domElement)
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,20)
    lights(scene,map!=='yggdrasil')
    const figure=miniature(asset,id);geometry=figure.geometry;const swing=figure.swing
    disposeFigure=figure.dispose;scene.add(figure.group)
    // Keep source skeleton and clip names. Only select clips known to be appropriate.
    mixer=new THREE.AnimationMixer(geometry)
    const idle=asset.animations.find(c=>/idle|rest|stand/i.test(c.name))
    const move=asset.animations.find(c=>/walk|run|slither|crawl/i.test(c.name))
    const idleAction=idle?mixer.clipAction(idle):undefined,moveAction=move?mixer.clipAction(move):undefined
    idleAction?.play()
    const resize=()=>{if(!renderer||cancelled)return;const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),aspect=w/h;renderer.setPixelRatio(Math.min(3,Math.max(2,window.devicePixelRatio||1),768/Math.max(w,h)));renderer.setSize(w,h,false);camera.left=-1.15*Math.max(1,aspect);camera.right=-camera.left;camera.top=1.15*Math.max(1,1/aspect);camera.bottom=-camera.top;camera.updateProjectionMatrix()}
    observer=new ResizeObserver(resize);observer.observe(el);resize()
    const reduce=matchMedia('(prefers-reduced-motion: reduce)')
    let last=performance.now(),lastRender=0,lastNode=live.current.nodeId,until=0,moving=false
    function tick(time:number){
     if(cancelled||!renderer||!mixer)return
     frame=requestAnimationFrame(tick)
     if(time-lastRender<33)return
     const dt=Math.min(.06,(time-last)/1000);last=time;lastRender=time
     const current=live.current
     if(current.nodeId!==lastNode){lastNode=current.nodeId;until=time+450}
     const active=!reduce.matches&&time<until
     if(active!==moving){moving=active;if(moveAction){if(active){idleAction?.fadeOut(.12);moveAction.reset().fadeIn(.12).play()}else{moveAction.fadeOut(.12);idleAction?.reset().fadeIn(.12).play()}}}
     // Static meshes receive only a rigid-body hop, not simulated limb animation.
     swing.position.y=active&&!moveAction?Math.sin(Math.PI*Math.max(0,1-(until-time)/450))*(seat===2?.16:seat===3?.12:.04):0
     if(!reduce.matches)mixer.update(dt)
     pointCamera(camera,current.yaw+(id==='regionais/samauma/sucuri'?-29:0),id==='regionais/samauma/sucuri'?80:preview?54:current.pitch)
     renderer.render(scene,camera)
    }
    function lost(e:Event){e.preventDefault();cancelAnimationFrame(frame);setStatus('fallback')}
    frame=requestAnimationFrame(tick);setStatus('ready')
   }catch{if(!cancelled)setStatus('fallback')}
  }
  void init()
  return()=>{cancelled=true;cancelAnimationFrame(frame);observer?.disconnect();detach?.();mixer?.stopAllAction();if(geometry)mixer?.uncacheRoot(geometry);disposeFigure?.();renderer?.dispose();renderer?.domElement.remove()}
 },[id,seat,preview])
 return <span className="guardian-model" data-model={id} data-pose={id==='regionais/samauma/sucuri'?'upright':'original'} data-model-status={status} data-guardian-finish={guardianFinish.name} data-pedestal="none" aria-hidden="true">{(map==='yggdrasil'||portrait)?<img className={status==='ready'?'guardian-model-fallback is-hidden':'guardian-model-fallback'} alt="" draggable={false} src={map==='yggdrasil'&&id?pilotPortrait(id):portrait??undefined}/>:status!=='ready'?<span className="guardian-model-fallback" aria-hidden="true">◆</span>:null}<span className="guardian-model-canvas" ref={host}/></span>
}
