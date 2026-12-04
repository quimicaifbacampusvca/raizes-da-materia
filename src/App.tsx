import {MaterialTabs} from './components/Materials'
import {useEffect,useState} from 'react'
import OnlineRoom from './OnlineRoom'
import LocalGame from './LocalGame'
import elements from './game/elementCatalog.json'
import {cards,cardArt} from './game/effectCards'
import {playableElements} from './game/board'
import {GuardianPicker} from './components/PhysicalBoards'
import tree from './assets/yggdrasil-v2.png'
import './expedition.css'

const pages=['Início','Jogar','Casual','Baralhos','Coleção','Inventário','Descobertas','Amigos','Loja','Missões','Configurações','Perfil','Tutorial','História','Treino','Classificação','Online','Local']
const decks:Record<string,string>={C:'Cotidiano',D:'Desafio',A:'Acontecimento'}
const catalog=[...cards.map(c=>({...c,deck:c.id[0],art:cardArt(c.id)})),...elements.map(c=>({...c,art:import.meta.env.BASE_URL+c.art}))]
const catalogDecks={'elementosA':'A · Elementos','elementosB':'B · Libras',...decks}
function route(){
 if(/(?:^#|[&?])sala=/i.test(location.hash))return 'Online'
 const page=pages.find(p=>location.hash==='#'+encodeURIComponent(p))
 return page??(new URLSearchParams(location.search).get('modo')==='local'?'Local':sessionStorage.getItem('raizes-room-id')?'Online':'Início')
}
function stored(key:string):string[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function go(page:string){location.hash=encodeURIComponent(page)}
export default function App(){
 const [page,setPage]=useState(route),[deck,setDeck]=useState('C'),[selected,inspect]=useState(''),[search,filter]=useState('')
 const [seen,setSeen]=useState(()=>stored('raizes-descobertas')),[favorites,setFavorites]=useState(()=>stored('raizes-inventario'))
 const [guardian,pick]=useState(()=>Number(localStorage.getItem('raizes-guardian'))||1)
 const [arena,setArena]=useState(()=>localStorage.getItem('raizes-arena')!=='flat')
 const [invite,setInvite]=useState(''),[step,setStep]=useState(0),[answer,setAnswer]=useState('')
 useEffect(()=>{const change=()=>{setPage(route());inspect('');filter('');setAnswer('');setStep(0)};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[])
 function open(id:string){inspect(id);if(!seen.includes(id)){const next=[...seen,id];setSeen(next);localStorage.setItem('raizes-descobertas',JSON.stringify(next))}}
 function favorite(id:string){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];setFavorites(next);localStorage.setItem('raizes-inventario',JSON.stringify(next))}
 if(page==='Local')return <LocalGame onExit={()=>go('Casual')}/>
 if(page==='Online')return <OnlineRoom onLocal={()=>go('Local')} onHome={()=>go('Casual')}/>
 const links=(items:string[])=><nav className="exp-links">{items.map(n=><button key={n} onClick={()=>go(n)}>{n==='Online'?'Sala online':n==='Local'?'Mesa local':n}</button>)}</nav>
 const card=catalog.find(c=>c.id===selected)
 const library=['Baralhos','Coleção','Inventário','Descobertas'].includes(page)
 const element=playableElements[step%playableElements.length]
 function chooseGuardian(id:number){pick(id);localStorage.setItem('raizes-guardian',String(id))}
 function chooseDeck(id:string){setDeck(id);go('Baralhos')}
 const gallery=<>{page==='Baralhos'&&<nav className="exp-links">{Object.entries(catalogDecks).map(([id,name])=><button aria-pressed={deck===id} key={id} onClick={()=>setDeck(id)}>{name}</button>)}</nav>}
 <p>{page==='Inventário'?'Suas cartas favoritas neste aparelho.':page==='Descobertas'?seen.length+' de 136 cartas examinadas neste aparelho.':''}</p>
 <label>Buscar carta <input value={search} onChange={e=>filter(e.target.value)}/></label><div className="exp-cards">{catalog.filter(c=>(page!=='Baralhos'||c.deck===deck)&&(page!=='Inventário'||favorites.includes(c.id))&&(page!=='Descobertas'||seen.includes(c.id))&&(c.name+' '+c.id).toLowerCase().includes(search.toLowerCase())).map(c=><button key={c.id} onClick={()=>open(c.id)}><img src={c.art} alt={c.name}/></button>)}</div>{page!=='Coleção'&&links(['Coleção'])}</>
 return <main className="exp-shell"><header><button onClick={()=>go('Início')}>Raízes da Matéria</button>{links(['Perfil','Loja','Missões','Configurações'])}</header>
 <article>{page!=='Início'&&<button className="exp-back" onClick={()=>go(['Tutorial','Casual','Treino','História','Classificação'].includes(page)?'Jogar':'Início')}>← Voltar</button>}<h1>{page==='Início'?'Raízes da Matéria':page}</h1>
 {page==='Início'&&<><div className="exp-primary"><button className="exp-deck-entry" onClick={()=>go('Baralhos')}><img src={cardArt('C-back')} alt=""/>Baralhos</button><div className="exp-cover" style={{backgroundImage:'linear-gradient(90deg,#102218ed,transparent),url('+tree+')'}}><button onClick={()=>go('Jogar')}>Jogar</button></div></div>{links(['Coleção','Inventário','Descobertas','Amigos'])}</>}
 {page==='Jogar'&&links(['Tutorial','Casual','Treino','História','Classificação'])}
 {page==='Casual'&&links(['Local','Online'])}
 {page==='Coleção'||page==='Loja'?<MaterialTabs key={page} shop={page==='Loja'} guardian={guardian} pick={chooseGuardian} chooseDeck={chooseDeck}>{gallery}</MaterialTabs>:library&&gallery}
 {card&&<dialog open className="exp-detail" aria-label={card.name}><img src={card.art} alt={card.description}/><button onClick={()=>favorite(card.id)}>{favorites.includes(card.id)?'Remover dos favoritos':'Favoritar carta'}</button><button autoFocus onClick={()=>inspect('')}>Fechar</button></dialog>}
 {page==='Perfil'&&<GuardianPicker value={guardian} label="Guardião preferido" onChange={v=>{pick(v);localStorage.setItem('raizes-guardian',String(v))}}/>}
 {page==='Configurações'&&<label><input type="checkbox" checked={arena} onChange={e=>{setArena(e.target.checked);localStorage.setItem('raizes-arena',e.target.checked?'arena':'flat')}}/> Abrir a árvore online em perspectiva</label>}
 {page==='Amigos'&&<form onSubmit={e=>{e.preventDefault();location.hash='sala='+invite.trim()}}><label>Código da sala de um amigo <input required pattern="[a-fA-F0-9]{8,12}" value={invite} onChange={e=>setInvite(e.target.value)}/></label><button>Entrar por convite</button></form>}
 {page==='Missões'&&Object.entries(decks).map(([id,name])=><p key={id}>Explore o baralho {name} · {seen.filter(c=>c.startsWith(id)).length}/12 <button onClick={()=>{setDeck(id);go('Baralhos')}}>Ver cartas</button></p>)}
 {page==='Tutorial'&&<><p>{['Escolha seu guardião e entre na sala com o código do mestre.','Lance os dados e siga os galhos no sentido indicado.','Ao encontrar uma carta, acompanhe a pergunta e a validação do mestre.','Conquiste os elementos de uma família inteira para vencer.'][step]}</p><button onClick={()=>step===3?go('Jogar'):setStep(step+1)}>{step===3?'Escolher partida':'Continuar'}</button></>}
 {page==='História'&&<><h2>{['A raiz','Os galhos','Os santuários'][step]}</h2><p>{['A expedição começa na raiz de Yggdrasil. Cada guardião procura reunir uma família da tabela.','Nos galhos, encontros de Cotidiano, Desafio e Acontecimento mudam o percurso.','Nos santuários, o guardião identifica elementos antes de retornar à raiz.'][step]}</p><button onClick={()=>step===2?go('Local'):setStep(step+1)}>{step===2?'Iniciar expedição local':'Avançar'}</button></>}
 {page==='Treino'&&<><p>Qual é o símbolo de {element.name}?</p>{[element,playableElements[(step+7)%50]].sort((a,b)=>a.symbol.localeCompare(b.symbol)).map(e=><button key={e.symbol} onClick={()=>setAnswer(e.symbol===element.symbol?'Correto!':'Tente novamente.')}>{e.symbol}</button>)}<p role="status">{answer}</p>{answer==='Correto!'&&<button onClick={()=>{setStep(step+1);setAnswer('')}}>Próximo elemento</button>}</>}
 {page==='Classificação'&&<><p>A sala mostra os domínios de cada jogador durante a partida. Vence quem completa uma família.</p>{links(['Online'])}</>}
 </article></main>
}
