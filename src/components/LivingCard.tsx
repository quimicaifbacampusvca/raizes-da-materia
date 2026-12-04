import type {ButtonHTMLAttributes,PointerEvent} from 'react'
type Props=ButtonHTMLAttributes<HTMLButtonElement>
function reset(el:HTMLButtonElement){
 el.style.setProperty('--card-rx','0deg');el.style.setProperty('--card-ry','0deg')
 el.style.setProperty('--card-x','50%');el.style.setProperty('--card-y','50%')
}
function move(e:PointerEvent<HTMLButtonElement>){
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const el=e.currentTarget,r=el.getBoundingClientRect()
 if(!r.width||!r.height)return
 const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))
 el.style.setProperty('--card-rx',((.5-y)*5).toFixed(2)+'deg')
 el.style.setProperty('--card-ry',((x-.5)*5).toFixed(2)+'deg')
 el.style.setProperty('--card-x',(x*100).toFixed(1)+'%');el.style.setProperty('--card-y',(y*100).toFixed(1)+'%')
}
export default function LivingCard({className='',children,...props}:Props){
 return <button type="button" {...props} className={'living-card '+className}
  onPointerMove={move} onPointerLeave={e=>reset(e.currentTarget)} onPointerCancel={e=>reset(e.currentTarget)}
  onBlur={e=>reset(e.currentTarget)}>{children}</button>
}
