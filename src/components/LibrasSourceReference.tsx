import {useEffect,useState} from 'react'
type Source={Z:number;arquivo:string;inicio_s:string;fim_exclusivo_s:string;fonte:string}
export default function LibrasSourceReference({z,file}:{z:number;file:string}){
 const [record,setRecord]=useState<Source|null>(null)
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading')
 useEffect(()=>{
  let live=true
  fetch(import.meta.env.BASE_URL+'libras/indice_recortes.json').then(async response=>{
   if(!response.ok)throw Error('Índice indisponível')
   const rows=await response.json() as Source[]
   const found=rows.find(row=>row.Z===z&&row.arquivo==='videos/'+file)
   if(!found||!/^https:\/\//.test(found.fonte))throw Error('Referência não encontrada')
   if(live){setRecord(found);setStatus('ready')}
  }).catch(()=>{if(live)setStatus('error')})
  return()=>{live=false}
 },[z,file])
 const format=(s:string)=>new Intl.NumberFormat('pt-BR',{minimumFractionDigits:3,maximumFractionDigits:3}).format(Number(s))
 return <section className="atlas-libras-reference" aria-label="Referência do vídeo em Libras">
  <h3>Referência do vídeo em Libras</h3>
  {status==='ready'&&record?<><a href={record.fonte} target="_blank" rel="noopener noreferrer">Vídeo de origem do recorte</a><p>Intervalo: {format(record.inicio_s)}–{format(record.fim_exclusivo_s)} s.</p><p className="atlas-study-note">Validação linguística e autorização de redistribuição pendentes.</p></>:<p role="status">{status==='loading'?'Consultando referência…':'Referência indisponível no índice local.'}</p>}
 </section>
}
