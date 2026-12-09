import {useEffect, useRef, useState} from 'react'
import {DiceTray} from '../components/DiceTray'
import {Guardian} from '../components/PhysicalBoards'
import {encounterPair} from '../game/encounterCatalog'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'
import tree from '../assets/yggdrasil-v2.png'
import './fieldGuide.css'

const lessons = [
  {title:'Preparar a expedição', text:'Na mesa local, escolha de dois a quatro jogadores e os seus guardiões. Na mesa online, o mestre cria a sala e compartilha o convite.'},
  {title:'Ler os dados e percorrer a árvore', text:'O número indica quantas casas percorrer. Siga o sentido sorteado e escolha uma casa conectada quando houver bifurcação. Na raiz, o avanço é obrigatório.'},
  {title:'Identificar o elemento', text:'Observe a datilologia e as pistas da carta B. O mestre confere a resposta. Ao acertar um elemento livre, o guardião recebe a carta A e registra o domínio no Atlas.'},
  {title:'Completar uma família', text:'Reúna os elementos jogáveis de um mesmo grupo. A vitória é verificada quando o guardião encerra o turno.'},
]
const pair = encounterPair(atoms[0])
const topics = [
  {title:'Preparar a mesa', text:lessons[0].text},
  {title:'Percorrer Yggdrasil', text:lessons[1].text},
  {title:'Identificar e conquistar', text:lessons[2].text},
  {title:'Resolver um encontro', text:'Nas casas de Cotidiano, Desafio ou Acontecimento, abra a carta e siga a instrução. Resolva o efeito antes de continuar.'},
  {title:'Visitar os santuários', text:'Na Origem, faça até duas identificações por família. No Conhecimento, escolha uma família disponível e uma única carta oculta. Na Transformação, dispute um domínio adversário elegível. O empate favorece o defensor. Conclua o santuário para retornar à raiz.'},
  {title:'Encerrar o turno', text:'Confira os domínios no Atlas. Se uma família estiver completa, a expedição termina. Caso contrário, a vez passa ao próximo guardião.'},
]

function LessonArt({step}:{step:number}){
  if(step===0)return <figure className="guide-plate guide-board"><img src={tree} width={600} height={637} loading="eager" alt="Tabuleiro de Yggdrasil"/><figcaption>{[1,2,3,4].map(seat=><Guardian key={seat} seat={seat} size={50}/>)}</figcaption></figure>
  if(step===1)return <figure className="guide-plate"><DiceTray result={{value:3,direction:1,showDirection:true}}/><figcaption>Exemplo de movimento na árvore</figcaption></figure>
  if(step===2)return <figure className="guide-plate guide-pair">{[pair.b,pair.a].map((c,i)=>c&&<div key={c.id}><img src={import.meta.env.BASE_URL+c.art} width={827} height={1417} loading="eager" alt={i?'Carta A de Hidrogênio':'Carta B de investigação do Hidrogênio'}/><span>{i?'A · Conquista':'B · Investigação'}</span></div>)}</figure>
  return <figure className="guide-plate"><div className="guide-family">{playableElements.filter(e=>e.group===1).map(e=><span key={e.atomic}><small>{e.atomic}</small>{e.symbol}</span>)}</div><figcaption>Grupo 1 · Família completa no Atlas</figcaption></figure>
}

export function Tutorial({step,onStep,onPlay}:{step:number;onStep:(step:number)=>void;onPlay:()=>void}){
  const heading=useRef<HTMLHeadingElement>(null)
  const previous=useRef(step)
  useEffect(()=>{if(previous.current!==step)heading.current?.focus({preventScroll:true});previous.current=step},[step])
  return <section className="field-guide guide-lesson" aria-label="Etapas do tutorial">
    <LessonArt step={step}/>
    <div className="guide-copy">
      <ol className="guide-steps" aria-label="Progresso do tutorial">{lessons.map((lesson,i)=><li key={lesson.title} aria-current={step===i?'step':undefined}><button type="button" onClick={()=>onStep(i)} aria-label={'Etapa '+(i+1)+' de 4 · '+lesson.title}>{i+1}</button></li>)}</ol>
      <h2 ref={heading} tabIndex={-1}>{lessons[step].title}</h2><p>{lessons[step].text}</p>
      <nav aria-label="Navegação do tutorial"><button type="button" disabled={step===0} onClick={()=>onStep(step-1)}>Anterior</button><button type="button" className="guide-primary" onClick={()=>step===3?onPlay():onStep(step+1)}>{step===3?'Escolher partida':'Continuar'}</button></nav>
    </div>
  </section>
}

export function Rules({onAtlas,onTutorial}:{onAtlas:()=>void;onTutorial:()=>void}){
  const [active,setActive]=useState(0)
  return <section className="field-guide guide-rules">
    <div className="guide-objective"><LessonArt step={3}/><div><h2>Conquiste uma família completa</h2><p>{lessons[3].text}</p><button onClick={onAtlas}>Consultar famílias no Atlas</button></div></div>
    <div className="guide-rules-desktop"><nav aria-label="Tópicos das regras">{topics.map((topic,i)=><button key={topic.title} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>{topic.title}</button>)}</nav><article className="guide-topic-content"><h3>{topics[active].title}</h3><p>{topics[active].text}</p>{active<3||active===5?<LessonArt step={active===5?3:active}/>:<LessonArt step={active===3?2:0}/>}</article></div><div className="guide-topics">{topics.map(topic=><details key={topic.title} name="regras"><summary>{topic.title}</summary><p>{topic.text}</p></details>)}</div>
    <button onClick={onTutorial}>Abrir tutorial</button>
  </section>
}
