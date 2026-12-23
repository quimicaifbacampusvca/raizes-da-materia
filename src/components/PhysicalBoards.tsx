import BoardViewport from './BoardViewport'
import UiIcon from './UiIcon'
import {useEffect,useState,type ReactNode} from 'react'
import {guardianFor,useGuardianMap,useGuardianNames,pilotPortrait} from './GuardianContext'
import {renderGuardianToken} from './GuardianModel'
import GuardianBoardTokens from './GuardianBoardTokens'
import {labels} from '../game/yggdrasilV2'
import {pilotBoard,type BoardDefinition} from '../game/boardDefinitions'
import {atoms} from '../game/localAtoms'
import {playableElements} from '../game/board'

export const guardians=['Dáinn · cervo','Veðrfölnir · falcão','Ratatoskr · esquilo','Níðhöggr · serpente']
export const pigments=['#226da5','#288164','#c35345','#7957a6']
const guardianInk=(index:number)=>'var(--raizes-guardian-'+(index+1)+','+pigments[index]+')'
export function PhysicalTree({pawns,targets,onMove,busy,focusedNodeId,definition=pilotBoard}:{pawns:{seat:number;nodeId:number;nickname?:string}[];targets:number[];onMove:(id:number)=>void;busy:boolean;focusedNodeId:number;definition?:BoardDefinition}){
 const {houses,art,width,height,start,name}=definition
 const node=houses[focusedNodeId]??houses[start]
 const validTargets=[...new Set(targets)].filter(id=>houses[id]?.id===id)
 return <section><BoardViewport label="árvore" width={960} focus={{x:node.x/width,y:node.y/height}}><svg role="group" data-expedition={definition.id} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" aria-label={'Tabuleiro de exploração '+name}><image href={art} width={width} height={height}/>{houses.map(h=>{
 const active=!busy&&validTargets.includes(h.id)
 return <g key={h.id} role={active?'button':undefined} tabIndex={active?0:undefined} aria-label={'Casa '+(h.id+1)+' · '+(h.name||labels[h.kind])} onClick={()=>active&&onMove(h.id)} onKeyDown={e=>{if(active&&['Enter',' '].includes(e.key)){e.preventDefault();onMove(h.id)}}} style={{cursor:active?'pointer':undefined}}><title>{h.id+1} · {h.name||labels[h.kind]}</title><circle cx={h.x} cy={h.y} r={active?15:11} fill={active?'#fff5b644':'transparent'} stroke={active?'#175544':'none'} strokeWidth="3"/></g>
 })}<GuardianBoardTokens pawns={pawns} definition={definition}/></svg></BoardViewport>{validTargets.length>0&&<div className="board-destinations" role="group" aria-label="Destinos disponíveis">{validTargets.map(id=><button key={id} disabled={busy} onClick={()=>onMove(id)}>Casa {id+1} · {houses[id].name||labels[houses[id].kind]}</button>)}</div>}</section>
}
export function Guardian({seat,size=24,mapId}:{seat:number;size?:number;mapId?:string}){
 const context=useGuardianMap(),map=mapId??context,identity=guardianFor(map,seat)
 const [art,setArt]=useState<string|null>(null)
 useEffect(()=>{let live=true;setArt(null);if(map!=='yggdrasil'&&identity)renderGuardianToken(seat,map).then(v=>{if(live)setArt(v)},()=>{});return()=>{live=false}},[map,seat,identity])
 const href=map==='yggdrasil'&&identity?pilotPortrait(identity.id):art
 return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={identity?.name??'Guardião'} data-model={identity?.id}>
   <title>{identity?.name??'Guardião'}</title>
   {href?<image href={href} width="100" height="100" preserveAspectRatio="xMidYMid meet" data-portrait-status={map==='yggdrasil'?'official-gold':'model-render'}/>:<path d="M50 15L85 50L50 85L15 50Z" fill="#a98a49" stroke="#584222"/>}
 </svg>
}
export function GuardianPicker({value,onChange,label,gallery=false,occupied=[],locked=false}:{value:number;onChange:(v:number)=>void;label:string;gallery?:boolean;occupied?:readonly number[];locked?:boolean}){
 const guardians=useGuardianNames()
 return <fieldset className={'my-3'+(gallery?' profile-guardian-gallery':'')}><legend>{label}</legend><div className="grid grid-cols-2 gap-2">
 {guardians.map((name,i)=><button type="button" key={name} aria-pressed={value===i+1} disabled={locked||occupied.includes(i+1)} onClick={()=>onChange(i+1)} className="flex items-center gap-2 rounded-lg border p-2 text-left text-sm disabled:opacity-45" style={gallery?undefined:{borderColor:value===i+1?guardianInk(i):undefined,boxShadow:value===i+1?'inset 0 0 0 2px '+guardianInk(i):undefined}}>
 <Guardian seat={i+1} size={gallery?128:48}/><span>{name}{occupied.includes(i+1)&&<small className="block">Ocupado</small>}</span>{gallery&&value===i+1&&<span className="profile-guardian-selected" aria-hidden="true"><UiIcon name="check"/></span>}</button>)}</div></fieldset>
}
export function DomainAvatar({seat}:{seat:number}){
 return <svg className="domain-avatar" data-guardian={seat} x="3" y="0" width="35" height="35" pointerEvents="none"><Guardian seat={seat} size={35}/></svg>
}
// Coordinates measured on the unchanged 1888 × 1335 physical Atlas artwork.
export function atlasCell(a:(typeof atoms)[number]){
 const f=a.row>=8
 return {x:f?354+(a.col-3)*99:58+(a.col-1)*99,y:f?975+(a.row-8)*52:178+(a.row-1)*109.65,w:97,h:f?50:108}
}
type PhysicalAtlasArtworkProps={consultation?:boolean;marks:{symbol:string;seat:number}[];filter?:string;family?:string;activeSeat?:number;protectedSymbols?:string[];onSelect?:(z:number)=>void}
export function PhysicalAtlas({controls,zoomIcons=false,...props}:PhysicalAtlasArtworkProps & {controls?:ReactNode;zoomIcons?:boolean}){
 return <BoardViewport label="Atlas" width={1600} controls={controls} zoomIcons={zoomIcons}><PhysicalAtlasArtwork {...props}/></BoardViewport>
}
// A single current edition for the match, consultation and material previews.
// The source WebP remains unmodified; its outdated instructions are covered by the shared SVG.
export function PhysicalAtlasArtwork({marks,filter='all',family='all',activeSeat,protectedSymbols=[],onSelect,consultation=false}:PhysicalAtlasArtworkProps){
 const guardians=useGuardianNames()
 const owners=new Map(marks.map(m=>[m.symbol,m.seat]))
 const playable=new Set(playableElements.map(e=>e.symbol))
 return <svg className="atlas-current-art" viewBox="0 0 1888 1335" preserveAspectRatio="xMidYMid meet" role="img" aria-label={consultation?'Atlas periódico de consulta': 'Atlas periódico, '+owners.size+' de 50 elementos conquistados'}>
   <image className="atlas-original-art" data-art-source="original" href={import.meta.env.BASE_URL+'atlas-conquistas.webp'} x="0" y="0" width="1888" height="1335" preserveAspectRatio="xMidYMid meet"/>
   {/* The physical artwork is kept intact as a source. Overlay only obsolete rules and the former multi-owner token wells. */}
   <rect x="45" y="62" width="1125" height="58" fill="#0c1727"/>
   <text x="46" y="96" fill="#fffaf0" fontSize="35" fontFamily="Georgia,serif">Atlas periódico de domínios</text>
   <rect x="1200" y="45" width="640" height="66" fill="#0c1727"/>
   <text x="1830" y="70" textAnchor="end" fill="#e8cc90" fontSize="16" fontWeight="bold">118 ELEMENTOS · 50 JOGÁVEIS</text>
   <text x="1830" y="98" textAnchor="end" fill="#fffaf0" fontSize="17">{consultation?'Famílias jogáveis · grupos 1, 2 e 13 a 18':owners.size+' / 50 conquistados · complete uma família'}</text>
   <rect x="269" y="198" width="550" height="191" fill="#f9f6e9"/>
   <text x="277" y="231" fill="#0c1727" fontSize="23" fontFamily="Georgia,serif">Como registrar uma conquista</text>
   <line x1="277" x2="776" y1="245" y2="245" stroke="#bcae8d"/>
   <text x="277" y="272" fill="#182636" fontSize="13">Leia a carta B e identifique o elemento.</text>
   <text x="277" y="298" fill="#182636" fontSize="13">Ao acertar, receba a carta A e registre seu domínio.</text>
   <text x="277" y="324" fill="#182636" fontSize="13">Cada elemento jogável pertence a um único guardião.</text>
   <rect x="277" y="349" width="20" height="20" rx="3" fill="#fcf8e8" stroke="#987335" strokeWidth="1.5"/><text x="307" y="365" fontSize="12" fill="#182636">Casa de conquista</text>
   <rect x="484" y="349" width="20" height="20" rx="3" fill="#e6ebee" stroke="#b9c8cd"/><text x="514" y="365" fontSize="12" fill="#182636">Elemento de referência</text>
   {atoms.map(a=>{
     const {x,y,w,h}=atlasCell(a),seat=owners.get(a.symbol),available=playable.has(a.symbol)
     const visible=(family==='all'||a.group===Number(family))&&(filter==='all'||filter==='free'&&available&&!seat||filter==='mine'&&!!seat&&seat===activeSeat||filter==='rival'&&!!seat&&seat!==activeSeat)
     return <g key={a.symbol} data-element={a.symbol} data-owner={seat} data-protected={protectedSymbols.includes(a.symbol)} data-match={visible} onClick={onSelect?()=>onSelect(a.z):undefined} style={{cursor:onSelect?'pointer':undefined}} transform={`translate(${x} ${y})`}>
       <title>{a.symbol} · {seat?guardians[seat-1]:available?'Livre':'Referência'}</title>
       {available&&<rect x="33" y="20" width="62" height="68" rx="3" fill="#fcf8e8"/>}
       {seat&&<><rect x="1" y="1" width={w-2} height={h-2} rx="4" fill="none" stroke={guardianInk(seat-1)} strokeWidth="3"/><g className="domain-avatar" data-guardian={seat} transform="translate(29 18)"><Guardian seat={seat} size={65}/></g></>}
       {protectedSymbols.includes(a.symbol)&&<text x="91" y="14" textAnchor="end" fontSize="12" fill="#192d22">◆</text>}
       {!visible&&<rect width={w} height={h} fill="#f9f6e9" opacity=".76" rx="4" pointerEvents="none"/>}
       <rect width={w} height={h} fill="transparent"/>
     </g>
   })}
   <rect x="52" y="1110" width="1785" height="125" fill="#f9f6e9"/>
   <text x="54" y="1145" fill="#0c1727" fontSize="24" fontFamily="Georgia,serif">Marcas dos guardiões</text>
   {guardians.map((name,i)=><g key={name} transform={`translate(${58+i*435} 1160)`}><Guardian seat={i+1} size={48}/><text x="60" y="30" fill="#182636" fontSize="20" fontFamily="Georgia,serif">{name}</text></g>)}
 </svg>
}
