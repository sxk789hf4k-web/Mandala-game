// Experimental room transport; not connected to game rules yet.
import { randomBytes, randomInt } from 'node:crypto';
export function createRooms({initial, reduce, dice=()=>[randomInt(1,7),randomInt(1,7)]}) {
 const rooms=new Map(), token=()=>randomBytes(24).toString('hex');
 function room(id){const r=rooms.get(id);if(!r)throw Error('room not found');return r;}
 function seat(r,key){const p=r.keys.indexOf(key);if(!key||p<0)throw Error('unauthorized');return p;}
 function view(r){return structuredClone({revision:r.revision,ready:r.keys.length===2,state:r.state});}
 return {
 create(){const id=token(),key=token(),invite=token();rooms.set(id,{keys:[key],invite,revision:0,state:structuredClone(initial())});return {id,key,invite};},
 join(id,invite){const r=room(id);if(r.keys.length!==1||!invite||invite!==r.invite)throw Error('invalid invitation');const key=token();r.keys.push(key);r.invite=null;return {key,...view(r)};},
 read(id,key){const r=room(id);seat(r,key);return view(r);},
 act(id,key,revision,action){const r=room(id),p=seat(r,key);if(r.keys.length!==2)throw Error('waiting');if(revision!==r.revision)throw Error('stale revision');if(r.state.player!==p)throw Error('wrong turn');if(!action||!['roll','move','buy'].includes(action.type))throw Error('invalid action');const clean=action.type==='roll'?{type:'roll',dice:dice()}:{type:action.type,piece:action.piece};const next=reduce(structuredClone(r.state),clean,p);if(!next||typeof next!=='object')throw Error('invalid transition');r.state=structuredClone(next);r.revision++;return view(r);}
 };
}
