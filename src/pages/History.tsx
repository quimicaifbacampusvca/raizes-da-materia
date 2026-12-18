import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {expeditions,type Expedition} from '../game/expeditions'
import {Guardian} from '../components/PhysicalBoards'
import UiIcon from '../components/UiIcon'
import tree from '../assets/yggdrasil-v2.png'
import './history.css'

type Collection='Mitológica'|'Raízes do Brasil'|'História da Química'
const collections=[
 {name:'Mitológica',icon:'book'},
 {name:'Raízes do Brasil',icon:'map'},
 {name:'História da Química',icon:'orbit'}
] as const
const yggChapters=[
 ['A raiz','Na narrativa do jogo, Yggdrasil representa a origem de uma jornada pelo universo dos elementos. Cada guardião percorre seus caminhos em busca de conhecimentos e conquistas.'],
 ['Os galhos','Os ramos representam caminhos e encontros diferentes. A matéria está presente nos desafios, nos acontecimentos e nas experiências do cotidiano.'],
 ['Os santuários','Origem, Conhecimento e Transformação são espaços simbólicos da expedição. Eles representam o início da descoberta, a construção do saber e a transformação da matéria.']
] as const

function Story({entry,onPlay}:{entry:Expedition;onPlay:()=>void}){
 const original=entry.id==='yggdrasil'
 return <div className="history-story">
  <div className="history-story-top" data-original={original}><div className="history-art">{original?<img src={tree} alt="Arte oficial do tabuleiro de Yggdrasil"/>:entry.art?<img src={import.meta.env.BASE_URL+entry.art} alt={'Arte oficial do tabuleiro de '+entry.name}/>:<div className="history-art-pending"><UiIcon name="map"/><span>Mapa em preparo</span></div>}</div>
  <div className="history-intro">{entry.region&&<span className="history-kicker">{entry.region}</span>}<h2>{entry.name}</h2>{!original&&<><span className="history-status" data-ready={false}>Em desenvolvimento</span><p>{entry.description}</p></>}<h3>{original?'Santuários':'Destinos'}</h3><ul className="history-destinations">{entry.destinations.map(d=><li key={d}><UiIcon name="map"/><span>{d}</span></li>)}</ul></div>
  {original?<section className="history-chapters" aria-label="Capítulos da expedição"><h3>História</h3><div className="history-chapter-grid">{yggChapters.map(([title,body],i)=><details key={title} name="history-chapter" className="history-chapter"><summary><h4><span className="history-chapter-number">{i+1}</span><span>{title}</span><UiIcon name="chevron-right"/></h4></summary><div className="history-chapter-body"><p>{body}</p>{i===0&&<p>{entry.description}</p>}</div></details>)}</div></section>:<section className="history-chapter history-regional-context"><h3>História</h3><p>Narrativa e contexto químico em preparo.</p></section>}</div>
  <section className="history-guardian-section" aria-label="Guardiões da expedição"><h3>Guardiões</h3>{original?<div className="history-guardians">{entry.guardians.map((name,i)=><div key={name}><Guardian seat={i+1} size={64}/><span>{name}</span></div>)}</div>:<p>Em desenvolvimento.</p>}</section>
  {entry.available&&<footer className="history-story-actions"><button type="button" onClick={onPlay}><UiIcon name="play"/> Ir para Jogar <UiIcon name="chevron-right"/></button></footer>}
 </div>
}

const History=forwardRef<{back:()=>void},{onBack:()=>void;onPlay:()=>void}>(function History({onBack,onPlay},ref){
 const [collection,setCollection]=useState<Collection>('Mitológica')
 const [entry,setEntry]=useState<Expedition|null>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const trigger=useRef<string|null>(null)
 const root=useRef<HTMLElement>(null)
 const story=useRef<HTMLDivElement>(null)
 const list=expeditions.filter(e=>e.collection===collection)
 useEffect(()=>{if(entry){heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}else if(trigger.current){const button=root.current?.querySelector<HTMLButtonElement>('[data-history-id="'+trigger.current+'"]');button?.focus();trigger.current=null}},[entry])
 function selectCollection(name:Collection){setEntry(null);setCollection(name)}
 useImperativeHandle(ref,()=>({back:()=>entry?setEntry(null):onBack()}),[entry,onBack])
 return <section ref={root} className="history-page" aria-label="História das expedições">
  <header className="history-heading"><div><h1>História das expedições</h1></div></header>
  {!entry?<><nav className="history-collections" aria-label="Coleções narrativas">{collections.map(c=><button key={c.name} type="button" aria-pressed={collection===c.name} onClick={()=>selectCollection(c.name)}><UiIcon name={c.icon}/><span><strong>{c.name}</strong></span></button>)}</nav>
  <section className="history-library" aria-label={'Expedições — '+collection}><h2 className="history-sr-only">{collection}</h2>
   {list.length?<div className="history-card-grid" data-featured={list.length===1}>{list.map(e=><button key={e.id} type="button" className="history-card" aria-label={'Ler história de '+e.name} data-history-id={e.id} onClick={()=>{trigger.current=e.id;setEntry(e)}}><span className="history-card-art">{e.id==='yggdrasil'?<img src={tree} alt=""/>:e.art?<img src={import.meta.env.BASE_URL+e.art} alt=""/>:<UiIcon name="map"/>}</span><span className="history-card-copy">{e.region&&<small>{e.region}</small>}<strong>{e.name}</strong>{!e.available&&<span className="history-status" data-ready={false}>Em preparo</span>}{e.available&&<span className="history-card-link"><UiIcon name="book"/> Ler história <UiIcon name="chevron-right"/></span>}</span>{!e.available&&<UiIcon name="chevron-right"/>}</button>)}</div>:<div className="history-empty"><UiIcon name="orbit"/><h3>Novas crônicas em elaboração</h3><p>Mapas e narrativas em desenvolvimento.</p></div>}
  </section></>:<div ref={story} className="history-reader" role="region" aria-label={'História de '+entry.name}><h2 className="history-sr-only" ref={heading} tabIndex={-1}>História de {entry.name}</h2><Story entry={entry} onPlay={onPlay}/></div>}
 </section>
})
export default History
