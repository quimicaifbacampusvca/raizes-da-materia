import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import UiIcon from './UiIcon'

// Adapted from tabela-periodica/assets/accessibility.js (13406f7).
// Do not share storage keys with the other application.
const KEY='raizes_accessibility_v1'
const palettes=['original','redgreen','blueyellow','mono'] as const
const simulations=['none','protanopia','deuteranopia','tritanopia','acromatopsia'] as const
type Preferences={contrast:boolean;scale:number;spacing:boolean;motion:boolean;reading:boolean;palette:typeof palettes[number];simulation:typeof simulations[number];libras:boolean}
const defaults:Preferences={contrast:false,scale:1,spacing:false,motion:false,reading:false,palette:'original',simulation:'none',libras:false}
function read():Preferences{
 try{
  const s=JSON.parse(localStorage.getItem(KEY)||'{}')||{}
  const bool=(k:'contrast'|'spacing'|'motion'|'reading'|'libras')=>typeof s[k]==='boolean'?s[k]:defaults[k]
  return {contrast:bool('contrast'),spacing:bool('spacing'),motion:bool('motion'),reading:bool('reading'),libras:bool('libras'),scale:Math.min(2,Math.max(.8,Math.round((Number(s.scale)||1)*10)/10)),palette:palettes.includes(s.palette)?s.palette:'original',simulation:simulations.includes(s.simulation)?s.simulation:'none'}
 }catch{return {...defaults}}
}
export function accessReducedMotion(){return document.documentElement.classList.contains('raizes-reduce-motion')||window.matchMedia('(prefers-reduced-motion: reduce)').matches}
const AccessContext=createContext<(()=>void)|null>(null)
export function AccessibilityButton({label}:{label?:string}={}){
 const open=useContext(AccessContext)
 if(!open)return null
 return <button type="button" className="raizes-access-trigger" aria-label={label??"Acessibilidade"} title={label??"Acessibilidade"} aria-haspopup="dialog" aria-controls="raizes-access-dialog" onClick={open}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="4" r="2"/><path d="M3 8l9 2 9-2m-9 2v5m0 0-5 6m5-6 5 6"/></svg>{label&&<span>{label}</span>}</button>
}
type TranslatorWindow=Window & {VLibras?:{Widget:new(url:string)=>unknown}}
let translatorReady=false,translatorLoading=false
const matrices:Record<Exclude<Preferences['simulation'],'none'>,string>={
 protanopia:'0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0',
 deuteranopia:'0.625 0.375 0 0 0 0.7 0.3 0 0 0 0.3 0.7 0 0 0 0 0 1 0',
 tritanopia:'0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0',
 acromatopsia:'0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0'
}
export function AccessibilityProvider({children}:{children:ReactNode}){
 const [state,setState]=useState(read),[status,setStatus]=useState(''),[opened,setOpened]=useState(false)
 const drawer=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null),closeButton=useRef<HTMLButtonElement>(null)
 const change=<K extends keyof Preferences,>(key:K,value:Preferences[K])=>setState(s=>({...s,[key]:value}))
 useEffect(()=>{
  const root=document.documentElement
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const apply=()=>{
   root.classList.toggle('raizes-high-contrast',state.contrast)
   root.classList.toggle('raizes-text-scaled',state.scale!==1||state.reading)
   root.classList.toggle('raizes-letter-spacing',state.spacing)
   root.classList.toggle('raizes-simple-reading',state.reading)
   root.classList.toggle('raizes-reduce-motion',state.motion||state.reading||media.matches)
   root.dataset.raizesPalette=state.palette;root.dataset.raizesSimulation=state.simulation
   root.style.setProperty('--raizes-font-scale',String(Math.max(state.scale,state.reading?1.2:.8)))
  }
  apply();media.addEventListener?.('change',apply)
  try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
  return()=>media.removeEventListener?.('change',apply)
 },[state])
 useEffect(()=>{
  const host=document.getElementById('raizes-vlibras-host')
  if(!state.libras){if(host)host.hidden=true;return}
  if(host)host.hidden=false
  if(translatorReady){setStatus('VLibras disponível. Feche o painel para utilizar.');return}
  if(translatorLoading)return
  const script=document.createElement('script')
  script.id='raizes-vlibras-script';script.src='https://vlibras.gov.br/app/vlibras-plugin.js';script.async=true
  translatorLoading=true;setStatus('Carregando VLibras…')
  const fail=()=>{translatorLoading=false;script.remove();if(document.getElementById('raizes-vlibras-host')?.hidden)return;setState(s=>({...s,libras:false}));setStatus('Não foi possível carregar o VLibras. Confira a conexão e tente novamente.')}
  script.onload=()=>{try{const Widget=(window as TranslatorWindow).VLibras?.Widget;if(!Widget)throw new Error('VLibras indisponível');new Widget('https://vlibras.gov.br/app');translatorReady=true;translatorLoading=false;setStatus('VLibras disponível. Feche o painel para utilizar.')}catch{fail()}}
  script.onerror=fail;document.body.appendChild(script)
 },[state.libras])
 function open(){
  const d=drawer.current;if(!d||d.open)return
  trigger.current=document.activeElement as HTMLElement;d.showModal();setOpened(true);closeButton.current?.focus()
 }
 function close(){drawer.current?.close()}
 function closed(){setOpened(false);trigger.current?.focus({preventScroll:true})}
 function reset(){setState({...defaults});setStatus('Preferências restauradas.')}
 const toggles:[keyof Pick<Preferences,'contrast'|'spacing'|'motion'|'reading'>,string][]=[['contrast','Alto contraste'],['spacing','Espaçamento de letras'],['motion','Reduzir animações'],['reading','Leitura simples']]
 return <AccessContext.Provider value={open}>
  {children}
  <svg className="raizes-access-filters" width="0" height="0" aria-hidden="true"><defs>{Object.entries(matrices).map(([name,values])=><filter key={name} id={'raizes-cd-'+name} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={values}/></filter>)}</defs></svg>
  <dialog ref={drawer} id="raizes-access-dialog" className="raizes-access-dialog" aria-labelledby="raizes-access-title" onClose={closed} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}}>
   <div className="raizes-access-head"><h2 id="raizes-access-title">Acessibilidade</h2><button ref={closeButton} type="button" aria-label="Fechar acessibilidade" onClick={close}><UiIcon name="x"/></button></div>
   {opened&&<div className="raizes-access-body">
    <h3>Visual e leitura</h3>
    {toggles.map(([k,label])=><label className="raizes-access-row" key={k}><span>{label}</span><input type="checkbox" role="switch" checked={state[k]} onChange={e=>change(k,e.target.checked)}/></label>)}
    <div className="raizes-access-row"><span id="raizes-font-label">Tamanho do texto</span><div className="raizes-font-control" role="group" aria-labelledby="raizes-font-label"><button type="button" aria-label="Diminuir texto" disabled={state.scale<=.8} onClick={()=>change('scale',Math.max(.8,Math.round((state.scale-.1)*10)/10))}>A−</button><output aria-label="Escala do texto" aria-live="polite">{Math.round(state.scale*100)}%</output><button type="button" aria-label="Aumentar texto" disabled={state.scale>=2} onClick={()=>change('scale',Math.min(2,Math.round((state.scale+.1)*10)/10))}>A+</button></div></div>
    <h3>Visão de cores</h3>
    <label className="raizes-access-select"><span>Paleta dos indicadores dos guardiões</span><select value={state.palette} onChange={e=>change('palette',e.target.value as Preferences['palette'])}><option value="original">Original</option><option value="redgreen">Alternativa azul</option><option value="blueyellow">Alternativa magenta</option><option value="mono">Monocromática</option></select></label>
    <label className="raizes-access-select"><span>Simular daltonismo</span><select value={state.simulation} onChange={e=>change('simulation',e.target.value as Preferences['simulation'])}><option value="none">Nenhum</option><option value="protanopia">Protanopia</option><option value="deuteranopia">Deuteranopia</option><option value="tritanopia">Tritanopia</option><option value="acromatopsia">Acromatopsia</option></select></label>
    <p className="raizes-access-note">Simulação aproximada, não correção do daltonismo. Os guardiões também são identificados por nome e retrato.</p>
    <h3>Outros recursos</h3>
    <label className="raizes-access-row"><span>Tradutor de Libras (VLibras)</span><input type="checkbox" role="switch" checked={state.libras} onChange={e=>{change('libras',e.target.checked);if(!e.target.checked)setStatus('Tradutor ocultado. O serviço externo já carregado permanece nesta página até recarregar.')}}/></label>
    <p className="raizes-access-note">Tradução automática via serviço externo; requer internet. Não substitui o manuário de sinais químicos em revisão.</p>
    <button type="button" className="raizes-access-reset" onClick={reset}>Restaurar padrões</button>
    <p role="status" aria-label="Estado do VLibras" aria-live="polite" className="raizes-access-note">{status}</p>
   </div>}
  </dialog>
  <div id="raizes-vlibras-host" hidden={!state.libras}><div {...{vw:''}} className="enabled"><div {...{'vw-access-button':''}} className="active"/><div {...{'vw-plugin-wrapper':''}}><div className="vw-plugin-top-wrapper"/></div></div></div>
 </AccessContext.Provider>
}
