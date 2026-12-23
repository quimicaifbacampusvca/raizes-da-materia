// Protect client ordering without replacing the authoritative server state.
type RevisionedRoom={id:string;revision:number}
type Ticket={roomId:string;generation:number;sequence:number}
export function createRoomSnapshotGate<R extends RevisionedRoom,P,C>(initialRoomId:string|null){
 let active=initialRoomId,generation=0,sequence=0,acceptedSequence=0
 let latest:{room:R;players:P[];claims:C[]}|null=null
 const canAccept=(ticket:Ticket,room:R)=>ticket.generation===generation&&ticket.roomId===active&&room.id===active&&(!latest||room.revision>latest.room.revision||(room.revision===latest.room.revision&&ticket.sequence>=acceptedSequence))
 return {
  canAccept,
  reset(id:string|null){if(id===active)return;active=id;generation++;acceptedSequence=0;latest=null},
  begin(id:string):Ticket|null{return id===active?{roomId:id,generation,sequence:++sequence}:null},
  accept(ticket:Ticket,snapshot:{room:R;players:P[];claims:C[]}){
   if(!canAccept(ticket,snapshot.room))return false
   latest=snapshot;acceptedSequence=ticket.sequence;return true
  },
  current(id:string){return id===active?latest:null},
 }
}
