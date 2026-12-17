(()=>{const $=id=>document.getElementById(id),board=$('playBoard'),status=$('playStatus'),depth=$('playDepth'),promotion=$('promotion'),reset=$('newGame'),undo=$('undoChess'),claim=$('claimChess');let state=null,selected='',busy=true,ready=false,serial=0,pending='',failed=false;
const build=new URL(document.currentScript.src).searchParams.get('v')||'chess-eval-r1';let worker=null;const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟\uFE0E','0':''},names={K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn'};
const coord=i=>'abcdefgh'[i%8]+(Math.floor(i/8)+1),squares=[];let drag=null,suppressClick=false;
for(let r=7;r>=0;r--)for(let c=0;c<8;c++){let i=r*8+c,b=document.createElement('button');b.type='button';b.dataset.square=coord(i);b.dataset.rank=c===0?String(r+1):'';b.dataset.file=r===0?'abcdefgh'[c]:'';const piece=document.createElement('img');piece.alt='';piece.draggable=false;piece.className='chess-piece';piece.hidden=true;b.append(piece);b.addEventListener('click',()=>click(i));b.addEventListener('pointerdown',e=>beginDrag(e,i,b));b.addEventListener('click',e=>{if(suppressClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false}},true);board.append(b);squares.push([i,b]);}
const endings=['','Checkmate — White wins.','Checkmate — Black wins.','Draw — stalemate.','Draw — insufficient material.','Draw — 75-move rule.','Draw — fivefold repetition.','Draw claimed.'];
function canSelect(i){const p=state?.board[i];return !!p&&p!=='0'&&p===p.toUpperCase()&&ready&&!busy&&!failed&&!pending&&state.status===0&&state.side===1}
// Custom pointer drag: move only the piece artwork, not a native browser drag preview.
board.addEventListener('dragstart',e=>e.preventDefault());
board.addEventListener('pointerdown',()=>{suppressClick=false},true);
board.addEventListener('pointermove',moveDrag);
board.addEventListener('pointerup',e=>finishDrag(e,false));
board.addEventListener('pointercancel',e=>finishDrag(e,true));
board.addEventListener('lostpointercapture',e=>{if(drag&&drag.id===e.pointerId)finishDrag(e,true)});
function beginDrag(e,i,b){
 if(!e.isPrimary||e.button!==0||drag||!canSelect(i))return;
 drag={id:e.pointerId,source:i,button:b,x:e.clientX,y:e.clientY,active:false,ghost:null,previous:selected};
 b.setPointerCapture(e.pointerId);
}
function moveDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.active){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
   drag.active=true;selected=coord(drag.source);render();
   const img=drag.button.firstElementChild,rect=img.getBoundingClientRect();
   drag.ghost=document.createElement('img');drag.ghost.className='chess-drag-piece';drag.ghost.src=img.src;drag.ghost.alt='';drag.ghost.draggable=false;
   drag.ghost.style.width=rect.width+'px';drag.ghost.style.height=rect.height+'px';
   drag.button.classList.add('drag-source');document.body.append(drag.ghost);
 }
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
}
function finishDrag(e,cancel){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;
 if(d.button.hasPointerCapture(d.id))d.button.releasePointerCapture(d.id);
 if(!d.active)return;
 suppressClick=true;
 d.ghost?.remove();d.button.classList.remove('drag-source');
 const dest=cancel?null:document.elementFromPoint(e.clientX,e.clientY)?.closest('#playBoard button');
 if(dest&&state?.moves.some(m=>m.slice(0,4)===coord(d.source)+dest.dataset.square)){
   const to=squares.find(([,b])=>b===dest)?.[0];
   if(to!==undefined){click(to);return}
 }
 // Illegal drops and canceled gestures restore the piece without changing the game.
 selected=cancel?d.previous:coord(d.source);render();
}
// Search score is from the AI root (Black), not from the side in the returned snapshot.
function renderEvaluation(){
 const label=$('playScore'),favor=$('playFavor'),bar=$('playEvalWhite'),track=$('playEvalTrack'),note=$('playEvalNote');
 let value=null,text='—',message="Awaiting the engine's first move.";
 if(state?.status){value=state.status===1?1000000:state.status===2?-1000000:0;text=state.status===1?'White wins':state.status===2?'Black wins':'Draw';message='Game finished.'}
 else if(state?.depth>0){value=-state.score;
   if(Math.abs(value)>=999900){text=(value>0?'White':'Black')+' mate';message='Forced mate found in the last search.'}
   else{text=(value>0?'+':'')+(value/100).toFixed(2);message=value===0?'Balanced by this engine':(value>0?'White':'Black')+' favored by '+(Math.abs(value)/100).toFixed(2)+' pawn-equivalent units';}
 }
 label.textContent=text;favor.textContent=message;
 bar.style.width=(value===null?50:value>=999900?100:value<=-999900?0:50+45*Math.tanh(value/400))+'%';
 track.setAttribute('aria-label',value===null?'No search evaluation yet':text+' — '+message);
 note.textContent=busy&&state?.side===-1?'Engine searching. Showing the previous completed evaluation.':'Based on the last completed AI search, not a separate analysis or win probability.';
}
function render(){renderEvaluation();status.parentElement.dataset.state=failed?'error':busy?'loading':state?.status?'finished':state?.check?'check':'ready';let targets=state&&selected?state.moves.filter(m=>m.startsWith(selected)).map(m=>m.slice(2,4)):[],last=state?.history.at(-1)||'';
 for(const [i,b] of squares){let p=state?.board[i]||'0',sq=coord(i);b.className='analysis-square '+((Math.floor(i/8)+i%8)%2?'light':'dark')+(sq===selected?' chosen':'')+(targets.includes(sq)?' target':'')+((last.slice(0,2)===sq||last.slice(2,4)===sq)?' last-move':'');const piece=b.firstElementChild;piece.hidden=p==='0';if(p!=='0'){const src='../assets/chess-pieces/'+(p===p.toUpperCase()?'w_':'b_')+names[p.toUpperCase()]+'.png';if(piece.getAttribute('src')!==src)piece.src=src}else piece.removeAttribute('src');b.dataset.occupied=String(p!=='0');b.setAttribute('aria-label',sq+(p==='0'?' empty':(p===p.toUpperCase()?' white ':' black ')+names[p.toUpperCase()]));b.setAttribute('aria-pressed',String(sq===selected));b.disabled=!ready||busy||failed||!state||state.status!==0||state.side!==1||!!pending;b.draggable=false;b.dataset.movable=String(canSelect(i))}
 reset.disabled=!ready||busy;undo.disabled=!ready||busy||!state?.history.length;depth.disabled=busy;claim.hidden=!state?.claim||state.status!==0||state.side!==1;claim.disabled=busy||!!pending;
 if(state){$('playNodes').textContent=state.nodes?state.nodes.toLocaleString():'—';$('playCompleted').textContent=state.depth||'—';$('playLegal').textContent=state.moves.length;let ol=$('playHistory');ol.replaceChildren();for(let i=0;i<state.history.length;i+=2){let li=document.createElement('li');for(const m of state.history.slice(i,i+2)){let span=document.createElement('span');span.textContent=m;li.append(span)}ol.append(li)}$('moveCount').textContent=state.history.length+' plies';$('emptyHistory').hidden=state.history.length>0;if(state.history.length)ol.scrollTop=ol.scrollHeight}
}
function send(op,arg){if(!worker)return;busy=true;pending='';promotion.hidden=true;promotion.replaceChildren();selected='';status.textContent=op==='ai'?'Original C++ engine searching…':'Updating position…';render();worker.postMessage({id:++serial,op,arg})}
function click(i){if(busy||pending||!state||state.status||state.side!==1)return;let p=state.board[i],sq=coord(i);if(p!=='0'&&p===p.toUpperCase()){selected=selected===sq?'':sq;render();return;}let options=state.moves.filter(m=>m.slice(0,4)===selected+sq);if(options.length===1)send('play',options[0]);else if(options.length>1){pending=sq;promotion.hidden=false;for(const m of options){let b=document.createElement('button');b.type='button';b.className='smallbtn';b.textContent=names[m[4].toUpperCase()];b.onclick=()=>send('play',m);promotion.append(b)}let b=document.createElement('button');b.textContent='Cancel';b.type='button';b.className='smallbtn';b.onclick=()=>{pending='';promotion.hidden=true;promotion.replaceChildren();render()};promotion.append(b);render()}}
function fail(message){ready=false;busy=false;failed=true;status.textContent=message;render();$('retryChess').hidden=false}
function startWorker(){if(worker)worker.terminate();ready=false;busy=true;failed=false;state=null;selected='';$('retryChess').hidden=true;status.textContent='Loading original C++ engine…';render();try{worker=new Worker('../assets/chess-play-worker.js?v='+encodeURIComponent(build))}catch(e){fail('Cannot start the chess engine: '+e.message);return}const current=worker;setTimeout(()=>{if(worker===current&&!ready&&!failed){current.terminate();fail('Engine loading timed out. Retry or refresh the page.')}},20000);
worker.onmessage=e=>{let x=e.data;if(x.type==='ready'){ready=true;send('reset');return}if(x.id!==undefined&&x.id!==serial)return;if(x.type==='error'){fail(x.message);return}if(x.type!=='state')return;state=x.state;busy=false;failed=false;if(state.status){status.textContent=endings[state.status];render();return}if(state.side===-1){send('ai',Number(depth.value));return}status.textContent='White to move'+(state.check?' · Check':'');render()};
worker.onerror=e=>fail('Chess engine could not load. Retry or refresh the page.');}
reset.onclick=()=>send('reset');undo.onclick=()=>send('undo');claim.onclick=()=>send('claim');$('retryChess').onclick=startWorker;startWorker()})();
