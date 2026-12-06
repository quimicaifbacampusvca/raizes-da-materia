import {useEffect,useRef,useState} from 'react'
import {MatchModal} from './MatchLayers'
import {Guardian} from './PhysicalBoards'
import {encounterPair} from '../game/encounterCatalog'
import {DomainDie,diceDuration} from './DiceTray'
import type {DomainPlayer} from './FamilyProgress'
import {atoms} from '../game/localAtoms'
import {houses} from '../game/yggdrasilV2'
import mapArt from '../assets/yggdrasil-v2.png'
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
export function VictoryDialog({player,group,onClose}:{player:DomainPlayer;group:number;onClose:()=>void}){const members=atoms.filter(a=>a.group===group);return <MatchModal title="Expedição concluída" className="domain-modal" onClose={onClose}><div className="domain-content domain-victory"><Guardian seat={player.seat} size={92}/><h3>{player.name} venceu!</h3><p>Grupo {group} · {members.filter(a=>player.symbols.includes(a.symbol)).length}/{members.length} domínios</p><div className="domain-elements">{members.map(a=><div key={a.z}>{player.symbols.includes(a.symbol)&&<Guardian seat={player.seat} size={38}/>}<b>{a.symbol}</b></div>)}</div><button onClick={onClose}>Consultar resultado da expedição</button></div></MatchModal>}
