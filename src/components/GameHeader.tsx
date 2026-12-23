import {useRef,useState,type ReactNode,type Ref} from 'react'
import {Guardian} from './PhysicalBoards'
import {useGuardianNames} from './GuardianContext'
import {AccessibilityButton} from './Accessibility'
import UiIcon from './UiIcon'
import './gameHeaderUnified.css'

type Props={className?:string;title:string;heading?:boolean;guardian:number;profileName:string;onProfile:()=>void;onBack?:()=>void;onMenu:()=>void;menuRef?:Ref<HTMLButtonElement>;menuOpen?:boolean;menuControls?:string;headerRef?:Ref<HTMLElement>;roomCode?:string;roomCodeCompact?:boolean;onCopyRoom?:()=>void;inviteOpen?:boolean;inviteControls?:string}
function Glyph({kind}:{kind:'back'|'menu'|'copy'|'invite'}){return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='back'?<path d="M19 12H5m7-7-7 7 7 7"/>:kind==='menu'?<path d="M4 6h16M4 12h16M4 18h16"/>:kind==='invite'?<><path d="M10 13a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7"/><path d="M14 11a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7"/></>:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></>}</svg>}
export default function GameHeader({className='',title,heading=false,guardian,profileName,onProfile,onBack,onMenu,menuRef,menuOpen,menuControls,headerRef,roomCode,roomCodeCompact,onCopyRoom,inviteOpen,inviteControls}:Props){
 const seat=guardian>=1&&guardian<=4?guardian:1
 return <header ref={headerRef} className={'game-header game-header-unified '+className} aria-label="Barra superior do jogo">
  <div className="gh-left">{onBack&&<button type="button" className="gh-control" aria-label="Voltar" title="Voltar" onClick={onBack}><Glyph kind="back"/></button>}</div>
  <div className="gh-center">{heading?<h1 className="gh-title" title={title}>{title}</h1>:<span className="gh-title" title={title}>{title}</span>}<button type="button" className="gh-control gh-profile" aria-label="Abrir perfil" title={profileName} onClick={onProfile}><Guardian seat={seat} size={34}/></button></div>
  <div className="gh-right">{roomCode&&onCopyRoom&&<button type="button" className="gh-control gh-room" data-compact={roomCodeCompact||undefined} aria-label="Convite da sala" title="Consultar convite da sala" aria-haspopup="dialog" aria-expanded={inviteOpen} aria-controls={inviteControls} onClick={onCopyRoom}><span>{roomCode}</span><Glyph kind="invite"/></button>}<button type="button" ref={menuRef} className="gh-control gh-menu" aria-label="Menu" title="Menu" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls={menuControls} onClick={onMenu}><Glyph kind="menu"/></button></div>
 </header>
}
type MatchProps=Omit<Props,'onProfile'|'onMenu'|'menuRef'|'menuOpen'|'menuControls'>&{status:string;onExit?:()=>void;settings?:ReactNode}
export function MatchHeader({status,onExit,settings,...props}:MatchProps){
 const guardians=useGuardianNames()
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null)
 const [view,setView]=useState<'menu'|'profile'|'invite'>('menu'),[opened,setOpened]=useState(false)
 const codeRef=useRef<HTMLElement>(null)
 const [copyStatus,setCopyStatus]=useState('')
 async function copyCode(){
  if(!props.roomCode)return
  try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard indisponível');await navigator.clipboard.writeText(props.roomCode);setCopyStatus('Código copiado.')}catch{const selection=window.getSelection();if(codeRef.current&&selection){const range=document.createRange();range.selectNodeContents(codeRef.current);selection.removeAllRanges();selection.addRange(range)}setCopyStatus('Selecione e copie o código.')}
 }
 function open(next:'menu'|'profile'|'invite'){trigger.current=document.activeElement as HTMLElement;setCopyStatus('');setView(next);dialog.current?.showModal();setOpened(true)}
 function close(){dialog.current?.close()}
 const seat=props.guardian>=1&&props.guardian<=4?props.guardian:1
 return <><GameHeader {...props} heading onProfile={()=>open('profile')} onMenu={()=>open('menu')} menuOpen={opened&&view==='menu'} menuControls="gh-match-dialog" onCopyRoom={props.roomCode&&props.onCopyRoom?()=>open('invite'):undefined} inviteOpen={opened&&view==='invite'} inviteControls="gh-match-dialog"/>
 <dialog ref={dialog} id="gh-match-dialog" className={"gh-match-dialog"+(view==='menu'?' game-menu-panel':'')} aria-labelledby="gh-match-dialog-title" onClose={()=>{setOpened(false);trigger.current?.focus({preventScroll:true})}} onClick={e=>{if(e.target===e.currentTarget){const b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}}>
 <div className="gh-dialog-head game-menu-heading"><h2 id="gh-match-dialog-title">{view==='menu'?'Menu da partida':view==='invite'?'Convite da sala':'Perfil do guardião'}</h2><button type="button" aria-label="Fechar menu" onClick={close}><UiIcon name="x"/></button></div>
 {view==='invite'?<div className="gh-dialog-body gh-invite-detail"><span>Código da sala</span><code ref={codeRef} className="gh-invite-code">{props.roomCode}</code><button type="button" onClick={()=>void copyCode()}><Glyph kind="copy"/> Copiar código</button><button type="button" onClick={()=>{props.onCopyRoom?.();close()}}><Glyph kind="invite"/> Copiar link de convite</button><p role="status" aria-live="polite">{copyStatus}</p></div>:view==='profile'?<div className="gh-profile-detail"><Guardian seat={seat} size={72}/><strong>{props.profileName}</strong><span>{guardians[seat-1]}</span><small>{status}</small></div>:<div className="gh-dialog-body game-menu-match-body"><p className="game-menu-status">{status}</p><section className="game-menu-section" aria-label="Preferências"><h3>Preferências</h3>{settings&&<div className="game-menu-setting"><h4>Configurações</h4>{settings}</div>}<AccessibilityButton/></section>{onExit&&<button className="game-menu-exit" type="button" onClick={()=>{close();onExit()}}>Sair da sala</button>}</div>}
 </dialog></>
}
