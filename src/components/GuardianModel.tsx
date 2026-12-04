import {useEffect,useRef,useState} from 'react'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

const ids=['dainn','vedrfolnir','ratatoskr','nidhoggr']
type Asset=Awaited<ReturnType<GLTFLoader['loadAsync']>>
const cache=new Map<string,Promise<Asset>>()
function getModel(id:string){
 let task=cache.get(id)
 if(!task){task=new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'guardioes-3d/'+id+'.glb');cache.set(id,task);task.catch(()=>cache.delete(id))}
 return task
}
type Props={seat:number;yaw?:number;pitch?:number;nodeId?:number;preview?:boolean}
export default function GuardianModel({seat,yaw=0,pitch=40,nodeId,preview=false}:Props){
 const host=useRef<HTMLDivElement>(null),live=useRef({yaw,pitch,nodeId})
 const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading')
 const id=ids[seat-1]
 useEffect(()=>{live.current={yaw,pitch,nodeId}},[yaw,pitch,nodeId])
 useEffect(()=>{
  const el=host.current;if(!el||!id)return
  let cancelled=false,frame=0,renderer:THREE.WebGLRenderer|undefined,geometry:THREE.Object3D|undefined,mixer:THREE.AnimationMixer|undefined
  let observer:ResizeObserver|undefined
  let detach:(()=>void)|undefined
  setStatus('loading')
  const init=async()=>{
   try{
    const asset=await getModel(id);if(cancelled)return
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))
    renderer.setClearColor(0x000000,0)
    renderer.outputColorSpace=THREE.SRGBColorSpace
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.5
    renderer.domElement.setAttribute('aria-hidden','true')
    renderer.domElement.addEventListener('webglcontextlost',lost)
    detach=()=>renderer?.domElement.removeEventListener('webglcontextlost',lost)
    el.appendChild(renderer.domElement)
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,20)
    scene.add(new THREE.HemisphereLight(0xffe8c1,0x394d37,2.6))
    const key=new THREE.DirectionalLight(0xffe1a3,3.1);key.position.set(2,4,3);scene.add(key)
    const fill=new THREE.DirectionalLight(0xd3e3ff,1.6);fill.position.set(-3,2,-2);scene.add(fill)
    geometry=clone(asset.scene)
    const pivot=new THREE.Group(),swing=new THREE.Group();scene.add(swing);swing.add(pivot);pivot.add(geometry)
    geometry.updateMatrixWorld(true)
    const box=new THREE.Box3().setFromObject(geometry),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3())
    const extent=Math.max(size.x,size.y,size.z)
    if(!Number.isFinite(extent)||extent<=0)throw Error('Malha sem dimensão')
    pivot.scale.setScalar(1.42/extent)
    geometry.position.sub(center)
    // Keep source skeleton and clip names. Only select clips known to be appropriate.
    mixer=new THREE.AnimationMixer(geometry)
    const idle=asset.animations.find(c=>/idle|rest|stand/i.test(c.name))
    const move=asset.animations.find(c=>/walk|run|slither|crawl/i.test(c.name))
    const idleAction=idle?mixer.clipAction(idle):undefined,moveAction=move?mixer.clipAction(move):undefined
    idleAction?.play()
    const resize=()=>{if(!renderer||cancelled)return;const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),aspect=w/h;renderer.setSize(w,h,false);camera.left=-Math.max(1,aspect);camera.right=Math.max(1,aspect);camera.top=Math.max(1,1/aspect);camera.bottom=-camera.top;camera.updateProjectionMatrix()}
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
     const az=THREE.MathUtils.degToRad(-current.yaw+(preview?25:0)),polar=THREE.MathUtils.degToRad(Math.max(1,Math.min(89,preview?65:current.pitch)))
     camera.position.set(4*Math.sin(polar)*Math.sin(az),4*Math.cos(polar),4*Math.sin(polar)*Math.cos(az));camera.lookAt(0,0,0)
     renderer.render(scene,camera)
    }
    function lost(e:Event){e.preventDefault();cancelAnimationFrame(frame);setStatus('fallback')}
    frame=requestAnimationFrame(tick);setStatus('ready')
   }catch{if(!cancelled)setStatus('fallback')}
  }
  void init()
  return()=>{cancelled=true;cancelAnimationFrame(frame);observer?.disconnect();detach?.();mixer?.stopAllAction();if(geometry)mixer?.uncacheRoot(geometry);renderer?.dispose();renderer?.domElement.remove()}
 },[id,seat,preview])
 return <div className="guardian-model" data-model={id} data-model-status={status} aria-hidden="true"><img className={status==='ready'?'guardian-model-fallback is-hidden':'guardian-model-fallback'} alt="" draggable={false} src={import.meta.env.BASE_URL+'peoes/'+id+'.webp'}/><div className="guardian-model-canvas" ref={host}/></div>
}
