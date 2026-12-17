(()=>{
const $=id=>document.getElementById(id),rows=$('logRows'),status=$('logStatus'),scroll=$('logScroll');
let api=null,paused=false,stream=null,view=null,seq=0;
const controls=[...document.querySelectorAll('[data-log-level]'),...['logPause','logClear','logCopy','logDownload','logCapacity','logScenario','logBurst','logStream'].map($)];
function read(force=false){if(!api)return;const next=JSON.parse(api.view(!paused||force?1:0,Number($('logSeverity').value),$('logSearch').value,$('logFilterChannel').value,$('logTimestamps').checked?1:0));view=next;
 const follow=$('logFollow').checked;const oldScroll=scroll.scrollTop;rows.replaceChildren();
 for(const e of view.rows){const tr=document.createElement('tr');tr.dataset.level=e.level;for(const value of [e.id,$('logTimestamps').checked?e.time:'—',e.level,e.channel,e.message]){const td=document.createElement('td');td.textContent=value;tr.append(td)}rows.append(tr)}
 $('logEmpty').hidden=view.rows.length>0;$('logEmpty').textContent='No matching events.';
 $('logTotal').textContent=view.total.toLocaleString();$('logRetained').textContent=view.retained+' / '+view.capacity;$('logEvicted').textContent=view.evicted.toLocaleString();$('logVisible').textContent=view.rows.length.toLocaleString();
 $('logBufferFill').style.width=(view.capacity?view.retained/view.capacity*100:0)+'%';$('logBufferTrack').setAttribute('aria-label',view.retained+' of '+view.capacity+' entries retained');scroll.scrollTop=follow?scroll.scrollHeight:oldScroll;
}
function emit(level,channel,message){api.emit(level,channel,message)}
function scenario(){for(const [l,c,m] of [[0,'APP','Application initialized'],[0,'GAME','Game started successfully'],[0,'AI','Search requested'],[1,'NET','Retrying timed-out request'],[0,'AI','Search completed'],[2,'IO','Unable to load optional resource'],[0,'TURN','End of turn reached']])emit(l,c,m);read()}
function stop(){if(stream!==null){clearInterval(stream);stream=null}$('logStream').textContent='Start event stream'}
function clear(){stop();api.clear();paused=false;$('logPause').textContent='Pause view';$('logPause').setAttribute('aria-pressed','false');read(true)}
function exportText(){return (view?.rows||[]).map(x=>x.line).join('\n')+'\n'}
for(const b of document.querySelectorAll('[data-log-level]'))b.onclick=()=>{emit(Number(b.dataset.logLevel),$('logChannel').value.trim()||'APP',$('logMessage').value);read()};
$('logScenario').onclick=scenario;$('logBurst').onclick=()=>{api.burst(500);read()};
$('logPause').onclick=()=>{paused=!paused;$('logPause').textContent=paused?'Resume view':'Pause view';$('logPause').setAttribute('aria-pressed',String(paused));status.textContent=paused?'View frozen; incoming events still reach C++.':'Live view. Browser memory only.';read()};
$('logClear').onclick=clear;$('logCapacity').oninput=()=>{const n=Number($('logCapacity').value);$('logCapacityLabel').textContent=n;api.capacity(n);read()};
$('logStream').onclick=()=>{if(stream!==null){stop();return}$('logStream').textContent='Stop event stream';stream=setInterval(()=>{seq++;emit(seq%11===0?2:seq%5===0?1:0,['GAME','AI','NET','IO'][seq%4],'Synthetic stream event '+seq);read()},250)};
for(const id of ['logSearch','logFilterChannel','logSeverity','logTimestamps'])$(id).addEventListener(id==='logSearch'||id==='logFilterChannel'?'input':'change',()=>read());
$('logCopy').onclick=async()=>{try{await navigator.clipboard.writeText(exportText());status.textContent='Visible rows copied.'}catch(e){status.textContent='Clipboard unavailable. Use Download log.'}};
$('logDownload').onclick=()=>{const blob=new Blob([exportText()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='logger-visible.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const script=document.createElement('script');script.src='../assets/logger-engine.js?v=logger-v2';script.onload=async()=>{try{const m=await createPortfolioLogger(),call=(n,r,t=[])=>m.cwrap(n,r,t);api={reset:call('logger_reset',null),clear:call('logger_clear',null),capacity:call('logger_capacity',null,['number']),emit:call('logger_emit',null,['number','string','string']),burst:call('logger_burst',null,['number']),view:call('logger_view','string',['number','number','string','string','number'])};api.reset();controls.forEach(x=>x.disabled=false);$('loggerMode').textContent='MEMORY / WASM';status.textContent='Live view. Browser memory only.';scenario()}catch(e){status.textContent='Logger initialization failed: '+e.message}};script.onerror=()=>{status.textContent='Compiled logger unavailable. Refresh after the build.'};document.head.append(script);
window.addEventListener('pagehide',stop);
})();