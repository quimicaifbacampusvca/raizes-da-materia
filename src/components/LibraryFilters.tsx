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
  const start=nav.scrollLeft<=2,end=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-2
  setEdges(old=>old.start===start&&old.end===end?old:{start,end})
 }
 function revealActive(){
  const nav=rail.current,active=nav?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if(!nav||!active)return
  if(nav.scrollWidth>nav.clientWidth+2){
   const box=nav.getBoundingClientRect(),item=active.getBoundingClientRect()
   nav.scrollLeft+=item.left-box.left-nav.clientLeft-parseFloat(getComputedStyle(nav).paddingLeft||'0')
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
  const positions=items.map(r=>nav.scrollLeft+r.left-box.left-nav.clientLeft-parseFloat(getComputedStyle(nav).paddingLeft||'0'))
  const target=direction===1?positions.find(x=>x>nav.scrollLeft+2):positions.slice().reverse().find(x=>x<nav.scrollLeft-2)
  nav.scrollLeft=target??(direction===1?nav.scrollWidth:0)
  measure()
 }
 return <div className="library-filter-rail">
  <button type="button" className="library-filter-more library-filter-previous" aria-label="Filtros anteriores" title="Baralhos anteriores" disabled={edges.start} onClick={()=>move(-1)}><UiIcon name="chevron-left"/></button>
  <nav ref={rail} className="library-filters" aria-label="Baralhos oficiais" onScroll={measure}>{categories.map(({id,name,count})=><button key={id} type="button" aria-label={name} aria-pressed={selected===id} onClick={()=>onSelect(id)}><span>{name}</span><small>{count}</small></button>)}</nav>
  <button type="button" className="library-filter-more library-filter-next" aria-label="Deslizar filtros" title="Próximos baralhos" disabled={edges.end} onClick={()=>move(1)}><UiIcon name="chevron-right"/></button>
 </div>
}
