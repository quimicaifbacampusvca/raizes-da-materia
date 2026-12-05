import './sharedDecks.css'
type Counts={C:number;D:number;A:number}
const decks=[{id:'elementosA',name:'A · Conquista',kind:'referência'},{id:'elementosB',name:'B · Investigação',kind:'identificação'},{id:'C',name:'Cotidiano',kind:'efeito'},{id:'D',name:'Desafio',kind:'efeito'},{id:'A',name:'Acontecimento',kind:'efeito'}] as const
export default function SharedDecks({spatial=false,counts,rail=false}:{spatial?:boolean;counts?:Counts;rail?:boolean}){
 return <aside className={rail?'shared-decks arena-vertical-decks':spatial?'arena-decks shared-decks spatial-decks':'shared-decks flat-decks'} aria-label="Baralhos compartilhados">{decks.map(d=><figure key={d.id} className="arena-stack" data-deck={d.id}><div className="arena-stack-body">{d.kind==='efeito'?<img draggable={false} alt={'Baralho de '+d.name} src={import.meta.env.BASE_URL+'cartas/efeitos/'+d.id+'-back.webp'}/>:<img draggable={false} alt={'Baralho '+d.name} src={import.meta.env.BASE_URL+'cartas/'+d.id+'-back.webp'}/>}</div><figcaption>{d.name}<small>{d.kind==='efeito'?counts?counts[d.id as keyof Counts]+' cartas':'Compartilhado':'50 cartas'}</small></figcaption></figure>)}</aside>
}
