import {useEffect,useRef,useState} from 'react'
import OnlineRoom from './OnlineRoom'
import LocalGame from './LocalGame'
import elements from './game/elementCatalog.json'
import {cards,cardArt} from './game/effectCards'
import {playableElements} from './game/board'
import {Guardian,GuardianPicker,PhysicalAtlas,guardians} from './components/PhysicalBoards'
import tree from './assets/yggdrasil-v2.png'
import './expedition.css'
import LivingCard from './components/LivingCard'
import DeckShowcase from './components/DeckCarousel'
import CardDetail from './components/CardDetail'
import LibrasManual from './components/LibrasManual'
import LibrasVideo from './components/LibrasVideo'
import {atomicNumberForCard} from './game/librasClips'
import {encounterPair} from './game/encounterCatalog'
import {atoms} from './game/localAtoms'
import './components/livingCards.css'
import './components/cardLibrary.css'
import './components/navigationDrawer.css'
import './components/gameHeader.css'
import './components/playModes.css'
import './components/homeLayout.css'

const pages=['Início','Jogar','Casual','Baralhos','Cartas','Materiais','Atlas','Regras','Libras','Amigos','Configurações','Perfil','Tutorial','História','Treino','Online','Local']
const navigation=[
 {label:'Partidas',items:[['Início','home'],['Jogar','play']]},
 {label:'Exploração e aprendizagem',items:[['Baralhos','cards'],['Atlas','periodic'],['Libras','hand'],['Treino','target'],['Tutorial','book'],['História','map']]},
 {label:'Recursos e preferências',items:[['Materiais','boardkit'],['Regras','rulebook'],['Amigos','people'],['Perfil','profile'],['Configurações','settings']]}
]
const iconPaths:Record<string,string>={profile:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M4 21v-2a8 8 0 0 1 16 0v2',table:'M3 5h18v13H3Z M7 18v3 M17 18v3 M7 8h4v4H7Z M14 9h4 M14 13h4 M7 15h4',network:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M4 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M20 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M12 11v3 M12 14H4v2 M12 14h8v2',periodic:'M2 4h4v4H2Z M18 4h4v4h-4Z M2 10h4v4H2Z M8 10h4v4H8Z M14 10h8v4h-8Z M2 16h4v4H2Z M8 16h4v4H8Z M14 16h4v4h-4Z M20 16h2v4h-2Z',hand:'M7 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-3l-3-5a1.5 1.5 0 0 1 2.5-1.7L7 14',boardkit:'M2 5h15v15H2Z M5 8h3v3H5Z M11 8h3v3h-3Z M5 14h3v3H5Z M11 14h3v3h-3Z M17 10h5v10h-5 M19.5 13h.01 M19.5 17h.01',rulebook:'M3 4h6l3 3 3-3h6v16h-6l-3 2-3-2H3Z M12 7v15 M5 9l1 1 2-2 M5 14l1 1 2-2 M15 9h3 M15 14h3',home:'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',play:'M8 4v16l13-8Z',book:'M3 5h6l3 3 3-3h6v15h-6l-3 2-3-2H3Z M12 8v14',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z M9 3v15 M15 6v15',cards:'M7 3h13v17H7Z M4 6H2v16h13',grid:'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z',bag:'M4 8h16l1 13H3Z M8 8V6a4 4 0 0 1 8 0v2',spark:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',people:'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 9v-2a6 6 0 0 1 12 0v2 M16 4a4 4 0 0 1 0 8m1 2a6 6 0 0 1 5 6',shop:'M3 9 5 3h14l2 6v3H3Z M5 12v9h14v-9 M9 21v-6h6v6',flag:'M4 22V3m0 1c5-3 10 3 16 0v12c-6 3-11-3-16 0',trophy:'M7 3h10v6a5 5 0 0 1-10 0Z M7 5H3v3a4 4 0 0 0 4 4 M17 5h4v3a4 4 0 0 1-4 4 M12 14v6 M7 21h10',settings:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',arrow:'M5 12h14m-6-6 6 6-6 6'}
function NavIcon({name}:{name:string}){return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[name]||iconPaths.spark}/></svg>}
const decks:Record<string,string>={C:'Cotidiano',D:'Desafio',A:'Acontecimento'}
// Display names belong to the consultation library, not to blind encounters.
const referenceByNumber=new Map(elements.filter(c=>c.deck==='elementosA').map(c=>[atomicNumberForCard(c.id),c]))
const catalog=[...elements.map(c=>{
 const reference=referenceByNumber.get(atomicNumberForCard(c.id))
 const elementName=reference?.name??c.name
 const elementSymbol=reference?.id.split('_').pop()??''
 const type=c.deck==='elementosA'?'Conquista (A)':'Investigação (B)'
 return {...c,name:elementName+' — '+type,elementName,elementSymbol,art:import.meta.env.BASE_URL+c.art}
}),...cards.map(c=>({...c,elementName:'',elementSymbol:'',deck:c.id[0],art:cardArt(c.id)}))]
const catalogDecks:Record<string,string>={'elementosA':'A · Conquista','elementosB':'B · Investigação',...decks}
const deckDescriptions:Record<string,string>={elementosA:'Referência dos elementos e seus dados químicos.',elementosB:'Datilologia e pistas para identificar os elementos.',C:'Química em contextos do cotidiano.',D:'Questões de química e posição na tabela.',A:'Eventos que modificam o percurso ou o turno.'}
const previewCards=['elementosA','elementosB','C','D','A'].map((id,index)=>{
 const samples=['elemento-A001_H','elemento-B33','C02','D03','A01']
 const sample=catalog.find(c=>c.id===samples[index]&&c.deck===id)!
 return {id,name:catalogDecks[id],src:sample.art,example:sample.elementName||sample.name,description:deckDescriptions[id],sampleId:sample.id}
})
const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const groups=[1,2,13,14,15,16,17,18]
const legacy:Record<string,string>={'Meus baralhos':'Baralhos','Editar baralho':'Baralhos','Coleção':'Baralhos','Inventário':'Materiais','Descobertas':'Atlas','Loja':'Materiais','Missões':'Regras','Classificação':'Regras'}
function route(){
 if(/(?:^#|[&?])sala=/i.test(location.hash))return 'Online'
 const name=Object.keys(legacy).find(p=>location.hash==='#'+encodeURIComponent(p))
 if(name)return legacy[name]
 const page=pages.find(p=>location.hash==='#'+encodeURIComponent(p))
 return page??(new URLSearchParams(location.search).get('modo')==='local'?'Local':sessionStorage.getItem('raizes-room-id')?'Online':'Início')
}
function go(page:string){location.hash=encodeURIComponent(page)}
export default function App(){
 const [page,setPage]=useState(route),[deck,setDeck]=useState('todos'),[libraryOrigin,setLibraryOrigin]=useState('Início'),[selected,inspect]=useState(''),[search,filter]=useState('')
 const [libraryLayout,setLibraryLayout]=useState('auto')
 const isLibrary=page==='Baralhos'||page==='Cartas'
 const [guardian,pick]=useState(()=>{const n=Number(localStorage.getItem('raizes-guardian'));return Number.isInteger(n)&&n>=1&&n<=4?n:1})
 const [arena,setArena]=useState(()=>localStorage.getItem('raizes-arena')!=='flat')
 const [nickname,setNickname]=useState(()=>localStorage.getItem('raizes-profile-name')||'Explorador'),[menuOpen,setMenuOpen]=useState(false)
 const menuDialog=useRef<HTMLDialogElement>(null)
 const menuTrigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  const dialog=menuDialog.current
  if(!dialog)return
  if(menuOpen&&!dialog.open){dialog.showModal()}
  if(!menuOpen&&dialog.open){dialog.close();menuTrigger.current?.focus({preventScroll:true})}
  if(menuOpen){const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}}
 },[menuOpen,page])
 const [invite,setInvite]=useState(''),[step,setStep]=useState(0),[answer,setAnswer]=useState('')
 useEffect(()=>{const change=()=>{setPage(route());inspect('');filter('');setAnswer('');setStep(0);setMenuOpen(false)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[])
 function open(id:string){inspect(id)}
 if(page==='Local')return <LocalGame onExit={()=>go('Jogar')}/>
 if(page==='Online')return <OnlineRoom onHome={()=>go('Jogar')}/>
 const card=catalog.find(c=>c.id===selected)
 const element=playableElements[step%playableElements.length]
 function chooseGuardian(id:number){pick(id);localStorage.setItem('raizes-guardian',String(id))}
 function chooseDeck(id:string){setDeck(id);filter('');inspect('');if(!isLibrary){setLibraryOrigin(page);go('Cartas')}}
 const visibleCards=catalog.filter(c=>(deck==='todos'||c.deck===deck)&&normalize(c.name+' '+c.elementSymbol+' '+c.id+' '+c.description+' '+catalogDecks[c.deck]).includes(normalize(search)))
 const cardIndex=visibleCards.findIndex(c=>c.id===selected)
 const subtitles:Record<string,string>={'Jogar':'Escolha uma modalidade de expedição.','Casual':'Organize sua mesa e convide os participantes.','Baralhos':'Conheça a função e a arte de cada baralho oficial.','Cartas':'Selecione uma carta para consultar seu conteúdo.','Materiais':'Conheça os tabuleiros, guardiões e dados.','Atlas':'Conheça os elementos e as famílias que podem ser conquistadas.','Regras':'Entenda o objetivo, o percurso e as condições de vitória.','Libras':'Consulte a datilologia e as pistas das cartas B.','Amigos':'Encontre uma sala através de um convite.','Configurações':'Ajuste as preferências deste dispositivo.','Perfil':'Personalize sua identidade local.','Tutorial':'Aprenda o percurso de uma partida.','História':'Descubra os capítulos de Yggdrasil.','Treino':'Pratique os símbolos dos elementos.'}
 const activePage=page==='Casual'?'Jogar':page==='Cartas'?'Baralhos':page
 const bCards=elements.filter(c=>c.deck==='elementosB')
 const practiceB=bCards[step%bCards.length]
 const practiceZ=practiceB?atomicNumberForCard(practiceB.id):undefined
 const practiceA=practiceZ!==undefined?encounterPair(atoms[practiceZ-1]).a:undefined
 const navButton=(name:string,icon:string)=><button key={name} aria-current={activePage===name?'page':undefined} onClick={()=>{go(name);setMenuOpen(false)}}><NavIcon name={icon}/><span>{name}</span></button>
 return <main className="exp-shell exp-v2 exp-game-menu" data-page={page}>
 <header className="exp-topbar game-header game-header-lobby">
 <div className="game-header-leading"><button ref={menuTrigger} className="exp-mobile-menu game-header-menu" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="exp-navigation" onClick={()=>setMenuOpen(true)}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h12M4 18h16"/></svg><span>Menu</span></button>
 {page!=='Início'&&<button className="exp-brand game-header-home" onClick={()=>go('Início')} aria-label="Raízes da Matéria — início" title="Voltar ao início"><img className="raizes-brand-icon" src={import.meta.env.BASE_URL+'logo-raizes.png'} alt="" width={38} height={38}/></button>}</div>
 <div className="game-header-context" aria-label={'Área atual: '+page}><span className="game-header-ornament" aria-hidden="true"/><div className="game-header-context-copy"><small>{page==='Início'?'Expedição de Yggdrasil':'Raízes da Matéria'}</small><span>{isLibrary?'Biblioteca de cartas':page==='Casual'?'Jogar':page}</span></div><span className="game-header-ornament" aria-hidden="true"/></div>
 <div className="exp-top-actions game-header-actions"><button className="exp-top-quiet game-header-settings" aria-label="Configurações" title="Configurações" onClick={()=>go('Configurações')}><NavIcon name="settings"/><span>Configurações</span></button><button className="exp-profile-button game-header-profile" aria-label="Abrir perfil" onClick={()=>go('Perfil')}><Guardian seat={guardian} size={40}/><span><strong>{nickname||'Explorador'}</strong><small>Guardião · perfil local</small></span></button></div></header>
 <dialog ref={menuDialog} id="exp-navigation" className="exp-nav-dialog" aria-labelledby="exp-menu-heading" onCancel={e=>{e.preventDefault();setMenuOpen(false)}} onClose={()=>setMenuOpen(false)} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setMenuOpen(false)}}}>
 <aside className="exp-sidebar is-open exp-drawer"><div className="exp-drawer-head"><div className="exp-drawer-title"><img src={import.meta.env.BASE_URL+'logo-raizes.png'} alt="" width={44} height={44}/><div><strong id="exp-menu-heading">Menu</strong><small>Raízes da Matéria</small></div></div><button type="button" className="exp-drawer-close" aria-label="Fechar menu" onClick={()=>setMenuOpen(false)}><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <nav aria-label="Navegação principal">{navigation.map(group=><section key={group.label}><p>{group.label}</p>{group.items.map(([name,icon])=>navButton(name,icon))}</section>)}</nav><div className="exp-sidebar-footer"><span>✦</span> Edição digital · Yggdrasil</div></aside></dialog>
 <div className="exp-workspace">
 <article className="exp-content" key={page}>{!isLibrary&&<>{page!=='Início'&&<button className="exp-back" onClick={()=>go(page==='Casual'?'Jogar':'Início')}>← Voltar</button>}<h1 className={page==='Início'?'exp-home-heading':''}>{page==='Início'?'Raízes da Matéria':page}</h1>{page!=='Início'&&<p className="exp-page-intro">{subtitles[page]}</p>}</>}
 {page==='Início'&&<section className="home-lobby-v4" aria-label="Expedição de Yggdrasil">
 <div className="home-identity-v4"><div className="home-identity-mark"><img className="raizes-brand-hero" src={import.meta.env.BASE_URL+'logo-raizes.png'} alt="" width={128} height={128}/></div><div className="home-identity-copy"><span>Uma jornada pelo universo dos elementos</span><h2>Raízes <em>da Matéria</em></h2><p>Explore Yggdrasil. Identifique elementos. Conquiste uma família.</p></div></div>
 <section className="home-play-panel home-play-exclusive home-play-v4" aria-label="Iniciar partida"><LivingCard className="home-play-button home-play-feature living-play" onClick={()=>go('Jogar')} aria-label="Jogar — escolher modalidade"><span className="home-play-feature-copy"><span className="home-play-kicker">Sua expedição começa aqui</span><strong>Jogar</strong><small>Escolha como explorar Yggdrasil.</small><span className="home-play-link">Escolher modalidade <NavIcon name="arrow"/></span></span><span className="home-play-illustration" aria-hidden="true"><img src={tree} alt="" loading="eager"/><span className="home-play-emblem"><NavIcon name="play"/></span><span className="home-play-guardian-row">{[1,2,3,4].map(seat=><Guardian key={seat} seat={seat} size={40}/>)}</span></span></LivingCard></section>
 <DeckShowcase cards={previewCards} total={catalog.length} onOpen={()=>chooseDeck('todos')} onInspect={id=>{setDeck('todos');filter('');inspect(id)}}/>
 <nav className="home-quick-v3 home-shortcuts-v4" aria-label="Acessos rápidos">{[['Atlas','periodic','118 elementos'],['Libras','hand','Datilologia e identificação'],['Materiais','boardkit','Componentes do jogo'],['Regras','rulebook','Aprenda a jogar']].map(([name,icon,detail])=><LivingCard key={name} className={'living-quick home-shortcut-'+icon} onClick={()=>go(name)}><span className="home-shortcut-art" aria-hidden="true">{name==='Atlas'?<img src={import.meta.env.BASE_URL+'atlas-conquistas.webp'} alt=""/>:name==='Libras'?<img className="home-shortcut-libras" src={import.meta.env.BASE_URL+elements.find(e=>e.deck==='elementosB')!.art} alt=""/>:name==='Materiais'?<><img src={tree} alt=""/><span className="home-material-guardians"><Guardian seat={1} size={35}/><Guardian seat={2} size={35}/></span></>:<span className="home-rule-art"><NavIcon name="rulebook"/></span>}<span className="home-quick-icon"><NavIcon name={icon}/></span></span><span className="home-quick-copy"><strong>{name}</strong><small>{detail}</small></span><span className="home-shortcut-arrow"><NavIcon name="arrow"/></span></LivingCard>)}</nav>
 </section>}
 {page==='Jogar'&&<section className="journey-mode-section play-modes-v2" aria-label="Escolher modalidade"><div className="play-mode-head"><p>Escolha como deseja participar da expedição.</p></div><div className="journey-mode-grid">{[
 {id:'Local',icon:'table',name:'Mesa local',label:'Partida · mesmo aparelho',detail:'Reúna 2 a 4 jogadores e um mestre. Percorra Yggdrasil em uma mesa compartilhada.',action:'Preparar mesa',tone:'forest',tag:'2–4 jogadores'},
 {id:'Online',icon:'network',name:'Mesa online',label:'Partida · por convite',detail:'Crie uma sala ou entre com um código. Cada participante usa seu próprio dispositivo.',action:'Abrir sala',tone:'water',tag:'Multiplayer'},
 {id:'Treino',icon:'target',name:'Treino',label:'Prática individual',detail:'Exercite o reconhecimento dos símbolos químicos antes de entrar em uma partida.',action:'Começar treino',tone:'amber',tag:'Sem partida'},
 {id:'Tutorial',icon:'book',name:'Tutorial',label:'Aprenda as regras',detail:'Conheça os guardiões, o lançamento dos dados, os encontros e a condição de vitória.',action:'Aprender a jogar',tone:'plum',tag:'Primeiros passos'}
 ].map(mode=><LivingCard key={mode.id} className={'journey-mode-card play-portal journey-'+mode.tone} data-mode={mode.id} onClick={()=>go(mode.id)} aria-label={mode.name+' — '+mode.detail}><div className="journey-art play-portal-art" aria-hidden="true"><div className="journey-art-inner"><span className="journey-art-seal"><NavIcon name={mode.icon}/></span><span className="play-art-emblem"><img src={import.meta.env.BASE_URL+'logo-raizes.png'} alt=""/></span>{mode.id==='Local'?<div className="play-local-scene"><img className="journey-map-art" src={tree} alt=""/><div className="journey-guardians">{[1,2,3,4].map(seat=><Guardian key={seat} seat={seat} size={74}/>)}</div></div>:mode.id==='Online'?<><svg className="journey-network-lines" viewBox="0 0 240 160" fill="none"><path d="M120 80 42 35M120 80 198 35M120 80 42 125M120 80 198 125" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5"/><circle cx="120" cy="80" r="50" stroke="currentColor" strokeWidth="1" opacity=".45"/></svg><div className="journey-network-guardians">{[1,2,3,4].map(seat=><Guardian key={seat} seat={seat} size={74}/>)}</div><span className="journey-network-center"><NavIcon name="network"/></span></>:mode.id==='Treino'?<div className="journey-sample-cards"><img src={import.meta.env.BASE_URL+elements[0].art} alt=""/><img src={import.meta.env.BASE_URL+elements[1].art} alt=""/></div>:<div className="journey-tutorial-art"><img src={tree} alt=""/><span className="journey-guide-book"><NavIcon name="rulebook"/></span></div>}<span className="play-art-tag">{mode.tag}</span></div></div><div className="journey-mode-copy"><span className="journey-mode-label">{mode.label}</span><strong>{mode.name}</strong><p>{mode.detail}</p><span className="journey-mode-cta">{mode.action}<NavIcon name="arrow"/></span></div></LivingCard>)}</div></section>}
 {page==='Casual'&&<section className="exp-objective-panel"><h2>Escolha sua modalidade em Jogar</h2><p>As mesas local e online agora estão reunidas na seleção de partidas.</p><button onClick={()=>go('Jogar')}>Ir para Jogar <NavIcon name="arrow"/></button></section>}
 {isLibrary&&<section className="card-library library-v2" aria-label="Biblioteca de cartas">
  <h1 className="library-semantic-title">Biblioteca de cartas</h1>
  <div className="library-toolbar"><button type="button" className="library-back" aria-label="← Voltar" title="Voltar" onClick={()=>go(page==='Baralhos'?'Início':libraryOrigin)}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><label className="library-search"><span className="library-semantic-title">Buscar carta</span><input type="search" placeholder="Buscar carta" value={search} onChange={e=>filter(e.target.value)}/></label>{search&&<button className="library-clear" onClick={()=>filter('')} aria-label="Limpar busca">×</button>}</div>
  <div className="library-workspace"><nav className="library-filters" aria-label="Baralhos oficiais">{[['todos','Todos'],...Object.entries(catalogDecks)].map(([id,name])=><button key={id} type="button" aria-label={name} aria-pressed={deck===id} onClick={()=>chooseDeck(id)}><span>{name}</span><small>{id==='todos'?catalog.length:catalog.filter(c=>c.deck===id).length}</small></button>)}</nav>
   <div className="library-gallery"><div className="library-gallery-tools"><span role="status">{visibleCards.length} {visibleCards.length===1?'carta':'cartas'}</span><label className="library-layout-label"><span className="library-semantic-title">Visualização das cartas</span><select aria-label="Visualização das cartas" value={libraryLayout} onChange={e=>setLibraryLayout(e.target.value)}><option value="auto">Automática</option><option value="list">Lista</option>{[1,2,3,4].map(n=><option key={n} value={String(n)}>{n} {n===1?'coluna':'colunas'}</option>)}</select></label></div>
   {visibleCards.length?<div className="exp-cards library-grid" data-layout={libraryLayout}>{visibleCards.map((c,i)=><button key={c.id} aria-label={c.name} onClick={()=>open(c.id)}><img src={c.art} alt="" loading={i<8?'eager':'lazy'} decoding="async"/><span className="library-card-name">{c.name}</span></button>)}</div>:<div className="library-empty"><p>Nenhuma carta encontrada.</p><button onClick={()=>filter('')}>Limpar busca</button></div>}</div>
  </div></section>}
 {card&&<CardDetail card={card} deckName={catalogDecks[card.deck]} purpose={deckDescriptions[card.deck]} index={cardIndex} total={visibleCards.length} onClose={()=>inspect('')} onPrevious={()=>{if(cardIndex>0)inspect(visibleCards[cardIndex-1].id)}} onNext={()=>{if(cardIndex>=0&&cardIndex<visibleCards.length-1)inspect(visibleCards[cardIndex+1].id)}}/>}
 {page==='Atlas'&&<><p className="exp-rule-note">O Atlas reúne os 118 elementos. Os 50 elementos destacados podem ser conquistados durante a partida. Complete uma família elegível para vencer. Nesta tela, a tabela serve apenas para consulta.</p><PhysicalAtlas marks={[]}/><div className="exp-family-grid">{groups.map(g=><section key={g}><h2>Grupo {g}</h2><div>{playableElements.filter(e=>e.group===g).map(e=><span key={e.symbol} title={e.name}>{e.symbol}</span>)}</div></section>)}</div></>}
 {page==='Materiais'&&<><div className="exp-materials"><figure><img src={tree} alt="Mapa oficial de Yggdrasil"/><figcaption>Yggdrasil · Percurso dos guardiões</figcaption></figure><figure><img src={import.meta.env.BASE_URL+'atlas-conquistas.webp'} alt="Atlas de domínios"/><figcaption>Atlas · Conquistas da partida</figcaption></figure></div><h2>Guardiões</h2><div className="exp-family-grid">{guardians.map((name,i)=><section key={name}><Guardian seat={i+1} size={72}/><h2>{name}</h2></section>)}</div><button onClick={()=>go('Baralhos')}>Consultar baralhos oficiais</button></>}
 {page==='Regras'&&<><section className="exp-objective-panel"><span>Condição de vitória</span><h2>Conquiste uma família completa</h2><p>Identifique elementos livres, conquiste seus domínios e complete um dos oito grupos em disputa. A vitória é verificada ao encerrar o turno.</p><button onClick={()=>go('Atlas')}>Consultar famílias no Atlas</button></section><div className="exp-rule-grid">{[['1 · Preparar','Escolha os guardiões, reúna de 2 a 4 participantes na mesa local ou entre na sala criada pelo mestre.'],['2 · Percorrer','Lance os dados e escolha os caminhos conectados de Yggdrasil.'],['3 · Identificar','Responda às pistas e à datilologia. O mestre valida a resposta e registra o domínio de um elemento livre.'],['4 · Resolver encontros','Cotidiano, Desafio e Acontecimento alteram o turno segundo as regras de cada carta.'],['5 · Santuários','Origem: duas identificações por família. Transformação: um duelo de domínio adversário, empate favorece o defensor. Conhecimento: uma identificação escolhida entre até três cartas ocultas da família iniciada (ou escolha inicial de família). Todos retornam à raiz.'],['6 · Encerrar o turno','Confira as famílias no Atlas; se nenhuma estiver completa, passe a vez.']].map(([title,detail])=><section key={title} className="exp-panel"><h2>{title}</h2><p>{detail}</p></section>)}</div><button onClick={()=>go('Tutorial')}>Abrir tutorial</button></>}
 {page==='Libras'&&<><section className="exp-objective-panel"><span>Química e Libras</span><h2>Identificação por datilologia</h2><p>Investigue os elementos com as pistas e a datilologia das cartas B. A datilologia representa letras por configurações das mãos; o manuário reúne recortes audiovisuais de sinalização dos 50 elementos jogáveis, ainda em revisão linguística.</p><button onClick={()=>chooseDeck('elementosB')}>Consultar cartas B</button></section>{practiceB&&practiceA&&<section className="exp-libras-practice exp-panel"><h2>Prática de identificação</h2><img src={import.meta.env.BASE_URL+practiceB.art} alt={practiceB.description}/><p>{practiceB.description}</p>{atomicNumberForCard(practiceB.id)!==undefined&&<LibrasVideo key={practiceB.id} z={atomicNumberForCard(practiceB.id)!} identified={!!answer}/>} {answer?<p role="status">Resposta: {practiceA.name} · {practiceA.description.split(' · ').pop()}</p>:<button onClick={()=>setAnswer('revelada')}>Revelar resposta</button>}<button onClick={()=>{setStep(v=>v+1);setAnswer('')}}>Próxima carta</button></section>}<LibrasManual/></>}
 {page==='Perfil'&&<section className="exp-panel"><label>Nome de exibição neste aparelho <input maxLength={32} value={nickname} onChange={e=>{setNickname(e.target.value);localStorage.setItem('raizes-profile-name',e.target.value)}}/></label><GuardianPicker value={guardian} label="Guardião preferido" onChange={chooseGuardian}/><p>Seu nome e guardião preferido ficam salvos neste dispositivo. O perfil não cria uma conta online.</p></section>}
 {page==='Configurações'&&<label><input type="checkbox" checked={arena} onChange={e=>{setArena(e.target.checked);localStorage.setItem('raizes-arena',e.target.checked?'arena':'flat')}}/> Abrir a árvore online em perspectiva</label>}
 {page==='Amigos'&&<form onSubmit={e=>{e.preventDefault();location.hash='sala='+invite.trim()}}><label>Código da sala de um amigo <input required pattern="[a-fA-F0-9]{8,12}" value={invite} onChange={e=>setInvite(e.target.value)}/></label><button>Entrar por convite</button></form>}
 {page==='Tutorial'&&<><p>{['Escolha seu guardião e entre na sala com o código do mestre.','Lance o dado numérico para saber quantas casas percorrer. O dado de sentido indica avanço, retorno ou livre escolha, quando aplicável.','Ao chegar a uma casa de encontro, resolva a carta correspondente. Nas identificações, o mestre confere a resposta antes de registrar a conquista.','Conquiste os elementos de uma família inteira para vencer.'][step]}</p><button onClick={()=>step===3?go('Jogar'):setStep(step+1)}>{step===3?'Escolher partida':'Continuar'}</button></>}
 {page==='História'&&<><h2>{['A raiz','Os galhos','Os santuários'][step]}</h2><p>{['A expedição começa na raiz de Yggdrasil. Cada guardião procura reunir uma família da tabela.','Nos galhos, encontros de Cotidiano, Desafio e Acontecimento mudam o percurso.','Nos santuários, o guardião identifica elementos livres ou disputa um domínio na Transformação antes de retornar à raiz.'][step]}</p><button onClick={()=>step===2?go('Jogar'):setStep(step+1)}>{step===2?'Escolher partida':'Avançar'}</button></>}
 {page==='Treino'&&<><p>Qual é o símbolo de {element.name}?</p>{[element,playableElements[(step+7)%50]].sort((a,b)=>a.symbol.localeCompare(b.symbol)).map(e=><button key={e.symbol} onClick={()=>setAnswer(e.symbol===element.symbol?'Correto!':'Tente novamente.')}>{e.symbol}</button>)}<p role="status">{answer}</p>{answer==='Correto!'&&<button onClick={()=>{setStep(step+1);setAnswer('')}}>Próximo elemento</button>}</>}
 </article></div></main>
}
