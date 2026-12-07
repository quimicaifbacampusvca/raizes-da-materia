import UiIcon from './UiIcon'
import {useEffect,useRef,type ReactNode} from 'react'
export function MatchModal({title,children,onClose,className=''}:{title:string;children:ReactNode;onClose:()=>void;className?:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current;if(!el)return;const prev=document.activeElement as HTMLElement|null;el.showModal();return()=>{if(el.open)el.close();if(prev?.isConnected)prev.focus({preventScroll:true})}},[])
 return <dialog ref={ref} className={"arena-match-modal "+className} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}}><header><h2>{title}</h2><button className="ui-icon-button" aria-label="Fechar modal" title="Fechar" onClick={onClose}><UiIcon name="x"/></button></header><div className="arena-modal-body">{children}</div></dialog>
}
export function MatchDrawer({side,title,children,onClose}:{side:'left'|'right';title:string;children:ReactNode;onClose:()=>void}){
 const ref=useRef<HTMLElement>(null)
 useEffect(()=>{const prev=document.activeElement as HTMLElement|null;ref.current?.focus({preventScroll:true});return()=>{if(prev?.isConnected)prev.focus({preventScroll:true})}},[title])
 return <aside ref={ref} tabIndex={-1} className={'arena-match-drawer '+side} aria-label={title} onKeyDown={e=>{if(e.key==='Escape')onClose()}}><header><h2>{title}</h2><button className="ui-icon-button" aria-label="Fechar painel" title="Recolher painel" onClick={onClose}><UiIcon name={side==='left'?'chevron-left':'chevron-right'}/></button></header><div className="arena-drawer-body">{children}</div></aside>
}
