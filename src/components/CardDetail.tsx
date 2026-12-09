import UiIcon from './UiIcon'
import {useEffect,useRef,useState} from 'react'
import LibrasVideo from './LibrasVideo'
import {atomicNumberForCard} from '../game/librasClips'
type Card={id:string;name:string;description:string;art:string}
type Props={card:Card;deckName:string;purpose:string;index:number;total:number;onClose:()=>void;onPrevious:()=>void;onNext:()=>void}
export default function CardDetail({card,deckName,purpose,index,total,onClose,onPrevious,onNext}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 const [panel,setPanel]=useState<'info'|'libras'|null>(null),[zoom,setZoom]=useState(1)
 const z=atomicNumberForCard(card.id)
 useEffect(()=>{const dialog=ref.current;if(!dialog)return;const trigger=document.activeElement as HTMLElement|null;dialog.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{if(dialog.open)dialog.close();document.body.style.overflow=old;trigger?.focus({preventScroll:true})}},[])
 useEffect(()=>{setZoom(1);setPanel(null)},[card.id])
 return <dialog ref={ref} className="exp-detail library-detail library-viewer" aria-label={card.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}} onKeyDown={e=>{if((e.target as HTMLElement).closest('select,input,video'))return;if(e.key==='ArrowLeft'){e.preventDefault();onPrevious()}if(e.key==='ArrowRight'){e.preventDefault();onNext()}}}>
  <div className="library-detail-head"><h2>{card.name}</h2><span className="library-viewer-count">{index+1} / {total}</span><button type="button" className="ui-icon-button" aria-label="Fechar" title="Fechar" autoFocus onClick={onClose}><UiIcon name="x"/></button></div>
  <div className="library-viewer-stage" data-panel={panel??'none'}>
   <div className="library-viewer-artwork"><span className="library-side-arrow"><button className="library-arrow" type="button" aria-label="← Anterior" title="Anterior" disabled={index<=0} onClick={onPrevious}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 5-7 7 7 7"/></svg></button></span>
    <div className="library-art-scroll" data-zoom={zoom>1} tabIndex={zoom>1?0:undefined} style={zoom>1?{'--art-zoom':zoom} as import('react').CSSProperties:undefined}><img src={card.art} alt={card.description} decoding="async"/></div>
    <span className="library-side-arrow"><button className="library-arrow" type="button" aria-label="Próxima →" title="Próxima" disabled={index<0||index>=total-1} onClick={onNext}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 5 7 7-7 7"/></svg></button></span></div>
   {panel==='info'&&<section className="library-viewer-panel" aria-label="Informações da carta"><h3>{deckName}</h3><p>{card.description}</p><p>{purpose}</p></section>}
   {panel==='libras'&&z!==undefined&&<section className="library-viewer-panel" aria-label="Vídeo da carta"><LibrasVideo key={card.id} z={z} identified compact initiallyOpen/></section>}
  </div>
  <div className="library-detail-nav"><span className="library-compact-arrow"><button className="library-arrow" type="button" aria-label="← Anterior" title="Anterior" disabled={index<=0} onClick={onPrevious}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 5-7 7 7 7"/></svg></button></span><button type="button" aria-pressed={zoom>1} aria-label={zoom>1?'Reduzir':'Ampliar'} title={zoom>1?'Reduzir':'Ampliar'} onClick={()=>setZoom(zoom>1?1:1.8)}><UiIcon name={zoom>1?'minimize':'maximize'}/><span>{zoom>1?'Reduzir':'Ampliar'}</span></button>{zoom>1&&<button type="button" aria-label="Ampliar mais" disabled={zoom>=3} onClick={()=>setZoom(Math.min(3,zoom+.6))}><UiIcon name="plus"/></button>}{z!==undefined&&<button type="button" aria-expanded={panel==='libras'} onClick={()=>setPanel(panel==='libras'?null:'libras')}><UiIcon name="hand"/><span>Libras</span></button>}<button type="button" aria-expanded={panel==='info'} onClick={()=>setPanel(panel==='info'?null:'info')}><UiIcon name="info"/><span>Informações</span></button><span className="library-compact-arrow"><button className="library-arrow" type="button" aria-label="Próxima →" title="Próxima" disabled={index<0||index>=total-1} onClick={onNext}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 5 7 7-7 7"/></svg></button></span></div>
 </dialog>
}
