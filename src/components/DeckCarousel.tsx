import {useEffect,useRef,useState} from 'react'
type Deck={id:string;name:string;src:string}
export default function DeckCarousel({cards,onOpen}:{cards:Deck[];onOpen:()=>void}){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const touch=useRef<number|null>(null),suppress=useRef(false)
 const count=cards.length,playing=!paused&&!reduced
 const change=(delta:number)=>setActive(i=>(i+delta+count)%count)
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(media.matches);media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useEffect(()=>{if(!playing)return;const timer=window.setInterval(()=>setActive(i=>(i+1)%count),2800);return()=>window.clearInterval(timer)},[playing,count])
 const position=(index:number)=>{const delta=(index-active+count)%count;return delta>Math.floor(count/2)?delta-count:delta}
 return <section className="home-decks-v4 deck-carousel-panel deck-free" aria-label="Conjuntos de cartas" data-playing={playing}>
  <button type="button" className="deck-free-open" aria-label="Baralhos — consultar os cinco conjuntos oficiais" onClick={()=>{if(suppress.current){suppress.current=false;return}onOpen()}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}}}>
   <span className="deck-carousel-fan" onTouchStart={e=>{touch.current=e.touches[0].clientX;suppress.current=false}} onTouchEnd={e=>{if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>28){suppress.current=true;change(dx<0?1:-1);window.setTimeout(()=>{suppress.current=false},400)}}} onTouchCancel={()=>{touch.current=null;suppress.current=false}}>
    {cards.map((card,index)=>{const pos=position(index);return <img key={card.id} data-deck={card.id} data-position={pos} data-visible={Math.abs(pos)<=1} aria-hidden={Math.abs(pos)>1} src={card.src} alt={'Capa '+card.name} draggable={false}/>})}
   </span>
   <span className="deck-free-caption"><strong>Baralhos <span aria-hidden="true">→</span></strong><small>Conheça as cartas oficiais do jogo</small></span>
  </button>
  <div className="deck-free-controls" role="group" aria-label="Navegação das capas">
   <button type="button" className="deck-free-pause" aria-label={reduced?'Rotação desativada pela preferência de movimento':paused?'Reproduzir capas':'Pausar capas'} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{playing?'Ⅱ':'▷'}</button>
   {cards.map((card,index)=><button type="button" key={card.id} className="deck-free-dot" aria-label={'Exibir '+card.name} aria-current={active===index?'true':undefined} onClick={()=>setActive(index)}><span/></button>)}
  </div>
 </section>
}
