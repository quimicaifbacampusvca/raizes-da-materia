import {useState} from 'react'
import {atoms} from '../game/localAtoms'
import {librasClips} from '../game/librasClips'
import LibrasVideo from './LibrasVideo'
export default function LibrasManual(){
 const [selected,setSelected]=useState(1),[query,setQuery]=useState('')
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const visible=librasClips.filter(c=>normalize(c.name+' '+atoms[c.z-1]?.symbol+' '+c.z).includes(normalize(query.trim())))
 return <section className="exp-panel libras-manual" aria-label="Manuário audiovisual de Libras"><h2>Manuário audiovisual · 50 elementos jogáveis</h2><p>Consulte os recortes dos 50 elementos jogáveis. Os outros 68 permanecem no Atlas apenas como referência, sem vídeo.</p><label>Buscar elemento <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nome, símbolo ou número atômico"/></label><div className="libras-manual-list" role="group" aria-label="Elementos do manuário">{visible.map(c=><button key={c.z} type="button" aria-pressed={selected===c.z} onClick={()=>setSelected(c.z)}>{c.z} · {atoms[c.z-1]?.symbol} · {c.name}</button>)}</div>{!visible.length&&<p>Nenhum elemento encontrado.</p>}<LibrasVideo key={selected} z={selected} identified/></section>
}
