import {useCallback,useEffect,useRef,useState} from 'react'
type Deck={id:string;name:string;src:string;example:string;description:string}
export default function DeckCarousel({cards,total,onOpen}:{cards:Deck[];total:number;onOpen:()=>void}){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[leaving,setLeaving]=useState<number|null>(null)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const touch=useRef<number|null>(null),transition=useRef<number|null>(null)
 const count=cards.length,playing=!paused&&!reduced
 const change=useCallback((delta:number)=>{
  if(transition.current!==null)return
  if(reduced){setActive(i=>(i+delta+count)%count);return}
  // First withdraw the outgoing side; only then bring the next cover into view.
  // No wrapped card travels across the front of the fan.
  setLeaving(delta>0?-1:1)
  transition.current=window.setTimeout(()=>{
   setActive(i=>(i+delta+count)%count);setLeaving(null);transition.current=null
  },180)
 },[count,reduced])
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(media.matches);media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useEffect(()=>()=>{if(transition.current!==null)window.clearTimeout(transition.current)},[])
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>change(1),3000);return()=>window.clearInterval(timer)},[playing,change])
 const position=(index:number)=>{const delta=(index-active+count)%count;return delta>Math.floor(count/2)?delta-count:delta}
 return <section className="home-decks-v4 deck-carousel-panel deck-free deck-wide" aria-label="Conjuntos de cartas" data-playing={playing}>
  <div className="deck-free-open" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}}}>
   <div className="deck-carousel-fan" role="group" aria-label="Demonstração das cartas oficiais" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>28)change(dx<0?1:-1)}} onTouchCancel={()=>{touch.current=null}}>
    {cards.map((card,index)=>{const pos=position(index);return <img key={card.id} data-deck={card.id} data-position={pos} data-visible={Math.abs(pos)<=1} data-leaving={leaving===pos} aria-hidden={Math.abs(pos)>1} src={card.src} data-face="front" alt={card.name+' · '+card.example} draggable={false}/>})}
   </div>
   <div className="deck-preview-info"><span>{cards[active].name}</span><small>{cards[active].description}</small></div>
   <button type="button" className="deck-free-caption deck-library-entry" aria-label="Baralhos — Ver todas as cartas" onClick={onOpen}><span><strong>Ver todas as cartas</strong><small>{total} cartas · {count} baralhos oficiais</small></span><span className="deck-strip-arrow" aria-hidden="true">→</span></button>
  </div>
  <div className="deck-free-controls" role="group" aria-label="Navegação das capas">
   <button type="button" className="deck-free-pause" aria-label={reduced?'Rotação desativada pela preferência de movimento':paused?'Reproduzir capas':'Pausar capas'} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{playing?'Ⅱ':'▷'}</button>
  </div>
 </section>
}
