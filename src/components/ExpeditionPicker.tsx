import {useEffect,useRef,useState} from 'react'
import {expeditions,type Expedition} from '../game/expeditions'
import {canPlayLocalMap} from '../game/boardDefinitions'
import {canCreateOnlineMap} from '../game/onlineMap'
import {Guardian} from './PhysicalBoards'
import UiIcon from './UiIcon'
import tree from '../assets/yggdrasil-v2.png'
import './expeditionPicker.css'

const compactQuery='(max-width:800px), (max-width:1100px) and (max-height:550px)'
function ExpeditionDetails({selected,onContinue,mode,modal,onClose}:{selected:Expedition;onContinue:(id:string)=>void;mode:'local'|'online';modal?:boolean;onClose?:()=>void}){
 const playable=mode==='local'?canPlayLocalMap(selected.id):canCreateOnlineMap(selected.id)
 return <>
  <div className="ep-detail-head"><span className="ep-kicker">{selected.collection}{selected.region?' · '+selected.region:''}</span><h2 id={modal?'ep-modal-title':undefined}>{selected.name}</h2>{modal&&<button type="button" className="ep-close" aria-label="Fechar detalhes da expedição" title="Fechar" onClick={onClose}><UiIcon name="x"/></button>}<span className="ep-availability">{selected.available?'Disponível para jogar':playable?'Teste local experimental':'Em desenvolvimento'}</span></div>
  <div className="ep-detail-body">
   <figure className="ep-map">{selected.id==='yggdrasil'?<img src={tree} alt="Tabuleiro oficial de Yggdrasil"/>:selected.art?<img src={import.meta.env.BASE_URL+selected.art} alt={'Tabuleiro oficial de '+selected.name}/>:<div className="ep-map-pending"><UiIcon name="map"/><span>Arte original no acervo do projeto</span><small>Tabuleiro digital ainda não integrado</small></div>}</figure>
   <div className="ep-copy"><section className="ep-info-group"><h3>Sobre a expedição</h3><p>{selected.description}</p></section><section className="ep-info-group ep-guardian-group"><h3>Guardiões da expedição</h3>{selected.guardians.length?<div className="ep-guardians">{selected.guardians.map((g,i)=><div key={g}><Guardian mapId={selected.id} seat={i+1} size={56}/><span>{g}</span></div>)}</div>:<p>Guardiões próprios em desenvolvimento.</p>}</section><section className="ep-info-group"><h3>{selected.id==='yggdrasil'?'Santuários':'Destinos do mapa'}</h3><ul className="ep-destinations">{selected.destinations.map(d=><li key={d}><UiIcon name="map"/><span>{d}</span></li>)}</ul></section></div>
  </div>
  <footer className="ep-actions"><button type="button" disabled={!playable} onClick={()=>{if(playable)onContinue(selected.id)}}>{playable?'Continuar com '+selected.name:'Expedição em desenvolvimento'}</button>{!playable&&!modal&&<p>Disponível para consulta; partida bloqueada até a validação do tabuleiro e dos guardiões.</p>}</footer>
 </>
}

export default function ExpeditionPicker({mode,onContinue,onJoin}:{mode:'local'|'online';onContinue:(id:string)=>void;onJoin:()=>void}){
 const [id,setId]=useState('yggdrasil')
 const [compact,setCompact]=useState(()=>window.matchMedia(compactQuery).matches)
 const [open,setOpen]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement|null>(null)
 const selected=expeditions.find(x=>x.id===id)??expeditions[0]
 useEffect(()=>{const mq=window.matchMedia(compactQuery);const sync=()=>{setCompact(mq.matches);if(!mq.matches)setOpen(false)};sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[])
 useEffect(()=>{const d=dialog.current;if(!compact||!open||!d)return;if(!d.open)d.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;if(d.open)d.close()}},[compact,open])
 function close(){setOpen(false);trigger.current?.focus({preventScroll:true})}
 return <section className="expedition-picker" aria-label="Escolha a expedição" data-compact={compact}>
  <header className="ep-heading"><div><span className="ep-kicker">{mode==='local'?'Mesa local':'Mesa online · Mestre'}</span><h1>Escolha a expedição</h1></div>{mode==='online'&&<button type="button" className="ep-join" onClick={onJoin}>Entrar por convite</button>}</header>
  <div className="ep-layout">
   <nav className="ep-catalog" aria-label="Coleções de expedições">
    {(['Mitológica','Raízes do Brasil'] as const).map(collection=><section key={collection}><h2>{collection}</h2><div className="ep-options">{expeditions.filter(e=>e.collection===collection).map(e=><button type="button" key={e.id} aria-label={e.name+(e.region?' — '+e.region:'')} aria-pressed={compact?undefined:selected.id===e.id} aria-haspopup={compact?'dialog':undefined} onClick={event=>{setId(e.id);if(compact){trigger.current=event.currentTarget;setOpen(true)}}}><span className="ep-option-icon">{e.id==='yggdrasil'?<img src={tree} alt=""/>:e.art?<img src={import.meta.env.BASE_URL+e.art} alt=""/>:<UiIcon name="map"/>}</span><span className="ep-option-copy"><strong>{e.name}</strong>{e.region&&<small>{e.region}</small>}</span><small className="ep-status" data-available={e.available} title={e.available?'Disponível para jogar':'Em desenvolvimento'}>{e.available?'Disponível':mode==='local'&&canPlayLocalMap(e.id)?'Experimental':'Em preparo'}</small>{compact&&<span className="ep-chevron" aria-hidden="true"><UiIcon name="chevron-right"/></span>}</button>)}</div></section>)}
    <section className="ep-upcoming"><h2>História da Química</h2><p>Novas expedições em elaboração.</p></section>
   </nav>
   {!compact&&<article className="ep-detail" aria-label="Detalhes da expedição"><ExpeditionDetails mode={mode} selected={selected} onContinue={onContinue}/></article>}
  </div>
  {compact&&<dialog className="ep-dialog" ref={dialog} aria-labelledby="ep-modal-title" onClose={close} onCancel={e=>{e.preventDefault();close()}}><ExpeditionDetails mode={mode} selected={selected} onContinue={onContinue} modal onClose={close}/></dialog>}
 </section>
}
