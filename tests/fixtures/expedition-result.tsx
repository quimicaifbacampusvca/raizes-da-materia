import {createRoot} from 'react-dom/client'
import {VictoryDialog} from '../../src/components/DomainAtlas'
import type {DomainPlayer} from '../../src/components/FamilyProgress'

export function mountResultFixture(){
 const container=document.createElement('div')
 container.dataset.resultFixture='true'
 document.querySelector('.local-game')!.append(container)
 const root=createRoot(container)
 const players:DomainPlayer[]=[{seat:1,name:'Guardião 1',symbols:['C','Si','Ge','Sn','Pb','Fl']},{seat:2,name:'Guardião 2',symbols:['H','Li','Na']}]
 const close=(action:string)=>{container.dataset.action=action;root.unmount()}
 root.render(<VictoryDialog player={players[0]} players={players} group={14} round={5} onClose={()=>close('close')} onProgress={()=>close('progress')}/>)
}
