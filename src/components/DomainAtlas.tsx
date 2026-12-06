import {useEffect,useRef,useState} from 'react'
import {MatchModal} from './MatchLayers'
import {Guardian} from './PhysicalBoards'
import {encounterPair} from '../game/encounterCatalog'
import {DomainDie,diceDuration} from './DiceTray'
import FamilyProgress,{type DomainPlayer} from './FamilyProgress'
import {atoms} from '../game/localAtoms'
import {houses} from '../game/yggdrasilV2'
import mapArt from '../assets/yggdrasil-v2.png'
import {domainFamilies} from '../game/sanctuaryRules'
import {elementNameForAtomicNumber} from '../game/librasClips'
import LibrasVideo from './LibrasVideo'
type Choice={label:string;run:()=>void}
export type SanctuaryState={kind:'origin'|'knowledge'|'duel';stage:'family'|'cards'|'target'|'attack'|'defense'|'result'|'summary'|'unavailable';group?:number;attempts?:number;acquired?:number[];target?:number;defender?:number;attack?:number;defense?:number}
const sanctuaryNames={origin:'Origem',knowledge:'Conhecimento',duel:'Transformação'}
export function SanctuaryDialog({title,detail,state,choices,challenger,defender,nodeId,onClose}:{title:string;detail:string;state:SanctuaryState;choices:Choice[];challenger:DomainPlayer;defender?:DomainPlayer;nodeId:number;onClose:()=>void}){
 const [rolling,setRolling]=useState(false),busy=useRef(false),timer=useRef<number|undefined>(undefined)
 useEffect(()=>()=>window.clearTimeout(timer.current),[])
 function invoke(c:Choice){if(busy.current)return;busy.current=true;if(state.stage==='attack'||state.stage==='defense'){setRolling(true);timer.current=window.setTimeout(c.run,diceDuration())}else c.run()}
 const node=houses[nodeId],name=sanctuaryNames[state.kind]
 const actionButtons=<div className="domain-targets">{choices.map(c=><button key={c.label} disabled={rolling} onClick={()=>invoke(c)}>{c.label}</button>)}</div>
 return <MatchModal title={title} className="domain-modal sanctuary-modal" onClose={()=>{if(!busy.current)onClose()}}><div className="domain-content" data-sanctuary={state.kind} data-stage={state.stage}><div className="sanctuary-banner">{node&&<svg viewBox={Math.max(0,node.x-78)+' '+Math.max(0,node.y-66)+' 156 132'} role="img" aria-label={'Arte do Santuário '+name}><image href={mapArt} width="600" height="637"/></svg>}<div><span className="prep-kicker">Santuário · {name}</span><h3>{challenger.name}</h3>{state.group!==undefined&&<p>Grupo {state.group}</p>}{state.attempts!==undefined&&<p>{state.attempts} identificação(ões) nesta visita</p>}</div><Guardian seat={challenger.seat} size={50}/></div><p>{detail}</p>
 {state.stage==='summary'?<><div className="sanctuary-acquired" aria-label="Conquistas da visita">{state.acquired?.length?state.acquired.map(z=>{const a=atoms[z-1],card=encounterPair(a).a;return <figure key={z}>{card&&<img src={import.meta.env.BASE_URL+card.art} alt={'Carta A · '+a.symbol}/>}<figcaption>{a.symbol} · domínio registrado</figcaption></figure>}):<p>Nenhum novo domínio nesta visita.</p>}</div>{actionButtons}</>:state.stage==='family'?<div className="sanctuary-families">{choices.map(c=><button key={c.label} onClick={()=>invoke(c)}>{c.label}</button>)}</div>:state.stage==='unavailable'?actionButtons:state.stage==='cards'?<div className="knowledge-cards" role="group" aria-label="Cartas ocultas">{choices.map((c,i)=><button key={i} onClick={()=>invoke(c)}><img src={import.meta.env.BASE_URL+'cartas/elementosB-back.webp'} alt=""/><strong>{c.label}</strong></button>)}</div>:state.stage==='target'?actionButtons:<>
 <div className="domain-duel">{[challenger,defender].map((p,i)=><section key={i}><Guardian seat={p?.seat??1} size={60}/><strong>{p?.name}</strong><span>{i?'Defensor':'Desafiante'}</span><DomainDie value={(i?state.defense:state.attack)??null} pending={rolling&&(i?state.stage==='defense':state.stage==='attack')}/></section>)}</div>
 <p>Elemento: {state.target?atoms[state.target-1].symbol:''} · Empate favorece o defensor.</p><div className="domain-targets">{choices.map(c=><button key={c.label} disabled={rolling} onClick={()=>invoke(c)}>{c.label}</button>)}</div></>}
 </div></MatchModal>
}
export function AtlasInspector({selected,setSelected,players,activeSeat,protection,history,onClose}:{selected:number;setSelected:(z:number)=>void;players:DomainPlayer[];activeSeat:number;protection:string[];history:string[];onClose:()=>void}){
 const [group,setGroup]=useState('all'),[filter,setFilter]=useState('all'),[tab,setTab]=useState('elements')
 const a=atoms[selected-1],owner=players.find(p=>p.symbols.includes(a.symbol)),eligible=(x:typeof a)=>domainFamilies.some(g=>g===x.group)
 const reference=encounterPair(a).a
 const marks=players.flatMap(p=>p.symbols.map(symbol=>({symbol,seat:p.seat})))
 const visible=atoms.filter(x=>(group==='all'||x.group===Number(group))&&(filter==='all'||filter==='free'&&eligible(x)&&!marks.some(m=>m.symbol===x.symbol)||filter==='mine'&&marks.some(m=>m.symbol===x.symbol&&m.seat===activeSeat)||filter==='rival'&&marks.some(m=>m.symbol===x.symbol&&m.seat!==activeSeat)))
 return <MatchModal title="Atlas de Domínios" className="domain-modal" onClose={onClose}><div className="domain-content"><div className="domain-summary"><strong>{marks.length}/50 conquistados</strong><span>{50-marks.length} livres</span></div><nav className="domain-tabs" aria-label="Seções do Atlas">{[['elements','Elementos'],['progress','Famílias'],['history','Histórico']].map(([id,name])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{name}</button>)}</nav>
 {tab==='progress'?<FamilyProgress players={players} activeSeat={activeSeat}/>:tab==='history'?<ol className="domain-history">{history.filter(x=>/conquistou|Duelo /.test(x)).slice().reverse().map((h,i)=><li key={i}>{h}</li>)}{!history.some(x=>/conquistou|Duelo /.test(x))&&<li>Nenhuma conquista registrada.</li>}</ol>:<>
 <div className="domain-filters"><label>Família <select aria-label="Família" value={group} onChange={e=>setGroup(e.target.value)}><option value="all">Todos os elementos</option>{domainFamilies.map(g=><option key={g} value={g}>Grupo {g}</option>)}</select></label><label>Domínio <select aria-label="Domínio" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos</option><option value="free">Livres</option><option value="mine">Meus domínios</option><option value="rival">Rivais</option></select></label></div>
 <div className="domain-elements" role="group" aria-label="Elementos filtrados">{visible.map(x=>{const p=players.find(p=>p.symbols.includes(x.symbol));return <button key={x.z} aria-pressed={selected===x.z} onClick={()=>setSelected(x.z)} data-owner={p?.seat}><small>{x.z}</small>{p&&<Guardian seat={p.seat} size={34}/>}<b>{x.symbol}</b><span>{p?'Conquistado':eligible(x)?'Livre':'Referência'}</span></button>})}</div>{!visible.length&&<p>Nenhum elemento corresponde aos filtros.</p>}
 <section className="domain-detail" aria-label="Elemento selecionado"><h3>{a.symbol} · {elementNameForAtomicNumber(a.z)}</h3><p>Número atômico {a.z} · Período {a.period} · {a.group?'Grupo '+a.group:'Bloco f'}</p><p>{owner?'Domínio de '+owner.name:eligible(a)?'Disponível':'Elemento de referência'}{protection.includes(a.symbol)?' · Protegido até a próxima rodada':''}</p>{reference&&<details className="domain-reference"><summary>Consultar carta A</summary><img src={import.meta.env.BASE_URL+reference.art} alt={'Carta A · '+reference.name}/></details>}<LibrasVideo key={a.z} z={a.z} identified/></section></>}
 </div></MatchModal>
}
export function VictoryDialog({player,group,onClose}:{player:DomainPlayer;group:number;onClose:()=>void}){const members=atoms.filter(a=>a.group===group);return <MatchModal title="Expedição concluída" className="domain-modal" onClose={onClose}><div className="domain-content domain-victory"><Guardian seat={player.seat} size={92}/><h3>{player.name} venceu!</h3><p>Grupo {group} · {members.filter(a=>player.symbols.includes(a.symbol)).length}/{members.length} domínios</p><div className="domain-elements">{members.map(a=><div key={a.z}>{player.symbols.includes(a.symbol)&&<Guardian seat={player.seat} size={38}/>}<b>{a.symbol}</b></div>)}</div><button onClick={onClose}>Consultar resultado da expedição</button></div></MatchModal>}
