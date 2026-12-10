import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {DiceTray} from '../components/DiceTray'
import {Guardian,guardians} from '../components/PhysicalBoards'
import GuardianBoardTokens from '../components/GuardianBoardTokens'
import GuardianModel from '../components/GuardianModel'
import EncounterChamber from '../components/EncounterChamber'
import LibrasVideo from '../components/LibrasVideo'
import UiIcon from '../components/UiIcon'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'
import {houses,adjacent,start,labels,tones,type Kind} from '../game/yggdrasilV2'
import {encounterPair} from '../game/encounterCatalog'
import {cards,cardArt} from '../game/effectCards'
import {knowledgePool,resolveDuel} from '../game/sanctuaryRules'
import boardArt from '../assets/yggdrasil-v2.png'
import './guidedTutorial.css'

const chapters=[
 {title:'Objetivo da expedição',icon:'atlas',hint:'Complete uma família, não um período.'},
 {title:'Escolha seu guardião',icon:'users',hint:'Escolha seu guardião.'},
 {title:'Lance os dados',icon:'dice',hint:'Na raiz, avance com o dado numérico. Fora dela, use os dois.'},
 {title:'Percorra as raízes',icon:'route',hint:'Siga a rota destacada até a casa de identificação.'},
 {title:'Reconheça as casas',icon:'layers',hint:'Associe cada carta ao tipo de encontro.'},
 {title:'Câmara de Revelação',icon:'flip',hint:'Vire B, investigue e confira A.'},
 {title:'Identifique em Libras',icon:'hand',hint:'Observe as pistas e o vídeo. Identifique o elemento.'},
 {title:'Registre seu domínio',icon:'atlas',hint:'Registre o domínio de H.'},
 {title:'Visite os santuários',icon:'tree',hint:'Experimente os três santuários.'},
 {title:'Encerre o turno',icon:'check',hint:'Complete a família e encerre o turno.'}
] as const
const pair=encounterPair(atoms[0])
const family=playableElements.filter(e=>e.group===1)
const target=adjacent(start,1).find(id=>houses[id].kind==='I')!
const examples=[{kind:'I',name:'Investigar um elemento em Libras',art:pair.b?.art},{kind:'C',name:'Relacionar química ao cotidiano',art:null,id:'C01'},{kind:'D',name:'Resolver um desafio químico',art:null,id:'D01'},{kind:'A',name:'Aplicar o efeito de uma carta',art:null,id:'A02'}] as const
type ExerciseProps={step:number;guardian:number;setGuardian:(v:number)=>void;done:boolean;finish:()=>void}
function Button({children,onClick,disabled=false,label,pressed}:{children:ReactNode;onClick:()=>void;disabled?:boolean;label?:string;pressed?:boolean}){return <button type="button" disabled={disabled} aria-label={label} aria-pressed={pressed} onClick={onClick}>{children}</button>}
function CardImage({kind}:{kind:'a'|'b'}){const card=pair[kind];return card?<img className="tutorial-card" src={import.meta.env.BASE_URL+card.art} alt={kind==='b'?'Carta B de investigação em Libras':'Carta A de conquista do Hidrogênio'} width={827} height={1417}/>:null}
function Family({owned,onSelect}:{owned:number[];onSelect?:(z:number)=>void}){return <div className="tutorial-family" role="group" aria-label="Família 1 do Atlas de demonstração">{family.map(e=><button key={e.atomic} type="button" data-owned={owned.includes(e.atomic)} disabled={!onSelect||owned.includes(e.atomic)} aria-label={e.name+' · '+(owned.includes(e.atomic)?'domínio registrado':'livre')} onClick={()=>onSelect?.(e.atomic)}><small>{e.atomic}</small><b>{e.symbol}</b>{owned.includes(e.atomic)&&<UiIcon name="check"/>}</button>)}</div>}
function Board({guardian,position,active,onMove}:{guardian:number;position:number;active:boolean;onMove:()=>void}){const a=houses[start],b=houses[target];return <div className="tutorial-map"><svg role="img" aria-label="Tabuleiro oficial de Yggdrasil com percurso de demonstração" viewBox="0 0 600 637"><image href={boardArt} width="600" height="637"/>{active&&<><path d={'M'+a.x+' '+a.y+' L'+b.x+' '+b.y} stroke="#f9edab" strokeWidth="8" strokeDasharray="9 7" fill="none"/><circle cx={b.x} cy={b.y} r="19" stroke="#14523e" strokeWidth="5" fill="#f9edab88"/></>}<GuardianBoardTokens pawns={[{seat:guardian,nodeId:position}]}/></svg>{active&&<Button onClick={onMove} label="Mover para casa de identificação"><UiIcon name="route"/> Casa de identificação</Button>}</div>}
function Exercise({step,guardian,setGuardian,done,finish}:ExerciseProps){
 const [phase,setPhase]=useState(0),[feedback,setFeedback]=useState(''),[opened,setOpened]=useState(false),[chosen,setChosen]=useState<number|null>(null),[owned,setOwned]=useState<number[]>([])
 const [duelResult,setDuelResult]=useState(false)
 const succeed=(message:string)=>{setFeedback(message);finish()}
 const wrong=(message='Observe a orientação e tente novamente.')=>setFeedback(message)
 const stage=(body:ReactNode)=><div className="tutorial-exercise" data-exercise={step}>{body}{feedback&&<p className="tutorial-feedback" role="status" data-complete={done}>{feedback}</p>}</div>
 if(step===0)return stage(<><div className="tutorial-objective"><UiIcon name="atlas"/><Family owned={[]}/></div><div className="tutorial-options"><Button disabled={done} onClick={()=>succeed('Correto! Uma família completa.')}>Completar uma família</Button><Button disabled={done} onClick={()=>wrong('O objetivo não é completar um período.')}>Completar um período</Button></div></>)
 if(step===1)return stage(<><div className="tutorial-guardian-preview" role="img" aria-label={'Miniatura 3D · '+guardians[guardian-1]}><GuardianModel key={guardian} seat={guardian} preview/></div><div className="tutorial-guardians" role="group" aria-label="Guardiões disponíveis">{guardians.map((name,i)=><Button key={name} pressed={guardian===i+1} onClick={()=>{setGuardian(i+1);succeed('Guardião escolhido.')}}><Guardian seat={i+1} size={72}/><span>{name}</span></Button>)}</div></>)
 if(step===2)return stage(<><DiceTray result={phase===0?null:phase===1?{value:1,direction:1,showDirection:false,forced:'Avanço obrigatório na raiz'}:{value:3,direction:1,showDirection:true}} showDirection={phase!==0}/><Button disabled={done} onClick={()=>{if(phase===0){setPhase(1);setFeedback('Avance 1 casa. Agora use os dois dados.')}else{setPhase(2);succeed('Exemplo: avance 3 casas.')}}}><UiIcon name="dice"/>{phase===0?'Lançar dado numérico':'Lançar os dois dados'}</Button></>)
 if(step===3)return stage(<Board guardian={guardian} position={done?target:start} active={!done} onMove={()=>succeed('Você chegou à casa de identificação.')}/>)
 if(step===4){const example=examples[Math.min(phase,3)];return stage(<><div className="tutorial-card-exercise">{example.kind==='I'?<CardImage kind="b"/>:<img className="tutorial-card" src={cardArt(example.id)} width={827} height={1417} alt="Carta de exercício"/>}<div><span className="tutorial-kicker">{Math.min(phase+1,4)} / 4</span><h3>{example.name}</h3>{example.kind!=='I'&&<p>{cards.find(c=>c.id===example.id)?.description}</p>}</div></div><div className="tutorial-options tutorial-house-options">{(['I','C','D','A'] as Kind[]).map(k=><Button key={k} disabled={done} onClick={()=>{if(k!==example.kind){wrong();return}if(phase===3)succeed('Você reconheceu os quatro encontros. Casas de circulação não abrem cartas.');else{setPhase(v=>v+1);setFeedback('Correto! Próximo encontro.')}}}><i style={{background:tones[k]}}/>{labels[k]}</Button>)}</div></>)}
 if(step===5){const screen={title:'Exercício de investigação',detail:'Demonstração isolada',atom:atoms[0],investigating:phase>0,revealed:phase>1,choices:phase===0?[{label:'Virar carta',run:()=>setPhase(1)}]:phase===1?[{label:'Mestre: revelar resposta',run:()=>setPhase(2)}]:[{label:'Mestre: acertou',run:()=>{setOpened(false);succeed('B investiga. A confirma a conquista.')}}]};return stage(<><div className="tutorial-pair"><CardImage kind="b"/><CardImage kind="a"/></div><Button disabled={done} onClick={()=>setOpened(true)}><UiIcon name="layers"/>Abrir Câmara de Revelação</Button>{opened&&<EncounterChamber screen={screen} round={1} player={guardians[guardian-1]} onClose={()=>setOpened(false)} tutorialHint={phase===0?'Vire a carta B.':phase===1?'Leia as pistas e revele a resposta.':'Valide o acerto.'}/>}</>)}
 if(step===6)return stage(<><div className="tutorial-card-exercise"><CardImage kind="b"/><LibrasVideo z={1} compact initiallyOpen/></div><div className="tutorial-options">{['Hidrogênio','Hélio','Oxigênio'].map(name=><Button disabled={done} key={name} onClick={()=>name==='Hidrogênio'?succeed('Correto! O símbolo H identifica o hidrogênio.'):wrong('Revise a datilologia e as pistas da carta B.')}>{name}</Button>)}</div></>)
 if(step===7)return stage(<><Family owned={owned} onSelect={done?undefined:z=>{if(z===1){setOwned([1]);succeed('H conquistado. Um dono por elemento.')}else wrong('Registre o elemento que acabou de identificar: H.')}}/>{done&&<div className="tutorial-conquest"><Guardian seat={guardian} size={48}/><CardImage kind="a"/></div>}</>)
 if(step===8){
  const pool=knowledgePool([{owned:new Set([1])},{owned:new Set([3])}],0,1,()=>.999)
  const selected=pool.find(a=>a.z===chosen)
  const sanctuary=phase<=1?'Origem':phase<=3?'Conhecimento':'Transformação'
  const defender=guardian%4+1
  const views={Origem:'48 43 112 78',Conhecimento:'272 39 110 70',Transformação:'465 45 112 81'}
  return stage(<>
   <div className="tutorial-sanctuary-map" aria-label="Santuários da expedição">{(['Origem','Conhecimento','Transformação'] as const).map(name=><span key={name} data-current={name===sanctuary}>{name}</span>)}</div>
   <div className="tutorial-sanctuary-scene" data-sanctuary={sanctuary}>
    <svg className="tutorial-sanctuary-art" role="img" aria-label={'Gravura oficial do Santuário · '+sanctuary} viewBox={views[sanctuary]}>
     <image href={boardArt} width="600" height="637"/>
    </svg>
    <div className="tutorial-sanctuary-content">
     {phase===0?<><h3>Origem</h3><p>Até duas identificações na família escolhida.</p><Button onClick={()=>{setPhase(1);setFeedback('Na Origem, o mestre valida cada tentativa.')}}>Escolher grupo 1</Button></>:phase===1?<><h3>Origem · até duas identificações</h3><div className="tutorial-origin-attempts" aria-label="Até duas tentativas"><img src={import.meta.env.BASE_URL+'cartas/elementosB-back.webp'} alt="Primeira tentativa" width={827} height={1417}/><img src={import.meta.env.BASE_URL+'cartas/elementosB-back.webp'} alt="Segunda tentativa" width={827} height={1417}/></div><Button onClick={()=>{setPhase(2);setFeedback('Exemplo de benefício concluído. Retorno à raiz.')}}>Concluir visita à Origem</Button></>:phase===2?<><h3>Conhecimento</h3><p>Com H conquistado, escolha uma carta da família.</p><div className="tutorial-sanctuary-cards" role="group" aria-label="Três cartas ocultas">{pool.map((a,i)=><Button key={a.z} label={'Carta '+(i+1)} onClick={()=>{setChosen(a.z);setPhase(3);setFeedback('Uma carta por visita.')}}><img src={import.meta.env.BASE_URL+'cartas/elementosB-back.webp'} alt="" width={827} height={1417}/><span>Carta {i+1}</span></Button>)}</div></>:phase===3?<><h3>Conhecimento · carta selecionada</h3>{selected&&<img className="tutorial-card" src={import.meta.env.BASE_URL+encounterPair(selected).b?.art} alt="Carta B selecionada" width={827} height={1417}/>}<Button onClick={()=>{setPhase(4);setFeedback('Uma identificação encerra a visita, mesmo se houver erro.')}}>Concluir visita ao Conhecimento</Button></>:<><h3>Transformação · disputa de Li</h3><p>Dispute Li. Empate favorece o defensor.</p><div className="tutorial-duel tutorial-sanctuary-duel">
      <div className="tutorial-duel-player" data-duel-role="atacante" data-guardian-seat={guardian}><Guardian seat={guardian} size={72}/><strong>Atacante · {guardians[guardian-1]}</strong><DiceTray result={{value:5,direction:null,showDirection:false,forced:'Atacante'}}/></div>
      <div className="tutorial-duel-player" data-duel-role="defensor" data-guardian-seat={defender}><Guardian seat={defender} size={72}/><strong>Defensor · {guardians[defender-1]}</strong><DiceTray result={{value:3,direction:null,showDirection:false,forced:'Defensor'}}/></div>
     </div><Button disabled={done} onClick={()=>{const players=[{owned:new Set([1])},{owned:new Set([3])}];const ok=resolveDuel(players,0,1,3,5,3,new Map(),1);setDuelResult(ok);if(ok)succeed('5 > 3: Li transferido. Retorne à raiz.');else wrong('Disputa indisponível.')}}>Resolver disputa</Button>{duelResult&&<Family owned={[1,3]}/>}</>}
    </div>
   </div>
  </>)
 }
 return stage(<><Family owned={phase>0?family.map(e=>e.atomic):family.slice(0,-1).map(e=>e.atomic)} onSelect={phase===0?z=>{if(z===family.at(-1)?.atomic){setPhase(1);setFeedback('Família completa no exemplo. A vitória é verificada ao encerrar o turno.')}}:undefined}/><Button disabled={phase===0||done} onClick={()=>succeed('Tutorial concluído! Vitória ao encerrar o turno.')}><UiIcon name="check"/> Encerrar turno</Button></>)
}
export default function GuidedTutorial({step,onStep,onPlay}:{step:number;onStep:(step:number)=>void;onPlay:()=>void}){
 const [guardian,setGuardian]=useState(1),[completed,setCompleted]=useState<number[]>([])
 const heading=useRef<HTMLHeadingElement>(null),previous=useRef(step)
 const active=Math.max(0,Math.min(step,chapters.length-1)),chapter=chapters[active],done=completed.includes(active)
 const [attemptDone,setAttemptDone]=useState(false)
 useLayoutEffect(()=>{setAttemptDone(false);if(previous.current!==active){heading.current?.focus({preventScroll:true});previous.current=active}},[active])
 const [epoch,setEpoch]=useState(0)
 function reset(){setCompleted([]);setAttemptDone(false);setGuardian(1);setEpoch(n=>n+1);onStep(0)}
 function finish(){setAttemptDone(true);setCompleted(v=>v.includes(active)?v:[...v,active])}
 function go(n:number){if(n!==active){setAttemptDone(false);onStep(n)}}
 return <section className="tutorial-workspace" aria-label="Etapas do tutorial" data-tutorial-step={active+1}>
 <header className="tutorial-top"><div><span className="tutorial-kicker">Demonstração isolada · {active+1}/10</span><h2 ref={heading} tabIndex={-1}>{chapter.title}</h2></div><button type="button" aria-label="Reiniciar tutorial" title="Reiniciar tutorial" onClick={reset}><UiIcon name="reset"/></button></header>
 <nav className="tutorial-progress" aria-label="Progresso do tutorial">{chapters.map((c,i)=><button type="button" key={c.title} title={c.title} aria-label={'Etapa '+(i+1)+' de 10 · '+c.title} aria-current={active===i?'step':undefined} data-complete={completed.includes(i)} disabled={i>active&&!completed.includes(i)&&!completed.includes(i-1)} onClick={()=>go(i)}><UiIcon name={completed.includes(i)?'check':c.icon}/><span>{i+1}</span></button>)}</nav>
 <div className="tutorial-stage" data-stage={active+1}><aside className="tutorial-coach" aria-label="Orientação do tutorial"><UiIcon name="lightbulb"/><p>{chapter.hint}</p></aside><Exercise key={active+':'+epoch} step={active} guardian={guardian} setGuardian={setGuardian} done={attemptDone} finish={finish}/></div>
 <footer className="tutorial-navigation" aria-label="Navegação do tutorial"><button type="button" disabled={active===0} aria-label="Anterior" title="Anterior" onClick={()=>go(active-1)}><UiIcon name="chevron-left"/></button><span role="status">{completed.length} de 10 concluídas</span><button type="button" className="tutorial-next" disabled={!done} onClick={()=>active===9?onPlay():go(active+1)}>{active===9?'Escolher partida':'Continuar'}<UiIcon name="chevron-right"/></button></footer>
 </section>
}
