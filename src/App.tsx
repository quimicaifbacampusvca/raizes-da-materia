import {useState} from 'react'
import OnlineRoom from './OnlineRoom'
import LocalGame from './LocalGame'
export default function App(){
 const [local,setLocal]=useState(()=>new URLSearchParams(location.search).get('modo')==='local')
 if(local)return <LocalGame onExit={()=>setLocal(false)}/>
 return <OnlineRoom onLocal={()=>setLocal(true)}/>
}
