import {useState} from 'react'
import LibrasVideo from './LibrasVideo'
import UiIcon from './UiIcon'
import {onlineIdentification} from '../game/onlineIdentification'

type Investigation=NonNullable<ReturnType<typeof onlineIdentification>>
export default function OnlineIdentification({investigation}:{investigation:Investigation}){
 const [failed,setFailed]=useState(false),[zoom,setZoom]=useState(false)
 const {card,z,clip}=investigation
 return <section className="online-identification" aria-label="Investigação em Libras" data-enlarged={zoom}>
  <div className="online-identification-media">
   <div className="online-identification-art">
    {failed?<p role="status">Arte da carta indisponível. Consulte as pistas abaixo.</p>:<>
     <img className="online-identification-card" src={import.meta.env.BASE_URL+card.art} alt="Carta B de investigação em Libras" width={827} height={1417} loading="eager" onError={()=>setFailed(true)}/>
     <button type="button" className="online-identification-zoom" aria-label={zoom?'Reduzir carta':'Ampliar carta'} title={zoom?'Reduzir carta':'Ampliar carta'} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}><UiIcon name={zoom?'minimize':'maximize'}/></button>
    </>}
    <details className="online-identification-clues" open={failed||undefined}>
     <summary>Três pistas</summary>
     <p>{card.description}</p>
    </details>
   </div>
   {clip?<LibrasVideo z={z} compact initiallyOpen/>:<p role="status" className="online-identification-unavailable">Vídeo ainda indisponível. Utilize a carta e as pistas.</p>}
  </div>
 </section>
}
