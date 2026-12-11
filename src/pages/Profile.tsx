import {Guardian,GuardianPicker,guardians} from '../components/PhysicalBoards'
import UiIcon from '../components/UiIcon'
import {expeditions} from '../game/expeditions'
import tree from '../assets/yggdrasil-v2.png'
import './profile.css'

type Props={nickname:string;guardian:number;onNameChange:(value:string)=>void;onGuardianChange:(seat:number)=>void;onExpeditions:()=>void}

function ProfileIdentity({nickname,guardian,onNameChange}:Pick<Props,'nickname'|'guardian'|'onNameChange'>){
 return <section className="profile-pane profile-identity" aria-labelledby="profile-identity-title">
  <h2 id="profile-identity-title">Identidade</h2>
  <figure className="profile-portrait"><Guardian seat={guardian} size={280}/><figcaption><strong>{nickname||'Explorador'}</strong><span>{guardians[guardian-1]}</span></figcaption></figure>
  <div className="profile-name-field"><label htmlFor="profile-name">Nome de exibição</label><input id="profile-name" maxLength={32} autoComplete="off" value={nickname} onChange={e=>onNameChange(e.target.value)} aria-describedby="profile-local-note"/></div>
  <p id="profile-local-note" className="profile-note">Identidade salva neste aparelho.</p>
 </section>
}

function ProfileGuardians({guardian,onGuardianChange}:Pick<Props,'guardian'|'onGuardianChange'>){
 // Only the homologated expedition has selectable guardians. Future maps must
 // supply a real guardian catalog and selection model before appearing here.
 return <section className="profile-pane profile-guardians" aria-labelledby="profile-guardians-title">
  <h2 id="profile-guardians-title">Meus guardiões</h2>
  <GuardianPicker value={guardian} label="Guardião preferido" onChange={onGuardianChange} gallery/>
  <p className="profile-note">Yggdrasil · expedição disponível</p>
 </section>
}

function ProfileExpeditions({onExpeditions}:Pick<Props,'onExpeditions'>){
 const available=expeditions.filter(e=>e.available),pending=expeditions.filter(e=>!e.available).length
 return <section className="profile-pane profile-expeditions" aria-labelledby="profile-expeditions-title">
  <h2 id="profile-expeditions-title"><UiIcon name="map"/>Minhas expedições</h2>
  <ul className="profile-expedition-list" aria-label="Expedições disponíveis">{available.map(e=><li key={e.id}>{e.id==='yggdrasil'?<img src={tree} alt="" loading="eager"/>:<UiIcon name="map"/>}<div><strong>{e.name}</strong><span>{e.collection} · Disponível</span></div></li>)}</ul>
  {pending>0&&<p className="profile-note">{pending} outras {pending===1?'expedição em desenvolvimento':'expedições em desenvolvimento'}</p>}
  <button className="profile-catalog-link" type="button" onClick={onExpeditions}>Consultar catálogo <UiIcon name="chevron-right"/></button>
 </section>
}

function ProfileTrajectory(){
 // No permanent match/learning records exist for this local profile yet.
 // Keep this compact section independent so real data can replace the empty state.
 return <section className="profile-pane profile-trajectory" aria-labelledby="profile-trajectory-title">
  <h2 id="profile-trajectory-title"><UiIcon name="chart"/>Minha trajetória</h2>
  <dl className="profile-metrics">{['Partidas','Vitórias','Identificações'].map(label=><div key={label}><dt>{label}</dt><dd aria-label="Não registrado">—</dd></div>)}</dl>
  <p className="profile-note">Histórico pessoal ainda não registrado.</p>
 </section>
}

export default function Profile({nickname,guardian,onNameChange,onGuardianChange,onExpeditions}:Props){
 return <section className="reference-page profile-workspace profile-dashboard" aria-label="Perfil do explorador">
  <ProfileIdentity nickname={nickname} guardian={guardian} onNameChange={onNameChange}/>
  <ProfileGuardians guardian={guardian} onGuardianChange={onGuardianChange}/>
  <ProfileExpeditions onExpeditions={onExpeditions}/>
  <ProfileTrajectory/>
 </section>
}
