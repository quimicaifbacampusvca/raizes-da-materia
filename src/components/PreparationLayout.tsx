import {useId,useRef} from 'react'
import {expeditions} from '../game/expeditions'
import {canPlayLocalMap} from '../game/boardDefinitions'
import {GuardianPicker} from './PhysicalBoards'
import {useGuardianNames} from './GuardianContext'

// This is an explicit runtime capability gate, not just a catalog/art flag.
// Both engines currently implement only Yggdrasil. Future maps need a matching
// graph, guardian set, rules and online room contract before becoming selectable.
const supportedPreparationMaps=new Set(['yggdrasil'])
export function PreparationIntro({mode}:{mode:'local'|'online'}){
 return <section className="prep-intro"><span className="prep-kicker">Preparação · {mode==='local'?'Mesa local':'Mesa online'}</span><h2>Reúna os guardiões</h2><p>{mode==='local'?'Configure os jogadores e escolha a expedição.':'Crie uma sala ou entre com o convite do mestre.'}</p><ol className="prep-steps"><li aria-current="step">{mode==='local'?'1. Participantes':'1. Criar ou entrar'}</li><li>{mode==='local'?'2. Guardiões':'2. Sala de espera'}</li><li>3. Exploração</li></ol></section>
}
export function PreparationPreviewHeader({open,controls,onToggle,locked=false,mapId='yggdrasil',onMapChange,localPreview=false}:{mapId?:string;onMapChange?:(id:string)=>void;localPreview?:boolean;open:boolean;controls:string;onToggle:()=>void;locked?:boolean}){
 const id=useId()
 const catalog=expeditions.filter(e=>localPreview?canPlayLocalMap(e.id):e.available&&supportedPreparationMaps.has(e.id))
 // The current map is fixed by the active engine until another one is integrated.
 return <><div className="prep-map-choice"><label htmlFor={id}>Expedição</label><select id={id} value={mapId} disabled={locked} onChange={e=>{if(localPreview&&canPlayLocalMap(e.target.value))onMapChange?.(e.target.value)}} aria-describedby={locked?id+'-note':undefined}>{(['Mitológica','Raízes do Brasil'] as const).map(collection=><optgroup key={collection} label={collection}>{expeditions.filter(e=>e.collection===collection).map(e=><option key={e.id} value={e.id} disabled={!catalog.some(map=>map.id===e.id)}>{e.name}{e.region?' · '+e.region:''}{!catalog.some(map=>map.id===e.id)?' — Em desenvolvimento':e.id!=='yggdrasil'?' — Experimental':''}</option>)}</optgroup>)}<optgroup label="História da Química"><option disabled value="quimica-pendente">Expedições em desenvolvimento</option></optgroup></select>{locked&&<small id={id+'-note'}>O mestre define a expedição da sala.</small>}</div><div className="prep-preview-heading"><h2>Prévia do tabuleiro</h2><button type="button" className="prep-preview-toggle" aria-expanded={open} aria-controls={controls} onClick={onToggle}>{open?'Recolher prévia':'Ver prévia do tabuleiro'}</button></div></>
}
export function CompactGuardianPicker({value,onChange,label}:{value:number;onChange:(v:number)=>void;label:string}){
 const guardians=useGuardianNames()
 const details=useRef<HTMLDetailsElement>(null),summary=useRef<HTMLElement>(null)
 return <details ref={details} className="prep-guardian-choice" name="prep-guardians"><summary ref={summary} aria-label={label}><span>{value>0?guardians[value-1]:'Escolher guardião'}</span><span className="prep-guardian-edit" aria-hidden="true">Alterar</span></summary><GuardianPicker value={value} label={label} onChange={v=>{onChange(v);if(details.current)details.current.open=false;summary.current?.focus({preventScroll:true})}}/></details>
}
