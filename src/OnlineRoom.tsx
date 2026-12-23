import UiIcon from './components/UiIcon'
import {MatchHeader} from './components/GameHeader'
import OnlineEntryDesktop from './components/OnlineEntryDesktop'
import Arena from './components/Arena'
import {PreparationIntro,PreparationPreviewHeader,CompactGuardianPicker} from './components/PreparationLayout'
import {labels,tones,type Kind} from './game/yggdrasilV2'
import {GuardianMapContext,guardianFor} from './components/GuardianContext'
import {canCreateOnlineMap,onlineMapForCreation,resolveOnlineMap,sameOnlineMap,isOnlineNode,onlineMovementTargets,onlineShrineName,missingMapColumns,missingMapCreationRpc,OnlineMapError} from './game/onlineMap'
import FamilyProgress from './components/FamilyProgress'
import './preparation.css'
import './onlineWorkspace.css'
import SharedDecks from './components/SharedDecks'
import AtlasFilters from './components/AtlasFilters'
import {roomCodeFrom} from './game/roomInvite'
import {parseGuardianInvite,missingGuardianPreviewRpc,reservedGuardian,inviteMessage,validGuardian,type InviteState} from './game/onlineGuardianInvite'
import {createRoomSnapshotGate} from './game/roomSnapshotGate'
import {effectDestinations,effectMapOnly,effectPhaseLabel,type PendingEffect} from './game/effectMovement'
import {cardArt} from './game/effectCards'
import {onlineConquestCard} from './game/onlineIdentification'
import {PhysicalTree,PhysicalAtlas,Guardian} from './components/PhysicalBoards'
import EffectDecks from "./components/EffectDecks"
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import YggdrasilBoard from './components/YggdrasilBoard'
import RuneDie from './components/RuneDie'
import {DiceRollOverlay,diceDuration,type DiceResult} from './components/DiceTray'
import ChallengeCard from './components/ChallengeCard'
import { playableElements, playerColors } from './game/board'
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabase'

type Phase='lobby'|'ready'|'moving'|'challenge'|'finished'
type Room={
  id:string;code:string;name:string;host_id:string;phase:Phase;map_id?:string;map_revision?:number;
  current_seat:number|null;die_roll:number|null;remaining_steps:number;
  shrine_stage:'family'|'hidden'|'target'|'attack'|'defense'|'result'|null;duel_symbol:string|null;duel_defender:string|null;duel_attack:number|null;duel_defense:number|null
  travel_dir:1|-1|0|null;sanctuary:number|null;shrine_choosing:boolean;shrine_options:number[]|null;shrine_attempts:number;board_version:number;reserve_owner:string|null;award_used:boolean;revision:number;turn_index:number
}
type Player={user_id:string;seat:number;guardian?:number;nickname:string;node_id:number;active:boolean}
type Claim={symbol:string;owner_id:string}
type RpcResult={id:string;code:string;seat?:number;kind?:'host'}
type Panel='pessoas'|'acoes'|'baralhos'|'progresso'|'mestre'|null
type Board='arvore'|'tabela'

const skin={
  card:'rounded-2xl border border-[#8b6d46]/35 bg-[#1b251e]/95 p-4 shadow-[0_12px_40px_#04090766]',
  field:'min-h-12 w-full rounded-xl border border-[#ad8e57]/35 bg-[#0e1b16] px-3 text-[#f3e5c4] outline-offset-2 focus-visible:outline-[#f1d6a5]',
  gold:'min-h-12 rounded-xl border border-[#ddc18e]/40 bg-gradient-to-b from-[#f1d79e] to-[#bb914f] px-4 font-bold text-[#291e12] shadow-[0_3px_0_#654922] disabled:cursor-not-allowed disabled:opacity-45',
  secondary:'min-h-11 rounded-xl border border-[#a78b5c]/45 bg-[#2a3026]/90 px-3 font-semibold text-[#e6d3ad] hover:bg-[#354536] disabled:cursor-not-allowed disabled:opacity-40',
}
function inviteCode():string{
  return roomCodeFrom(location.hash)
}
function phaseLabel(p:Phase):string{
  return {lobby:'Aguardando participantes',ready:'Lançamento do dado',moving:'Percorrendo a árvore',challenge:'Desafio do mestre',finished:'Sala encerrada'}[p]
}
function errorText(e:unknown):string{
  return e instanceof Error?e.message:e&&typeof e==='object'&&'message' in e&&typeof e.message==='string'?e.message:'Erro de comunicação. Verifique a conexão.'
}
const roomFields='id,code,name,host_id,phase,current_seat,die_roll,remaining_steps,travel_dir,shrine_stage,duel_symbol,duel_defender,duel_attack,duel_defense,sanctuary,shrine_choosing,shrine_options,shrine_attempts,board_version,reserve_owner,award_used,revision,turn_index'
function resumeRoomId(){
 const invite=inviteCode()
 return !invite||invite===sessionStorage.getItem('raizes-room-code')?sessionStorage.getItem('raizes-room-id'):null
}

export default function OnlineRoom({onLocal,onHome,onChooseExpedition,initialMap='yggdrasil',onMapChange}:{onLocal?:()=>void;onHome?:()=>void;onChooseExpedition?:()=>void;initialMap?:string;onMapChange?:(id:string)=>void}){
  const [draftMap,setDraftMap]=useState(()=>canCreateOnlineMap(initialMap)?initialMap:'yggdrasil')
  const draftIdentity=onlineMapForCreation(draftMap)!
  const changeDraftMap=(id:string)=>{if(canCreateOnlineMap(id)){setDraftMap(id);onMapChange?.(id)}}
  const [guardian,setGuardian]=useState(Number(localStorage.getItem("raizes-guardian"))||0)
  const [userId,setUserId]=useState<string|null>(null)
  const [code,setCode]=useState(inviteCode)
  const normalizedCode=roomCodeFrom(code)
  const [invite,setInvite]=useState<InviteState|null>(null)
  const [inviteRefresh,setInviteRefresh]=useState(0)
  const [inviteChoice,setInviteChoice]=useState<{code:string;map:string;revision:number;slot:number}|null>(null)
  const [name,setName]=useState(()=>localStorage.getItem('raizes-profile-name')||'Pesquisador')
  const [title,setTitle]=useState('Expedição da Matéria')
  const [roomId,setRoomId]=useState<string|null>(resumeRoomId)
  const snapshotGate=useRef(createRoomSnapshotGate<Room,Player,Claim>(roomId))
  const [room,setRoom]=useState<Room|null>(null)
  const [mapError,setMapError]=useState<string|null>(null)
  const incompatibleRoom=useRef<string|null>(null)
  const roomIdentity=room?resolveOnlineMap(room):draftIdentity
  const definition=roomIdentity.definition
  const shrineName=room?onlineShrineName(roomIdentity,room.sanctuary):null
  const [sanctuaryReturn,setSanctuaryReturn]=useState(0)
  const previousSanctuary=useRef<{id:string;node:number|null}|null>(null)
  useEffect(()=>{
    const previous=previousSanctuary.current
    previousSanctuary.current=room?{id:room.id,node:room.sanctuary??null}:null
    if(room&&previous?.id===room.id&&previous.node!==null&&room.sanctuary==null)setSanctuaryReturn(n=>n+1)
  },[room])
  const [players,setPlayers]=useState<Player[]>([])
  const [claims,setClaims]=useState<Claim[]>([])
  const previousHoldings=useRef<{room:string;claims:Claim[];reserve:string|null}|null>(null)
  const [receipt,setReceipt]=useState<{text:string;symbol:string;reserve:boolean}|null>(null)
  useEffect(()=>{
    if(!room){previousHoldings.current=null;setReceipt(null);return}
    const previous=previousHoldings.current
    previousHoldings.current={room:room.id,claims,reserve:room.reserve_owner}
    if(previous?.room!==room.id){setReceipt(null);return}
    const acquired=claims.find(c=>!previous.claims.some(old=>old.symbol===c.symbol&&old.owner_id===c.owner_id))
    const nameOf=(id:string)=>players.find(p=>p.user_id===id)?.nickname??'Jogador'
    if(acquired)setReceipt({text:nameOf(acquired.owner_id)+' conquistou '+acquired.symbol,symbol:acquired.symbol,reserve:false})
    else if(previous.reserve!==room.reserve_owner){
      const owner=room.reserve_owner||previous.reserve
      if(owner)setReceipt({text:nameOf(owner)+(room.reserve_owner?' guardou a carta de Acontecimento':' usou a carta de reserva'),symbol:'A04',reserve:true})
    }
  },[room,claims,players])
  useEffect(()=>{
    if(!receipt)return
    const timer=window.setTimeout(()=>setReceipt(null),3600)
    return ()=>window.clearTimeout(timer)
  },[receipt])
  const [cardHidden,setCardHidden]=useState(false)
  const [pendingEffect,setPendingEffect]=useState<PendingEffect|null>(null)
  const [arena,setArena]=useState(()=>localStorage.getItem('raizes-arena')!=='flat')
  const [board,setBoard]=useState<Board>('arvore')
  const [atlasFilter,setAtlasFilter]=useState('all'),[atlasFamily,setAtlasFamily]=useState('all')
  const [panel,setPanel]=useState<Panel>(null)
  const [desktopExpanded,setDesktopExpanded]=useState(true)
  // Mount only one set of board controls, including after rotation/resize.
  const splitNavigationQuery='(orientation: portrait) and (max-width: 899px), (min-width: 900px) and (min-height: 551px)'
  const [splitNavigation,setSplitNavigation]=useState(()=>window.matchMedia(splitNavigationQuery).matches)
  useEffect(()=>{const mq=window.matchMedia(splitNavigationQuery);const sync=()=>setSplitNavigation(mq.matches);sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[])
  const [exitConfirm,setExitConfirm]=useState(false)
  const headerRef=useRef<HTMLElement>(null)
  const [entry,setEntry]=useState<'create'|'join'>(()=>inviteCode()||location.hash==='#Online?entrar'?'join':'create')
  const [entryPreviewOpen,setEntryPreviewOpen]=useState(()=>!window.matchMedia('(max-width: 899px), (max-width: 1050px) and (max-height: 500px) and (orientation: landscape)').matches)
  const [entryPreview3D,setEntryPreview3D]=useState(false)
  const [compactEntry,setCompactEntry]=useState(()=>window.innerWidth<=800||window.innerHeight<=500)
  const desktopEntryQuery='(min-width: 1100px) and (min-height: 601px)'
  const [desktopEntry,setDesktopEntry]=useState(()=>window.matchMedia(desktopEntryQuery).matches)
  useEffect(()=>{const mq=window.matchMedia(desktopEntryQuery);const sync=()=>setDesktopEntry(mq.matches);sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[])
  function switchEntry(next:'create'|'join'){
    setEntry(next)
    const hash=next==='join'?'#Online?entrar':'#Online'
    if(location.hash!==hash)location.hash=hash
  }
  useEffect(()=>{
    if(room)return
    const sync=()=>{const invite=inviteCode();if(invite){setCode(invite);setEntry('join')}else if(location.hash==='#Online?entrar')setEntry('join');else if(location.hash==='#Online')setEntry('create')}
    window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)
  },[room])
  useEffect(()=>{
    const syncEntryLayout=()=>setCompactEntry(window.innerWidth<=800||window.innerHeight<=500)
    window.addEventListener('resize',syncEntryLayout)
    syncEntryLayout()
    return()=>window.removeEventListener('resize',syncEntryLayout)
  },[])
  const exitDialog=useRef<HTMLDialogElement>(null)
  const executing=useRef(false)
  const [busy,setBusy]=useState(false)
  const [pendingRoll,setPendingRoll]=useState(false)
  const [diceEvent,setDiceEvent]=useState<{result:DiceResult|null;player:string;showDirection:boolean}|null>(null)
  const [lastDice,setLastDice]=useState<DiceResult|null>(null)
  const diceInitiator=useRef(false)
  const previousDiceRoom=useRef<Room|null>(null)
  const previousDicePlayers=useRef<Player[]>([])
  const [notice,setNotice]=useState('')
  const [authError,setAuthError]=useState<string|null>(null)
  const supabase=useMemo(getSupabaseClient,[])
  const configured=isSupabaseConfigured()
  const currentInvite=invite?.code===normalizedCode&&entry==='join'?invite:null
  const confirmedInvite=currentInvite?.kind==='ready'?currentInvite.preview:null
  const legacyInvite=currentInvite?.kind==='legacy'
  const joinIdentity=confirmedInvite?.identity??(legacyInvite?onlineMapForCreation('yggdrasil'):null)
  const occupied=confirmedInvite?.occupied??[]
  const lockedGuardian=confirmedInvite?reservedGuardian(confirmedInvite):0
  const explicitGuardian=confirmedInvite&&inviteChoice?.code===normalizedCode&&inviteChoice.map===confirmedInvite.identity.id&&inviteChoice.revision===confirmedInvite.identity.revision&&!occupied.includes(inviteChoice.slot)?inviteChoice.slot:0
  const chosenGuardian=legacyInvite?guardian:lockedGuardian||explicitGuardian
  const showInviteGuardians=!!(legacyInvite||(confirmedInvite&&confirmedInvite.canJoin&&!confirmedInvite.isHost))
  const canJoinInvite=!!userId&&!busy&&!!normalizedCode&&name.trim().length>=2&&
    (legacyInvite||(!!confirmedInvite&&confirmedInvite.canJoin&&(confirmedInvite.isHost||validGuardian(chosenGuardian))))
  const selectInviteGuardian=(slot:number)=>{
    if(busy||!validGuardian(slot)||occupied.includes(slot)||lockedGuardian)return
    if(legacyInvite)setGuardian(slot)
    else if(confirmedInvite?.canJoin&&!confirmedInvite.isHost)setInviteChoice({code:normalizedCode,map:confirmedInvite.identity.id,revision:confirmedInvite.identity.revision,slot})
  }
  useEffect(()=>{
    if(!supabase||!userId||room||roomId||entry!=='join'||!normalizedCode){setInvite(null);return}
    let cancelled=false,timer:number|undefined
    const client=supabase
    setInvite(old=>old?.code===normalizedCode&&old.kind==='ready'?old:{code:normalizedCode,kind:'checking'})
    async function lookup(){
      try{
        const {data,error}=await client.rpc('game_room_guardian_preview',{p_code:normalizedCode})
        if(cancelled)return
        if(missingGuardianPreviewRpc(error)){setInvite({code:normalizedCode,kind:'legacy'});return}
        if(error)throw error
        const preview=parseGuardianInvite(data,normalizedCode)
        setInvite({code:normalizedCode,kind:'ready',preview})
      }catch(e){
        if(!cancelled)setInvite({code:normalizedCode,kind:'error',message:errorText(e)})
      }
      if(!cancelled)timer=window.setTimeout(lookup,6000)
    }
    timer=window.setTimeout(lookup,250)
    return()=>{cancelled=true;window.clearTimeout(timer)}
  },[supabase,userId,room,roomId,entry,normalizedCode,inviteRefresh])

  useEffect(()=>{
    if(!supabase) return
    let cancelled=false
    async function login(){
      if(!supabase)return
      try {
        const existing=await supabase.auth.getUser()
        if(existing.data.user){if(!cancelled)setUserId(existing.data.user.id);return}
        const created=await supabase.auth.signInAnonymously()
        if(created.error)throw created.error
        if(!cancelled)setUserId(created.data.user?.id??null)
      } catch(e){if(!cancelled)setAuthError(errorText(e))}
    }
    void login()
    return()=>{cancelled=true}
  },[supabase])

  const refresh=useCallback(async(id:string)=>{
    if(!supabase)return
    const ticket=snapshotGate.current.begin(id)
    if(!ticket)return
    if(incompatibleRoom.current===id)throw new OnlineMapError()
    const readRoom=async()=>{
      const versioned=await supabase.from('game_rooms').select(roomFields+',map_id,map_revision').eq('id',id).single()
      // The existing production database has not yet received the draft migration.
      // Fall back only for missing map columns, never for denied access.
      if(missingMapColumns(versioned.error))return supabase.from('game_rooms').select(roomFields).eq('id',id).single()
      return versioned
    }
    const [r,p,c]=await Promise.all([
      readRoom(),
      supabase.from('game_players').select('user_id,seat,guardian,nickname,node_id,active').eq('room_id',id).order('seat'),
      supabase.from('game_claims').select('symbol,owner_id').eq('room_id',id),
    ])
    if(r.error)throw r.error
    if(p.error)throw p.error
    if(c.error)throw c.error
    const next={room:r.data as unknown as Room,players:p.data as Player[],claims:c.data as Claim[]}
    if(!snapshotGate.current.canAccept(ticket,next.room))return snapshotGate.current.current(id)?.room
    try{
      const identity=resolveOnlineMap(next.room)
      const previous=snapshotGate.current.current(id)?.room
      if(previous&&!sameOnlineMap(resolveOnlineMap(previous),identity))throw new OnlineMapError('A identidade do mapa mudou durante a partida. Reconecte com uma versão compatível do jogo.')
      if(next.players.some(player=>player.active&&!isOnlineNode(identity,player.node_id)))throw new OnlineMapError('A sala contém uma posição que não pertence ao mapa informado.')
      if(identity.id!=='yggdrasil'){
        const slots=next.players.filter(player=>player.active).map(player=>player.guardian)
        if(!slots.every(validGuardian)||new Set(slots).size!==slots.length)throw new OnlineMapError('A sala contém guardiões incompatíveis com a expedição.')
      }
      if(next.room.shrine_choosing&&!onlineShrineName(identity,next.room.sanctuary))throw new OnlineMapError('O santuário informado não pertence ao mapa da sala.')
      next.room={...next.room,map_id:identity.id,map_revision:identity.revision,board_version:identity.boardVersion}
    }catch(e){
      if(e instanceof OnlineMapError){incompatibleRoom.current=id;setMapError(e.message)}
      throw e
    }
    // Fetch only the public choice metadata; never the master's answer key.
    const effect=next.room.phase==='challenge'&&next.room.board_version===2&&!next.room.shrine_choosing?await supabase.from('game_room_challenges').select('id,room_id,turn_index,player_id,node_id,card_id,effect_choices,verdict').eq('room_id',id).eq('turn_index',next.room.turn_index).maybeSingle():null
    if(effect?.error)throw effect.error
    if(incompatibleRoom.current===id)throw new OnlineMapError()
    if(!snapshotGate.current.canAccept(ticket,next.room))return snapshotGate.current.current(id)?.room
    // A newer realtime snapshot may have completed while fetching the effect.
    const accepted=snapshotGate.current.current(id)?.room
    if(accepted&&!sameOnlineMap(resolveOnlineMap(accepted),resolveOnlineMap(next.room))){
      const error=new OnlineMapError('A identidade do mapa mudou durante a partida. Reconecte com uma versão compatível do jogo.')
      incompatibleRoom.current=id;setMapError(error.message);throw error
    }
    if(!snapshotGate.current.accept(ticket,next))return snapshotGate.current.current(id)?.room
    sessionStorage.setItem('raizes-room-code',next.room.code)
    setRoom(next.room)
    setPlayers(next.players)
    setClaims(next.claims)
    setPendingEffect((effect?.data as PendingEffect|null|undefined)??null)
    return next.room
  },[supabase])

  useEffect(()=>{
    if(!roomId||!userId||!supabase)return
    let cancelled=false
    const sync=()=>{void refresh(roomId).catch(e=>{if(!cancelled)setNotice(errorText(e))})}
    sync()
    const channel=supabase.channel('sala-'+roomId)
      .on('postgres_changes',{event:'*',schema:'public',table:'game_rooms',filter:'id=eq.'+roomId},sync)
      .on('postgres_changes',{event:'*',schema:'public',table:'game_players',filter:'room_id=eq.'+roomId},sync)
      .on('postgres_changes',{event:'*',schema:'public',table:'game_claims',filter:'room_id=eq.'+roomId},sync)
      .on('postgres_changes',{event:'*',schema:'public',table:'game_room_challenges',filter:'room_id=eq.'+roomId},sync)
      .subscribe()
    const poll=window.setInterval(sync,7000)
    const visible=()=>{if(document.visibilityState==='visible')sync()}
    document.addEventListener('visibilitychange',visible)
    return()=>{
      cancelled=true;clearInterval(poll)
      document.removeEventListener('visibilitychange',visible)
      void supabase.removeChannel(channel)
    }
  },[supabase,roomId,userId,refresh])
  useEffect(()=>{
    const escape=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){setExitConfirm(false);setPanel(null)}
    }
    window.addEventListener('keydown',escape)
    return()=>window.removeEventListener('keydown',escape)
  },[])

  useEffect(()=>{
    const dialog=exitDialog.current
    if(!exitConfirm||!dialog)return
    const trigger=document.activeElement as HTMLElement|null
    dialog.showModal()
    return ()=>{dialog.close();trigger?.focus({preventScroll:true})}
  },[exitConfirm])

  const host=!!room&&room.host_id===userId
  const activePlayers=players.filter(p=>p.active)
  const self=activePlayers.find(p=>p.user_id===userId)
  const current=activePlayers.find(p=>p.seat===room?.current_seat)
  const myTurn=!!room&&room.current_seat===self?.seat
  const winningFamily=room?.phase==='finished'&&current&&[1,2,13,14,15,16,17,18].find(group=>
    playableElements.filter(e=>e.group===group).every(e=>claims.some(c=>c.symbol===e.symbol&&c.owner_id===current.user_id)))
  const effect=room?.phase==='challenge'&&room.board_version===2&&!room.shrine_choosing&&pendingEffect?.room_id===room.id&&pendingEffect.turn_index===room.turn_index&&pendingEffect.player_id===current?.user_id?pendingEffect:null
  const effectTargets=effectDestinations(effect,definition.houses)
  const mapOnly=effectMapOnly(effect,definition.houses)
  const effectPending=!!effect?.effect_choices?.length
  const effectOnMap=effectTargets.length>0&&(mapOnly||cardHidden)
  const displayPhase=room?(room.shrine_choosing?'Santuário':effectPhaseLabel(effect,effectOnMap,definition.houses)??phaseLabel(room.phase)):''
  const effectSignature=effectTargets.length?effect!.id+':'+effectTargets.map(t=>t.index+'='+t.node).join(','):''
  const targets=!mapError&&!diceEvent&&myTurn&&self?(effectTargets.length?effectTargets.map(t=>t.node):room?.phase==='moving'?onlineMovementTargets(roomIdentity,self.node_id,room.travel_dir):[]):[]
  const activeSeat=room?.current_seat??null

  // A direção recebida do servidor é efetiva; não inventamos uma face física que ele não informou.
  function diceFromRoom(r:Room,origin:number|undefined):DiceResult{
    const identity=resolveOnlineMap(r)
    const directional=identity.boardVersion===2
    const root=directional&&origin===identity.definition.start
    const end=directional&&origin!==undefined&&!root&&!identity.definition.adjacent(origin,1).length
    const direction=directional?(r.travel_dir??null):null
    return {value:r.die_roll??1,direction,distance:r.remaining_steps,showDirection:directional&&!root&&!end&&direction!==null,forced:root?'Avanço obrigatório na raiz':end?'Retorno obrigatório no fim do caminho':!directional?'Tabuleiro anterior: apenas distância':undefined}
  }
  useEffect(()=>{
    const prev=previousDiceRoom.current,priorPlayers=previousDicePlayers.current
    previousDiceRoom.current=room;previousDicePlayers.current=players
    if(!room||room.phase==='ready'||room.phase==='lobby'){setLastDice(null);return}
    if(room.phase==='moving'&&room.die_roll!=null&&prev?.id===room.id&&prev.phase==='ready'&&!diceInitiator.current){
      const prior=priorPlayers.find(p=>p.seat===room.current_seat)
      const result=diceFromRoom(room,prior?.node_id)
      setLastDice(result)
      setDiceEvent({result,player:prior?.nickname||current?.nickname||'Guardião',showDirection:result.showDirection})
    }
  },[room,players])
  useEffect(()=>{
    if(!diceEvent?.result||diceInitiator.current)return
    const timer=window.setTimeout(()=>{setDiceEvent(null);setBoard('arvore');setPanel(null)},diceDuration())
    return()=>window.clearTimeout(timer)
  },[diceEvent])
  useEffect(()=>{
    if(room?.phase==='moving'&&!pendingRoll&&!diceEvent){
      setBoard('arvore')
      setPanel(null)
    }
  },[room?.phase,pendingRoll,diceEvent])

  async function execute(action:()=>PromiseLike<{data:unknown;error:{message:string}|null}>,message:string|((data:unknown)=>string)){
    if(!supabase||busy||executing.current||mapError)return
    executing.current=true;setBusy(true)
    try{
      const {data,error}=await action()
      if(error)throw new Error(error.message)
      const result=data as RpcResult|boolean|number|null
      if(typeof result==='object'&&result!==null&&'id' in result){
        if(roomId!==result.id){sessionStorage.removeItem('raizes-room-code');incompatibleRoom.current=null;setMapError(null)}
        sessionStorage.setItem('raizes-room-id',result.id)
        snapshotGate.current.reset(result.id)
        setRoomId(result.id)
        await refresh(result.id)
      }else if(roomId){await refresh(roomId)}
      setNotice(typeof message==='function'?message(result):message)
    }catch(e){
      const msg=errorText(e)
      setNotice(msg.includes('Mestre não entra como jogador')
        ? 'Essa é sua sala de mestre. Para testar um jogador, utilize outro navegador ou janela privada.'
        : 'Não foi possível concluir: '+msg)
    }finally{executing.current=false;setBusy(false)}
  }
  function createRoom(){
    if(!supabase||!canCreateOnlineMap(draftMap))return
    void execute(async()=>{
      const result=await supabase.rpc('game_create_room_for_map',{p_name:title.trim(),p_map_id:draftIdentity.id,p_map_revision:draftIdentity.revision})
      // Older servers may create only the original Yggdrasil; never substitute a regional map.
      if(draftIdentity.id==='yggdrasil'&&missingMapCreationRpc(result.error))return supabase.rpc('game_create_room',{p_name:title.trim()})
      if(!result.error){
        const created=result.data as {id?:string;map_id?:string;map_revision?:number}|null
        if(!created?.id||created.map_id!==draftIdentity.id||created.map_revision!==draftIdentity.revision)throw new OnlineMapError('O servidor não confirmou a identidade da expedição criada.')
      }
      return result
    },'Sala criada. Compartilhe o convite com os jogadores.')
  }
  function joinRoom(){
    if(!supabase||!userId||!canJoinInvite)return
    const normalized=normalizedCode
    const client=supabase
    const expected=confirmedInvite
    void execute(async()=>{
      if(expected){
        const result=await client.rpc('game_join_with_map_guardian',{p_code:normalized,p_nickname:name.trim(),p_map_id:expected.identity.id,p_map_revision:expected.identity.revision,p_guardian:expected.isHost?null:chosenGuardian})
        if(!result.error){
          const joined=result.data as {id?:string;code?:string;kind?:string;map_id?:string;map_revision?:number;board_version?:number;guardian?:number}|null
          if(!joined?.id||joined.code!==normalized||joined.map_id!==expected.identity.id||joined.map_revision!==expected.identity.revision||joined.board_version!==expected.identity.boardVersion||
            (expected.isHost?joined.kind!=='host':joined.kind==='host'||!validGuardian(joined.guardian)))throw new OnlineMapError('O servidor não confirmou a expedição e o guardião da entrada.')
        }
        return result
      }
      // Compatibilidade estrita: apenas se o servidor não tem o novo RPC.
      // Após a migração, o servidor rejeita o caminho antigo em salas regionais.
      const own=await client.from('game_rooms').select('id').eq('code',normalized).eq('host_id',userId).maybeSingle()
      if(own.error)return{data:null,error:own.error}
      if(own.data)return{data:{id:own.data.id,kind:'host'},error:null}
      return client.rpc('game_join_with_guardian',{p_code:normalized,p_nickname:name.trim(),p_guardian:guardian||null})
    },data=>{
      const isHost=!!data&&typeof data==='object'&&'kind' in data&&data.kind==='host'
      return isHost?'Sala recuperada: você é o mestre. Para testar como jogador, use outra sessão.':'Você entrou na sala!'
    }).finally(()=>{
      if(expected){setInvite(null);setInviteRefresh(n=>n+1)}
    })
  }
  async function rollDie(){
    if(!supabase||!roomId||mapError||busy||pendingRoll||diceInitiator.current||!myTurn||room?.phase!=='ready')return
    diceInitiator.current=true
    setBusy(true);setPendingRoll(true)
    const player=current?.nickname||'Guardião',origin=self?.node_id
    const showDirection=room.board_version===2&&origin!==definition.start&&(origin===undefined||definition.adjacent(origin,1).length>0)
    setDiceEvent({result:null,player,showDirection})
    try{
      const {data,error}=await supabase.rpc('game_roll_die',{p_room:roomId})
      if(error)throw new Error(error.message)
      const updated=await refresh(roomId)
      if(!updated||updated.die_roll==null)throw new Error('Resultado não confirmado pelo servidor.')
      const result=diceFromRoom(updated,origin)
      setLastDice(result);setDiceEvent({result,player,showDirection:result.showDirection})
      setNotice('Resultado: '+data+'. Confira o sentido e selecione uma casa iluminada em '+resolveOnlineMap(updated).definition.name+'.')
      await new Promise<void>(resolve=>window.setTimeout(resolve,diceDuration()))
      setBoard('arvore');setPanel(null)
    }catch(e){setNotice('Não foi possível lançar o dado: '+errorText(e))}
    finally{diceInitiator.current=false;setDiceEvent(null);setPendingRoll(false);setBusy(false)}
  }
  function act(fn:'game_start_room'|'game_roll_die'|'game_end_turn'){
    if(!supabase||!roomId)return
    if(fn==='game_end_turn'&&(effectPending||room?.phase!=='challenge'||room.shrine_choosing))return
    if(fn==='game_roll_die'){void rollDie();return}
    const message=fn==='game_start_room'?'Partida iniciada. Boa exploração!':'Turno concluído.'
    void execute(()=>supabase.rpc(fn,{p_room:roomId}),message)
  }
  function move(nodeId:number){
    if(!supabase||!roomId||!targets.includes(nodeId)||busy||!myTurn)return
    const option=effectTargets.find(t=>t.node===nodeId)
    if(effect&&option){
      void execute(()=>supabase.rpc('game_choose_effect',{p_room:roomId,p_challenge:effect.id,p_choice:option.index}),'Movimento do efeito registrado na árvore.')
      return
    }
    if(room?.phase==='moving')void execute(()=>supabase.rpc('game_move_pawn',{p_room:roomId,p_node:nodeId}),'Movimento registrado na árvore.')
  }
  async function exitRoom(){
    if(!supabase||!roomId||busy||executing.current)return
    executing.current=true;setBusy(true)
    try{
      if(room?.phase!=='finished'){
        const fn=host?'game_close_room':'game_leave_room'
        const result=await supabase.rpc(fn,{p_room:roomId})
        if(result.error)throw result.error
      }
      sessionStorage.removeItem('raizes-room-id')
      sessionStorage.removeItem('raizes-room-code')
      snapshotGate.current.reset(null)
      setRoomId(null);setRoom(null);setPlayers([]);setClaims([]);setPendingEffect(null);incompatibleRoom.current=null;setMapError(null)
      setPanel(null);setExitConfirm(false);setBoard('arvore')
      setNotice(host?'A sala foi encerrada para todos.':'Você saiu da sala. É possível entrar em outra partida.')
    }catch(e){setNotice('Não foi possível sair: '+errorText(e));setExitConfirm(false)}
    finally{executing.current=false;setBusy(false)}
  }
  function copyInvite(){
    if(!room)return
    const url=location.origin+location.pathname+'#sala='+room.code
    if(navigator.clipboard?.writeText){
      void navigator.clipboard.writeText(url).then(()=>setNotice('Convite copiado.')).catch(()=>setNotice('Copie: '+url))
    }else setNotice('Copie: '+url)
  }
  function clickDock(target:Board|Exclude<Panel,null>){
    if(target==='acoes'&&mapOnly){setBoard('arvore');setPanel(null);return}
    if(target==='acoes'&&room?.shrine_choosing){setBoard('arvore');setPanel(null);return}
    if(target==='acoes'&&room?.phase==='challenge'){setCardHidden(false);setPanel(null);return}
    if(target==='arvore'||target==='tabela'){setBoard(target);setPanel(null)}
    else {setDesktopExpanded(true);setPanel(p=>p===target?null:target)}
  }
  useEffect(()=>{setCardHidden(false)},[room?.phase,room?.turn_index])
  function showEffectMap(){setCardHidden(true);setBoard('arvore');setPanel(null)}
  // All participants return to the board for movement-only choices. A mixed
  // choice keeps the card available for the non-movement alternatives.
  useEffect(()=>{if(mapOnly&&effectSignature){setCardHidden(true);setBoard('arvore');setPanel(null)}},[mapOnly,effectSignature])
  const panelTitle=panel==='pessoas'?'Participantes e conquistas':panel==='baralhos'?'Baralhos da mesa':panel==='progresso'?'Progresso da expedição':panel==='mestre'?'Mestre e diálogo':'Ações da partida'

  if(mapError)return <main className="min-h-dvh prep-theme p-4 text-[#eee0c2]"><section className={skin.card+" mx-auto max-w-2xl"} role="alert"><h2>Mapa incompatível</h2><p>{mapError}</p><p>A sala não foi encerrada. Atualize o jogo ou retorne à entrada neste dispositivo.</p><button className={skin.secondary} onClick={()=>{sessionStorage.removeItem('raizes-room-id');sessionStorage.removeItem('raizes-room-code');snapshotGate.current.reset(null);incompatibleRoom.current=null;setMapError(null);setRoomId(null);setRoom(null);setPlayers([]);setClaims([]);setPendingEffect(null);setPanel(null);setDiceEvent(null);setNotice('');switchEntry('join')}}>Voltar à entrada</button></section></main>

  return <GuardianMapContext.Provider value={room?roomIdentity.id:joinIdentity?.id??'yggdrasil'}><main data-expedition={room?roomIdentity.id:draftMap} data-map-revision={room?roomIdentity.revision:draftIdentity.revision} data-desktop-expanded={desktopExpanded} data-central-panel={panel??"none"} className={"min-h-dvh min-w-0 text-[#eee0c2] "+(!room||room.phase==='lobby'?"prep-theme pb-6":"online-match bg-[#0b1712]")}>
    {diceEvent&&<DiceRollOverlay result={diceEvent.result} pending={!diceEvent.result} player={diceEvent.player} showDirection={diceEvent.showDirection}/>}
    {room&&receipt&&<div key={receipt.text} className="holding-receipt" role="status">
      {receipt.reserve?<img src={cardArt('A04')} alt="Carta de Acontecimento"/>:<ConquestReceiptArt symbol={receipt.symbol}/>}
      <span>{receipt.text}</span>
    </div>}
    <MatchHeader headerRef={headerRef} className="game-header-match game-header-online sticky top-0 z-[60]" title="Mesa online" guardian={self?.guardian||(entry==='join'?chosenGuardian:guardian)||1} profileName={self?.nickname||localStorage.getItem('raizes-profile-name')||'Explorador'} status={room?(host?'Mestre':'Jogador'):(userId?'Conectado':'Conectando')} roomCode={room?.code} roomCodeCompact={room?.phase==='lobby'} onCopyRoom={copyInvite} onBack={room?()=>setExitConfirm(true):onHome} onExit={room?()=>setExitConfirm(true):undefined} settings={<label><input type="checkbox" checked={arena} onChange={e=>{setArena(e.target.checked);localStorage.setItem('raizes-arena',e.target.checked?'arena':'flat')}}/> Abrir árvore em perspectiva</label>}/>

    {room&&room.phase!=='lobby'&&splitNavigation&&<nav className="online-map-navigation" aria-label="Tabuleiros"><button type="button" className="match-icon-control" aria-label="Árvore" title="Árvore" aria-pressed={board==='arvore'&&panel===null} onClick={()=>clickDock('arvore')}><UiIcon name="tree"/></button><button type="button" className="match-icon-control" aria-label="Tabela" title="Tabela" aria-pressed={board==='tabela'&&panel===null} onClick={()=>clickDock('tabela')}><UiIcon name="atlas"/></button>{board==='arvore'&&room.board_version===2&&<button type="button" className="match-icon-control" aria-label={arena?'Ver mapa plano':'Ver mesa 3D'} title={arena?'Ver mapa plano':'Ver mesa 3D'} aria-pressed={arena} onClick={()=>{setPanel(null);localStorage.setItem('raizes-arena',arena?'flat':'arena');setArena(!arena)}}><UiIcon name={arena?'map':'orbit'}/></button>}</nav>}
    <div className={"online-content mx-auto w-full max-w-[1680px] px-2 py-3 sm:px-4"+(!room?" prep-online-content":"")}>
      <p role="status" aria-live="polite" title={notice}
        className={notice
          ?'mb-2 rounded-xl border border-[#b19565]/30 bg-[#24362a] px-3 py-2 text-sm leading-relaxed text-[#e4d5b5] '+(room?'max-h-12 overflow-hidden [@media(max-height:500px)]:max-h-8 [@media(max-height:500px)]:truncate':'')
          :'sr-only'}>
        {notice}
      </p>
      {authError&&<p role="alert" className="mb-3 rounded-xl border border-red-400/60 bg-red-950/40 p-3 text-sm text-[#ffd9c8]">
        Falha na autenticação: {authError}
      </p>}
      {!configured&&<div className={skin.card+' mx-auto max-w-2xl'}>
        <h2 className="mb-2 font-serif text-xl">Conexão não configurada</h2>
        <p className="text-sm">Esta publicação precisa da URL pública e da chave publishable do projeto Supabase. Você pode iniciar uma partida local sem conexão.</p>
      </div>}


      {!room&&<>
      {!desktopEntry&&<PreparationIntro mode="online"/>}
      {onLocal&&<div className="prep-entry-actions"><button className={skin.secondary} onClick={onLocal}>Partida local</button></div>}
      {configured&&desktopEntry&&<OnlineEntryDesktop definition={draftIdentity.definition} joinDefinition={joinIdentity?.definition} inviteMessage={inviteMessage(currentInvite)} showGuardians={showInviteGuardians} occupied={occupied} guardianLocked={!!lockedGuardian} entry={entry} onEntry={switchEntry} title={title} onTitle={setTitle} code={code} onCode={setCode} name={name} onName={setName} guardian={chosenGuardian} onGuardian={selectInviteGuardian} preview3D={entryPreview3D} onPreview3D={setEntryPreview3D} onChooseExpedition={onChooseExpedition??(()=>{location.hash=encodeURIComponent('Expedição online')})} onCreate={createRoom} onJoin={joinRoom} busy={busy} createDisabled={!userId||busy||!canCreateOnlineMap(draftMap)||title.trim().length<2} joinDisabled={!canJoinInvite}/>}
      {configured&&!desktopEntry&&<div className="prep-setup-grid prep-online-setup">
        {(entry==='create'||joinIdentity)&&<section className="prep-setup-panel prep-setup-preview" data-preview-open={entryPreviewOpen}>
          <PreparationPreviewHeader mapId={entry==='join'?joinIdentity!.id:draftMap} onMapChange={changeDraftMap} open={entryPreviewOpen} controls="online-preview-content" locked={entry==='join'} onToggle={()=>setEntryPreviewOpen(v=>!v)}/>
          <div id="online-preview-content" className="prep-preview-content" hidden={!entryPreviewOpen}>
            <nav className="prep-view-controls" aria-label="Visualização da mesa"><button type="button" className="match-icon-control" aria-label="Mapa plano" title="Mapa plano" aria-pressed={!entryPreview3D} onClick={()=>setEntryPreview3D(false)}><UiIcon name="map"/></button><button type="button" className="match-icon-control" aria-label="Mesa 3D" title="Mesa 3D" aria-pressed={entryPreview3D} onClick={()=>setEntryPreview3D(true)}><UiIcon name="orbit"/></button></nav>
            {entryPreview3D?<Arena key={entry==='join'?joinIdentity!.id:draftMap} definition={entry==='join'?joinIdentity!.definition:draftIdentity.definition} pawns={[]} targets={[]} onMove={()=>{}} busy={false} gestureOnly hideDecks/>:<PhysicalTree key={entry==='join'?joinIdentity!.id:draftMap} definition={entry==='join'?joinIdentity!.definition:draftIdentity.definition} pawns={[]} targets={[]} onMove={()=>{}} busy={false} focusedNodeId={(entry==='join'?joinIdentity!.definition:draftIdentity.definition).start}/>}
            <div className="prep-map-legend">{Object.entries(labels).map(([k,v])=><span key={k}><i style={{background:tones[k as Kind]}}/>{v}</span>)}</div>
            <small>{entry==='join'?(joinIdentity!.boardVersion===1?'48 casas · Motor legado; arte de referência da Yggdrasil.':joinIdentity!.definition.houses.length+' casas · Expedição do convite.'):draftIdentity.definition.houses.length+' casas · Prévia do percurso dos guardiões.'}</small>
          </div>
        </section>}
        <section className="prep-setup-panel prep-setup-config prep-entry" aria-label="Preparação da partida">
          <span className="prep-kicker">Configuração</span><h2>Configurar partida</h2>
          <div className="prep-entry-grid" data-entry={entry} data-entry-layout={compactEntry?'compact':'wide'}>
            <nav className="entry-mode" aria-label="Acesso à sala"><button type="button" aria-pressed={entry==='create'} onClick={()=>switchEntry('create')}>Criar sala</button><button type="button" aria-pressed={entry==='join'} onClick={()=>switchEntry('join')}>Entrar por convite</button></nav>
            <section className="prep-entry-card prep-seat" data-form="create" hidden={entry!=='create'}>
              <span className="prep-kicker">Mestre · Criar sala</span><h3>Criar uma expedição</h3><p>Crie a sala e compartilhe o convite. Os guardiões escolhem seus personagens nos próprios dispositivos.</p>
              <label className="prep-field" htmlFor="room-name">Nome da sala<input id="room-name" className={skin.field} value={title} maxLength={72} onChange={e=>setTitle(e.target.value)}/></label>
              <button type="button" className={skin.gold+' w-full'} disabled={!userId||busy||!canCreateOnlineMap(draftMap)||title.trim().length<2} onClick={createRoom}>Criar sala multiplayer</button>
            </section>
            <section className="prep-entry-card prep-seat" data-form="join" hidden={entry!=='join'}>
              <span className="prep-kicker">Guardião · Entrar por convite</span><h3>Entrar na árvore</h3><p>Informe o código recebido do mestre. A expedição será confirmada pelo código.</p>
              <label className="prep-field" htmlFor="invite-code">Código da sala<input id="invite-code" className={skin.field} value={code} disabled={busy} maxLength={12} autoCapitalize="characters" autoComplete="off" onChange={e=>setCode(e.target.value.toUpperCase())}/></label>
              <div className="prep-seat-heading">{showInviteGuardians&&chosenGuardian>0?<Guardian seat={chosenGuardian} size={54}/>:<span className="prep-unselected-guardian" aria-hidden="true"><UiIcon name="users"/></span>}<div><label className="prep-field" htmlFor="nickname">Apelido<input id="nickname" className={skin.field} value={name} maxLength={32} onChange={e=>setName(e.target.value)}/></label></div></div>
              <p role="status">{inviteMessage(currentInvite)}</p>{showInviteGuardians&&<CompactGuardianPicker label="Seu personagem" value={chosenGuardian} onChange={selectInviteGuardian} occupied={occupied} locked={busy||!!lockedGuardian}/> }
              <button type="button" className={skin.gold+' w-full'} disabled={!canJoinInvite} onClick={joinRoom}>Entrar na sala</button>
            </section>
          </div>
          <p className="prep-setup-note">A partida é compartilhada em tempo real. O mestre conduz os encontros e valida as respostas.</p>
        </section>
      </div>}
      </>}
      {configured&&room&&room.phase==='lobby'&&<section className="prep-waiting" aria-label="Sala de espera">
        <span className="prep-kicker">Preparação · Multiplayer</span><h2>Sala de espera</h2><p>{host?'Compartilhe o convite e inicie quando todos estiverem prontos.':'Você está conectado. Aguarde o mestre iniciar a expedição.'}</p>
        <ol className="prep-steps"><li>1. Criar ou entrar</li><li aria-current="step">2. Sala de espera</li><li>3. Exploração</li></ol>
        <div className="prep-wait-grid"><section className="prep-room-info"><span className="prep-kicker">Expedição</span><h3>{room.name}</h3><p>{definition.name}</p><span className="prep-kicker">Código de convite</span><strong className="prep-room-code">{room.code}</strong><button className={skin.secondary} onClick={copyInvite}>Copiar convite</button><p>{activePlayers.length}/4 jogadores · Mestre {host?'(você)':'conectado'}</p>{host?<button className={skin.gold} disabled={busy||activePlayers.length===0} onClick={()=>act('game_start_room')}>Iniciar partida</button>:<p role="status">Aguardando o mestre iniciar a partida.</p>}</section>
        <div className="prep-slots" aria-label="Vagas dos guardiões">{[1,2,3,4].map(seat=>{const p=activePlayers.find(x=>x.seat===seat);return <div key={seat} className={'prep-slot'+(p?'':' prep-slot-empty')}>{p?<><Guardian seat={p.guardian??p.seat} size={68}/><strong>{p.nickname}</strong><small>{p.user_id===userId?'Você · ':''}{guardianFor(roomIdentity.id,p.guardian??p.seat)?.name??'Guardião'}</small></>:<><span className="prep-slot-placeholder" aria-hidden="true">+</span><strong>Vaga {seat}</strong><small>Aguardando jogador</small></>}</div>})}</div></div>
        <div className="prep-wait-note">Objetivo da expedição: identificar elementos disponíveis e completar uma família química. O mestre conduz os encontros e valida as respostas.</div>
      </section>}

      {configured&&room&&room.phase!=='lobby'&&<div className="online-table" data-shrine={room.shrine_choosing?'true':'false'}><aside className="online-state min-w-0 lg:col-start-2 lg:row-start-1">
        <section aria-label="Jogadores na mesa" className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          {activePlayers.map(player=>{
            const playing=room.phase!=='finished' && player.user_id===current?.user_id
            const domains=claims.filter(claim=>claim.owner_id===player.user_id).length
            return <div key={player.user_id} className={'min-w-0 rounded-xl border px-3 py-2 '+(playing?'border-[#d3ad69] bg-[#394332]':'border-[#746548] bg-[#18291f]')}>
              <strong className="online-player-name block text-[#f3dfb7]" title={player.nickname}>{player.nickname}</strong>
              <span className="text-xs">{playing?'Na vez · ':''}{domains} {domains===1?'domínio':'domínios'}</span>
            </div>
          })}
        </section>
        <div className="online-summary mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#846b47]/40 bg-[#1b2b20] px-3 py-2">
          <div><p className="text-sm font-semibold text-[#f0daad]">{room.name}</p><p className="text-xs text-[#b6c0ac]">{definition.name}</p>{winningFamily&&<p role="status">Vitória de {current?.nickname} · família {winningFamily} completa</p>}
            <p data-testid="online-phase-label" className="text-xs text-[#b6c0ac]">{displayPhase} · {activePlayers.length}/4 jogadores</p></div>
          <div className="online-summary-actions flex flex-wrap items-center gap-2">
            {current&&<span className="text-xs">Vez: <strong className="text-[#f8dda5]">{current.nickname}</strong></span>}
            {!room.shrine_choosing&&<button className={skin.secondary+' text-xs'} onClick={()=>{
              if(mapOnly){showEffectMap()}
              else if(room.phase==='challenge'){setPanel(null);setCardHidden(false)}
              else setPanel('acoes')
            }}>{mapOnly?'Selecionar no mapa':room.phase==='challenge'?'Abrir carta':'Abrir ações'}</button>}
          </div>
        </div>
        {effectOnMap&&<p role="status" className="mb-2">{myTurn?'Efeito pendente · selecione um destino destacado no mapa.':'Efeito pendente · aguarde a escolha de '+(current?.nickname??'jogador da vez')+'.'}</p>}
        {room.phase==='moving'&&room.travel_dir!=null&&<p role="status" className="mb-2">Dado: {room.die_roll} · {room.travel_dir===1?'Avanço':room.travel_dir===-1?'Retorno':'Escolha o sentido no primeiro passo'} · {room.remaining_steps} passo(s) restante(s)</p>}
        {room.shrine_choosing&&<section className={skin.card}><h2>Santuário · {shrineName}</h2>
        <p>{room.shrine_stage==='target'?'Escolha o domínio adversário que deseja disputar.':room.shrine_stage==='result'?
          ((room.duel_attack??0)>(room.duel_defense??0)?'Domínio transferido':'Domínio preservado')+' · '+room.duel_symbol+' · '+room.duel_attack+' × '+room.duel_defense:
          room.shrine_stage==='defense'?'Ataque: '+room.duel_attack+' · Aguardando a defesa de '+players.find(p=>p.user_id===room.duel_defender)?.nickname:
          room.shrine_stage==='attack'?'Duelo pelo domínio de '+room.duel_symbol:room.shrine_stage==='hidden'?'Escolha uma única carta oculta.':'Escolha entre as opções disponíveis.'}</p>
        {room.shrine_options?.map(value=>{
          const atom=playableElements.find(e=>e.atomic===value)
          const owner=claims.find(c=>c.symbol===atom?.symbol)?.owner_id
          const label=room.shrine_stage==='target'?atom?.symbol+' · '+players.find(p=>p.user_id===owner)?.nickname:
            room.shrine_stage==='attack'?'Lançar ataque':room.shrine_stage==='defense'?'Lançar defesa':room.shrine_stage==='result'?'Retornar à raiz':
            room.shrine_stage==='hidden'?'Carta '+value:room.shrine_stage==='family'?'Família '+value:
            (shrineName==='Conhecimento'||room.shrine_attempts?'Carta Z':shrineName==='Origem'?'Família':'Período')+' '+value
          const allowed=room.shrine_stage==='defense'?host||userId===room.duel_defender:myTurn
          return <button key={value} className={skin.secondary} disabled={!allowed||busy} onClick={()=>supabase&&execute(()=>supabase.rpc('game_shrine_choice',{p_room:room.id,p_turn:room.turn_index,p_option:value}),'Jogada registrada.')}>{label}</button>
        })}</section>}
        </aside><div className="online-deck-rail"><SharedDecks rail/></div><div className="online-board relative min-w-0 overflow-hidden rounded-2xl border border-[#98784e]/50 bg-[#14241b] p-1 lg:col-start-1 lg:row-start-1">
          {!splitNavigation&&board==='arvore'&&room.board_version===2&&<div className="match-map-tools online-legacy-map-tools" role="group" aria-label="Visualização da mesa"><button className={skin.secondary+" match-icon-control"} aria-label={arena?'Ver mapa plano':'Ver mesa 3D'} title={arena?'Ver mapa plano':'Ver mesa 3D'} aria-pressed={arena} onClick={()=>{localStorage.setItem('raizes-arena',arena?'flat':'arena');setArena(!arena)}}><UiIcon name={arena?"map":"orbit"}/></button></div>}
          {board==='arvore'&&room.board_version===2&&arena?<Arena key={room.id+':'+roomIdentity.id+':'+roomIdentity.revision} definition={definition} focusNode={room.sanctuary??undefined} focusRevision={sanctuaryReturn} pawns={activePlayers.map(p=>({seat:p.guardian??p.seat,nodeId:p.node_id,nickname:p.nickname}))} targets={targets} onMove={move} busy={busy} gestureOnly hideDecks/>:board==='arvore'
            ?room.board_version===2?<PhysicalTree key={room.id+':'+roomIdentity.id+':'+roomIdentity.revision} definition={definition} focusedNodeId={current?.node_id??definition.start} pawns={activePlayers.map(p=>({seat:p.guardian??p.seat,nodeId:p.node_id,nickname:p.nickname}))} targets={targets} onMove={move} busy={busy}/>:<YggdrasilBoard pawns={activePlayers.map(p=>({seat:p.guardian??p.seat,nodeId:p.node_id}))}
              focusedNodeId={current?.node_id??0} reachableIds={targets} onMove={move} busy={busy}/>
            :<PhysicalAtlas marks={claims.map(c=>({symbol:c.symbol,seat:players.find(p=>p.user_id===c.owner_id)?.guardian??players.find(p=>p.user_id===c.owner_id)?.seat??0}))} filter={atlasFilter} family={atlasFamily} activeSeat={self?.guardian??self?.seat??current?.guardian??current?.seat} controls={<AtlasFilters filter={atlasFilter} family={atlasFamily} onFilter={setAtlasFilter} onFamily={setAtlasFamily} mineLabel={host?'Da vez':'Meus'}/>}/>}
          {room.phase==='finished'&&<div className="mt-3 rounded-xl border border-[#bb9263]/55 bg-[#352b20] p-3 text-sm text-[#f5d9a6]">
            A sala foi encerrada. Seus dados permanecem no histórico até a futura implementação de arquivamento. Utilize “Sair da sala” para voltar à entrada.
          </div>}
        </div>
      </div>}
    </div>

    {room&&room.phase!=='lobby'&&<nav aria-label="Doca de navegação" className="online-dock fixed inset-x-0 bottom-0 z-50 border-t border-[#bc975b]/45 bg-[#101c15] px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-10px_36px_#0009]">
      <div className="mx-auto grid max-w-[720px] grid-cols-4 gap-1 sm:gap-3"><button type="button" className="match-icon-control online-desktop-collapse" aria-label={desktopExpanded?"Recolher painel":"Abrir painel"} title={desktopExpanded?"Recolher painel":"Abrir painel"} aria-expanded={desktopExpanded} onClick={()=>{setDesktopExpanded(v=>!v);setPanel(null)}}><UiIcon name={desktopExpanded?"chevron-right":"chevron-left"}/></button>
        {([
          {key:'arvore',name:'Árvore',symbol:'tree'},
          {key:'tabela',name:'Tabela',symbol:'atlas'},
          {key:'acoes',name:room.phase==='challenge'&&!mapOnly?'Carta':'Ações',symbol:room.phase==='challenge'&&!mapOnly?'layers':'actions'},
          {key:'baralhos',name:'Baralhos',symbol:'layers'},
          {key:'pessoas',name:'Jogadores',symbol:'users'},
          {key:'progresso',name:'Progresso',symbol:'chart'},
          {key:'mestre',name:'Mestre',symbol:'book'},
        ] as const).filter(tab=>!splitNavigation||(tab.key!=='arvore'&&tab.key!=='tabela')).map(tab=>{
          const selected=tab.key==='arvore'||tab.key==='tabela'?board===tab.key&&panel===null:panel===tab.key
          return <button key={tab.key} type="button" aria-label={tab.name} title={tab.name} onClick={()=>clickDock(tab.key)}
            aria-current={selected?'page':undefined}
            data-dock-active={selected?'true':'false'}
            className={(tab.key==='arvore'||tab.key==='tabela'?'online-legacy-map-control ':'')+'match-icon-control flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 '+
              (selected?'bg-[#a8844b] text-[#14170f]':'border border-[#7b6440]/25 bg-[#1e2a20] text-[#e5d8b6]')}>
            <UiIcon name={tab.symbol}/>
          </button>
        })}
      </div>
    </nav>}

    {room&&room.phase!=='lobby'&&panel&&<div data-online-panel={panel} className="online-turn-panel fixed inset-x-2 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 overflow-y-auto overscroll-contain rounded-2xl border border-[#c19a61]/65 bg-[#17241c] text-[#f5e8cd] p-3 shadow-[0_15px_75px_#000b] sm:inset-x-auto sm:right-5 sm:w-[min(420px,calc(100vw-32px))] sm:p-4"
      role="region" aria-label={'Painel flutuante: '+panelTitle}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-serif text-xl text-[#f4dba8]">{panelTitle}</h2>
        <button className={skin.secondary+' shrink-0 inline-flex items-center justify-center min-w-11'} type="button" onClick={()=>setPanel(null)} aria-label="Fechar painel" title="Fechar painel"><UiIcon name="x"/></button>
      </div>
      {panel==='baralhos'&&<><SharedDecks/><EffectDecks/></>}
      {panel==='pessoas'&&<>
        <p className="mb-3 text-sm text-[#bcc9b8]">Mestre: {host?'você':'conectado'} · {activePlayers.length}/4 participantes ativos</p>
        {activePlayers.length===0?<p className="text-sm">Aguardando jogadores.</p>:
          activePlayers.map(p=><div key={p.user_id} className="online-player-card mb-2 flex items-center gap-2 rounded-xl border border-[#ad9870] bg-[#263227] px-3 py-3">
            <span className="text-2xl" style={{color:playerColors[p.seat-1]}}>{<Guardian seat={p.guardian??p.seat}/>}</span>
            <div className="min-w-0 flex-1"><span className="online-player-name text-sm font-semibold text-[#fff0d0]">{p.nickname}{p.user_id===userId?' (você)':''}</span>
              <div className="flex flex-wrap gap-1">{claims.filter(c=>c.owner_id===p.user_id).map(c=><span key={c.symbol}
                className="mt-1 grid h-9 w-7 place-items-center rounded border border-[#b99c60] bg-[#172019] font-serif text-xs text-[#fff0d0]"
                title={'Elemento conquistado: '+c.symbol}>{c.symbol}</span>)}</div></div>
            {room.reserve_owner===p.user_id&&<img src={cardArt('A04')} className="w-9 rounded" alt="Carta de Acontecimento em reserva" title="Reserva de sementes"/>}
            <span className="online-player-position text-xs text-[#f6e2b7]">{p.seat===activeSeat?'Vez':'Casa '+(p.node_id+1)}</span>
          </div>)}
        <div className="mt-4 rounded-xl bg-[#0e1913] p-3">
          <h3 className="font-semibold text-[#f0d6a8]">Domínios ({new Set(claims.map(c=>c.symbol)).size}/50)</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {claims.map(c=>{
              const seat=players.find(p=>p.user_id===c.owner_id)?.guardian??players.find(p=>p.user_id===c.owner_id)?.seat??0
              return <span key={c.symbol+c.owner_id} className="rounded-lg border border-white/25 px-2 py-1 text-xs font-bold"
                style={{backgroundColor:seat?playerColors[seat-1]:'#493f2b',color:seat?'#10150f':'#fff0d0'}}>{c.symbol}</span>
            })}
            {!claims.length&&<p className="text-sm text-[#b1bfaa]">Nenhum domínio conquistado nesta partida.</p>}
          </div>
        </div>
      </>}
      {panel==='progresso'&&<FamilyProgress players={activePlayers.map(p=>({seat:p.guardian??p.seat,name:p.nickname,symbols:claims.filter(c=>c.owner_id===p.user_id).map(c=>c.symbol)}))} activeSeat={self?(self.guardian??self.seat):current?(current.guardian??current.seat):null}/>}
      {panel==='mestre'&&<section className={skin.card}><h3>{host?'Painel do mestre':'Mestre remoto'}</h3><p>{host?'Conduza os encontros e valide as respostas na Câmara.':'O mestre remoto valida as respostas. O gabarito é reservado ao mestre.'}</p>{room.phase==='challenge'&&!room.shrine_choosing&&!mapOnly&&<button className={skin.gold+' mt-3 w-full'} onClick={()=>{setPanel(null);setCardHidden(false)}}>Abrir carta e diálogo</button>}</section>}
      {panel==='acoes'&&<>

          <RuneDie value={room.die_roll} result={lastDice} showDirection={room.board_version===2&&current?.node_id!==definition.start} pending={pendingRoll} canRoll={myTurn&&room.phase==='ready'}
            disabled={busy} onRoll={()=>act('game_roll_die')}/>
          <p className="mt-3 text-sm">Passos restantes: <strong className="text-[#f6d99e]">{room.remaining_steps}</strong></p>
          {room.phase==='moving'&&<p className="mt-2 text-sm text-[#cad5c6]">
            {myTurn?'Toque em um galho destacado da árvore para avançar.':'Aguarde o participante percorrer o trajeto.'}
          </p>}
          {room.phase==='challenge'&&!mapOnly&&<div className="mt-3 rounded-xl border border-[#93784c]/50 bg-[#263021] p-3">
            <h3 className="font-semibold">Carta digital compartilhada</h3>
            <p className="mt-2 text-xs text-[#d2d8c6]">
              O jogador responde e todos dialogam. O mestre acompanha o gabarito reservado e valida a resposta.
            </p>
            <button type="button" onClick={()=>{setPanel(null);setCardHidden(false)}}
              className={skin.gold+' mt-3 w-full'}>Abrir carta e chat</button>
            {(host||myTurn)&&!effectPending&&!room.shrine_choosing&&<button type="button" onClick={()=>act('game_end_turn')}
              disabled={busy} className={skin.secondary+' mt-3 w-full'}>
              Encerrar turno após validação
            </button>}
          </div>}
      </>}
    </div>}

    {room&&room.phase==='challenge'&&!room.shrine_choosing&&supabase&&!cardHidden&&!mapOnly&&<ChallengeCard key={room.id+':'+room.turn_index}
      client={supabase} definition={definition} roomId={room.id} turnIndex={room.turn_index}
      userId={userId} host={host} isCurrentPlayer={myTurn}
      participants={activePlayers} playerName={current?.nickname||'Jogador'}
      onClose={()=>{if(effectTargets.length)showEffectMap();else setCardHidden(true)}} onValidated={()=>void refresh(room.id).catch(e=>setNotice(errorText(e)))}
      onMap={room.board_version===2?()=>{showEffectMap();void refresh(room.id).catch(e=>setNotice(errorText(e)))}:undefined}
      onEndTurn={()=>act('game_end_turn')}/>
    }

    {exitConfirm&&room&&<dialog ref={exitDialog} aria-labelledby="exit-title" className="online-exit-dialog" onCancel={e=>{e.preventDefault();setExitConfirm(false)}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setExitConfirm(false)}}}>
        <h2 id="exit-title" className="mb-2 font-serif text-2xl text-[#f5dbad]">
          {host?'Encerrar sala?':'Sair da sala?'}
        </h2>
        <p className="mb-5 text-sm text-[#d2ddc8]">
          {host?'A partida será encerrada para todos os jogadores conectados. Esta ação não apaga os registros anteriores.':
          'Você sairá desta partida. Suas conquistas já registradas permanecerão no histórico e sua vaga ficará disponível.'}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" autoFocus className={skin.secondary} onClick={()=>setExitConfirm(false)}>Cancelar</button>
          <button type="button" className="min-h-12 rounded-xl bg-[#9c4d39] px-4 font-semibold text-white disabled:opacity-50"
            disabled={busy} onClick={()=>void exitRoom()}>{host?'Encerrar para todos':'Confirmar saída'}</button>
        </div>
    </dialog>}
  </main></GuardianMapContext.Provider>
}

function ConquestReceiptArt({symbol}:{symbol:string}){
 const [failed,setFailed]=useState(false)
 const card=onlineConquestCard(symbol)
 return card&&!failed?<img src={import.meta.env.BASE_URL+card.art} alt={'Carta A de conquista · '+symbol} onError={()=>setFailed(true)}/>:<b>{symbol}</b>
}
