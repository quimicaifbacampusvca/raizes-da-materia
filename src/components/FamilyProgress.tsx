import {useState} from 'react'
import {playableElements} from '../game/board'
import {Guardian} from './PhysicalBoards'
import UiIcon from './UiIcon'
const families=[1,2,13,14,15,16,17,18]
export type DomainPlayer={seat:number;name:string;symbols:string[]}
export type DomainEvent={kind:'conquest';round:number;actor:number;symbol:string}|{kind:'duel';round:number;actor:number;defender:number;symbol:string;attack:number;defense:number;won:boolean}
export function familyStats(player:DomainPlayer){
 const owned=new Set(player.symbols)
 return families.map(group=>{const members=playableElements.filter(e=>e.group===group);const won=members.filter(e=>owned.has(e.symbol)).length;return {group,members,won,remaining:members.length-won}})
}
type ProgressProps={players:DomainPlayer[];activeSeat?:number|null;events?:readonly DomainEvent[];round?:number;fast?:boolean}
export default function FamilyProgress(props:ProgressProps){
 // The local engine supplies structured events. Until the online engine does
 // likewise, retain its existing validated view rather than claim an empty log.
 return props.events===undefined?<OnlineFamilyProgress players={props.players} activeSeat={props.activeSeat}/>:<LocalFamilyProgress {...props}/>
}
function LocalFamilyProgress({players,activeSeat,events=[],round,fast=false}:ProgressProps){
 const [selection,setSelection]=useState<number|null>(null),[tab,setTab]=useState<'families'|'history'>('families')
 const selected=players.find(p=>p.seat===(selection??activeSeat))??players[0]
 if(!selected)return null
 const groups=familyStats(selected)
 const occupied=new Set(players.filter(p=>p.seat!==selected.seat).flatMap(p=>p.symbols))
 const started=groups.filter(g=>g.won>0)
 const remaining=(g:typeof groups[number])=>Math.max(0,(fast?Math.min(3,g.members.length):g.members.length)-g.won)
 const closest=started.length?Math.min(...started.map(remaining)):null
 const goal=closest===null?'Nenhuma família iniciada':closest===0?'Meta atingida':closest===1?'Falta 1 elemento na melhor família':'Faltam '+closest+' elementos na melhor família'
 return <section className="family-progress expedition-progress" aria-label="Conquistas por família">
 <div className="expedition-progress-meta">{round!==undefined&&<span>Rodada {round}</span>}{fast&&<span>Modo de teste</span>}<strong>{players.reduce((n,p)=>n+p.symbols.length,0)}/50 domínios</strong></div>
 <nav className="expedition-players" aria-label="Consultar conquistas do jogador">{players.map(p=><button key={p.seat} aria-pressed={selected.seat===p.seat} aria-label={p.name+' · '+p.symbols.length+' domínios'} onClick={()=>setSelection(p.seat)}><Guardian seat={p.seat} size={42}/><span className="expedition-player-name">{p.name}</span><strong>{p.symbols.length}/50</strong>{p.seat===activeSeat&&<span className="expedition-turn-mark" title="Vez atual" aria-label="Vez atual"/>}</button>)}</nav>
 <nav className="expedition-progress-tabs" aria-label="Seções do progresso"><button aria-pressed={tab==='families'} onClick={()=>setTab('families')}><UiIcon name="chart"/>Famílias</button><button aria-pressed={tab==='history'} onClick={()=>setTab('history')}><UiIcon name="book"/>Histórico</button></nav>
 {tab==='families'?<><p className="expedition-goal"><UiIcon name="focus"/>{goal}</p><div className="expedition-families">{groups.map(g=>{
 const target=fast?Math.min(3,g.members.length):g.members.length
 const rivals=g.members.filter(e=>occupied.has(e.symbol)).length
 return <article key={g.group} data-group={g.group} data-nearest={closest!==null&&g.won>0&&remaining(g)===closest} aria-label={'Grupo '+g.group+': '+g.won+' de '+target}><div className="expedition-family-heading"><strong>Grupo {g.group}</strong><span>{g.won}/{target}</span></div><progress value={Math.min(g.won,target)} max={target} aria-label={'Progresso do grupo '+g.group}/>{rivals>0&&<span className="expedition-rivals" title="Domínios de outros guardiões"><UiIcon name="users"/>{rivals} {rivals===1?'rival':'rivais'}</span>}</article>
 })}</div></>:<div className="expedition-history" aria-label="Histórico de domínios">{events.length===0?<p className="expedition-empty">Nenhuma conquista ou duelo registrado.</p>:<ol>{[...events].reverse().map((e,i)=><li key={i}><span className="expedition-event-icon"><UiIcon name={e.kind==='conquest'?'check':e.won?'flip':'focus'}/></span><div><strong>{e.symbol} · {e.kind==='conquest'?'Conquista':e.won?'Transferência':e.attack===e.defense?'Empate':'Defesa'}</strong><p>{e.kind==='conquest'?players[e.actor]?.name??'Guardião':e.won?(players[e.defender]?.name??'Guardião')+' → '+(players[e.actor]?.name??'Guardião'):(players[e.defender]?.name??'Guardião')+' manteve o domínio'}</p>{e.kind==='duel'&&<small>{players[e.actor]?.name} {e.attack} × {e.defense} {players[e.defender]?.name}</small>}</div><small>R{e.round}</small></li>)}</ol>}</div>}
 </section>
}

function OnlineFamilyProgress({players,activeSeat}:{players:DomainPlayer[];activeSeat?:number|null}){
 const [selection,setSelection]=useState<number|null>(null)
 const selected=players.find(p=>p.seat===(selection??activeSeat))??players[0]
 if(!selected)return null
 const owned=new Set(selected.symbols)
 const occupied=new Set(players.filter(p=>p.seat!==selected.seat).flatMap(p=>p.symbols))
 const groups=families.map(group=>{const members=playableElements.filter(e=>e.group===group);return {group,members,won:members.filter(e=>owned.has(e.symbol)).length}})
 return <section className="family-progress" aria-label="Conquistas por família">
 <header><div><span>Atlas · Domínios da partida</span><h2>Conquistas por família</h2></div><strong>{owned.size}/50</strong></header>
 <nav aria-label="Consultar conquistas do jogador">{players.map(p=><button key={p.seat} aria-pressed={selected.seat===p.seat} onClick={()=>setSelection(p.seat)}><Guardian seat={p.seat} size={30}/><span>{p.name}</span></button>)}</nav>
 <div className="family-legend"><span>Guardião selecionado</span><span>Outro guardião</span><span>Disponível</span></div>
 <div className="family-grid">{groups.map(({group,members,won})=><article key={group} aria-label={'Grupo '+group+': '+won+' de '+members.length}><div className="family-row"><strong>Grupo {group}</strong><span>{won}/{members.length}</span></div><progress value={won} max={members.length} aria-label={'Progresso do grupo '+group}/><div className="family-elements">{members.map(e=><span key={e.symbol} data-state={owned.has(e.symbol)?'owned':occupied.has(e.symbol)?'occupied':'free'} title={e.name+' · '+(owned.has(e.symbol)?'Conquistado por '+selected.name:occupied.has(e.symbol)?'Conquistado por outro guardião':'Disponível')}>{(owned.has(e.symbol)||occupied.has(e.symbol))&&<Guardian seat={players.find(p=>p.symbols.includes(e.symbol))!.seat} size={22}/>}<b>{e.symbol}</b></span>)}</div></article>)}</div>
 <p>Vence quem completar uma família ao encerrar o turno. Os domínios pertencem apenas à partida atual.</p>
 </section>
}

