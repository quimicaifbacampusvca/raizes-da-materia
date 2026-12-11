import {domainFamilies} from '../game/sanctuaryRules'
import './atlasFilters.css'

type Props={filter:string;family:string;onFilter:(value:string)=>void;onFamily:(value:string)=>void;mineLabel?:string}
export default function AtlasFilters({filter,family,onFilter,onFamily,mineLabel='Meus'}:Props){
 return <div className="atlas-quick" aria-label="Controles do Atlas"><label><span>Domínios</span><select aria-label="Filtrar domínios" value={filter} onChange={e=>onFilter(e.target.value)}><option value="all">Todos</option><option value="free">Livres</option><option value="mine">{mineLabel}</option><option value="rival">Rivais</option></select></label><label><span>Família</span><select aria-label="Filtrar família" value={family} onChange={e=>onFamily(e.target.value)}><option value="all">Todas</option>{domainFamilies.map(group=><option key={group} value={group}>Grupo {group}</option>)}</select></label></div>
}
