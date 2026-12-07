import {forwardRef,useEffect,useImperativeHandle,useRef,useState} from 'react'
import {expeditions,type Expedition} from '../game/expeditions'
import {Guardian} from '../components/PhysicalBoards'
import UiIcon from '../components/UiIcon'
import tree from '../assets/yggdrasil-v2.png'
import './history.css'

type Collection='Mitológica'|'Raízes do Brasil'|'História da Química'
const collections=[
 {name:'Mitológica',icon:'book',description:'A árvore original e o universo simbólico dos guardiões.'},
 {name:'Raízes do Brasil',icon:'map',description:'Cinco territórios, árvores e paisagens brasileiras.'},
 {name:'História da Química',icon:'orbit',description:'Territórios, épocas e práticas da ciência em elaboração.'}
] as const
const yggChapters=[
 ['A raiz','Na narrativa do jogo, Yggdrasil representa a origem de uma jornada pelo universo dos elementos. Cada guardião percorre seus caminhos em busca de conhecimentos e conquistas.'],
 ['Os galhos','Os ramos representam caminhos e encontros diferentes. A matéria está presente nos desafios, nos acontecimentos e nas experiências do cotidiano.'],
 ['Os santuários','Origem, Conhecimento e Transformação são espaços simbólicos da expedição. Eles representam o início da descoberta, a construção do saber e a transformação da matéria.']
] as const

function Story({entry,onPlay}:{entry:Expedition;onPlay:()=>void}){
 const original=entry.id==='yggdrasil'
 return <div className="history-story">
  <div className="history-story-top"><div className="history-art">{original?<img src={tree} alt="Arte oficial do tabuleiro de Yggdrasil"/>:<div className="history-art-pending"><UiIcon name="map"/><span>Arte do mapa a integrar</span></div>}</div>
  <div className="history-intro"><span className="history-kicker">{entry.collection}{entry.region?' · '+entry.region:''}</span><h2>{entry.name}</h2><span className="history-status" data-ready={entry.available}>{entry.available?'Expedição disponível':'Em desenvolvimento'}</span><p>{entry.description}</p><h3>{original?'Santuários':'Destinos do território'}</h3><ul className="history-destinations">{entry.destinations.map(d=><li key={d}><UiIcon name="map"/><span>{d}</span></li>)}</ul></div></div>
  {original?<section className="history-chapters" aria-label="Capítulos da expedição"><h3>Narrativa do jogo</h3><div className="history-chapter-grid">{yggChapters.map(([title,body],i)=><section key={title} className="history-chapter"><span className="history-kicker">Capítulo {i+1}</span><h4>{title}</h4><p>{body}</p></section>)}</div></section>:<section className="history-chapter"><h3>Contexto cultural e científico</h3><p>O mapa integra a coleção Raízes do Brasil. A narrativa específica, os vínculos com a Química e os textos de cada destino ainda serão desenvolvidos e revisados.</p></section>}
  <section className="history-guardian-section" aria-label="Guardiões da expedição"><h3>Guardiões da expedição</h3>{original?<div className="history-guardians">{entry.guardians.map((name,i)=><div key={name}><Guardian seat={i+1} size={64}/><span>{name}</span></div>)}</div>:<p>Os guardiões próprios deste território ainda estão em desenvolvimento.</p>}</section>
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
  <header className="history-heading"><div><h1>História das expedições</h1><p>Uma jornada pela matéria, pelos territórios e pelo conhecimento.</p></div></header>
  {!entry?<><section className="history-premise"><UiIcon name="book"/><div><h2>Diferentes raízes, uma mesma matéria</h2><p>Os elementos químicos conectam as expedições. Cada território possui sua identidade, seus caminhos e seus guardiões.</p></div></section>
  <nav className="history-collections" aria-label="Coleções narrativas">{collections.map(c=><button key={c.name} type="button" aria-pressed={collection===c.name} onClick={()=>selectCollection(c.name)}><UiIcon name={c.icon}/><span><strong>{c.name}</strong><small>{c.description}</small></span><UiIcon name="chevron-right"/></button>)}</nav>
  <section className="history-library" aria-label={'Expedições — '+collection}><div className="history-library-head"><h2>{collection}</h2><span>{list.length?list.length+' '+(list.length===1?'expedição':'expedições'):'Em elaboração'}</span></div>
   {list.length?<div className="history-card-grid">{list.map(e=><button key={e.id} type="button" className="history-card" aria-label={'Ler história de '+e.name} data-history-id={e.id} onClick={()=>{trigger.current=e.id;setEntry(e)}}><span className="history-card-art">{e.id==='yggdrasil'?<img src={tree} alt=""/>:<UiIcon name="map"/>}</span><span className="history-card-copy"><small>{e.region??e.collection}</small><strong>{e.name}</strong><span className="history-status" data-ready={e.available}>{e.available?'Disponível':'Em preparo'}</span></span><UiIcon name="chevron-right"/></button>)}</div>:<div className="history-empty"><UiIcon name="orbit"/><h3>Novas crônicas em elaboração</h3><p>Os mapas históricos da Química estão sendo desenvolvidos. As histórias serão publicadas quando os territórios e seus contextos estiverem definidos.</p></div>}
  </section></>:<div ref={story} className="history-reader" role="region" aria-label={'História de '+entry.name}><h2 className="history-sr-only" ref={heading} tabIndex={-1}>História de {entry.name}</h2><Story entry={entry} onPlay={onPlay}/></div>}
 </section>
})
export default History
