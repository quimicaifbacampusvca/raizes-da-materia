import UiIcon from './UiIcon'
import {useState} from 'react'
type Deck={id:string;name:string;src:string;example:string;description:string;sampleId:string}
export default function DeckShowcase({cards,total,onOpen,onInspect}:{cards:Deck[];total:number;onOpen:()=>void;onInspect:(id:string)=>void}){
 // Keep the reference deck A in the middle, with the other four in fixed slots.
 const display=[cards[2],cards[1],cards[0],cards[3],cards[4]]
 const [selected,setSelected]=useState(cards[0].id),[hovered,setHovered]=useState<string|null>(null),[focused,setFocused]=useState<string|null>(null)
 const [expanded,setExpanded]=useState(false)
 const highlighted=hovered??focused??selected
 const active=display.find(card=>card.id===highlighted)??cards[0]
 const chosen=display.find(card=>card.id===selected)??cards[0]
 return <section className="home-decks-v4 deck-free deck-wide deck-showcase" aria-label="Conjuntos de cartas">
  <div className="mobile-deck-row"><button type="button" onClick={onOpen}><img alt="" src={chosen.src}/><span><strong>Baralhos</strong><small>{total} cartas para consultar</small></span></button><button type="button" className="mobile-deck-toggle" aria-label={expanded?'Recolher':'Prévia'} title={expanded?'Recolher prévia':'Expandir prévia'} aria-expanded={expanded} aria-controls="home-deck-preview" onClick={()=>setExpanded(!expanded)}><UiIcon name={expanded?'chevron-up':'chevron-down'}/></button></div>
  <div id="home-deck-preview" className="deck-free-open" data-expanded={expanded}>
   <div className="deck-fixed-fan" role="group" aria-label="Exposição das cinco cartas oficiais" onPointerLeave={()=>setHovered(null)}>
    {display.map((card,index)=><button key={card.id} type="button" className="deck-preview-card" data-deck={card.id} data-slot={index} data-position={index-2} data-visible="true" data-highlighted={highlighted===card.id} aria-pressed={selected===card.id}
     aria-label={'Destacar carta: '+card.example+' — '+card.name}
     onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(card.id)}} onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))setFocused(card.id)}} onBlur={()=>setFocused(null)}
     onClick={()=>{setSelected(card.id);setFocused(null);setHovered(null)}}>
      <img src={card.src} data-face="front" alt="" draggable={false}/>
    </button>)}
   </div>
   <div className="deck-preview-meta"><div className="deck-preview-info" aria-live="polite"><span>{active.name}</span><small>{active.example} · {active.description}</small></div>
    <button type="button" className="deck-inspect" aria-label={'Consultar carta: '+chosen.example} onClick={()=>onInspect(chosen.sampleId)}>Consultar</button>
   </div>
   <button type="button" className="deck-free-caption deck-library-entry" aria-label="Baralhos — Ver todas as cartas" onClick={onOpen}><span><strong>Ver todas as cartas</strong><small>{total} cartas · {cards.length} baralhos oficiais</small></span><span className="deck-strip-arrow" aria-hidden="true">→</span></button>
  </div>
 </section>
}
