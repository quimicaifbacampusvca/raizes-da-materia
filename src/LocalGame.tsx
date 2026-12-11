import {GuardianMapContext} from './components/GuardianContext'
import {accessReducedMotion} from './components/Accessibility'
import {MatchHeader} from './components/GameHeader'
import UiIcon from './components/UiIcon'
import Arena from './components/Arena'
import {PreparationIntro,PreparationPreviewHeader,CompactGuardianPicker} from './components/PreparationLayout'
import GuardianBoardTokens from './components/GuardianBoardTokens'
import FamilyProgress,{type DomainEvent} from './components/FamilyProgress'
import BoardViewport from './components/BoardViewport'
import {Guardian,PhysicalAtlas} from './components/PhysicalBoards'
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type KeyboardEvent as ReactKeyboardEvent} from 'react'
import SharedDecks from './components/SharedDecks'
import AtlasFilters from './components/AtlasFilters'
import {DiceTray,DiceLegend,DiceRollOverlay,directionFaces,diceDuration,type DiceResult,type Direction} from './components/DiceTray'
import {labels,tones,type Kind} from './game/yggdrasilV2'
import {pilotBoard,boardFor,canPlayLocalMap,type BoardDefinition} from './game/boardDefinitions'
import {cards,byId,shuffle,type Card} from './game/effectCards'
import {atoms,type Atom} from './game/localAtoms'
import './localGame.css'
import './components/cardMotion.css'
import './preparation.css'
import './localWorkspace.css'
import './arenaWorkspace.css'
import {MatchModal,MatchDrawer} from './components/MatchLayers'
import EncounterChamber from './components/EncounterChamber'
import {knowledgeGroups,knowledgePool,duelTargets,resolveDuel,domainFamilies} from './game/sanctuaryRules'
import {SanctuaryDialog,VictoryDialog,type SanctuaryState} from './components/DomainAtlas'
import './components/domainAtlas.css'
type Dir=1|-1
type Filter={group?:number;period?:number}
type Flags={free?:boolean;reverse?:boolean;boost?:number;family?:boolean;pick?:number;sanct?:number;persist?:boolean;forceBack?:boolean}
type Player={name:string;pos:number;owned:Set<number>;hand:string[];flags:Flags;protect:boolean}
type Choice={label:string;run:()=>void;node?:number}
type Screen={sanctuary?:SanctuaryState;back?:Kind;title:string;detail:string;choices:Choice[];card?:Card;atom?:Atom;investigating?:boolean;silent?:boolean;revealed?:boolean;roll?:{result:DiceResult;finish:()=>void}}
const opt=(label:string,run:()=>void,node?:number):Choice=>({label,run,node})
const d6=()=>1+Math.floor(Math.random()*6)
export function createGame(count:number,fast:boolean,notify:()=>void,names:string[],definition:BoardDefinition=pilotBoard){
 const {houses,adjacent,start}=definition
 const format=(id:number)=>'Casa '+(id+1)+' · '+(houses[id].name||labels[houses[id].kind])
 let players:Player[]=Array.from({length:count},(_,i)=>({name:names[i]?.trim()||'Jogador '+(i+1),pos:start,owned:new Set(),hand:[],flags:{},protect:false}))
 let lastRoll:DiceResult|null=null
 let receipt:string|null=null
 let sanctuaryReturn=0
 const protectedUntil=new Map<number,number>()
 let victory:{player:number;group:number}|null=null
 let current=0,round=1,dir:Dir=1,rolls=[0,0],used=0,voluntary=false,ended=false
 let blocks:{node:number;owner:number}[]=[]
 let history:string[]=[]
 const domainEvents:DomainEvent[]=[]
 let decks:Record<string,string[]>={},discard:Record<string,string[]>={}
 for(const k of ['C','D','A']){decks[k]=shuffle(cards.filter(c=>c.id[0]===k).map(c=>c.id));discard[k]=[]}
 let screen:Screen={title:'',detail:'',choices:[]}
 const p=()=>players[current]
 const log=(s:string)=>{history.push(s);if(history.length>100)history.shift()}
 function show(title:string,detail:string,choices:Choice[],extra:Partial<Screen>={}){screen={title,detail,choices,...extra};notify()}
 function consume(pid:number,id:string){const h=players[pid].hand;const i=h.indexOf(id);if(i>=0){h.splice(i,1);discard[id[0]].push(id)}}
 function startTurn():void{receipt=null;used=0;voluntary=false;dir=1;rolls=[0,0];lastRoll=null;p().protect=false;blocks=blocks.filter(b=>b.owner!==current);log('Rodada '+round+' · '+p().name);if(p().flags.persist){delete p().flags.persist;many(current,2,{},false,end)}else ready()}
 function ready():void {
  show('Turno de '+p().name,p().pos===start?'Você está na raiz. Lance o dado numérico para descobrir quantas casas avançar.':!adjacent(p().pos,1).length?'Você chegou ao fim do caminho. Lance o dado numérico para determinar a distância do retorno.':'Lance os dados para descobrir a distância e o sentido do percurso.',[
   opt(p().pos===start||!adjacent(p().pos,1).length?'Lançar dado numérico':'Lançar os dois dados',()=>roll(false,end))
  ])
 }
 function roll(extra:boolean,done:()=>void):void{
  const f=p().flags,atRoot=p().pos===start,atEnd=!adjacent(p().pos,1).length
  const raw=d6(),face=atRoot||atEnd?undefined:d6(),rolled:Direction=face===undefined?(atEnd?-1:1):directionFaces[face-1];let distance=raw,dd:Direction=rolled
  if(!extra){distance+=f.boost||0;delete f.boost;if(f.reverse){dd=-dd as Direction;delete f.reverse}if(f.free){dd=0;delete f.free}if(f.forceBack){dd=-1;delete f.forceBack}}
  if(atRoot)dd=1;if(atEnd)dd=-1;if(extra)distance*=2
  const forced=atRoot?'Avanço obrigatório na raiz':atEnd?'Retorno obrigatório no fim do caminho':dd!==rolled?'Sentido alterado por efeito de carta':undefined
  const result:DiceResult={value:raw,direction:dd,distance,showDirection:!atRoot&&!atEnd,forced,rolledDirection:atRoot||atEnd?null:rolled,directionFace:face}
  lastRoll=result;rolls=[raw,dd];log('Dados: '+raw+' · '+(dd===1?'avanço':dd===-1?'retorno':'escolha')+' · '+distance+' passos')
  const chooseDirection=(chosen:Dir)=>{lastRoll={...result,direction:chosen,chosenDirection:chosen};rolls=[raw,chosen];log('Sentido escolhido: '+(chosen===1?'avanço':'retorno'));move(current,distance,chosen,true,done)}
  const finish=()=>{if(dd===0)show('Escolha o sentido',distance+' casas',[opt('↑ Avançar',()=>chooseDirection(1)),opt('↓ Retroceder',()=>chooseDirection(-1))]);else move(current,distance,dd,true,done)}
  show('Lançamento dos dados','Os dados estão em movimento. O caminho será liberado após o resultado.',[],{roll:{result,finish}})
 }
 function move(pid:number,left:number,d:Dir,activate:boolean,done:()=>void,visited:number[]=[]):void{const pl=players[pid],n=houses[pl.pos];if(pid===current)dir=d;const targets=adjacent(n.id,d).filter(id=>!visited.includes(id));if(left<=0||n.kind==='T'&&d===1||n.kind==='S'&&d===-1||!targets.length){return (activate||n.kind==='T')?arrive(pid,done):done()}show('Movimentação · '+pl.name,(d===1?'↑ Avançar':'↓ Retroceder')+' · '+left+' movimento(s) restante(s)',targets.map(id=>opt(format(id),()=>{const old=pl.pos;pl.pos=id;log(pl.name+' → '+format(id));move(pid,left-1,d,activate,done,[...visited,old])},id)))}
 function encounter(kind:string,done:()=>void):void {
  if(kind==='I') return many(current,1,{},false,done)
  draw(kind,done)
 }
 function arrive(pid:number,done:()=>void):void {
  const node=houses[players[pid].pos]
  if(node.kind==='T') return sanctuary(node.name||'',done)
  if(!['I','C','D','A'].includes(node.kind)){log('Casa sem ação.');return done()}
  if(node.kind!=='A' && p().hand.includes('A04')){
   const choices=['I','C','D'].filter(k=>k!==node.kind).map(k=>opt('Usar reserva: '+labels[k as Kind],()=>{
    consume(current,'A04');log('Reserva de sementes utilizada.');encounter(k,done)
   }))
   return show('Reserva de sementes','Você pode manter o encontro desta casa ou usar sua Reserva de sementes para substituí-lo.',[
    opt('Manter '+labels[node.kind],()=>encounter(node.kind,done)),...choices])
  }
  encounter(node.kind,done)
 }
 function draw(k:string,done:()=>void):void{if(used>=2){log('Limite de dois efeitos por turno.');return done()}if(!decks[k].length){decks[k]=shuffle(discard[k]);discard[k]=[]}const id=decks[k].pop();if(!id){log('Baralho indisponível.');return done()}reveal(id,done)}
 function reveal(id:string,done:()=>void):void {
  const card=byId[id],kind=id[0] as Kind
  const open=()=>{
   used++; log('Carta: '+card.name)
   const finish=()=>{discard[kind].push(id);done()}
   const choices=kind==='A' ? [opt(card.keep?'Guardar para outro turno':'Resolver acontecimento',()=>{
    if(card.keep){p().hand.push(id);receipt='Carta em reserva · '+card.name;return done()}
    receipt='Acontecimento ativado · '+card.name;eventEffect(id,finish)
   })] : [
    opt('Mestre: acertou',()=>{log('Resposta correta.');receipt='Resposta correta · '+(kind==='C'?'avance 1 casa':'avance 2 casas');move(current,kind==='C'?1:2,1,false,finish)}),
    opt('Mestre: errou',()=>{log('Resposta incorreta.');receipt='Resposta incorreta · sem avanço extra';finish()})
   ]
   show(card.name,card.description,choices,{card})
  }
  show('Carta de '+labels[kind],'Revele a carta compartilhada e siga a instrução do encontro.',[opt('Virar carta',open)],{back:kind})
 }
 function eligible(_pid:number,f:Filter={},except:number[]=[]){return atoms.filter(a=>a.group!==null && (a.group<=2 || a.group>=13) && !players.some(p=>p.owned.has(a.z))&&!except.includes(a.z)&&(f.group===undefined||a.group===f.group)&&(f.period===undefined||a.period===f.period))}
 function filterChoice(pid:number,k:'group'|'period',f:Filter,cb:(f:Filter)=>void):void{const values=Array.from({length:k==='group'?18:7},(_,i)=>i+1).filter(v=>eligible(pid,{...f,[k]:v}).length);if(!values.length)return cb(f);show('Escolher '+(k==='group'?'família':'período'),'Selecione uma opção. O mestre conduzirá a identificação entre os elementos ainda disponíveis.',values.map(v=>opt((k==='group'?'Grupo ':'Período ')+v,()=>cb({...f,[k]:v}))))}
 function identify(pid:number,f:Filter,except:number[],silent:boolean,retry:boolean,cb:(a:Atom|null,ok:boolean)=>void):void{const pl=players[pid];if(pl.flags.family&&f.group===undefined){delete pl.flags.family;return filterChoice(pid,'group',f,ff=>identify(pid,ff,except,silent,retry,cb))}const pool=shuffle(eligible(pid,f,except));if(!pool.length)return cb(null,false);const amount=pl.flags.pick||1;delete pl.flags.pick;const choices=pool.slice(0,amount);if(choices.length>1)return show('Oportunidade','O mestre apresenta duas cartas B. Escolha uma.',choices.map(a=>opt('Carta de número atômico '+a.z,()=>ask(pid,a,f,except,silent,retry,cb))));ask(pid,choices[0],f,except,silent,retry,cb)}
 function ask(pid:number,a:Atom,f:Filter,except:number[],silent:boolean,retry:boolean,cb:(a:Atom|null,ok:boolean)=>void,selected=false):void{
  const pl=players[pid],title='Identificação · '+pl.name
  function finish(ok:boolean){log(pl.name+(ok?' acertou ':' errou ')+a.symbol);receipt=ok?'Identificação validada pelo mestre':'Identificação incorreta · sem conquista nesta tentativa';cb(a,ok)}
  function display(investigating:boolean,revealed:boolean){
   const detail=!investigating?'Revele a carta B compartilhada para começar a identificação.':revealed?'Mestre: confira a carta A e registre o resultado da tentativa.':silent?'Mestre: apresente somente a datilologia da carta B, sem revelar o elemento.':'Investigue as pistas e a datilologia da carta B. Responda antes de o mestre revelar a carta A.'
   const choices=!investigating?[opt('Virar carta',()=>display(true,false))]:!revealed?[opt('Mestre: revelar resposta',()=>display(true,true))]:[opt('Acertou',()=>finish(true)),opt('Errou',()=>finish(false))]
   show(title,detail,choices,{atom:a,investigating,revealed,silent})
  }
  display(selected,false)
 }
 function grant(pid:number,a:Atom):void{if(players.some(p=>p.owned.has(a.z)))return;players[pid].owned.add(a.z);domainEvents.push({kind:'conquest',round,actor:pid,symbol:a.symbol});receipt='Conquista registrada no Atlas · '+a.symbol;log(players[pid].name+' conquistou '+a.symbol)}
 function many(pid:number,n:number,f:Filter,all:boolean,done:()=>void,silent=false):void{const won:Atom[]=[],except:number[]=[];function step(i:number){if(i>=n){if(all&&won.length===n)won.forEach(a=>grant(pid,a));if(all&&won.length!==n)log('Tudo ou nada: sem conquistas.');return done()}identify(pid,f,except,silent,false,(a,ok)=>{if(a){except.push(a.z);if(ok){won.push(a);if(!all)grant(pid,a)}}step(i+1)})}step(0)}
 function sanctuary(name:string,done:()=>void):void{
  const pl=p(),bonus=pl.flags.sanct||0
  const back=()=>{pl.pos=start;sanctuaryReturn++;log('Retorno às raízes.');done()}
  const kind=name==='Origem'?'origin':name==='Transformação'?'duel':'knowledge'
  const initialOwned=new Set(pl.owned)
  const summary=(group:number,attempts:number)=>show('Visita concluída · '+name,'O benefício foi resolvido. Confira o resultado e retorne às raízes.',[opt('Retornar à raiz',back)],{sanctuary:{kind,stage:'summary',group,attempts,acquired:[...pl.owned].filter(z=>!initialOwned.has(z))}})
  const unavailable=(message:string)=>show('Santuário · '+name,message,[opt('Retornar à raiz',back)],{sanctuary:{kind,stage:'unavailable'}})
  function origin(){
   delete pl.flags.sanct
   const groups=domainFamilies.filter(group=>eligible(current,{group}).length)
   if(!groups.length)return unavailable('Não há elementos livres.')
   show('Santuário da Origem','Escolha uma família para realizar até '+(2+bonus)+' identificações.',groups.map(group=>opt('Grupo '+group,()=>many(current,2+bonus,{group},false,()=>summary(group,2+bonus)))),{sanctuary:{kind:'origin',stage:'family',attempts:2+bonus}})
  }
  function knowledge(){
   const groups=knowledgeGroups(players,current)
   if(!groups.length)return unavailable('Nenhuma família elegível com domínio livre. Dispute os domínios no Santuário da Transformação.')
   const choose=(group:number)=>{
    const pool=knowledgePool(players,current,group)
    if(!pool.length)return unavailable('Não há elementos livres nesta família.')
    show('Santuário do Conhecimento','Escolha uma única carta B virada para baixo. A identificação encerra a visita, independentemente do resultado.',pool.map((a,i)=>opt('Carta '+(i+1),()=>ask(current,a,{group},[],false,false,(v,ok)=>{if(v&&ok)grant(current,v);summary(group,1)},true))),{sanctuary:{kind:'knowledge',stage:'cards',group,attempts:1}})
   }
   if(groups.length===1&&pl.owned.size)return choose(groups[0])
   show('Escolher família · Conhecimento','Selecione uma família elegível para a sua única identificação.',groups.map(group=>opt('Grupo '+group,()=>choose(group))),{sanctuary:{kind:'knowledge',stage:'family',attempts:1}})
  }
  function transformation(){
   const targets=duelTargets(players,current,protectedUntil,round)
   if(!targets.length)return unavailable('Nenhum domínio adversário elegível ou todos estão protegidos.')
   const choose=(target:number,defender:number)=>{
    const a=atoms[target-1]
    const context={kind:'duel' as const,target,defender}
    show('Duelo de domínios · '+a.symbol,'O desafiante lança primeiro. Empates favorecem o defensor.',[opt('Lançar dado do desafiante',()=>{
     const attack=d6()
     show('Duelo de domínios · '+a.symbol,'Agora o defensor lança seu dado.',[opt('Lançar dado do defensor',()=>{
      const defense=d6()
      const won=resolveDuel(players,current,defender,target,attack,defense,protectedUntil,round)
      domainEvents.push({kind:'duel',round,actor:current,defender,symbol:a.symbol,attack,defense,won})
      receipt=won?'Domínio transferido · '+a.symbol:attack===defense?'Empate · domínio preservado · '+a.symbol:'Domínio defendido · '+a.symbol
      log('Duelo '+a.symbol+' · '+pl.name+' '+attack+' × '+players[defender].name+' '+defense+' · '+(won?'Transferido a '+pl.name:'Mantido por '+players[defender].name))
      show('Resultado do duelo · '+a.symbol,receipt,[opt('Retornar à raiz',back)],{sanctuary:{...context,stage:'result',attack,defense}})
     })],{sanctuary:{...context,stage:'defense',attack}})
    })],{sanctuary:{...context,stage:'attack'}})
   }
   show('Santuário da Transformação','Dispute um único domínio de uma família em que você já possui elementos.',targets.map(({atom,owner})=>opt(atom.symbol+' · '+players[owner].name,()=>choose(atom.z,owner))),{sanctuary:{kind:'duel',stage:'target'}})
  }
  // Arrival activates exactly one benefit; no intermediate confirmation.
  if(name==='Origem')origin()
  else if(name==='Transformação')transformation()
  else knowledge()
 }
 function nearestEncounter(kind:Kind,done:()=>void):void {
  let frontier=[p().pos]
  const seen=new Set(frontier)
  while(frontier.length){
   const next:number[]=[]
   for(const node of frontier) for(const dest of [...adjacent(node,1),...adjacent(node,-1)]){
    if(!seen.has(dest)){seen.add(dest);next.push(dest)}
   }
   const hits=next.filter(node=>houses[node].kind===kind)
   if(hits.length)return show('Escolha o destino mais próximo',labels[kind],hits.map(node=>opt(format(node),()=>{
    p().pos=node;log('Deslocamento → '+format(node));encounter(kind,done)
   },node)))
   frontier=next
  }
  log('Nenhum destino disponível.');done()
 }
 function eventEffect(id:string,done:()=>void):void {
  switch(id){
   case 'A01':return nearestEncounter('I',done)
   case 'A02':return move(current,1,1,false,done)
   case 'A03':return show('Galho bifurcado','Escolha o sentido.',[opt('Avançar',()=>move(current,1,1,false,done)),opt('Recuar',()=>move(current,1,-1,false,done))])
   case 'A05':return draw('C',done)
   case 'A06':return move(current,1,-1,false,done)
   case 'A07':return move(current,2,1,false,done)
   case 'A08':return show('Ramos gêmeos','Escolha a pilha.',[opt('Cotidiano',()=>draw('C',done)),opt('Desafio',()=>draw('D',done))])
   case 'A09':return draw('D',done)
   case 'A10':return nearestEncounter('C',done)
   case 'A11':return encounter('I',done)
   case 'A12':return nearestEncounter('D',done)
   default:throw new Error('Acontecimento desconhecido: '+id)
  }
 }
 function end():void{for(const pl of players)for(const v of domainFamilies){const set=atoms.filter(a=>a.group!==null && (a.group<=2 || a.group>=13) && a.group===v);if(set.length&&set.filter(a=>pl.owned.has(a.z)).length>=(fast?Math.min(3,set.length):set.length)){ended=true;victory={player:players.indexOf(pl),group:v};return show('Vitória · '+pl.name,'Família '+v+' completa no Atlas.'+(fast?' · teste rápido':''),[])}}show('Fim do turno · '+p().name,'Confira os domínios no Atlas. Se nenhuma família estiver completa, passe a vez ao próximo guardião.',[opt('Próximo jogador',()=>{current=(current+1)%count;if(current===0)round++;startTurn()})])}
 return {start:startTurn,get players(){return players},get screen(){return screen},get current(){return current},get round(){return round},get rolls(){return rolls},get lastRoll(){return lastRoll},get blocks(){return blocks},get history(){return history},get domainEvents(){return domainEvents},get decks(){return decks},get used(){return used},get receipt(){return receipt},get sanctuaryReturn(){return sanctuaryReturn},get ended(){return ended},get protectedUntil(){return protectedUntil},get victory(){return victory}}
}
const mobileQuery='(max-width: 899px), (max-width: 1050px) and (max-height: 500px) and (orientation: landscape)'
type MobilePanel='actions'|'decks'|'players'|null
export default function LocalGame({onExit,initialMap='yggdrasil'}:{onExit:()=>void;initialMap?:string}){
 const [mapId,setMapId]=useState(()=>canPlayLocalMap(initialMap)?initialMap:'yggdrasil')
 const definition=boardFor(mapId)
 const {houses,routes,adjacent,start,art,width,height}=definition
 const format=(id:number)=>'Casa '+(id+1)+' · '+(houses[id].name||labels[houses[id].kind])
 const [mobile,setMobile]=useState(()=>window.matchMedia(mobileQuery).matches)
 const [mobilePanel,setMobilePanel]=useState<MobilePanel>('actions')
 useEffect(()=>{const mq=window.matchMedia(mobileQuery);const sync=()=>setMobile(mq.matches);sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[])
 const dockTouch=useRef<{id:string;time:number}|null>(null)
 const dockStart=useRef<{id:string;pointer:number;x:number;y:number}|null>(null)
 function activateDock(id:'actions'|'decks'|'dice'|'players'){if(id==='dice')openDice();else openMobile(id)}
 function openMobile(next:MobilePanel){setDrawer(null);setShowDice(false);setMobilePanel(prev=>prev===next?null:next)}
 function changeBoard(next:'tree'|'atlas'){setBoard(next);if(mobile){setMobilePanel(null);setDrawer(null);setShowDice(false)}}
 function changeView(next:boolean){setPerspective(next);if(mobile){setMobilePanel(null);setDrawer(null)}}
 function openDice(){if(mobile){setMobilePanel(null);setDrawer(null)}setShowDice(true)}
 const [perspective,setPerspective]=useState(false)
 const [board,setBoard]=useState<'tree'|'atlas'>('tree')
 const [sidebarOpen,setSidebarOpen]=useState(true)
 const [railOpen,setRailOpen]=useState(true)
 const [drawer,setDrawer]=useState<'progress'|'master'|null>(null)
 const [showDice,setShowDice]=useState(false)
 const [closedEncounter,setClosedEncounter]=useState<Screen|null>(null)
 const [atlasFamily,setAtlasFamily]=useState('all'),[atlasFilter,setAtlasFilter]=useState('all'),[victoryClosed,setVictoryClosed]=useState(false)
 const toggleDrawer=(next:'progress'|'master')=>{if(mobile){setMobilePanel(null);setShowDice(false)}setDrawer(v=>v===next?null:next)}
 const [sideWidth,setSideWidth]=useState(360)
 const [sideHeight,setSideHeight]=useState<number|null>(null)
 const sideRef=useRef<HTMLElement>(null)
 const resize=useRef<{axis:'width'|'height';x:number;y:number;size:number}|null>(null)
 const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(v,hi))
 function resizeSide(axis:'width'|'height',v:number){if(axis==='width')setSideWidth(clamp(v,280,Math.max(280,Math.min(650,window.innerWidth*.45))));else setSideHeight(clamp(v,250,Math.max(250,window.innerHeight-110)))}
 function startResize(axis:'width'|'height',e:ReactPointerEvent<HTMLDivElement>){if(e.button!==0||!sideRef.current)return;e.preventDefault();const r=sideRef.current.getBoundingClientRect();resize.current={axis,x:e.clientX,y:e.clientY,size:axis==='width'?r.width:r.height};e.currentTarget.setPointerCapture(e.pointerId)}
 function dragResize(e:ReactPointerEvent<HTMLDivElement>){const r=resize.current;if(r)resizeSide(r.axis,r.size+(r.axis==='width'?r.x-e.clientX:e.clientY-r.y))}
 function keyboardResize(axis:'width'|'height',e:ReactKeyboardEvent<HTMLDivElement>){const keys=axis==='width'?['ArrowLeft','ArrowRight']:['ArrowDown','ArrowUp'];if(!keys.includes(e.key))return;e.preventDefault();const r=sideRef.current?.getBoundingClientRect();if(r)resizeSide(axis,(axis==='width'?r.width:r.height)+(e.key===keys[0]?24:-24))}
 function resetSidebar(){setSideWidth(360);setSideHeight(null)}
 function stopResize(){resize.current=null}

 const [markers,setMarkers]=useState([1,2,3,4])
 const [names,setNames]=useState(['Jogador 1','Jogador 2','Jogador 3','Jogador 4'])
 const [count,setCount]=useState(2),[fast,setFast]=useState(false),[started,setStarted]=useState(false)
 const [,refresh]=useState(0)
 const game=useRef<ReturnType<typeof createGame>|null>(null)
 const redraw=()=>refresh(n=>n+1)
 function begin(){game.current=createGame(count,fast,redraw,names,definition);setBoard('tree');setSidebarOpen(true);setRailOpen(true);setDrawer(null);setShowDice(false);setClosedEncounter(null);setAtlasFamily('all');setAtlasFilter('all');setVictoryClosed(false);setMobilePanel('actions');setStarted(true);game.current.start()}
 const g=game.current,s=g?.screen,players=g?.players||[]
 const rollEvent=s?.roll
 const encounter=!!(s?.back||s?.card||s?.atom)
 const encounterOpen=encounter&&closedEncounter!==s
 const sanctuaryOpen=!!s?.sanctuary&&closedEncounter!==s
 const [arrivalReady,setArrivalReady]=useState<Screen|null>(null)
 const arrivalScreen=useRef<Screen|null>(null)
 const lastSanctuaryNode=useRef<number|null>(null)
 const arrivalNode=players[g?.current??0]?.pos??start
 const atSanctuary=houses[arrivalNode]?.kind==='T'
 const entering=!!s?.sanctuary&&atSanctuary&&lastSanctuaryNode.current!==arrivalNode
 useEffect(()=>{if(!atSanctuary){lastSanctuaryNode.current=null;arrivalScreen.current=null;return}if(!s?.sanctuary||lastSanctuaryNode.current===arrivalNode)return;lastSanctuaryNode.current=arrivalNode;arrivalScreen.current=s;setBoard('tree');setDrawer(null);setShowDice(false);if(mobile)setMobilePanel(null);const timer=window.setTimeout(()=>setArrivalReady(s),accessReducedMotion()?0:420);return()=>{window.clearTimeout(timer);if(arrivalScreen.current===s&&lastSanctuaryNode.current===arrivalNode){lastSanctuaryNode.current=null;arrivalScreen.current=null}}},[atSanctuary,arrivalNode])
 const arrivalPending=entering||arrivalScreen.current===s&&arrivalReady!==s
 const marks=players.flatMap((p,i)=>Array.from(p.owned,z=>({symbol:atoms[z-1].symbol,seat:markers[i]})))
 const domainPlayers=players.map((p,i)=>({seat:markers[i],name:p.name,symbols:Array.from(p.owned,z=>atoms[z-1].symbol)}))
 const protection=atoms.filter(a=>(g?.protectedUntil.get(a.z)??0)>(g?.round??1)).map(a=>a.symbol)
 const progress=<FamilyProgress players={domainPlayers} activeSeat={markers[g?.current??0]} events={g?.domainEvents} round={g?.round} fast={fast}/>
 const deckCounts=g?{C:g.decks.C.length,D:g.decks.D.length,A:g.decks.A.length}:undefined
 useEffect(()=>{if(!rollEvent)return;const timer=window.setTimeout(rollEvent.finish,diceDuration());return()=>window.clearTimeout(timer)},[rollEvent])
 useEffect(()=>{if(started&&mobile)window.scrollTo(0,0)},[started,mobile])
 useEffect(()=>{if(!started||!mobile||!s||s.roll||s.card||s.back||s.atom||s.sanctuary)return;if(!s.choices.some(o=>o.node!==undefined)){setMobilePanel('actions');setDrawer(null)}else if(window.matchMedia('(orientation: portrait)').matches){setBoard('tree');setMobilePanel(null);setDrawer(null)}},[s,started,mobile])
 const targets=new Map<number,()=>void>(s?.choices.filter(o=>o.node!==undefined).map(o=>[o.node!,o.run] as [number,()=>void])||[])
 const [previewOpen,setPreviewOpen]=useState(()=>!mobile)
 const currentNode=players[g?.current??0]?.pos??start
 const movementActive=targets.size>0
 const chosenScreen=useRef<Screen|null>(null)
 function chooseDestination(id:number){const action=targets.get(id);if(!action||!s||chosenScreen.current===s)return;chosenScreen.current=s;action()}
 return <GuardianMapContext.Provider value={mapId}><main data-expedition={mapId} className={"local-game prep-theme "+(!started?"prep-local":"prep-playing lg-workspace-shell arena-workspace-local"+(mobile?" arena-workspace-mobile":""))}>{rollEvent&&<DiceRollOverlay result={rollEvent.result} player={players[g?.current??0]?.name||"Guardião"}/>}<MatchHeader className="lg-head game-header-match" title="Mesa local" guardian={started?markers[g?.current??0]:Number(localStorage.getItem('raizes-guardian'))||1} profileName={started?players[g?.current??0]?.name||'Guardião':localStorage.getItem('raizes-profile-name')||'Explorador'} status={started?'Expedição em andamento':'Preparação'} onBack={()=>{if(!started||window.confirm('Encerrar a partida local?'))onExit()}}/>
 {!started&&<PreparationIntro mode="local"/>}
 {started&&mobile&&g&&<div className="arena-mobile-navigation"><nav aria-label="Tabuleiros" className="lg-board-tabs"><button aria-pressed={board==='tree'&&mobilePanel===null&&drawer===null} onClick={()=>changeBoard('tree')} className="match-icon-control" aria-label={definition.name} title={definition.name}><UiIcon name="tree"/></button><button aria-pressed={board==='atlas'&&mobilePanel===null&&drawer===null} onClick={()=>changeBoard('atlas')} className="match-icon-control" aria-label="Atlas periódico" title="Atlas periódico"><UiIcon name="atlas"/></button></nav>{board==='tree'&&<nav aria-label="Visualização da mesa" className="lg-actions lg-view-controls"><button aria-pressed={!perspective} onClick={()=>changeView(false)} className="match-icon-control" aria-label="Mapa plano" title="Mapa plano"><UiIcon name="map"/></button><button aria-pressed={perspective} onClick={()=>changeView(true)} className="match-icon-control" aria-label="Mesa 3D" title="Mesa 3D"><UiIcon name="orbit"/></button></nav>}<span className="arena-mobile-turn" aria-live="polite">Rodada {g.round} · {players[g.current]?.name}</span></div>}
 <div data-mobile-panel={started&&mobile?(mobilePanel??"none"):undefined} className={started?"lg-layout lg-workspace arena-workspace-grid"+(sidebarOpen?"":" lg-sidebar-closed")+(railOpen?"":" arena-rail-closed"):"lg-layout prep-setup-grid"} style={{"--side-width":sideWidth+"px","--side-height":sideHeight===null?"calc(100dvh - 104px)":sideHeight+"px"} as CSSProperties}>{started&&!mobile&&<div className="lg-board-toolbar arena-map-rail"><nav aria-label="Tabuleiros" className="lg-board-tabs"><button aria-pressed={board==='tree'} onClick={()=>changeBoard('tree')} className="match-icon-control" aria-label={definition.name} title={definition.name}><UiIcon name="tree"/></button><button aria-pressed={board==='atlas'} onClick={()=>changeBoard('atlas')} className="match-icon-control" aria-label="Atlas periódico" title="Atlas periódico"><UiIcon name="atlas"/></button></nav>{board==='tree'&&<nav aria-label="Visualização da mesa" className="lg-actions lg-view-controls"><button aria-pressed={!perspective} onClick={()=>changeView(false)} className="match-icon-control" aria-label="Mapa plano" title="Mapa plano"><UiIcon name="map"/></button><button aria-pressed={perspective} onClick={()=>changeView(true)} className="match-icon-control" aria-label="Mesa 3D" title="Mesa 3D"><UiIcon name="orbit"/></button></nav>}</div>}<section className={"lg-panel lg-main-board"+(!started?" prep-setup-panel prep-setup-preview":"")} data-preview-open={!started?previewOpen:undefined}>{!started&&<PreparationPreviewHeader mapId={mapId} onMapChange={setMapId} localPreview open={previewOpen} controls="local-board-content" onToggle={()=>setPreviewOpen(!previewOpen)}/>}<div id="local-board-content" className="lg-board-content"><div hidden={started&&board==='atlas'} className="lg-tree-view" data-view={perspective?"spatial":"flat"}>{!started&&<nav aria-label="Visualização da mesa" className="lg-actions lg-view-controls"><button aria-pressed={!perspective} onClick={()=>changeView(false)} className="match-icon-control" aria-label="Mapa plano" title="Mapa plano"><UiIcon name="map"/></button><button aria-pressed={perspective} onClick={()=>changeView(true)} className="match-icon-control" aria-label="Mesa 3D" title="Mesa 3D"><UiIcon name="orbit"/></button></nav>}{perspective?<Arena definition={definition} key={mapId} focusNode={atSanctuary?arrivalNode:undefined} focusRevision={g?.sanctuaryReturn??0} gestureOnly={started} hideDecks={started} counts={deckCounts} pawns={players.map((p,i)=>({seat:markers[i],nodeId:p.pos,nickname:p.name}))} targets={[...targets.keys()]} onMove={chooseDestination} busy={false}/>:<BoardViewport label="árvore" width={960} focus={{x:houses[players[g?.current??0]?.pos??0].x/width,y:houses[players[g?.current??0]?.pos??0].y/height}}><svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label={definition.id==='yggdrasil'?'Yggdrasil v2 — mapa de teste':definition.name+' — mapa experimental'}><image href={art} width={width} height={height} preserveAspectRatio="none"/><defs><marker id="lg-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#563b20"/></marker></defs>{definition.id==='yggdrasil'&&routes.map(([a,b])=>{const u=houses[a],v=houses[b],dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy)||1;const active=movementActive&&((a===currentNode&&targets.has(b))||(b===currentNode&&targets.has(a)));return <line className={active?'lg-active-route':undefined} data-active-route={active?true:undefined} key={a+'-'+b} x1={u.x+dx/len*14} y1={u.y+dy/len*14} x2={v.x-dx/len*15} y2={v.y-dy/len*15} stroke="#563b20" strokeWidth="1.6" strokeDasharray="2 1" markerEnd="url(#lg-arrow)"/>})}{houses.map(h=>{const fn=targets.get(h.id),blocked=g?.blocks.some(b=>b.node===h.id);return <g key={h.id} role={fn?'button':undefined} tabIndex={fn?0:undefined} aria-label={format(h.id)} onClick={fn?()=>chooseDestination(h.id):undefined} onKeyDown={e=>{if(fn&&(e.key==='Enter'||e.key===' ')){e.preventDefault();chooseDestination(h.id)}}} style={{cursor:fn?'pointer':'default'}}><title>{format(h.id)}</title>{started&&h.id===currentNode&&<circle className="lg-current-house" cx={h.x} cy={h.y} r="17" fill="none" stroke="#fff3c4" strokeWidth="3"/>}{fn&&<circle className="lg-target-halo" cx={h.x} cy={h.y} r="18" fill="#f9dc64" fillOpacity=".62" stroke="#5d4917" strokeWidth="2.5"/>}{(definition.id==='yggdrasil'||blocked)&&<circle cx={h.x} cy={h.y} r={h.kind==='S'?15:11} fill={tones[h.kind]} fillOpacity={h.kind==='N'?'.66':'.90'} stroke={blocked?'#a80000':'#634926'} strokeWidth={blocked?4:1.2}/>} {definition.id==='yggdrasil'&&<text x={h.x} y={h.y+3.3} textAnchor="middle" fill={h.kind==='N'?'#372915':'#fff'} fontWeight="bold" fontSize="8.5">{h.id+1}</text>}</g>})}<GuardianBoardTokens definition={definition} pawns={players.map((p,i)=>({seat:markers[i],nodeId:p.pos,nickname:p.name}))}/></svg></BoardViewport>}<div className="lg-legend">{Object.entries(labels).map(([k,v])=><span key={k}><i style={{background:tones[k as Kind]}}/>{v}</span>)}</div><small>{houses.length} casas · {definition.id==='yggdrasil'?'setas indicam o avanço; retorno segue sentido inverso.':'mapa experimental; destinos iluminados indicam o percurso permitido.'}</small></div>{started&&<div hidden={board!=='atlas'} className="lg-atlas-view"><PhysicalAtlas marks={marks} filter={atlasFilter} family={atlasFamily} activeSeat={markers[g?.current??0]} protectedSymbols={protection} controls={<AtlasFilters filter={atlasFilter} family={atlasFamily} onFilter={setAtlasFilter} onFamily={setAtlasFamily}/>}/></div>}</div></section>
 {started&&!mobile&&<nav className="arena-context-rail" aria-label="Painéis da partida"><button className="lg-sidebar-toggle" aria-expanded={sidebarOpen} aria-controls="lg-turn-sidebar" onClick={()=>setSidebarOpen(v=>!v)} aria-label={sidebarOpen?'Recolher painel':'Abrir painel'} title={sidebarOpen?'Recolher painel':'Abrir painel'}><UiIcon name={sidebarOpen?'chevron-right':'chevron-left'}/></button><button className="match-icon-control" aria-label="Ações" title="Ações" aria-expanded={sidebarOpen} onClick={()=>setSidebarOpen(v=>!v)}><UiIcon name="actions"/></button><div className="arena-panel-toggles"><button aria-expanded={railOpen} aria-controls="arena-deck-rail" onClick={()=>setRailOpen(v=>!v)} className="match-icon-control" aria-label="Baralhos" title="Baralhos"><UiIcon name="layers"/></button><button aria-expanded={drawer==='progress'} onClick={()=>toggleDrawer('progress')} className="match-icon-control" aria-label="Progresso" title="Progresso"><UiIcon name="chart"/></button><button aria-expanded={drawer==='master'} onClick={()=>toggleDrawer('master')} className="match-icon-control" aria-label="Mestre" title="Mestre"><UiIcon name="book"/></button></div></nav>}
 {started&&<div id="arena-deck-rail" className="arena-deck-rail" hidden={mobile?mobilePanel!=='decks':!railOpen}>{mobile&&<div className="arena-sheet-heading"><h2>Baralhos compartilhados</h2><button className="ui-icon-button" aria-label="Fechar painel de baralhos" title="Recolher baralhos" onClick={()=>setMobilePanel(null)}><UiIcon name="chevron-down"/></button></div>}<SharedDecks counts={deckCounts} rail/></div>}
 <aside id="lg-turn-sidebar" ref={sideRef} aria-label={started?'Painel de jogadores e ações':'Preparação da partida'} className={started?'lg-panel lg-turn-sidebar':'lg-panel prep-setup-panel prep-setup-config'} hidden={started&&(mobile?(mobilePanel!=='actions'&&mobilePanel!=='players'):!sidebarOpen)}>{started&&<><div className="lg-resize lg-resize-width" role="separator" tabIndex={0} aria-label="Ajustar largura do painel" aria-orientation="vertical" aria-valuemin={280} aria-valuemax={650} aria-valuenow={sideWidth} onPointerDown={e=>startResize('width',e)} onPointerMove={dragResize} onPointerUp={stopResize} onPointerCancel={stopResize} onLostPointerCapture={stopResize} onKeyDown={e=>keyboardResize('width',e)}/><div className="lg-side-title"><div><span className="prep-kicker">Expedição em andamento</span><h2>{mobile?(mobilePanel==='players'?'Guardiões':'Ações da expedição'):'Jogadores e turno'}</h2></div>{mobile?<button className="ui-icon-button" aria-label="Fechar painel inferior" title="Recolher painel" onClick={()=>setMobilePanel(null)}><UiIcon name="chevron-down"/></button>:<button className="ui-icon-button" onClick={resetSidebar} aria-label="Restaurar tamanho do painel" title="Restaurar tamanho do painel"><UiIcon name="reset"/></button>}</div></>}<div className={started?'lg-side-scroll':undefined}>{!started?<><span className="prep-kicker">Configuração</span><h2>Configurar partida</h2><label className="prep-field" htmlFor="local-participant-count"><span id="local-participant-label">Participantes</span><select id="local-participant-count" aria-labelledby="local-participant-label" value={count} onChange={e=>setCount(+e.target.value)}>{[2,3,4].map(n=><option key={n}>{n}</option>)}</select></label><div className="prep-local-seats">{markers.slice(0,count).map((m,i)=><section className="prep-seat" key={i}><div className="prep-seat-heading"><Guardian seat={m} size={54}/><div><span className="prep-kicker">Jogador {i+1}</span><label className="prep-field">Nome do jogador {i+1}<input maxLength={32} value={names[i]} onChange={e=>setNames(prev=>prev.map((n,j)=>j===i?e.target.value:n))}/></label></div></div><CompactGuardianPicker label={'Personagem do jogador '+(i+1)} value={m} onChange={v=>setMarkers(prev=>prev.map((n,j)=>j===i?v:n===v?prev[i]:n))}/></section>)}</div><details className="prep-test-option"><summary>Opções de teste (desenvolvimento)</summary><label><input type="checkbox" checked={fast} onChange={e=>setFast(e.target.checked)}/> Vitória rápida de teste (até 3 elementos)</label></details>{fast&&<p className="prep-warning">Modo de teste ativo: não corresponde à condição oficial de vitória.</p>}<div className="prep-start"><p>Sem login ou conexão. Separe o baralho físico B para o mestre.</p><button className="lg-primary" onClick={begin}>Iniciar partida</button></div></>:g&&s?<div className="arena-right-panels">
 <section className="lg-turn-actions arena-action-zone" aria-label="Ações do turno"><span className="prep-kicker">Rodada {g.round} · {g.used}/2 efeitos</span><h2>{s.title}</h2><p>{s.detail}</p>{movementActive&&<div className="lg-movement-summary"><UiIcon name="route"/><span>{targets.size===1?'Um destino disponível':'Escolha um dos '+targets.size+' caminhos'} · Casa {currentNode+1}</span>{mobile&&<button aria-label="Selecionar no mapa" title="Selecionar no mapa" className="ui-icon-button" onClick={()=>{setBoard('tree');setMobilePanel(null)}}><UiIcon name="map"/></button>}</div>}{g.receipt&&!encounter&&<p className="chamber-receipt" role="status">{g.receipt}</p>}{encounter?<button onClick={()=>setClosedEncounter(null)}>Abrir carta</button>:s.sanctuary?<button onClick={()=>setClosedEncounter(null)}>Abrir santuário</button>:g.ended?<button onClick={()=>setVictoryClosed(false)}>Ver resultado</button>:<div className="lg-actions">{s.choices.map((o,i)=><button key={i} className={o.node!==undefined?'lg-destination-choice':undefined} onClick={o.node!==undefined?()=>chooseDestination(o.node!):o.run}>{o.node!==undefined&&<UiIcon name="route"/>}{o.label}</button>)}</div>}</section>
 <section className="arena-dice-zone" aria-label="Dados do turno"><strong>Dados</strong><span>{g.lastRoll?(g.lastRoll.distance??g.lastRoll.value)+' casa(s) · '+(g.lastRoll.direction===1?'Avanço':g.lastRoll.direction===-1?'Retorno':'Escolha livre'):'Aguardando lançamento'}</span><button onClick={openDice}>Consultar dados</button></section>
 <section className="arena-player-zone" aria-label="Guardiões"><h2>Guardiões</h2><div className="lg-players">{players.map((pl,i)=><div key={i} className={g.current===i?'lg-active':''}><Guardian seat={markers[i]} size={38}/><div className="lg-player-info"><strong>{pl.name}</strong>{g.current===i&&<span className="lg-turn-indicator">Vez atual</span>}<p>{pl.owned.size} elementos · {pl.hand.length} carta(s) em reserva</p><small>{pl.hand.map(id=>byId[id].name).join(' · ')}{pl.protect?' · Protegido':''}</small></div></div>)}</div></section>
 </div>:null}</div>{started&&<div className="lg-resize lg-resize-height" role="separator" tabIndex={0} aria-label="Ajustar altura do painel" aria-orientation="horizontal" aria-valuemin={250} aria-valuemax={Math.max(250,window.innerHeight-110)} aria-valuenow={sideHeight??Math.max(250,window.innerHeight-104)} onPointerDown={e=>startResize('height',e)} onPointerMove={dragResize} onPointerUp={stopResize} onPointerCancel={stopResize} onLostPointerCapture={stopResize} onKeyDown={e=>keyboardResize('height',e)}/>}</aside></div>
 {started&&mobile&&<nav className="arena-mobile-dock" aria-label="Doca da arena"><div className="arena-dock-primary">{([{id:"actions",label:"Ações",symbol:"actions"},{id:"decks",label:"Cartas",symbol:"layers"},{id:"dice",label:"Dados",symbol:"dice"},{id:"players",label:"Jogadores",symbol:"users"}] as const).map(item=><button key={item.id} className="match-icon-control" aria-label={item.label} title={item.label} aria-pressed={item.id==="dice"?showDice:mobilePanel===item.id} onPointerDown={e=>{if(e.pointerType==='touch')dockStart.current={id:item.id,pointer:e.pointerId,x:e.clientX,y:e.clientY}}} onPointerCancel={()=>{dockStart.current=null}} onPointerUp={e=>{const start=dockStart.current;dockStart.current=null;if(e.pointerType!=='touch'||!start||start.id!==item.id||start.pointer!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>12||!e.currentTarget.contains(document.elementFromPoint(e.clientX,e.clientY)))return;dockTouch.current={id:item.id,time:performance.now()};activateDock(item.id)}} onClick={e=>{const recent=dockTouch.current;dockTouch.current=null;if(recent?.id===item.id&&performance.now()-recent.time<750&&(e.detail>0||(e.nativeEvent as PointerEvent).pointerType==='touch'))return;activateDock(item.id)}}><UiIcon name={item.symbol}/></button>)}</div><div className="arena-dock-secondary"><button className="match-icon-control" aria-label="Progresso" title="Progresso" aria-pressed={drawer==="progress"} onClick={()=>toggleDrawer("progress")}><UiIcon name="chart"/></button><button className="match-icon-control" aria-label="Mestre" title="Mestre" aria-pressed={drawer==="master"} onClick={()=>toggleDrawer("master")}><UiIcon name="book"/></button>{(encounter||s?.sanctuary)&&<button className="match-icon-control match-pending-control" aria-label={encounter?'Carta pendente':'Santuário pendente'} title={encounter?'Carta pendente':'Santuário pendente'} onClick={()=>{setDrawer(null);setMobilePanel(null);setClosedEncounter(null)}}><UiIcon name={encounter?"layers":"map"}/></button>}</div></nav>}
 {started&&g&&s&&drawer&&!encounterOpen&&!sanctuaryOpen&&!rollEvent&&!showDice&&<MatchDrawer side={drawer==='progress'?'left':'right'} title={drawer==='progress'?'Progresso da expedição':'Painel do mestre'} onClose={()=>setDrawer(null)}>{drawer==='progress'?progress:<><p>Rodada {g.round} · Vez de {players[g.current]?.name}</p><p>O mestre conduz os encontros e valida as respostas no modal da carta.</p><h3>Histórico</h3><ol>{g.history.slice(-15).reverse().map((h,i)=><li key={i}>{h}</li>)}</ol><button className="master-restart" onClick={()=>{if(g.ended||window.confirm('Reiniciar partida?')){game.current=null;setDrawer(null);setStarted(false)}}}>{g.ended?'Nova partida':'Reiniciar'}</button></>}</MatchDrawer>}
 {started&&g&&s&&encounterOpen&&!rollEvent&&<EncounterChamber screen={s} round={g.round} player={players[g.current]?.name??'Guardião'} onClose={()=>{setClosedEncounter(s);if(mobile){setDrawer(null);setMobilePanel('actions')}}}/>}
 {started&&g&&s?.sanctuary&&sanctuaryOpen&&!arrivalPending&&!rollEvent&&<SanctuaryDialog definition={definition} key={s.title+':'+s.sanctuary.stage} title={s.title} detail={s.detail} state={s.sanctuary} choices={s.choices} challenger={domainPlayers[g.current]} nodeId={arrivalNode} defender={s.sanctuary.defender===undefined?undefined:domainPlayers[s.sanctuary.defender]} onClose={()=>{setClosedEncounter(s);if(mobile)setMobilePanel('actions')}}/>}
 {started&&g?.victory&&!victoryClosed&&<VictoryDialog player={domainPlayers[g.victory.player]} players={domainPlayers} group={g.victory.group} round={g.round} fast={fast} onClose={()=>setVictoryClosed(true)} onProgress={()=>{setVictoryClosed(true);setDrawer('progress');setShowDice(false);if(mobile)setMobilePanel(null)}}/>}
 {started&&g&&showDice&&!rollEvent&&!encounterOpen&&!sanctuaryOpen&&<MatchModal title="Dados do turno" onClose={()=>setShowDice(false)}><DiceTray result={g.lastRoll} showDirection={players[g.current]?.pos!==start&&adjacent(players[g.current]?.pos??start,1).length>0}/><DiceLegend/>{mobile&&s?.choices.filter(o=>o.label.startsWith("Lançar")).map(o=><button key={o.label} onClick={()=>{setShowDice(false);setMobilePanel("actions");o.run()}}>{o.label}</button>)}</MatchModal>}
 </main></GuardianMapContext.Provider>
}
