import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'
import {encounterPair} from '../game/encounterCatalog'
import {clipForAtomicNumber} from '../game/librasClips'
import science from '../game/atlasScience.json'
import atlasContext from '../game/atlasContext.json'
import LibrasVideo from './LibrasVideo'
import MediaCardArt from './MediaCardArt'
import UiIcon from './UiIcon'
import './periodicAtlas.css'

const playable=new Set(playableElements.map(e=>e.atomic))
const elements=atoms.map(a=>({...a,...science[a.z-1],row:a.row,col:a.col,playable:playable.has(a.z)}))
const groups=Array.from({length:18},(_,i)=>i+1)
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const format=(v:number|null|undefined,unit='')=>v==null?'Não disponível':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:5}).format(v)+(unit?' '+unit:'')
type Entry=typeof elements[number]
type Editorial={z:number;slug:string;context:string;origin:string;references:{text:string;url:string|null}[];art:{path:string;alt:string;sha256:string};source_path:string;source_sha256:string}
const editorialByZ=new Map((atlasContext as Editorial[]).map(entry=>[entry.z,entry]))
function ElementArt({e,editorial}:{e:Entry;editorial?:Editorial}){
 const [failed,setFailed]=useState(false)
 return <figure className="atlas-element-art" data-art-z={e.z} data-art-state={!editorial||failed?'fallback':'original'}>{editorial&&!failed?<img src={import.meta.env.BASE_URL+editorial.art.path} alt={editorial.art.alt} width={640} height={427} decoding="async" onError={()=>setFailed(true)}/>:<span className="atlas-element-art-fallback" aria-label="Gravura indisponível"><UiIcon name="book"/></span>}</figure>
}
type Tab='properties'|'context'|'resources'|'sources'
const tabs:ReadonlyArray<[Tab,string]>=[['properties','Propriedades'],['context','Contexto'],['resources','Jogo e Libras'],['sources','Referências']]
const properties=(e:Entry)=>[
 ['Massa atômica / número de massa',e.mass??'Não disponível'],
 ['Configuração eletrônica',(e.config??'Não disponível')+(e.predictedConfig?' (prevista)':'')],
 ['Estado físico de referência',e.state??'Não disponível'],
 ['Eletronegatividade (Pauling)',format(e.en)],
 ['1ª energia de ionização',format(e.ei,'eV')],
 ['Raio '+(e.radiusType==='vdW'?'de van der Waals':'covalente'),format(e.radius,'pm')],
 ['Fusão',format(e.fusion,'°C')],['Ebulição',format(e.boiling,'°C')]
]
export default function PeriodicAtlas(){
 const [query,setQuery]=useState(''),[scope,setScope]=useState('all'),[family,setFamily]=useState('all'),[period,setPeriod]=useState('all')
 const [mode,setMode]=useState<'table'|'list'>('table')
 const [wide,setWide]=useState(()=>window.matchMedia('(min-width: 1100px)').matches)
 const [selected,setSelected]=useState(1),[detail,setDetail]=useState(false),[collapsed,setCollapsed]=useState(false),[zoom,setZoom]=useState(false),[tab,setTab]=useState<Tab>('properties')
 const [compare,setCompare]=useState(false),[other,setOther]=useState(8),[prop,setProp]=useState('en')
 const [original,setOriginal]=useState(false),[filtersOpen,setFiltersOpen]=useState(false)
 const tableScroll=useRef<HTMLDivElement>(null)
 const restoreFocus=useRef(false)
 useEffect(()=>{if(!zoom&&tableScroll.current)tableScroll.current.scrollLeft=0},[zoom,mode])
 const browser=useRef<HTMLDivElement>(null),heading=useRef<HTMLHeadingElement>(null),last=useRef<HTMLElement|null>(null),originalDialog=useRef<HTMLDialogElement>(null),originalTrigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{const m=window.matchMedia('(min-width: 1100px)');const update=()=>setWide(m.matches);m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[])
 useEffect(()=>{if(!wide&&detail){heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}},[detail,wide,selected])
 useEffect(()=>{const d=originalDialog.current;if(original&&!d?.open)d?.showModal();else if(!original&&d?.open)d.close()},[original])
 const e=elements[selected-1],pair=encounterPair(atoms[selected-1]),clip=clipForAtomicNumber(selected)
 const editorial=editorialByZ.get(e.z)
 const visible=elements.filter(a=>(scope==='all'||a.playable)&&(family==='all'||(family==='series'?a.group==null:String(a.group)===family))&&(period==='all'||String(a.period)===period)&&(!query.trim()||norm(a.name??'').includes(norm(query))||norm(a.symbol).includes(norm(query))||String(a.z)===query.trim()))
 const shown=new Set(visible.map(a=>a.z))
 function choose(z:number,target:HTMLElement){last.current=target;setSelected(z);setCollapsed(false);if(wide)setZoom(false);setDetail(true);setTab('properties')}
 // Restore focus in the same committed layout, before the user can start another search.
 useLayoutEffect(()=>{if(!detail&&restoreFocus.current){restoreFocus.current=false;last.current?.focus({preventScroll:true})}},[detail])
 function back(){restoreFocus.current=true;setDetail(false)}
 function reset(){setQuery('');setScope('all');setFamily('all');setPeriod('all')}
 const filterCount=Number(scope!=='all')+Number(family!=='all')+Number(period!=='all')
 const hiddenBrowser=!wide&&detail
 const panelCollapsed=collapsed||(wide&&mode==='table'&&zoom)
 const focused=wide&&detail&&!panelCollapsed&&mode==='list'&&visible.length<=3
 const tabIcons={properties:'chart',context:'book',resources:'hand',sources:'info'} as const
 const compareKey=prop as 'en'|'ei'|'radius'|'fusion'|'boiling'
 const otherElement=elements[other-1]
 const unit=prop==='ei'?'eV':prop==='radius'?'pm':prop==='en'?'':'°C'
 const validCompare=e[compareKey]!=null&&otherElement[compareKey]!=null&&(prop!=='radius'||e.radiusType===otherElement.radiusType)&&(!['fusion','boiling'].includes(prop)||!!e.temperatureComparable&&!!otherElement.temperatureComparable)
 return <section className="periodic-atlas" aria-label="Consulta do Atlas" data-layout={wide?'desktop':'compact'} data-detail={detail} data-collapsed={panelCollapsed} data-mode={mode} data-focused={focused} data-tab={tab}>
  <div className="atlas-study-toolbar" hidden={hiddenBrowser}>
   <label className="atlas-study-search"><span className="atlas-search-label">Pesquisar elemento</span><input aria-label="Pesquisar elemento" type="search" value={query} onChange={v=>setQuery(v.target.value)} placeholder="Nome, símbolo ou Z"/></label>
   {!wide&&<button className="atlas-study-filter-toggle atlas-icon-control" type="button" aria-label={filterCount?`Filtros (${filterCount})`:'Filtros'} title="Filtros" aria-expanded={filtersOpen} aria-controls="atlas-study-filters" onClick={()=>setFiltersOpen(v=>!v)}><UiIcon name="actions"/><span className="atlas-control-text">Filtros</span>{filterCount>0&&<span className="atlas-filter-count">{filterCount}</span>}</button>}
   <div className="atlas-study-filters" id="atlas-study-filters" hidden={!wide&&!filtersOpen}>
   <label><span>Acervo</span><select aria-label="Acervo" value={scope} onChange={v=>setScope(v.target.value)}><option value="all">118 elementos</option><option value="play">50 jogáveis</option></select></label>
   <label><span>Família</span><select aria-label="Família" value={family} onChange={v=>setFamily(v.target.value)}><option value="all">Todas</option>{groups.map(g=><option key={g} value={g}>Grupo {g}</option>)}<option value="series">Lantanídeos e actinídeos</option></select></label>
   <label><span>Período</span><select aria-label="Período" value={period} onChange={v=>setPeriod(v.target.value)}><option value="all">Todos</option>{groups.slice(0,7).map(g=><option key={g} value={g}>{g}</option>)}</select></label>
   <button type="button" onClick={reset} aria-label="Limpar filtros" title="Limpar filtros"><UiIcon name="reset"/></button>
   </div>
  </div>
  <div className="atlas-study-grid">
   <div ref={browser} className="atlas-study-browser" hidden={hiddenBrowser}>
    <div className="atlas-study-controls">
     <div role="group" aria-label="Modo de consulta"><button className="atlas-icon-control" aria-label="Tabela" title="Tabela" aria-pressed={mode==='table'} onClick={()=>setMode('table')}><UiIcon name="atlas"/></button><button className="atlas-icon-control" aria-label="Lista" title="Lista" aria-pressed={mode==='list'} onClick={()=>setMode('list')}><UiIcon name="book"/></button></div>
     <span role="status">{visible.length} de 118</span>
     <button ref={originalTrigger} onClick={()=>setOriginal(true)} title="Atlas físico" aria-label="Visualizar Atlas físico"><UiIcon name="map"/></button>
     {mode==='table'&&<button onClick={()=>setZoom(v=>!v)} aria-pressed={zoom} title={zoom?'Ajustar tabela':'Ampliar tabela'} aria-label={zoom?'Ajustar tabela':'Ampliar tabela'}><UiIcon name={zoom?'minimize':'maximize'}/></button>}
     {wide&&panelCollapsed&&!zoom&&<button onClick={()=>setCollapsed(false)} aria-label="Abrir ficha" title="Abrir ficha"><UiIcon name="panel-open"/></button>}
    </div>
    {visible.length===0&&<p role="status">Nenhum elemento corresponde aos filtros.</p>}
    {mode==='table'?<><div ref={tableScroll} className="atlas-study-scroll" role="region" aria-label="Tabela periódica navegável" tabIndex={0} data-zoom={zoom}>
     <div className="atlas-study-table" role="group" aria-label="Tabela periódica de consulta">
      {groups.map(g=><span key={'g'+g} className="atlas-study-axis" style={{gridColumn:g,gridRow:1}}>{g}</span>)}
      {[6,7].map((r,i)=><span key={'series'+r} className="atlas-study-series" style={{gridColumn:3,gridRow:r+1}} title={i?'Actinídeos: 89–103':'Lantanídeos: 57–71'}>{i?'89–103':'57–71'}</span>)}
      {elements.map(a=><button key={a.z} type="button" className="atlas-study-cell" data-z={a.z} data-group={a.group??'series'} data-playable={a.playable} data-match={shown.has(a.z)} aria-pressed={selected===a.z} disabled={!shown.has(a.z)} title={a.name??a.symbol} aria-label={a.z+' · '+a.name+' · '+a.symbol} style={{gridColumn:a.col,gridRow:a.row+1}} onClick={ev=>choose(a.z,ev.currentTarget)}><small>{a.z}</small><b>{a.symbol}</b><span>{a.name}</span></button>)}
     </div>
    </div><div className="atlas-study-legend"><span><i data-kind="play"/> Jogáveis (50)</span><span><i data-kind="ref"/> Consulta (68)</span><span><i data-kind="selected"/> Selecionado</span></div><p className="atlas-study-overview-note">{zoom?'Deslize a tabela para consultar as células ampliadas.':'Visão geral · amplie ou use a lista para uma leitura detalhada.'}</p></>:<div className="atlas-study-list" role="group" aria-label="Lista de elementos">{visible.map(a=><button type="button" key={a.z} data-z={a.z} aria-pressed={selected===a.z} onClick={ev=>choose(a.z,ev.currentTarget)}><b>{a.symbol}</b><span><strong>{a.name}</strong><small>{a.z} · {a.category}</small></span><small>{a.playable?'Jogável':'Consulta'}</small><UiIcon name="chevron-right"/></button>)}</div>}
   </div>
   {((wide&&!panelCollapsed)||(!wide&&detail))&&<section className="atlas-study-detail" aria-label="Ficha do elemento">
    <div className="atlas-study-detail-top"><button type="button" onClick={()=>wide?setCollapsed(true):back()} aria-label={wide?'Recolher ficha':'Voltar à consulta'} title={wide?'Recolher ficha':'Voltar à consulta'}><UiIcon name={wide?'panel-close':'chevron-left'}/>{!wide&&<span className="atlas-control-text">Voltar à consulta</span>}</button><span>{e.playable?'Elemento jogável':'Consulta científica'}</span></div>
    <div className="atlas-study-identity"><ElementArt key={e.z} e={e} editorial={editorial}/><div className="atlas-study-identification"><h2 ref={heading} tabIndex={-1}>{e.name}</h2><p className="atlas-element-meta"><strong className="atlas-element-number" aria-label={'Número atômico '+e.z}>{e.z}</strong><strong className="atlas-element-symbol" aria-label={'Símbolo '+e.symbol}>{e.symbol}</strong><span>{e.category}</span></p><p className="atlas-element-position">{e.group==null?'Série interna':'Grupo '+e.group} · Período {e.period}</p>{editorial&&<p className="atlas-element-caption">{editorial.art.alt}</p>}</div></div>
    <div role="group" className="atlas-study-tabs" aria-label="Seções da ficha">{tabs.filter(([id])=>id!=='resources'||e.playable).map(([id,label])=><button key={id} className="atlas-icon-control atlas-tab-control" aria-label={label} title={label} aria-pressed={tab===id} onClick={()=>setTab(id)}><UiIcon name={tabIcons[id]}/><span className="atlas-control-text">{label}</span></button>)}</div>
    {tab==='properties'&&<><dl className="atlas-study-properties"><div><dt>Bloco</dt><dd>{e.block??'Não disponível'}</dd></div>{properties(e).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{e.temperatureNote&&<p className="atlas-study-note">{e.temperatureNote}</p>}{e.mass?.startsWith('[')&&<p className="atlas-study-note">Colchetes indicam número de massa de um isótopo, não massa atômica média.</p>}
      <button className="atlas-study-compare-toggle" aria-label="Comparar propriedades" title="Comparar propriedades" aria-expanded={compare} onClick={()=>setCompare(v=>!v)}><UiIcon name="chart"/><span className="atlas-control-text">Comparar propriedades</span></button>
      {compare&&<div className="atlas-study-comparison"><label>Comparar com<select aria-label="Comparar com" value={other} onChange={v=>setOther(Number(v.target.value))}>{elements.map(a=><option key={a.z} value={a.z}>{a.z} · {a.name}</option>)}</select></label><label>Propriedade<select aria-label="Propriedade" value={prop} onChange={v=>setProp(v.target.value)}><option value="en">Eletronegatividade</option><option value="ei">1ª ionização</option><option value="radius">Raio</option><option value="fusion">Fusão</option><option value="boiling">Ebulição</option></select></label><dl><div><dt>{e.name}</dt><dd>{format(e[compareKey],unit)}</dd></div><div><dt>{otherElement.name}</dt><dd>{format(otherElement[compareKey],unit)}</dd></div></dl><p className="atlas-study-note">{validCompare?'Valores de referência; consulte condições e métodos das fontes.':'Comparação direta indisponível: valor ausente, definição de raio distinta ou condição especial de temperatura.'}</p></div>}
    </>}
    {tab==='context'&&<div className="atlas-study-context"><h3>Contexto e aplicações</h3><p>{editorial?.context??'Conteúdo contextual em importação.'}</p><h3>Ocorrência e obtenção</h3><p>{editorial?.origin??'Conteúdo de obtenção em importação.'}</p><p className="atlas-study-note">A gravura representa um contexto de uso, ocorrência ou pesquisa, não necessariamente uma amostra pura. Textos do Cordel dos Elementos; revisão científica independente e complementação histórica pendentes.</p>{pair.b&&<><h3>Informações da carta de investigação</h3><p>{pair.b.description}</p></>}</div>}
    {tab==='resources'&&e.playable&&<div className="atlas-study-resources"><div className="atlas-study-cards">{[pair.a,pair.b].map((card,i)=>card&&<a key={card.id} href={import.meta.env.BASE_URL+card.art} target="_blank" rel="noopener noreferrer" aria-label={'Ampliar carta '+(i?'B':'A')} title={'Ampliar carta '+(i?'B':'A')}><MediaCardArt src={import.meta.env.BASE_URL+card.art} alt={'Carta '+(i?'B':'A')+' · '+e.name} eager/><span className="atlas-card-action" aria-hidden="true"><UiIcon name="maximize"/><b>{i?'B':'A'}</b></span></a>)}</div>{clip&&<div className="atlas-study-video"><LibrasVideo key={e.z} z={e.z} identified compact/></div>}</div>}
    {tab==='sources'&&<div className="atlas-study-context"><h3>Origem das informações</h3><p>Base textual do Cordel dos Elementos. Valores ausentes são preservados, sem estimativas novas; revisão científica independente em andamento.</p><a href={'https://quimicaifbacampusvca.github.io/tabela-periodica/elementos/'+e.slug+'/'} target="_blank" rel="noopener noreferrer">Referências e ficha científica de origem</a>{editorial&&<><h3>Referências da ficha de origem</h3><ul className="atlas-study-references">{editorial.references.map((r,i)=><li key={i}>{r.url?<a href={r.url} target="_blank" rel="noopener noreferrer">{r.text}</a>:r.text}</li>)}</ul></>}<p>As condições de referência e as notas da fonte devem ser consideradas na interpretação dos valores.</p></div>}
   </section>}
  </div>
  <dialog ref={originalDialog} className="atlas-study-original" aria-label="Atlas físico original" onCancel={()=>setOriginal(false)} onClose={()=>{setOriginal(false);originalTrigger.current?.focus()}}><button onClick={()=>setOriginal(false)} aria-label="Fechar Atlas físico"><UiIcon name="x"/> Fechar</button>{original&&<img src={import.meta.env.BASE_URL+'atlas-conquistas.webp'} alt="Atlas de domínios original impresso"/>}</dialog>
 </section>
}
