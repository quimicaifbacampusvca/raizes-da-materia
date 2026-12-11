import {useState,useRef} from 'react'
import UiIcon from './UiIcon'
import {clipForAtomicNumber} from '../game/librasClips'
import './librasVideo.css'
export default function LibrasVideo({z,identified=false,compact=false,initiallyOpen=false,embedded=false}:{z:number;identified?:boolean;compact?:boolean;initiallyOpen?:boolean;embedded?:boolean}){
 const clip=clipForAtomicNumber(z),video=useRef<HTMLVideoElement>(null)
 const [open,setOpen]=useState(initiallyOpen),[failed,setFailed]=useState(false),[rate,setRate]=useState(1),[playing,setPlaying]=useState(false),[ready,setReady]=useState(false)
 if(!clip)return null
 const title=identified?'Sinalização em Libras · '+clip.name:'Sinalização em Libras'
 function play(){const v=video.current;if(v){v.currentTime=0;void v.play().catch(()=>setPlaying(false))}}
 return <section className={"libras-video-panel"+(compact?" is-compact":"")} aria-label={title} data-open={open} data-media={failed?"error":!open?"closed":ready?"ready":"loading"}>
  {!embedded&&<div className="libras-video-heading"><h3>{compact?'Libras':title}</h3><button type="button" aria-label={open?'Recolher vídeo':'Exibir vídeo'} title={open?'Recolher vídeo':'Exibir vídeo'} aria-expanded={open} onClick={()=>{if(open){video.current?.pause();setPlaying(false);setReady(false)}setOpen(v=>!v)}}>{compact?<UiIcon name={open?'chevron-down':'play'}/>:open?'Recolher vídeo':'Exibir vídeo'}</button></div>}
  {open&&<>{compact?<p className="libras-video-note">Recorte em revisão · sinal-termo não homologado.</p>:<p className="libras-video-note">Recorte preliminar não classificado: pode conter datilologia, sinal-termo ou ambos. Não é uma referência de sinal-termo homologada.</p>}
   {failed?<p role="status">Vídeo ainda não disponível nesta versão. Continue com a carta.</p>:<>
    {compact&&!ready&&<p role="status">Carregando vídeo…</p>}
    <video ref={video} aria-label={title} src={import.meta.env.BASE_URL+'libras/videos/'+clip.file} preload={initiallyOpen?"auto":"metadata"} playsInline muted disablePictureInPicture controlsList="nodownload" onError={()=>{setFailed(true);setPlaying(false);setReady(false)}} onLoadedData={()=>setReady(true)} onCanPlay={()=>setReady(true)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onLoadedMetadata={()=>{if(video.current)video.current.playbackRate=rate}}/>
    <div className="libras-video-controls"><button type="button" aria-label={playing?'Pausar':'Reproduzir'} title={playing?'Pausar':'Reproduzir'} onClick={()=>{const v=video.current;if(v){if(playing)v.pause();else void v.play().catch(()=>setPlaying(false))}}}>{compact?<UiIcon name={playing?'pause':'play'}/>:playing?'Pausar':'Reproduzir'}</button><button type="button" aria-label="Repetir" title="Repetir" onClick={play}>{compact?<UiIcon name="reset"/>:'Repetir'}</button><label>{!compact&&'Velocidade '}<select aria-label="Velocidade" title="Velocidade" value={rate} onChange={e=>{const next=Number(e.target.value);setRate(next);if(video.current)video.current.playbackRate=next}}><option value={1}>{compact?'1×':'Normal'}</option><option value={0.75}>0,75×</option><option value={0.5}>0,5×</option></select></label></div>
   </>}
   {compact?<details className="libras-video-source"><summary title="Fonte e informações"><UiIcon name="info"/> Fonte e informações</summary><p className="libras-video-note">Recorte preliminar: pode conter datilologia, sinal-termo ou ambos. Fonte: projeto de Tabela Periódica em Libras (UFSM). Uso sujeito à autorização de reutilização.</p></details>:<p className="libras-video-note">Fonte: projeto de Tabela Periódica em Libras (UFSM). Uso de recortes sujeito à autorização de reutilização.</p>}
  </>}
 </section>
}
