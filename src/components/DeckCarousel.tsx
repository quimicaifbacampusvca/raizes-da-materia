import {useCallback,useEffect,useRef,useState} from 'react'
type Deck={id:string;name:string;src:string;example:string;description:string;sampleId:string}
export default function DeckCarousel({cards,total,onOpen,onInspect,suspended=false}:{cards:Deck[];total:number;onOpen:()=>void;onInspect:(id:string)=>void;suspended?:boolean}){
 const [frame,setFrame]=useState({active:0,previous:0}),[paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const touch=useRef<{x:number;y:number}|null>(null),swipedAt=useRef(-1000)
 const count=cards.length,active=frame.active,playing=!paused&&!reduced&&!hovered&&!focused&&!suspended
 const change=useCallback((delta:number)=>{
  setFrame(f=>({active:(f.active+delta+count)%count,previous:f.active}))
 },[count])
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),sync=()=>setReduced(media.matches);media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[])
 useEffect(()=>{if(!playing)return;const timer=window.setTimeout(()=>change(1),3200);return()=>window.clearTimeout(timer)},[playing,change,active])
 const position=(index:number,center:number)=>{const delta=(index-center+count)%count;return delta>Math.floor(count/2)?delta-count:delta}
 return <section className="home-decks-v4 deck-carousel-panel deck-free deck-wide deck-showcase" aria-label="Conjuntos de cartas" data-playing={playing}
  onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}
  onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}}}>
  <div className="deck-free-open">
   <div className="deck-carousel-fan" role="group" aria-label="Demonstração das cartas oficiais" onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true)}} onPointerLeave={()=>setHovered(false)}
    onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}}
    onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){swipedAt.current=performance.now();change(dx<0?1:-1)}}}
    onTouchCancel={()=>{touch.current=null}}>
    {cards.map((card,index)=>{const pos=position(index,active),prev=position(index,frame.previous),visible=Math.abs(pos)<=1;return <button key={card.id} type="button" className="deck-preview-card" data-deck={card.id} data-position={pos} data-visible={visible} data-wrap={Math.abs(pos-prev)>1} aria-hidden={!visible} disabled={!visible} tabIndex={pos===0?0:-1}
     aria-label={(pos===0?'Consultar carta: ':'Destacar carta: ')+card.example+' — '+card.name} onClick={()=>{if(performance.now()-swipedAt.current<400)return;if(pos===0)onInspect(card.sampleId);else change(pos)}}>
      <img src={card.src} data-face="front" alt="" draggable={false}/>
    </button>})}
   </div>
   <div className="deck-preview-meta"><div className="deck-preview-info" aria-live={playing?'off':'polite'}><span>{cards[active].name}</span><small>{cards[active].example} · {cards[active].description}</small></div>
    <div className="deck-showcase-controls" role="group" aria-label="Navegação das cartas"><button type="button" aria-label="Carta anterior" onClick={()=>change(-1)}>‹</button><button type="button" aria-label={reduced?'Rotação desativada pela preferência de movimento':paused?'Retomar rotação das cartas':'Pausar rotação das cartas'} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{paused||reduced?'▷':'Ⅱ'}</button><button type="button" aria-label="Próxima carta" onClick={()=>change(1)}>›</button></div>
   </div>
   <button type="button" className="deck-free-caption deck-library-entry" aria-label="Baralhos — Ver todas as cartas" onClick={onOpen}><span><strong>Ver todas as cartas</strong><small>{total} cartas · {count} baralhos oficiais</small></span><span className="deck-strip-arrow" aria-hidden="true">→</span></button>
  </div>
 </section>
}
