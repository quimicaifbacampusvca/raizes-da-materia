import {useState} from 'react'
import OnlineRoom from './OnlineRoom'
import LocalGame from './LocalGame'
export default function App(){
 const [local,setLocal]=useState(()=>new URLSearchParams(location.search).get('modo')==='local')
 if(local)return <LocalGame onExit={()=>setLocal(false)}/>
 return <><OnlineRoom/><button type="button" onClick={()=>setLocal(true)} style={{position:'fixed',right:12,top:12,zIndex:60,background:'#e5cb91',color:'#291e12',border:'1px solid #b58c4c',borderRadius:8,padding:'8px 12px',fontWeight:700,boxShadow:'0 2px 9px #0005'}}>Partida local</button></>
}
