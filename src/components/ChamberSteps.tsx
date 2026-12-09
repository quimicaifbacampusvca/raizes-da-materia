import type {Ref} from 'react'
export default function ChamberSteps({step,stageRef}:{step:number;stageRef?:Ref<HTMLOListElement>}){
 return <ol ref={stageRef} tabIndex={-1} className="chamber-steps chamber-progress" aria-label="Etapas do encontro">{['Sorteio','Revelação','Resolução'].map((name,i)=><li key={name} data-complete={i<step} aria-current={i===step?'step':undefined}><span>{name}</span></li>)}</ol>
}
