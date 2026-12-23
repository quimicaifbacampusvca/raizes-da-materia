import {createContext,useContext} from 'react'
import {guardianIds} from './guardianLayout'
const pilotNames=['Dáinn · cervo','Veðrfölnir · falcão','Ratatoskr · esquilo','Níðhöggr · serpente']
type GuardianIdentity={id:string;name:string}
const pilot:GuardianIdentity[]=guardianIds.map((id,i)=>({id,name:pilotNames[i]}))
export const regionalGuardians:Readonly<Record<string,readonly GuardianIdentity[]>>={
  "samauma": [
    {
      "id": "regionais/samauma/onca-pintada",
      "name": "Onça-pintada"
    },
    {
      "id": "regionais/samauma/harpia",
      "name": "Harpia"
    },
    {
      "id": "regionais/samauma/ariranha",
      "name": "Ariranha"
    },
    {
      "id": "regionais/samauma/sucuri",
      "name": "Sucuri"
    }
  ],
  "umbuzeiro": [
    {
      "id": "regionais/umbuzeiro/tatu-galinha",
      "name": "Tatu-galinha"
    },
    {
      "id": "regionais/umbuzeiro/arara-caninde",
      "name": "Arara-canindé"
    },
    {
      "id": "regionais/umbuzeiro/iguana",
      "name": "Iguana-verde"
    },
    {
      "id": "regionais/umbuzeiro/sagui",
      "name": "Sagui-de-tufo-branco"
    }
  ],
  "pequizeiro": [
    {
      "id": "regionais/pequizeiro/lobo-guara",
      "name": "Lobo-guará"
    },
    {
      "id": "regionais/pequizeiro/tamandua-bandeira",
      "name": "Tamanduá-bandeira"
    },
    {
      "id": "regionais/pequizeiro/tatu-canastra",
      "name": "Tatu-canastra"
    },
    {
      "id": "regionais/pequizeiro/arara-azul",
      "name": "Arara-azul-grande"
    }
  ],
  "jequitiba": [
    {
      "id": "regionais/jequitiba/mico-leao-dourado",
      "name": "Mico-leão-dourado"
    },
    {
      "id": "regionais/jequitiba/tucano",
      "name": "Tucano"
    },
    {
      "id": "regionais/jequitiba/jaguatirica",
      "name": "Jaguatirica"
    },
    {
      "id": "regionais/jequitiba/capivara",
      "name": "Capivara"
    }
  ],
  "erva-mate": [
    {
      "id": "regionais/erva-mate/onca-parda",
      "name": "Onça-parda"
    },
    {
      "id": "regionais/erva-mate/bugio",
      "name": "Bugio"
    },
    {
      "id": "regionais/erva-mate/quati",
      "name": "Quati"
    },
    {
      "id": "regionais/erva-mate/anta",
      "name": "Anta"
    }
  ]
}
export const GuardianMapContext=createContext('yggdrasil')
export function guardiansFor(map:string):readonly GuardianIdentity[]{return regionalGuardians[map]??pilot}
export function guardianFor(map:string,seat:number){return guardiansFor(map)[seat-1]}
export function useGuardianMap(){return useContext(GuardianMapContext)}
export function useGuardianNames(){return guardiansFor(useGuardianMap()).map(g=>g.name)}
export function pilotPortrait(id:string){return import.meta.env.BASE_URL+'peoes/'+id+'.webp'}
