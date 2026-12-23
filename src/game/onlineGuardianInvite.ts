import {resolveOnlineMap,type OnlineMapIdentity,OnlineMapError} from './onlineMap'
export type GuardianInvite={code:string;identity:OnlineMapIdentity;occupied:number[];ownGuardian:number|null;ownActive:boolean;canJoin:boolean;isHost:boolean;phase:string}
export type InviteState={code:string;kind:'checking'}|{code:string;kind:'legacy'}|{code:string;kind:'error';message:string}|{code:string;kind:'ready';preview:GuardianInvite}
export const validGuardian=(value:unknown):value is number=>typeof value==='number'&&Number.isInteger(value)&&value>=1&&value<=4
export function parseGuardianInvite(data:unknown,code:string):GuardianInvite{
 if(!data||typeof data!=='object')throw new OnlineMapError('O servidor não confirmou o convite.')
 const r=data as Record<string,unknown>
 if(r.code!==code||typeof r.map_id!=='string'||!Number.isInteger(r.map_revision)||!Number.isInteger(r.board_version)||
    !Array.isArray(r.occupied_guardians)||!r.occupied_guardians.every(validGuardian)||new Set(r.occupied_guardians).size!==r.occupied_guardians.length||
    !(r.own_guardian===null||validGuardian(r.own_guardian))||typeof r.own_active!=='boolean'||typeof r.can_join!=='boolean'||typeof r.is_host!=='boolean'||
    typeof r.phase!=='string'||!['lobby','ready','moving','challenge','finished'].includes(r.phase)||
    (r.own_active&&(!validGuardian(r.own_guardian)||r.occupied_guardians.includes(r.own_guardian))))throw new OnlineMapError('O servidor não confirmou os guardiões do convite.')
 const identity=resolveOnlineMap({map_id:r.map_id,map_revision:r.map_revision as number,board_version:r.board_version as number})
 return {code,identity,occupied:r.occupied_guardians,ownGuardian:r.own_guardian as number|null,ownActive:r.own_active,canJoin:r.can_join,isHost:r.is_host,phase:r.phase}
}
export function missingGuardianPreviewRpc(error:{code?:string;message?:string}|null){
 return !!error&&['42883','PGRST202'].includes(error.code??'')&&/\bgame_room_guardian_preview\b/.test(error.message??'')
}
export function reservedGuardian(preview:GuardianInvite){return preview.ownGuardian&&!preview.occupied.includes(preview.ownGuardian)?preview.ownGuardian:0}
export function inviteMessage(state:InviteState|null){
 if(!state)return 'Informe o código do convite para consultar os guardiões.'
 if(state.kind==='checking')return 'Consultando a expedição e seus guardiões…'
 if(state.kind==='error')return state.message??'Não foi possível consultar o convite.'
 if(state.kind==='legacy')return 'Yggdrasil · servidor anterior à seleção por expedição.'
 const p=state.preview
 if(p.isHost)return p.identity.definition.name+' · Você é o mestre desta sala.'
 if(!p.canJoin)return p.phase==='finished'?'Esta sala foi encerrada.':p.occupied.length===4?'Sala completa.':'A partida já foi iniciada.'
 if(reservedGuardian(p))return 'Seu guardião anterior será preservado.'
 if(p.ownGuardian)return 'Seu guardião anterior está ocupado. Escolha outro disponível.'
 return 'Escolha um dos guardiões disponíveis.'
}
