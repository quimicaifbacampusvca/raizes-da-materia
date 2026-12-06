import UiIcon from './UiIcon'
import {useEffect,useRef,useState} from 'react'
import {MatchModal} from './MatchLayers'
import {cardArt,type Card} from '../game/effectCards'
import {encounterPair} from '../game/encounterCatalog'
import type {Atom} from '../game/localAtoms'
import type {Kind} from '../game/yggdrasilV2'
import './encounterChamber.css'
import LibrasVideo from './LibrasVideo'

type Screen={title:string;detail:string;choices:{label:string;run:()=>void}[];back?:Kind;card?:Card;atom?:Atom;investigating?:boolean;silent?:boolean;revealed?:boolean}
type Deck='elementosA'|'elementosB'|'C'|'D'|'A'
const names:Record<Deck,string>={elementosA:'A · Conquista',elementosB:'B · Investigação',C:'Cotidiano',D:'Desafio',A:'Acontecimento'}
const purposes:Record<Deck,string>={elementosA:'Referência do mestre · confira o elemento antes de validar a conquista.',elementosB:'Identificação · interprete a datilologia e as pistas.',C:'Resposta correta: avance uma casa.',D:'Resposta correta: avance duas casas.',A:'Execute a instrução da carta; algumas ficam em reserva.'}
const actionPresentation=(label:string):{icon:'flip'|'eye'|'check'|'x'|'archive'|'actions';text:string}=>{
 const lower=label.toLocaleLowerCase('pt-BR')
 if(lower==='virar carta')return {icon:'flip',text:'Virar'}
 if(lower==='mestre: revelar resposta')return {icon:'eye',text:'Revelar'}
 if(lower==='acertou'||lower==='mestre: acertou')return {icon:'check',text:'Acertou'}
 if(lower==='errou'||lower==='mestre: errou')return {icon:'x',text:'Errou'}
 if(lower==='guardar para outro turno')return {icon:'archive',text:'Guardar'}
 if(lower==='resolver acontecimento')return {icon:'actions',text:'Resolver'}
 return {icon:'actions',text:label}
}
const backArt=(deck:Deck)=>deck==='elementosA'||deck==='elementosB'?import.meta.env.BASE_URL+'cartas/'+deck+'-back.webp':cardArt(deck+'-back')
export default function EncounterChamber({screen,round,player,onClose}:{screen:Screen;round:number;player:string;onClose:()=>void}){
 const pair=screen.atom?encounterPair(screen.atom):undefined
 const faceDown=!!screen.back||!!screen.atom&&!screen.investigating
 const deck:Deck=screen.atom?(screen.revealed?'elementosA':'elementosB'):(screen.card?.id[0]??screen.back) as Deck
 const card=screen.atom?(screen.revealed?pair?.a:pair?.b):undefined
 // A restricted datilology-only encounter must not expose the textual clues.
 const restricted=!!screen.atom&&!!screen.silent&&!screen.revealed&&!faceDown
 const front=faceDown||restricted?undefined:screen.card?cardArt(screen.card.id):card?import.meta.env.BASE_URL+card.art:undefined
 const stage=faceDown?'sorteio':screen.atom?(screen.revealed?'validacao':'investigacao'):deck==='A'?'resolucao':'investigacao'
 const step=faceDown?0:screen.revealed||deck==='A'?2:1
 const [zoom,setZoom]=useState(false),[artError,setArtError]=useState(false),[cluesOpen,setCluesOpen]=useState(false)
 const handled=useRef<Screen|null>(null),contentRef=useRef<HTMLDivElement>(null),stageRef=useRef<HTMLOListElement>(null)
 const artworkKey=deck+':'+(faceDown?'verso':screen.card?.id??card?.id??'sem-arte')
 useEffect(()=>{setZoom(false);setArtError(false);setCluesOpen(false);const dialog=contentRef.current?.closest('dialog');if(dialog)dialog.scrollTop=0;const body=contentRef.current?.querySelector('.chamber-layout');if(body)body.scrollTop=0;stageRef.current?.focus({preventScroll:true})},[artworkKey])
 const invoke=(choice:Screen['choices'][number])=>{if(handled.current===screen)return;handled.current=screen;choice.run()}
 return <MatchModal title={screen.title} className="chamber-modal" onClose={onClose}>
  <div ref={contentRef} className="encounter-chamber" data-deck={deck} data-stage={stage}>
   <div className="chamber-context"><span>{player}</span><span title={'Rodada '+round} aria-label={'Rodada '+round}><UiIcon name="dice"/> {round}</span></div>
   <ol ref={stageRef} tabIndex={-1} className="chamber-steps" aria-label="Etapas do encontro">{['Sorteio','Revelação','Resolução'].map((name,i)=><li key={name} data-complete={i<step} aria-current={i===step?'step':undefined}><UiIcon name={i===0?'layers':i===1?'eye':'check'}/><span>{name}</span></li>)}</ol>
   <div className="chamber-layout" data-enlarged={zoom} data-closed-card={faceDown}>
    <div className="chamber-art-panel">
     <span className="chamber-deck-name">{names[deck]}</span>
     {restricted?<p className="chamber-art-note">Somente datilologia. O mestre apresenta a carta física.</p>:artError||!faceDown&&!front?<p role="status" className="chamber-art-note">Arte indisponível. Consulte a carta física correspondente; a tentativa continua disponível.</p>:<figure className="chamber-figure">
      {faceDown?<img key={artworkKey} className="chamber-back-card" src={backArt(deck)} alt={'Verso de '+names[deck]} onError={()=>setArtError(true)}/>:<div key={artworkKey} className="chamber-flip">
       <img className="chamber-flip-back" src={backArt(deck)} alt="" aria-hidden="true"/>
       <img className="chamber-flip-front" src={front} alt={screen.card?.name??(screen.revealed?card?.name:card?.name??'Carta de investigação')} onError={()=>setArtError(true)}/>
      </div>}
      <figcaption className="chamber-sr-only">{faceDown?'Carta compartilhada':screen.card?.id??card?.id.replace('elemento-','')}</figcaption>
     </figure>}
     {!restricted&&!artError&&(faceDown||front)&&<button type="button" className="chamber-zoom chamber-icon-button" aria-label={zoom?'Reduzir carta':'Ampliar carta'} title={zoom?'Reduzir carta':'Ampliar carta'} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}><UiIcon name={zoom?'minimize':'maximize'}/></button>}
    </div>
    <div className="chamber-copy">
     {faceDown?<p className="chamber-brief">Vire a carta para começar.</p>:screen.atom?<p className="chamber-brief">{screen.revealed?'Confira a resposta.':restricted?'Identifique pela datilologia.':'Identifique o elemento.'}</p>:<p className="chamber-brief">{screen.detail}</p>}
     {!faceDown&&!restricted&&screen.atom&&!screen.revealed&&pair?.b&&<section className="chamber-clues" aria-label="Pistas da carta B"><button type="button" className="chamber-icon-label" aria-label={cluesOpen?'Recolher pistas':'Ler pistas'} title={cluesOpen?'Recolher pistas':'Ler pistas'} aria-expanded={cluesOpen} aria-controls="chamber-clue-text" onClick={()=>setCluesOpen(x=>!x)}><UiIcon name="lightbulb"/><span>Pistas</span><UiIcon name="chevron-down"/></button><p id="chamber-clue-text" hidden={!cluesOpen}>{pair.b.description}</p></section>}
     {screen.atom&&screen.revealed&&<section aria-label="Resposta da carta A"><h3>{pair?.a?.name??screen.atom.symbol} · {screen.atom.symbol}</h3><p>Número atômico {screen.atom.z} · período {screen.atom.period} · {screen.atom.group?'grupo '+screen.atom.group:'bloco f'}</p></section>}
     {!faceDown&&!restricted&&screen.atom&&<LibrasVideo key={screen.atom.z+':'+!!screen.revealed} z={screen.atom.z} identified={!!screen.revealed} compact/>}
     {!faceDown&&!screen.atom&&<p className="chamber-purpose">{purposes[deck]}</p>}
    </div>
   </div>
   <div className="chamber-footer"><p className="chamber-sr-only">Fechar pausa o encontro.</p><div className="lg-actions chamber-actions" aria-label="Resolver encontro">{screen.choices.map((choice,i)=>{const action=actionPresentation(choice.label);return <button type="button" key={choice.label} className={i===0?'chamber-primary':''} aria-label={choice.label} title={choice.label} onClick={()=>invoke(choice)}><UiIcon name={action.icon}/><span>{action.text}</span></button>})}</div></div>
  </div>
 </MatchModal>
}
