import {useEffect,useRef,useState} from 'react'

/** Keeps artwork geometry stable while decoding; no nested controls in library tiles. */
export default function MediaCardArt({src,alt='',eager=false,className=''}:{src:string;alt?:string;eager?:boolean;className?:string}){
 const ref=useRef<HTMLImageElement>(null)
 const [state,setState]=useState<'loading'|'ready'|'error'>('loading')
 useEffect(()=>{const image=ref.current;if(image?.complete)setState(image.naturalWidth?'ready':'error')},[src])
 return <span className={'media-card-art '+className} data-media-state={state}>
  <img ref={ref} src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" onLoad={()=>setState('ready')} onError={()=>setState('error')}/>
  {state!=='ready'&&<span className="media-card-message" aria-hidden={!alt}>{state==='error'?'Arte indisponível':'Carregando arte…'}</span>}
 </span>
}
