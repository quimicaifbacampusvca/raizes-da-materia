import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const manifest: {z:number;name:string;file:string}[]=JSON.parse(readFileSync(new URL('../src/game/librasClips.json',import.meta.url),'utf8'))

test('50 recortes reais: primeiro quadro e progresso da reprodução',async({page},info)=>{
 await page.goto('./#Libras')
 const result=await page.evaluate(async(entries)=>{
  const origin=new URL('./libras/videos/',location.href).href
  async function probe(entry:{z:number;name:string;file:string}){
   const start=performance.now(),v=document.createElement('video')
   v.preload='auto';v.muted=true;v.playsInline=true;v.style.cssText='position:fixed;left:0;top:0;width:96px;height:64px;pointer-events:none'
   document.body.append(v)
   const r={...entry,metadataMs:null as number|null,frameMs:null as number|null,playMs:null as number|null,duration:0,width:0,height:0,readyState:0,networkState:0,mediaError:0,error:''}
   const wait=(predicate:()=>boolean,timeout:number)=>new Promise<void>((resolve,reject)=>{
    const started=performance.now()
    const id=window.setInterval(()=>{if(v.error){clearInterval(id);reject(new Error('MediaError '+v.error.code+': '+v.error.message))}else if(predicate()){clearInterval(id);resolve()}else if(performance.now()-started>timeout){clearInterval(id);reject(new Error('timeout'))}},50)
   })
   try{
    v.src=origin+entry.file
    await wait(()=>v.readyState>=1,8000);r.metadataMs=performance.now()-start;r.duration=v.duration;r.width=v.videoWidth;r.height=v.videoHeight
    await wait(()=>v.readyState>=2,8000);r.frameMs=performance.now()-start
    await Promise.race([v.play(),new Promise<never>((_,reject)=>setTimeout(()=>reject(new Error('play timeout')),8000))])
    await wait(()=>v.currentTime>Math.min(.12,v.duration/4),8000);r.playMs=performance.now()-start
   }catch(e){r.error=String(e)}
   finally{r.readyState=v.readyState;r.networkState=v.networkState;r.mediaError=v.error?.code??0;v.pause();v.removeAttribute('src');v.load();v.remove()}
   return r
  }
  const rows=[] as Awaited<ReturnType<typeof probe>>[]
  let next=0
  await Promise.all(Array.from({length:5},async()=>{while(next<entries.length){const index=next++;rows[index]=await probe(entries[index])}}))
  return {canPlay:document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'),rows}
 },manifest)
 await info.attach('browser-media-audit.json',{body:JSON.stringify(result,null,2),contentType:'application/json'})
 console.log('MEDIA_AUDIT '+JSON.stringify({browser:info.project.name,count:result.rows.length,failed:result.rows.filter(r=>r.error),decoded:result.rows.filter(r=>r.frameMs!==null).length,played:result.rows.filter(r=>r.playMs!==null).length}))
 expect(result.rows).toHaveLength(50)
 expect(result.rows.filter(r=>r.error||r.frameMs===null||r.playMs===null||r.width<=0||r.height<=0||r.duration<=0)).toEqual([])
})

test('player real: estado pronto, reprodução, pausa e repetição',async({page},info)=>{
 await page.setViewportSize({width:844,height:390});await page.goto('./#Libras')
 const player=page.getByRole('region',{name:'Vídeo de Hidrogênio'})
 const video=player.locator('video')
 await expect(video).toBeAttached()
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>({state:v.readyState>=2,frame:v.videoWidth>0&&v.videoHeight>0})),{timeout:20000}).toEqual({state:true,frame:true})
 await expect(player).toHaveAttribute('data-media-state','ready')
 await expect(player.getByText('Carregando vídeo…',{exact:true})).toHaveCount(0)
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.screenshot({path:info.outputPath('paisagem-video-pronto.png')})
 await player.getByRole('button',{name:'Repetir',exact:true}).click()
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.currentTime),{timeout:15000}).toBeGreaterThan(.08)
 await video.evaluate((v:HTMLVideoElement)=>v.pause())
 await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>v.paused)).toBe(true)
 await expect(player).toHaveAttribute('data-media-state','ready')
 await page.screenshot({path:info.outputPath('paisagem-video-pausado.png')})
})
