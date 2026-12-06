import {useState,useRef} from 'react'
import {clipForAtomicNumber} from '../game/librasClips'
import './librasVideo.css'
export default function LibrasVideo({z,identified=false}:{z:number;identified?:boolean}){
 const clip=clipForAtomicNumber(z),video=useRef<HTMLVideoElement>(null)
 const [open,setOpen]=useState(false),[failed,setFailed]=useState(false),[rate,setRate]=useState(1),[playing,setPlaying]=useState(false)
 if(!clip)return null
 const title=identified?'Sinalização em Libras · '+clip.name:'Sinalização em Libras'
 function play(){const v=video.current;if(v){v.currentTime=0;void v.play().catch(()=>setPlaying(false))}}
 return <section className="libras-video-panel" aria-label={title}>
  <div className="libras-video-heading"><h3>{title}</h3><button type="button" aria-expanded={open} onClick={()=>{if(open){video.current?.pause();setPlaying(false)}setOpen(v=>!v)}}>{open?'Recolher vídeo':'Exibir vídeo'}</button></div>
  {open&&<><p className="libras-video-note">Recorte preliminar não classificado: pode conter datilologia, sinal-termo ou ambos. Não é uma referência de sinal-termo homologada.</p>
   {failed?<p role="status">Vídeo ainda não disponível nesta versão. Continue com a carta e as pistas.</p>:<>
    <video ref={video} aria-label={title} src={import.meta.env.BASE_URL+'libras/videos/'+clip.file} preload="metadata" playsInline muted disablePictureInPicture controlsList="nodownload" onError={()=>{setFailed(true);setPlaying(false)}} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onLoadedMetadata={()=>{if(video.current)video.current.playbackRate=rate}}/>
    <div className="libras-video-controls"><button type="button" onClick={()=>{const v=video.current;if(v){if(playing)v.pause();else void v.play().catch(()=>setPlaying(false))}}}>{playing?'Pausar':'Reproduzir'}</button><button type="button" onClick={play}>Repetir</button><label>Velocidade <select value={rate} onChange={e=>{const next=Number(e.target.value);setRate(next);if(video.current)video.current.playbackRate=next}}><option value={1}>Normal</option><option value={0.75}>0,75×</option><option value={0.5}>0,5×</option></select></label></div>
   </>}
   <p className="libras-video-note">Fonte: projeto de Tabela Periódica em Libras (UFSM). Uso de recortes sujeito à autorização de reutilização.</p>
  </>}
 </section>
}
