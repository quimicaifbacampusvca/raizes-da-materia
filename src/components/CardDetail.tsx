import UiIcon from './UiIcon'
import {useEffect,useRef,useState} from 'react'
import LibrasVideo from './LibrasVideo'
import {atomicNumberForCard,clipForAtomicNumber} from '../game/librasClips'
type Card={id:string;name:string;description:string;art:string}
type Props={card:Card;index:number;total:number;onClose:()=>void;onPrevious:()=>void;onNext:()=>void}
export default function CardDetail({card,index,total,onClose,onPrevious,onNext}:Props){
 const ref=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),art=useRef<HTMLDivElement>(null)
 const [showVideo,setShowVideo]=useState(false),[zoom,setZoom]=useState(1)
 const z=atomicNumberForCard(card.id),hasVideo=z!==undefined&&!!clipForAtomicNumber(z)
 useEffect(()=>{const dialog=ref.current;if(!dialog)return;const trigger=document.activeElement as HTMLElement|null;dialog.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{if(dialog.open)dialog.close();document.body.style.overflow=old;trigger?.focus({preventScroll:true})}},[])
 useEffect(()=>{setZoom(1);setShowVideo(false);stage.current?.scrollTo(0,0);art.current?.scrollTo(0,0)},[card.id])
 useEffect(()=>{stage.current?.scrollTo(0,0)},[showVideo])
 function resetZoom(){setZoom(1);art.current?.scrollTo(0,0)}
 return <dialog ref={ref} className="exp-detail library-detail library-viewer" data-video={showVideo&&hasVideo} aria-label={card.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}} onKeyDown={e=>{if((e.target as HTMLElement).closest('select,input,video,.library-art-scroll[data-zoom="true"]'))return;if(e.key==='ArrowLeft'){e.preventDefault();onPrevious()}if(e.key==='ArrowRight'){e.preventDefault();onNext()}}}>
  <div className="library-detail-head"><h2>{card.name}</h2><span className="library-viewer-count">{index+1} / {total}</span><button type="button" className="ui-icon-button" aria-label="Fechar" title="Fechar" autoFocus onClick={onClose}><UiIcon name="x"/></button></div>
  <div ref={stage} className="library-viewer-stage" data-panel={showVideo&&hasVideo?'libras':'none'}>
   <div className="library-viewer-artwork"><div ref={art} className="library-art-scroll" data-zoom={zoom>1} tabIndex={zoom>1?0:undefined} style={zoom>1?{'--art-zoom':zoom} as import('react').CSSProperties:undefined}><img src={card.art} alt={card.description} decoding="async"/></div></div>
   {showVideo&&hasVideo&&z!==undefined&&<section className="library-viewer-panel library-viewer-libras" aria-label="Vídeo da carta"><LibrasVideo key={card.id} z={z} identified compact initiallyOpen embedded/></section>}
  </div>
  <div className="library-detail-nav">
   <button className="library-arrow" type="button" aria-label="← Anterior" title="Anterior" disabled={index<=0} onClick={onPrevious}><UiIcon name="chevron-left"/></button>
   <button className="library-zoom-control" type="button" aria-label="Reduzir" title="Reduzir" disabled={zoom===1} onClick={resetZoom}><UiIcon name="zoom-out"/></button>
   <button className="library-zoom-control" type="button" aria-label="Ampliar" title="Ampliar" disabled={zoom>=3} onClick={()=>setZoom(v=>v===1?1.8:Math.min(3,v+.6))}><UiIcon name="zoom-in"/></button>
   {hasVideo&&<button type="button" aria-label="Libras" title={showVideo?'Voltar à carta':'Consultar Libras'} aria-pressed={showVideo} aria-expanded={showVideo} onClick={()=>setShowVideo(v=>!v)}><UiIcon name="hand"/></button>}
   <button className="library-arrow" type="button" aria-label="Próxima →" title="Próxima" disabled={index<0||index>=total-1} onClick={onNext}><UiIcon name="chevron-right"/></button>
  </div>
 </dialog>
}
