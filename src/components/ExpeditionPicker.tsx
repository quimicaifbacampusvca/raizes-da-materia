import {useState} from 'react'
import {expeditions} from '../game/expeditions'
import {Guardian} from './PhysicalBoards'
import UiIcon from './UiIcon'
import tree from '../assets/yggdrasil-v2.png'
import './expeditionPicker.css'

export default function ExpeditionPicker({mode,onBack,onContinue,onJoin}:{mode:'local'|'online';onBack:()=>void;onContinue:()=>void;onJoin:()=>void}){
 const [id,setId]=useState('yggdrasil')
 const selected=expeditions.find(x=>x.id===id)??expeditions[0]
 return <section className="expedition-picker" aria-label="Escolha a expedição">
  <header className="ep-heading"><button type="button" className="ep-back" onClick={onBack}>← Voltar</button><div><span className="ep-kicker">{mode==='local'?'Mesa local':'Mesa online · Mestre'}</span><h1>Escolha a expedição</h1></div>{mode==='online'&&<button type="button" className="ep-join" onClick={onJoin}>Entrar por convite</button>}</header>
  <div className="ep-layout">
   <nav className="ep-catalog" aria-label="Coleções de expedições">
    {(['Mitológica','Raízes do Brasil'] as const).map(collection=><section key={collection}><h2>{collection}</h2><div className="ep-options">{expeditions.filter(e=>e.collection===collection).map(e=><button type="button" key={e.id} aria-label={e.name+(e.region?' — '+e.region:'')} aria-pressed={selected.id===e.id} onClick={()=>setId(e.id)}><span className="ep-option-icon"><UiIcon name={e.available?'map':'route'}/></span><span className="ep-option-copy"><strong>{e.name}</strong>{e.region&&<small>{e.region}</small>}</span><small className="ep-status">{e.available?'Disponível':'Em desenvolvimento'}</small></button>)}</div></section>)}
    <section className="ep-upcoming"><h2>História da Química</h2><p>Novos mapas históricos em elaboração.</p></section>
   </nav>
   <article className="ep-detail" aria-label="Detalhes da expedição">
    <div className="ep-detail-head"><span className="ep-kicker">{selected.collection}{selected.region?' · '+selected.region:''}</span><h2>{selected.name}</h2><span className="ep-availability">{selected.available?'Disponível para jogar':'Em desenvolvimento'}</span></div>
    <div className="ep-detail-body">
     <figure className="ep-map">{selected.id==='yggdrasil'?<img src={tree} alt="Tabuleiro oficial de Yggdrasil"/>:<div className="ep-map-pending"><UiIcon name="map"/><span>Arte original no acervo do projeto</span><small>Tabuleiro digital ainda não integrado</small></div>}</figure>
     <div className="ep-copy"><p>{selected.description}</p><h3>{selected.id==='yggdrasil'?'Santuários':'Destinos do mapa'}</h3><ul>{selected.destinations.map(d=><li key={d}>{d}</li>)}</ul><h3>Guardiões da expedição</h3>{selected.available?<div className="ep-guardians">{selected.guardians.map((g,i)=><div key={g}><Guardian seat={i+1} size={48}/><span>{g}</span></div>)}</div>:<p>Os guardiões próprios desta expedição ainda serão definidos. Nenhum guardião de Yggdrasil será utilizado aqui.</p>}</div>
    </div>
    <footer className="ep-actions"><button type="button" disabled={!selected.available} onClick={()=>{if(selected.available&&selected.id==='yggdrasil')onContinue()}}>{selected.available?'Continuar com Yggdrasil':'Expedição em desenvolvimento'}</button>{!selected.available&&<p>Disponível para consulta; partida bloqueada até a validação do tabuleiro e dos guardiões.</p>}</footer>
   </article>
  </div>
 </section>
}
