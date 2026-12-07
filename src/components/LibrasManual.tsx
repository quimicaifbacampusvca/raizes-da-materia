import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import MediaCardArt from './MediaCardArt'
import {atoms} from '../game/localAtoms'
import {librasClips} from '../game/librasClips'
import {encounterPair} from '../game/encounterCatalog'
import UiIcon from './UiIcon'
import './librasManual.css'

const clips=[...librasClips].sort((a,b)=>a.z-b.z)
const groups=[1,2,13,14,15,16,17,18]
const normal=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
type Clip=(typeof clips)[number]

function ManualVideo({clip,identified,actions}:{clip:Clip;identified:boolean;actions?:ReactNode}){
 const ref=useRef<HTMLVideoElement>(null)
 const [state,setState]=useState<'loading'|'ready'|'buffering'|'error'>('loading'),[rate,setRate]=useState(1),[ratio,setRatio]=useState(16/9),[attempt,setAttempt]=useState(0)
 function repeat(){if(state==='error'){setState('loading');setAttempt(n=>n+1);return}const el=ref.current;if(el){el.currentTime=0;void el.play().catch(()=>{})}}
 return <section className="manual-video" style={{"--manual-ratio":ratio} as CSSProperties} aria-label={identified?'Vídeo de '+clip.name:'Vídeo de identificação'} data-media-state={state}>
  <div className="manual-video-frame">
   {state==='error'?<div className="manual-media-message manual-media-error"><UiIcon name="info"/><span>Vídeo indisponível. Use “Tentar novamente” ou consulte a carta B.</span></div>:<><video key={attempt} ref={ref} aria-label={identified?'Sinalização em Libras de '+clip.name:'Sinalização em Libras para identificação'} src={import.meta.env.BASE_URL+'libras/videos/'+clip.file} controls playsInline preload="auto" muted onError={()=>setState('error')} onLoadedMetadata={()=>{const el=ref.current;if(el){el.playbackRate=rate;if(el.videoWidth&&el.videoHeight)setRatio(el.videoWidth/el.videoHeight);if(el.readyState>=2)setState('ready')}}} onLoadedData={()=>setState('ready')} onCanPlay={()=>setState('ready')} onPlaying={()=>setState('ready')} onWaiting={()=>setState(s=>s==='loading'?s:'buffering')}/>{state!=='ready'&&<span className="manual-media-message" aria-live="polite">{state==='buffering'?'Carregando reprodução…':'Carregando vídeo…'}</span>}</>}
  </div>
  <div className="manual-controls">
   <div className="manual-video-tools"><button type="button" onClick={repeat}><UiIcon name="reset"/><span>{state==='error'?'Tentar novamente':'Repetir'}</span></button><label><span>Velocidade</span><select value={rate} onChange={e=>{const n=Number(e.target.value);setRate(n);if(ref.current)ref.current.playbackRate=n}} aria-label="Velocidade do vídeo"><option value={1}>1×</option><option value={.75}>0,75×</option><option value={.5}>0,5×</option></select></label></div>
   {actions}<SourceNote/>
  </div>
 </section>
}
function SourceNote(){return <details className="manual-source"><summary><UiIcon name="info"/> Fonte e classificação</summary><p>Recorte audiovisual do Projeto Tabela Periódica em Libras (UFSM). Classificação linguística em revisão: pode conter datilologia, sinal-termo ou ambos. Não constitui sinal-termo homologado; reutilização sujeita à autorização. A prática é de estudo e não certifica proficiência.</p></details>}

export default function LibrasManual({onBack}:{onBack:()=>void}){
 const [mode,setMode]=useState<'consultar'|'praticar'>('consultar'),[selected,setSelected]=useState(clips[0].z),[query,setQuery]=useState(''),[group,setGroup]=useState('all')
 const [step,setStep]=useState(0),[answer,setAnswer]=useState<number|null>(null),[confirmed,setConfirmed]=useState(false)
 const picker=useRef<HTMLDialogElement>(null),cardDialog=useRef<HTMLDialogElement>(null),pickerButton=useRef<HTMLButtonElement>(null),cardButton=useRef<HTMLButtonElement>(null),hintDialog=useRef<HTMLDialogElement>(null),hintButton=useRef<HTMLButtonElement>(null)
 const visible=clips.filter(c=>{const a=atoms[c.z-1];const q=normal(query.trim());return (group==='all'||a.group===Number(group))&&(!q||normal(c.name+' '+a.symbol+' '+c.z).includes(q))})
 const current=clips.find(c=>c.z===selected)??clips[0],atom=atoms[current.z-1],pair=encounterPair(atom)
 const index=visible.findIndex(c=>c.z===current.z)
 const practice=clips[step%clips.length],practiceAtom=atoms[practice.z-1],practicePair=encounterPair(practiceAtom)
 const options=[0,7,19,31].map(n=>clips[(step+n)%clips.length]).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))
 useEffect(()=>{if(visible.length&&!visible.some(c=>c.z===selected))setSelected(visible[0].z)},[query,group,selected])
 function pick(z:number){setSelected(z);picker.current?.close()}
 function next(){setStep(s=>s+1);setAnswer(null);setConfirmed(false)}
 function openArt(dialog:HTMLDialogElement|null,trigger:HTMLButtonElement|null){const video=trigger?.closest('.manual-grid,.manual-practice-grid')?.querySelector('video');video?.pause();dialog?.showModal()}
 function filters(){return <><label className="manual-filter">Buscar elemento<input type="search" placeholder="Nome, símbolo ou Z" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="manual-filter">Família química<select value={group} onChange={e=>setGroup(e.target.value)}><option value="all">Todas</option>{groups.map(g=><option key={g} value={g}>Grupo {g}</option>)}</select></label><p className="manual-count">{visible.length} / {clips.length} elementos</p><div className="manual-element-list" role="group" aria-label="Elementos do manuário">{visible.map(c=><button key={c.z} type="button" aria-pressed={selected===c.z} onClick={()=>pick(c.z)}><span>{c.z}</span><strong>{atoms[c.z-1].symbol}</strong><span>{c.name}</span></button>)}{!visible.length&&<p>Nenhum elemento encontrado.</p>}</div></>}
 return <section className="manual-workspace" aria-label="Manuário audiovisual de Libras">
  <h1 className="library-semantic-title">Manuário de Libras</h1><div className="manual-toolbar"><button className="manual-back" type="button" aria-label="← Voltar" title="Voltar" onClick={onBack}>←</button><nav aria-label="Modos do manuário"><button type="button" aria-pressed={mode==='consultar'} onClick={()=>setMode('consultar')}>Consultar</button><button type="button" aria-pressed={mode==='praticar'} onClick={()=>setMode('praticar')}>Praticar</button></nav><span>{clips.length} elementos · Em revisão</span></div>
  {mode==='consultar'?<div className="manual-grid">
   <aside className="manual-sidebar" aria-label="Catálogo de elementos">{filters()}</aside>
   <div className="manual-main">
    <div className="manual-current"><div className="manual-symbol"><small>{atom.z}</small><strong>{atom.symbol}</strong></div><h2>{current.name}</h2><button ref={pickerButton} type="button" className="manual-picker-open" onClick={()=>picker.current?.showModal()} aria-haspopup="dialog">Escolher elemento <UiIcon name="chevron-down"/></button></div>
    {visible.length?<ManualVideo key={current.z} clip={current} identified actions={<div className="manual-actions"><button type="button" disabled={index<=0} aria-label="Elemento anterior" onClick={()=>pick(visible[index-1].z)}>←</button><span>{index<0?0:index+1} / {visible.length}</span><button type="button" disabled={index<0||index===visible.length-1} aria-label="Próximo elemento" onClick={()=>pick(visible[index+1].z)}>→</button><button ref={cardButton} type="button" disabled={!pair.b} onClick={()=>openArt(cardDialog.current,cardButton.current)}>Ver carta B</button></div>}/>:<p className="manual-no-result" role="status">Nenhum elemento corresponde ao filtro.</p>}
   </div>
   <dialog className="manual-dialog manual-picker-dialog" ref={picker} aria-label="Escolher elemento" onClose={()=>pickerButton.current?.focus({preventScroll:true})}><div className="manual-dialog-head"><h2>Escolher elemento</h2><button type="button" aria-label="Fechar seleção" onClick={()=>picker.current?.close()}><UiIcon name="x"/></button></div>{filters()}</dialog>
   <dialog className="manual-dialog manual-card-dialog" ref={cardDialog} aria-label={'Carta B de '+current.name} onClose={()=>cardButton.current?.focus({preventScroll:true})}><div className="manual-dialog-head"><h2>{current.name} — Investigação (B)</h2><button type="button" aria-label="Fechar carta" onClick={()=>cardDialog.current?.close()}><UiIcon name="x"/></button></div>{pair.b&&<MediaCardArt key={pair.b.art} src={import.meta.env.BASE_URL+pair.b.art} alt={pair.b.description} eager/>}</dialog>
  </div>:<div className="manual-practice-grid">
   <div className="manual-main"><h2>Questão {step%clips.length+1} / {clips.length}</h2><ManualVideo key={practice.z} clip={practice} identified={confirmed}/></div>
   <section className="manual-question" aria-label="Prática de identificação"><h2>Identifique o elemento</h2><fieldset><legend>Escolha uma resposta</legend>{options.map(c=><label key={c.z} className="manual-option"><input type="radio" name="manual-answer" checked={answer===c.z} disabled={confirmed} onChange={()=>setAnswer(c.z)}/><span>{c.name}</span></label>)}</fieldset>
    {confirmed&&<p role="status">{answer===null?'Resposta revelada':answer===practice.z?'Correto!':'Resposta incorreta.'} Resposta: {practice.name} · {practiceAtom.symbol}</p>}
    <div className="manual-question-actions">{!confirmed?<><button type="button" disabled={answer===null} onClick={()=>setConfirmed(true)}>Confirmar</button><button type="button" onClick={()=>setConfirmed(true)}>Revelar resposta</button></>:<button type="button" onClick={next}>Próxima carta</button>}<button ref={hintButton} type="button" aria-haspopup="dialog" disabled={!practicePair.b} onClick={()=>openArt(hintDialog.current,hintButton.current)}><UiIcon name="lightbulb"/> Ver pista (carta B)</button></div>
    <dialog ref={hintDialog} className="manual-dialog manual-card-dialog manual-hint-dialog" aria-label="Pista de identificação" onClose={()=>hintButton.current?.focus({preventScroll:true})}><div className="manual-dialog-head"><h2>Pista · Carta B</h2><button type="button" aria-label="Fechar pista" onClick={()=>hintDialog.current?.close()}><UiIcon name="x"/></button></div>{practicePair.b&&<MediaCardArt key={practicePair.b.art} src={import.meta.env.BASE_URL+practicePair.b.art} alt={practicePair.b.description} eager className="manual-hint"/>}</dialog>
   </section>
  </div>}
 </section>
}
