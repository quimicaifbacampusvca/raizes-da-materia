import Arena from './Arena'
import UiIcon from './UiIcon'
import {Guardian,PhysicalTree} from './PhysicalBoards'
import {pilotBoard,type BoardDefinition} from '../game/boardDefinitions'
import {guardiansFor} from './GuardianContext'
import './onlineEntryDesktop.css'

type Entry='create'|'join'
type Props={
 definition?:BoardDefinition;joinDefinition?:BoardDefinition;inviteMessage:string;showGuardians:boolean;occupied:readonly number[];guardianLocked:boolean;entry:Entry;onEntry:(entry:Entry)=>void;title:string;onTitle:(value:string)=>void;
 code:string;onCode:(value:string)=>void;name:string;onName:(value:string)=>void;
 guardian:number;onGuardian:(value:number)=>void;preview3D:boolean;onPreview3D:(value:boolean)=>void;
 onChooseExpedition:()=>void;onCreate:()=>void;onJoin:()=>void;createDisabled:boolean;joinDisabled:boolean;busy:boolean;
}

// Pure presentation: OnlineRoom retains authentication, draft state and RPCs.
export default function OnlineEntryDesktop({definition=pilotBoard,joinDefinition,inviteMessage,showGuardians,occupied,guardianLocked,entry,onEntry,title,onTitle,code,onCode,name,onName,guardian,onGuardian,preview3D,onPreview3D,onChooseExpedition,onCreate,onJoin,createDisabled,joinDisabled,busy}:Props){
 return <section className="online-entry-desktop" aria-label="Preparação da partida">
  <div className="prep-entry-grid" data-entry={entry} data-entry-layout="wide">
   <nav className="entry-mode" aria-label="Acesso à sala">
    <button type="button" aria-pressed={entry==='create'} disabled={busy} onClick={()=>onEntry('create')}>Criar sala</button>
    <button type="button" aria-pressed={entry==='join'} disabled={busy} onClick={()=>onEntry('join')}>Entrar por convite</button>
   </nav>
   {entry==='create'?<div className="oed-layout oed-create" data-form="create">
    <section className="oed-panel oed-preview" aria-label="Expedição selecionada">
     <header className="oed-preview-header"><div><span className="prep-kicker">Expedição selecionada</span><h2>{definition.name}</h2></div><nav className="oed-map-controls" aria-label="Visualização da mesa"><button type="button" className="match-icon-control" aria-label="Mapa plano" title="Mapa plano" aria-pressed={!preview3D} onClick={()=>onPreview3D(false)}><UiIcon name="map"/></button><button type="button" className="match-icon-control" aria-label="Mesa 3D" title="Mesa 3D" aria-pressed={preview3D} onClick={()=>onPreview3D(true)}><UiIcon name="orbit"/></button></nav></header>
     <div className="oed-map" data-perspective={preview3D?'3d':'2d'}>{preview3D?<Arena key={definition.id} definition={definition} pawns={[]} targets={[]} onMove={()=>{}} busy={false} gestureOnly hideDecks/>:<PhysicalTree key={definition.id} definition={definition} pawns={[]} targets={[]} onMove={()=>{}} busy={false} focusedNodeId={definition.start}/>}</div>
     <small>{definition.houses.length} casas · Prévia do percurso</small>
    </section>
    <section className="oed-panel oed-config" aria-label="Criar partida">
     <span className="prep-kicker">Mestre</span><h2>Criar partida</h2>
     <p>Você conduz a expedição e valida os encontros.</p>
     <div className="oed-expedition"><div><span>Expedição</span><strong>{definition.name}</strong></div><button type="button" disabled={busy} className="oed-secondary" onClick={onChooseExpedition}><UiIcon name="map"/> Alterar expedição</button></div>
     <label className="prep-field" htmlFor="room-name">Nome da sala<input id="room-name" value={title} maxLength={72} onChange={e=>onTitle(e.target.value)}/></label>
     <div className="oed-participants"><span>Participantes · até 4 guardiões</span><div aria-hidden="true">{[1,2,3,4].map(i=><span key={i}><UiIcon name="users"/></span>)}</div><small>Os participantes escolhem seus personagens ao entrar.</small></div>
     <button type="button" className="oed-primary" disabled={createDisabled} onClick={onCreate}>Criar sala multiplayer</button>
    </section>
   </div>:<div className="oed-layout oed-join" data-form="join">
    <section className="oed-panel oed-config" aria-label="Acesso à partida">
     <span className="prep-kicker">Guardião</span><h2>Entrar na partida</h2><p>Utilize o convite recebido do mestre. A expedição e os guardiões serão confirmados pelo código.</p>
     <label className="prep-field" htmlFor="invite-code">Código da sala<input id="invite-code" value={code} disabled={busy} maxLength={12} autoCapitalize="characters" autoComplete="off" onChange={e=>onCode(e.target.value.toUpperCase())}/></label>
     <label className="prep-field" htmlFor="nickname">Apelido<input id="nickname" value={name} maxLength={32} onChange={e=>onName(e.target.value)}/></label>
     <button type="button" className="oed-primary" disabled={joinDisabled} onClick={onJoin}>Entrar na sala</button>
    </section>
    <section className="oed-panel oed-guardians" aria-label="Seu guardião">
     <h2>{joinDefinition?.name??'Seu guardião'}</h2><p role="status">{inviteMessage}</p>
     {showGuardians&&joinDefinition&&<div className="oed-guardian-grid" role="group" aria-label="Seu personagem">{guardiansFor(joinDefinition.id).map(({name:label},i)=><button key={label} type="button" aria-pressed={guardian===i+1} disabled={busy||guardianLocked||occupied.includes(i+1)} onClick={()=>onGuardian(i+1)}><Guardian seat={i+1} size={112}/><strong>{label.split(' · ')[0]}</strong><small>{occupied.includes(i+1)?'Ocupado':label.split(' · ')[1]}</small></button>)}</div>}
    </section>
   </div>}
  </div>
 </section>
}
