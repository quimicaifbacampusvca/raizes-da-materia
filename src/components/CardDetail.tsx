import UiIcon from './UiIcon'
import {useEffect,useRef} from 'react'
import LibrasVideo from './LibrasVideo'
import {atomicNumberForCard} from '../game/librasClips'
type Card={id:string;name:string;description:string;art:string}
type Props={card:Card;deckName:string;purpose:string;index:number;total:number;onClose:()=>void;onPrevious:()=>void;onNext:()=>void}
export default function CardDetail({card,deckName,purpose,index,total,onClose,onPrevious,onNext}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 const z=atomicNumberForCard(card.id)
 useEffect(()=>{const dialog=ref.current;if(!dialog)return;const trigger=document.activeElement as HTMLElement|null;dialog.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{if(dialog.open)dialog.close();document.body.style.overflow=old;trigger?.focus({preventScroll:true})}},[])
 return <dialog ref={ref} className="exp-detail library-detail" aria-label={card.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();onPrevious()}if(e.key==='ArrowRight'){e.preventDefault();onNext()}}}>
  <div className="library-detail-head"><span>{deckName}</span><button type="button" className="ui-icon-button" aria-label="Fechar" title="Fechar" autoFocus onClick={onClose}><UiIcon name="x"/></button></div>
  <div className="library-detail-body"><div className="library-detail-art"><img src={card.art} alt={card.description}/></div><div className="library-detail-copy"><small>{card.id}</small><h2>{card.name}</h2><h3>Conteúdo da carta</h3><p>{card.description}</p><h3>Função na partida</h3><p>{purpose}</p>{z!==undefined&&<LibrasVideo key={card.id} z={z} identified={card.id.startsWith('elemento-A')}/>}</div></div>
  <div className="library-detail-nav"><button type="button" disabled={index<=0} onClick={onPrevious}>← Anterior</button><span>{index+1} / {total}</span><button type="button" disabled={index<0||index>=total-1} onClick={onNext}>Próxima →</button></div>
 </dialog>
}
