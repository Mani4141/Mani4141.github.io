const assert=require('node:assert/strict');
const create=require('../assets/logger-engine.js');
(async()=>{
 const m=await create(),call=(name,ret,args=[])=>m.cwrap(name,ret,args);
 const reset=call('logger_reset',null),capacity=call('logger_capacity',null,['number']),emit=call('logger_emit',null,['number','string','string']),burst=call('logger_burst',null,['number']),clear=call('logger_clear',null),view=call('logger_view','string',['number','number','string','string','number']);
 const read=(refresh=1,severity=0,search='',channel='',timestamps=1)=>JSON.parse(view(refresh,severity,search,channel,timestamps));
 reset();capacity(10);burst(20);let v=read();assert.equal(v.total,20);assert.equal(v.retained,10);assert.equal(v.evicted,10);
 emit(2,'NET','Quote " slash \\ newline\n☃');assert.equal(read(0).total,20);v=read(1,3,'QUOTE','net',0);assert.equal(v.rows.length,1);assert.equal(v.rows[0].message,'Quote " slash \\ newline\n☃');assert(v.rows[0].line.startsWith('[ERROR]'));
 clear();assert.equal(read().retained,0);console.log('Logger WASM retention, frozen snapshots, filters and JSON escaping passed.');
})().catch(e=>{console.error(e);process.exit(1)});
