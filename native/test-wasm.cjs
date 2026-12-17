const assert=require('node:assert/strict');
const create=require('../assets/native-engine.js');
(async()=>{
 const m=await create();
 const call=(n,r,t=[])=>m.cwrap(n,r,t);
 const reset=call('c4_reset',null), state=call('c4_state','string'), play=call('c4_play','number',['number']), ai=call('c4_ai','number'), choose=call('c4_choose','number',['string','number']);
 reset();assert.equal(state(),'0'.repeat(42));assert.equal(play(3),3);assert(ai()>=0);assert.equal(state().replace(/0/g,'').length,2);
 let b='0'.repeat(35)+'2220000';assert.equal(choose(b,1),3);
 b='0'.repeat(35)+'1110000';assert.equal(choose(b,1),3);
 assert.equal(choose('invalid',1),-1);
 const start='RNBQKBNRPPPPPPPP'+'0'.repeat(32)+'pppppppprnbqkbnr';
 const count=call('chess_move_count','number',['string','number']), analyze=call('chess_analyze','number',['string','number','number']);
 assert.equal(count(start,1),20);assert.equal(count(start,-1),20);assert(analyze(start,1,2)>=0);assert(call('chess_nodes','number')()>0);assert.equal(analyze(start,1,4),-1);
 console.log('WebAssembly exports and original search smoke tests passed.');
})().catch(e=>{console.error(e);process.exit(1)});
