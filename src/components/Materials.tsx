import {useState} from 'react'
import tree from '../assets/yggdrasil-v2.png'
import {cardArt} from '../game/effectCards'
import {GuardianPicker} from './PhysicalBoards'

const decks=[['C','Cotidiano'],['D','Desafio'],['A','Acontecimento']]
export function Materials({kind,guardian,pick,chooseDeck}:{kind:string;guardian:number;pick:(id:number)=>void;chooseDeck:(id:string)=>void}){
 if(kind==='Guardiões')return <GuardianPicker label="Escolha seu guardião" value={guardian} onChange={pick}/>
 if(kind==='Tabuleiros')return <div className="exp-materials">{[[tree,'Árvore de Yggdrasil'],[import.meta.env.BASE_URL+'atlas-conquistas.webp','Atlas de domínios']].map(([src,name])=><figure key={name}><img src={src} alt={name}/><figcaption>{name}</figcaption></figure>)}</div>
 return <div className="exp-materials">{decks.map(([id,name])=><button key={id} onClick={()=>chooseDeck(id)}><img src={cardArt(id+'-back')} alt=""/>{name} · 12 cartas</button>)}</div>
}
export function MaterialTabs({shop,guardian,pick,chooseDeck,children}:{shop:boolean;guardian:number;pick:(id:number)=>void;chooseDeck:(id:string)=>void;children?:React.ReactNode}){
 const [tab,select]=useState(shop?'Baralhos':'Cartas')
 return <><nav className="exp-links" aria-label="Categorias">{[shop?'Baralhos':'Cartas','Tabuleiros','Versos','Guardiões'].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>select(name)}>{name}</button>)}</nav>
 {tab==='Cartas'?children:<Materials kind={tab} guardian={guardian} pick={pick} chooseDeck={chooseDeck}/>}</>
}
