import './sharedDecks.css'
type Counts={C:number;D:number;A:number}
const decks=[{id:'elementosA',name:'A · Elementos',kind:'referência'},{id:'elementosB',name:'B · Libras',kind:'identificação'},{id:'C',name:'Cotidiano',kind:'efeito'},{id:'D',name:'Desafio',kind:'efeito'},{id:'A',name:'Acontecimento',kind:'efeito'}] as const
export default function SharedDecks({spatial=false,counts}:{spatial?:boolean;counts?:Counts}){
 return <aside className={spatial?'arena-decks shared-decks spatial-decks':'shared-decks flat-decks'} aria-label="Baralhos compartilhados">{decks.map(d=><figure key={d.id} className="arena-stack" data-deck={d.id}><div className="arena-stack-body">{d.kind==='efeito'?<img draggable={false} alt={'Baralho de '+d.name} src={import.meta.env.BASE_URL+'cartas/efeitos/'+d.id+'-back.webp'}/>:<div className={'shared-cover '+d.id} role="img" aria-label={'Baralho '+d.name}><img src={import.meta.env.BASE_URL+'logo-raizes.png'} alt="" draggable={false}/><strong>{d.id==='elementosA'?'A':'B'}</strong></div>}</div><figcaption>{d.name}<small>{d.kind==='efeito'?counts?counts[d.id as keyof Counts]+' cartas':'Compartilhado':'50 cartas'}</small></figcaption></figure>)}</aside>
}
