import {useState} from 'react'
import {playableElements} from '../game/board'
import {Guardian} from './PhysicalBoards'
const families=[1,2,13,14,15,16,17,18]
export type DomainPlayer={seat:number;name:string;symbols:string[]}
export default function FamilyProgress({players,activeSeat}:{players:DomainPlayer[];activeSeat?:number|null}){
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
