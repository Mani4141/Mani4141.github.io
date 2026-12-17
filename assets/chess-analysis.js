(()=>{const board=document.querySelector('#chessBoard'),position=document.querySelector('#chessPosition'),depth=document.querySelector('#chessDepth'),button=document.querySelector('#analyzeChess'),status=document.querySelector('#chessStatus');if(!board)return;
const initial='RNBQKBNRPPPPPPPP'+'0'.repeat(32)+'pppppppprnbqkbnr';
const after=initial.split('');for(const [from,to] of [[12,28],[52,36],[6,21],[57,42]]){after[to]=after[from];after[from]='0'}
const positions={start:initial,opening:after.join('')},glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟','0':''};
let ready=false,busy=false,serial=0;
function coord(i){return 'abcdefgh'[i%8]+(Math.floor(i/8)+1)}
function render(move=-1){let s=positions[position.value];board.replaceChildren();for(let rank=7;rank>=0;rank--)for(let file=0;file<8;file++){let i=rank*8+file,el=document.createElement('span');el.className='analysis-square '+((rank+file)%2?'light':'dark')+(move>=0&&(i===Math.floor(move/64)||i===move%64)?' chosen':'');el.textContent=glyph[s[i]];el.title=coord(i)+' '+s[i];board.append(el)}}
function clear(){for(const id of ['chessCandidate','chessNodes','chessScore','chessMoves'])document.querySelector('#'+id).textContent='—';render()}
const worker=new Worker('../assets/chess-worker.js');
function state(){button.disabled=!ready||busy;position.disabled=busy;depth.disabled=busy}
worker.onmessage=e=>{const x=e.data;if(x.type==='ready'){ready=true;status.textContent='Original C++ engine ready.';state();return}if(x.type==='error'){busy=false;status.textContent=x.message;state();return}if(x.id!==serial)return;busy=false;render(x.move);document.querySelector('#chessCandidate').textContent=x.move<0?'None':coord(Math.floor(x.move/64))+'–'+coord(x.move%64);document.querySelector('#chessNodes').textContent=x.nodes.toLocaleString();document.querySelector('#chessScore').textContent=x.score;document.querySelector('#chessMoves').textContent=x.count;status.textContent='Search complete. Candidate is pseudo-legal, not validated for check.';state()};
worker.onerror=()=>{ready=false;busy=false;status.textContent='Engine unavailable. Build native assets and serve over HTTP.';state()};
button.onclick=()=>{if(!ready||busy)return;busy=true;clear();status.textContent='Searching original C++ engine…';state();worker.postMessage({id:++serial,board:positions[position.value],depth:Number(depth.value)})};
position.onchange=clear;depth.onchange=clear;render();state()})();
