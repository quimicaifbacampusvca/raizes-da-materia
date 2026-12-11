import UiIcon from './UiIcon'
import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import './boardViewport.css'

export default function BoardViewport({children,label,focus,width,controls,zoomIcons=false}:{children:ReactNode;label:string;focus?:{x:number;y:number};width:number;controls?:ReactNode;zoomIcons?:boolean}){
  const [expanded,setExpanded]=useState(false)
  const scroll=useRef<HTMLDivElement>(null)
  const x=focus?.x??0
  const y=focus?.y??0
  useLayoutEffect(()=>{
    const el=scroll.current
    if(!el||!expanded)return
    const center=()=>el.scrollTo({left:x*el.scrollWidth-el.clientWidth/2,top:y*el.scrollHeight-el.clientHeight/2})
    center()
    const observer=new ResizeObserver(center)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[expanded,x,y])
  return <section className="board-view">
    {controls?<div className="board-tools">{controls}<button className="board-zoom" type="button" aria-label={expanded?'Ver mapa inteiro':'Ampliar '+label} title={expanded?'Ver mapa inteiro':'Ampliar '+label} aria-pressed={expanded} onClick={()=>setExpanded(!expanded)}>
      <UiIcon name={zoomIcons?(expanded?'zoom-out':'zoom-in'):(expanded?'minimize':'maximize')}/><span>{expanded?'Ver mapa inteiro':'Ampliar '+label}</span>
    </button></div>:<button className="board-zoom" type="button" aria-label={expanded?'Ver mapa inteiro':'Ampliar '+label} title={expanded?'Ver mapa inteiro':'Ampliar '+label} aria-pressed={expanded} onClick={()=>setExpanded(!expanded)}>
      <UiIcon name={zoomIcons?(expanded?'zoom-out':'zoom-in'):(expanded?'minimize':'maximize')}/><span>{expanded?'Ver mapa inteiro':'Ampliar '+label}</span>
    </button>}

    <div ref={scroll} className={'board-window'+(expanded?' expanded':'')} role="region" aria-label={label} tabIndex={0}>
      <div className="board-paper" style={{minWidth:expanded?width:undefined}}>{children}</div>
    </div>
  </section>
}
