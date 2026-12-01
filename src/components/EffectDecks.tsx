import {useState} from 'react'
import {cards,cardArt} from '../game/effectCards'
import {labels,type Kind} from '../game/yggdrasilV2'

export default function EffectDecks(){
 const [open,setOpen]=useState(false)
 const [deck,setDeck]=useState<Kind>('C')
 const [index,setIndex]=useState(0)
 const group=cards.filter(card=>card.id.startsWith(deck))
 const card=group[index]
 return <details className="mx-auto my-4 max-w-4xl rounded-xl border border-amber-700/50 p-4" onToggle={event=>setOpen(event.currentTarget.open)}>
  <summary className="cursor-pointer font-semibold">Consultar os baralhos de efeito</summary>
  {open && <section aria-label="Consulta das cartas">
   <label>Baralho <select value={deck} className="my-3 rounded bg-stone-800 p-2" onChange={e=>{setDeck(e.target.value as Kind);setIndex(0)}}>
    {(['C','D','A'] as const).map(k=><option key={k} value={k}>{labels[k]}</option>)}
   </select></label>
   <img className="effect-art" src={cardArt(card.id)} alt={card.name+' — '+card.description}/>
   <nav aria-label="Percorrer cartas" className="flex items-center justify-center gap-4">
    <button disabled={index===0} onClick={()=>setIndex(index-1)}>Anterior</button>
    <span aria-live="polite">{index+1} de {group.length}</span>
    <button disabled={index===group.length-1} onClick={()=>setIndex(index+1)}>Próxima</button>
   </nav>
  </section>}
 </details>
}
