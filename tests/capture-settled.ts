import type {Page} from '@playwright/test'
import {writeFile} from 'node:fs/promises'

type ScreenshotOptions=NonNullable<Parameters<Page['screenshot']>[0]>
/** Identical instrumentation for both revisions; no change to game runtime. */
export async function captureSettled(page:Page,options:ScreenshotOptions,timeoutMs=18000){
 const start=Date.now()
 if(options.animations==='allow'){
  const png=await page.screenshot(options)
  if(options.path)await writeFile(options.path+'.readiness.json',JSON.stringify({status:'intentional-animation',elapsedMs:Date.now()-start}))
  return png
 }
 let readiness:unknown
 try{
  readiness=await page.evaluate(async ({fullPage,timeoutMs})=>{
   const start=performance.now(),deadline=start+timeoutMs
   const decoded=new WeakMap<HTMLImageElement,{url:string;state:string}>()
   const svgDecoded=new Map<string,{state:string}>()
   const originals=new Map<HTMLImageElement,string|null>()
   const videos=new Map<HTMLVideoElement,string|null>()
   let previous='',stable=0,initialPending:number|null=null
   let pending:string[]=[],broken:string[]=[],counts={images:0,svg:0,videos:0,canvases:0},geometryReady=false
   const wait=()=>new Promise<void>(resolve=>setTimeout(resolve,150))
   function rendered(el:Element){
    const r=el.getBoundingClientRect()
    if(r.width<=0||r.height<=0||r.right<=0||r.left>=innerWidth)return false
    if(!fullPage&&(r.bottom<=0||r.top>=innerHeight))return false
    let left=r.left,right=r.right,top=r.top,bottom=r.bottom
    for(let node:Element|null=el;node;node=node.parentElement){
     const s=getComputedStyle(node)
     if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||s.contentVisibility==='hidden')return false
     if(node===el||node===document.documentElement||node===document.body)continue
     const b=node.getBoundingClientRect()
     if(/hidden|clip|auto|scroll/.test(s.overflowX)){left=Math.max(left,b.left);right=Math.min(right,b.right)}
     if(/hidden|clip|auto|scroll/.test(s.overflowY)){top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom)}
    }
    return right>left&&bottom>top
   }
   const safe=(url:string)=>url.startsWith('data:')?'imagem incorporada':url
   function scan(){
    pending=[];broken=[];counts={images:0,svg:0,videos:0,canvases:0}
    const geometry:string[]=[]
    if(document.fonts.status!=='loaded')pending.push('fontes')
    for(const el of document.querySelectorAll('img,svg image,video,canvas,.arena-stage,.arena-table,.arena-map,.board-window,.board-paper,.game-header,.chamber-layout,.exp-content,dialog[open]')){
     if(!rendered(el))continue
     const b=el.getBoundingClientRect()
     geometry.push([el.tagName,Math.round(b.x*2),Math.round(b.y*2),Math.round(b.width*2),Math.round(b.height*2)].join(':'))
     if(el instanceof HTMLImageElement){
      counts.images++
      if(el.loading==='lazy'){
       if(!originals.has(el))originals.set(el,el.getAttribute('loading'))
       el.loading='eager'
      }
      const url=el.currentSrc||el.src
      if(!url){pending.push('img sem src');continue}
      let record=decoded.get(el)
      if(!record||record.url!==url){
       const next={url,state:'pending'};decoded.set(el,next);record=next
       el.decode().then(()=>next.state='ready',()=>next.state='error')
      }
      if(el.complete&&!el.naturalWidth)broken.push('img '+safe(url))
      else if(record.state==='error')broken.push('decode '+safe(url))
      else if(record.state!=='ready'||!el.complete||!el.naturalWidth)pending.push('img '+safe(url))
     }else if(el instanceof SVGImageElement){
      counts.svg++
      const href=el.href.baseVal
      if(!href){pending.push('svg image sem href');continue}
      const url=new URL(href,document.baseURI).href
      let record=svgDecoded.get(url)
      if(!record){
       const next={state:'pending'};svgDecoded.set(url,next);record=next
       const image=new Image();image.src=url
       image.decode().then(()=>next.state='ready',()=>next.state='error')
      }
      if(record.state==='error')broken.push('svg '+safe(url))
      else if(record.state!=='ready')pending.push('svg '+safe(url))
     }else if(el instanceof HTMLVideoElement){
      counts.videos++
      if(el.preload!=='auto'){
       if(!videos.has(el))videos.set(el,el.getAttribute('preload'))
       el.preload='auto'
      }
      const url=el.currentSrc||el.src
      if(el.error)broken.push('video '+safe(url)+' erro '+el.error.code)
      else if(el.readyState<2||!el.videoWidth)pending.push('video '+safe(url))
     }else if(el instanceof HTMLCanvasElement){
      counts.canvases++
      if(!el.width||!el.height)pending.push('canvas sem dimensões')
     }
    }
    const signature=JSON.stringify([document.documentElement.scrollWidth,document.documentElement.scrollHeight,geometry])
    stable=signature===previous?stable+1:0;previous=signature
    geometryReady=stable>=3
    if(initialPending===null)initialPending=pending.length+broken.length
   }
   try{
    do{
     scan()
     if(geometryReady&&pending.length===0)break
     if(performance.now()>=deadline)break
     await wait()
    }while(true)
    await Promise.race([new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))),wait()])
    scan()
    return {status:pending.length||broken.length||!geometryReady?'incomplete':'ready',elapsedMs:Math.round(performance.now()-start),initialPending,pending,broken,counts,geometryReady,fullPage,scope:'rendered media and geometry; canvas content not asserted'}
   }finally{
    for(const [el,value] of originals){if(value===null)el.removeAttribute('loading');else el.setAttribute('loading',value)}
    for(const [el,value] of videos){if(value===null)el.removeAttribute('preload');else el.setAttribute('preload',value)}
   }
  },{fullPage:!!options.fullPage,timeoutMs})
 }catch(error){readiness={status:'incomplete',elapsedMs:Date.now()-start,error:String(error)}}
 const png=await page.screenshot(options)
 if(options.path)await writeFile(options.path+'.readiness.json',JSON.stringify(readiness,null,2))
 return png
}
