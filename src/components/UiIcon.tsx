import type {ReactNode} from 'react'
type Name='x'|'chevron-down'|'panel-close'|'panel-open'|'panel-left'|'reset'|'actions'|'layers'|'dice'|'users'|'chart'|'book'|'maximize'|'minimize'|'route'|'map'|'hand'|'orbit'|'minus'|'plus'|'focus'|'eye'|'check'|'play'|'pause'|'info'|'lightbulb'|'flip'|'archive'
const paths:Record<Name,ReactNode>={
 eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
 check:<path d="m5 12 4 4L19 6"/>,
 play:<path d="m8 5 12 7-12 7Z"/>,
 pause:<><path d="M9 5v14M15 5v14"/></>,
 info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
 lightbulb:<><path d="M9 18h6m-5 3h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/></>,
 flip:<><rect x="4" y="3" width="11" height="18" rx="2"/><path d="M17 7h4v4m0-4-4 4m4 6h-4"/></>,
 archive:<><rect x="4" y="4" width="16" height="5" rx="1"/><path d="M6 9v11h12V9m-8 4h4"/></>,
 x:<path d="m6 6 12 12M18 6 6 18"/>,
 'chevron-down':<path d="m6 9 6 6 6-6"/>,
 'panel-close':<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16m-7-12 4 4-4 4"/></>,
 'panel-open':<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16m-3-12-4 4 4 4"/></>,
 'panel-left':<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-12-4 4 4 4"/></>,
 reset:<><path d="M3 12a9 9 0 1 0 3-6M3 4v8h8"/></>,
 actions:<><path d="m3 7 2 2 3-4m-5 10 2 2 3-4M12 7h9m-9 8h9"/></>,
 layers:<><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></>,
 dice:<><rect x="3" y="3" width="18" height="18" rx="4"/>{[[7,7],[17,7],[12,12],[7,17],[17,17]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="1" fill="currentColor" stroke="none"/>)}</>,
 users:<><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m6 9v-2a5 5 0 0 0-4-5"/></>,
 chart:<><path d="M3 3v18h18M8 17v-5m5 5V8m5 9V5"/></>,
 book:<><path d="M12 6C9 3 5 3 2 4v16c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Zm0 0v16"/></>,
 maximize:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>,
 minimize:<path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>,
 route:<><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h10a4 4 0 0 1 0 8H7a2 2 0 0 0 0 4h10"/></>,
 map:<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>,
 hand:<path d="M8 13V5a2 2 0 0 1 4 0v6-7a2 2 0 0 1 4 0v7-4a2 2 0 0 1 4 0v8a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-3-5a2 2 0 0 1 3-2l2 2"/>,
 orbit:<><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-35 12 12)"/></>,
 minus:<path d="M5 12h14"/>,plus:<path d="M5 12h14M12 5v14"/>,
 focus:<><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/></>
}
export default function UiIcon({name}:{name:Name}){return <svg className="ui-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>}
