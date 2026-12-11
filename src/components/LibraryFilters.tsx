import {useEffect,useRef,useState} from 'react'
import UiIcon from './UiIcon'

type Category={id:string;name:string;count:number}
type Props={categories:Category[];selected:string;onSelect:(id:string)=>void}

// The desktop and mobile share the same navigation and selection state.
// On mobile the arrows reveal adjacent categories, without changing the active filter.
export default function LibraryFilters({categories,selected,onSelect}:Props){
 const rail=useRef<HTMLElement>(null)
 const [edges,setEdges]=useState({start:true,end:false})
 function measure(){
  const nav=rail.current;if(!nav)return
  const box=nav.getBoundingClientRect(),first=nav.firstElementChild?.getBoundingClientRect(),last=nav.lastElementChild?.getBoundingClientRect()
  const left=box.left+nav.clientLeft,right=left+nav.clientWidth
  // WebKit may settle a snap a few pixels before scrollWidth-clientWidth.
  // A fully visible last/first tile is the meaningful navigation boundary.
  const start=nav.scrollLeft<=2||!!first&&first.left>=left-2
  const end=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-2||!!last&&last.right<=right+2
  setEdges(old=>old.start===start&&old.end===end?old:{start,end})
 }
 function revealActive(){
  const nav=rail.current,active=nav?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if(!nav||!active)return
  if(nav.scrollWidth>nav.clientWidth+2){
   const box=nav.getBoundingClientRect(),item=active.getBoundingClientRect()
   nav.scrollTo({left:nav.scrollLeft+item.left-box.left-nav.clientLeft-parseFloat(getComputedStyle(nav).paddingLeft||'0'),behavior:'instant'})
  }
  measure()
 }
 useEffect(()=>{
  const nav=rail.current;if(!nav)return
  const observer=new ResizeObserver(revealActive)
  observer.observe(nav);for(const button of nav.querySelectorAll('button'))observer.observe(button)
  revealActive()
  return()=>observer.disconnect()
 },[selected])
 function move(direction:-1|1){
  const nav=rail.current;if(!nav)return
  const box=nav.getBoundingClientRect()
  const items=Array.from(nav.querySelectorAll('button')).map(el=>el.getBoundingClientRect())
  if(!items.length)return
  const left=box.left+nav.clientLeft+parseFloat(getComputedStyle(nav).paddingLeft||'0')
  // Step by tile index, not a fractional scrollLeft threshold that can
  // repeatedly select the same snap point on a short landscape viewport.
  const current=items.reduce((best,r,i)=>Math.abs(r.left-left)<Math.abs(items[best].left-left)?i:best,0)
  const index=Math.max(0,Math.min(items.length-1,current+direction))
  const target=index===0?0:index===items.length-1?Math.max(0,nav.scrollWidth-nav.clientWidth):nav.scrollLeft+items[index].left-left
  nav.scrollTo({left:target,behavior:'instant'})
  measure();requestAnimationFrame(measure)
 }
 return <div className="library-filter-rail">
  <button type="button" className="library-filter-more library-filter-previous" aria-label="Filtros anteriores" title="Baralhos anteriores" disabled={edges.start} onClick={()=>move(-1)}><UiIcon name="chevron-left"/></button>
  <nav ref={rail} className="library-filters" aria-label="Baralhos oficiais" onScroll={measure}>{categories.map(({id,name,count})=><button key={id} type="button" aria-label={name} aria-pressed={selected===id} onClick={()=>onSelect(id)}><span>{name}</span><small>{count}</small></button>)}</nav>
  <button type="button" className="library-filter-more library-filter-next" aria-label="Deslizar filtros" title="Próximos baralhos" disabled={edges.end} onClick={()=>move(1)}><UiIcon name="chevron-right"/></button>
 </div>
}
