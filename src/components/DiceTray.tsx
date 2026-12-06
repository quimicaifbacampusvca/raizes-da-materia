import {accessReducedMotion} from './Accessibility'
import {useEffect,useRef,type CSSProperties} from 'react'
import './diceTray.css'

export type Direction=1|-1|0
export type DiceResult={value:number;direction:Direction|null;distance?:number;forced?:string;rolledDirection?:Direction|null;directionFace?:number;chosenDirection?:1|-1;showDirection:boolean}
export const directionFaces:Direction[]=[1,1,1,-1,-1,0]
export const directionText=(d:Direction|null)=>d===1?'Avanço':d===-1?'Retorno':d===0?'Livre escolha':'Não lançado'
export const diceDuration=()=>accessReducedMotion()?180:2450
const angles=[{x:0,y:0},{x:-90,y:0},{x:0,y:-90},{x:0,y:90},{x:90,y:0},{x:0,y:180}]
const transforms=['translateZ(var(--half))','rotateX(90deg) translateZ(var(--half))','rotateY(90deg) translateZ(var(--half))','rotateY(-90deg) translateZ(var(--half))','rotateX(-90deg) translateZ(var(--half))','rotateY(180deg) translateZ(var(--half))']
const pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
const symbol=(d:Direction)=>d===1?'↑':d===-1?'↓':'↕'
function Cube({kind,face,pending,animate}:{kind:'number'|'direction';face:number|null;pending:boolean;animate:boolean}){
 const idx=face&&Number.isInteger(face)&&face>=1&&face<=6?face-1:0
 const a=angles[idx]
 return <div className={'dice-scene '+kind+(pending?' is-spinning':animate?' is-landing':'')} data-die={kind} data-face={pending||face===null?'':face} data-direction={kind==='direction'&&!pending&&face!==null?directionFaces[idx]:undefined} aria-hidden="true">
 <div className="dice-shadow"/><div className="dice-flight"><div className="dice-cube" style={{'--rx':a.x+'deg','--ry':a.y+'deg','--idle-x':face===null?'-21deg':a.x+'deg','--idle-y':face===null?'28deg':a.y+'deg'} as CSSProperties}>
 {transforms.map((transform,i)=><div key={i} data-face-index={i+1} data-direction={kind==='direction'?directionFaces[i]:undefined} className={'dice-face '+(kind==='direction'?'face-dir-'+directionFaces[i]:'')} style={{transform}}>{kind==='number'?<div className="dice-pips">{Array.from({length:9},(_,j)=><i key={j} className={pips[i].includes(j)?'pip':''}/>)}</div>:<><b>{symbol(directionFaces[i])}</b><small>{directionText(directionFaces[i])}</small></>}</div>)}
 </div></div></div>
}
export function DomainDie({value,pending=false}:{value:number|null;pending?:boolean}){return <div className="domain-die"><Cube kind="number" face={value} pending={pending} animate={false}/><span aria-live="polite">{pending?'Lançando…':value===null?'Não lançado':value}</span></div>}
export function DiceLegend(){return <div className="dice-legend"><section><strong>Dado numérico</strong><div className="dice-mini-faces">{[1,2,3,4,5,6].map(n=><span key={n} title={n+' casa(s)'}>{n}</span>)}</div><p>Determina a quantidade de casas.</p></section><section><strong>Dado de sentido</strong><div className="dice-mini-faces">{directionFaces.map((d,i)=><span className={'mini-dir-'+d} key={i} title={directionText(d)}>{symbol(d)}</span>)}</div><p>Três faces de avanço, duas de retorno e uma de livre escolha.</p></section></div>}
export function DiceTray({result,pending=false,animate=false,showDirection=true}:{result:DiceResult|null;pending?:boolean;animate?:boolean;showDirection?:boolean}){
 const show=result?.showDirection??showDirection
 const rolled=result?.rolledDirection===undefined?result?.direction:result.rolledDirection
 // The physical face is authoritative in local play; online the server currently supplies the direction only.
 const suppliedFace=result?.directionFace
 const dirFace=suppliedFace!==undefined&&directionFaces[suppliedFace-1]===rolled?suppliedFace:(rolled===1?1:rolled===-1?4:rolled===0?6:null)
 return <div className="dice-tray" data-roll-state={pending?'rolling':animate?'landing':'rest'}>
 <div className="dice-pair"><section><span className="dice-type">Distância</span><Cube kind="number" face={result?.value??null} pending={pending} animate={animate}/></section>{show?<section><span className="dice-type">Sentido</span><Cube kind="direction" face={dirFace} pending={pending} animate={animate}/></section>:<section className="dice-direction-locked"><span className="dice-type">Sentido</span><div aria-hidden="true">{result?.direction===-1?'↓':result?.direction===1?'↑':'—'}</div><strong>{result?.forced||'Somente dado numérico'}</strong><small>Dado não lançado</small></section>}</div>
 <div className="dice-result" role="status" aria-live="polite"><span>Resultado:</span> {pending?<strong>Aguardando sorteio…</strong>:result?<><strong>{result.value} {result.value===1?'casa':'casas'}{result.direction!==null?' · '+directionText(result.direction):''}</strong>{result.distance!==undefined&&result.distance!==result.value&&<small>Distância efetiva: {result.distance} casas</small>}{result.forced&&<small>{result.forced}</small>}{show&&rolled!==undefined&&rolled!==null&&<small className="dice-face-outcome" data-direction={rolled}>Dado de sentido: {symbol(rolled)} {directionText(rolled)}{result.chosenDirection!==undefined?' · sentido escolhido pelo jogador':rolled!==result.direction?' · efeito aplicado ao sentido':''}</small>}</>:<strong>—</strong>}</div>
 </div>
}
export function DiceRollOverlay({result,pending=false,player,showDirection=true}:{result:DiceResult|null;pending?:boolean;player:string;showDirection?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;ref.current?.focus({preventScroll:true});return()=>{if(previous?.isConnected)previous.focus({preventScroll:true})}},[])
 return <div className="dice-overlay"><div className="dice-modal" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Lançamento dos dados"><span className="dice-kicker">Yggdrasil · Sorteio do turno</span><h2>{player}</h2><p className="dice-modal-note">O número indica quantas casas percorrer. A seta indica o sentido, quando aplicável.</p><DiceTray key={pending?'pending':'result'} result={result} pending={pending} animate={!pending} showDirection={showDirection}/><DiceLegend/><p className="dice-modal-note">{pending?'Aguardando o resultado da partida.':'Os movimentos serão liberados após a animação.'}</p></div></div>
}
