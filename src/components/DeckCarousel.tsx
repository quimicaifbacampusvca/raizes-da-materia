import {useEffect,useRef,useState} from 'react'
import LivingCard from './LivingCard'
type Deck={id:string;name:string;src:string}
export default function DeckCarousel({cards,onOpen}:{cards:Deck[];onOpen:()=>void}){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[hover,setHover]=useState(false),[focused,setFocused]=useState(false)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const touch=useRef<number|null>(null),suppress=useRef(false)
 const change=(delta:number)=>setActive(i=>(i+delta+cards.length)%cards.length)
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(media.matches);media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useEffect(()=>{if(paused||hover||focused||reduced)return;const timer=window.setInterval(()=>setActive(i=>(i+1)%cards.length),3200);return()=>window.clearInterval(timer)},[paused,hover,focused,reduced,cards.length,active])
 const visible=[-1,0,1].map(offset=>({card:cards[(active+offset+cards.length)%cards.length],offset}))
 return <section className="home-decks-panel home-decks-v4 deck-carousel-panel" aria-label="Conjuntos de cartas" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
  <LivingCard className="home-decks-button living-decks carousel-open" onClick={()=>{if(suppress.current){suppress.current=false;return}onOpen()}} aria-label="Baralhos — consultar os cinco conjuntos oficiais">
   <div className="deck-carousel-fan" onTouchStart={e=>{touch.current=e.touches[0].clientX;suppress.current=false}} onTouchEnd={e=>{if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>28){suppress.current=true;setPaused(true);change(dx<0?1:-1);window.setTimeout(()=>{suppress.current=false},350)}}} onTouchCancel={()=>{touch.current=null;suppress.current=false}}>
    {visible.map(({card,offset})=><img key={card.id} data-deck={card.id} data-position={offset} src={card.src} alt={'Capa '+card.name} draggable={false}/>)}
   </div>
   <span className="home-card-footer"><span><strong>Baralhos</strong><small className="deck-current-name">{cards[active].name} · {active+1}/{cards.length}</small></span><span className="home-v4-arrow" aria-hidden="true">→</span></span>
  </LivingCard>
  <div className="deck-carousel-controls" role="group" aria-label="Navegação das capas">
   <button type="button" aria-label="Capa anterior" onClick={()=>{setPaused(true);change(-1)}}>‹</button>
   <button type="button" aria-label={paused||reduced?'Reproduzir capas':'Pausar capas'} aria-pressed={paused||reduced} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{paused||reduced?'▷':'Ⅱ'}</button>
   <button type="button" aria-label="Próxima capa" onClick={()=>{setPaused(true);change(1)}}>›</button>
  </div>
 </section>
}
