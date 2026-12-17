(()=>{
'use strict';
// Guided reconstruction of the December recording. The data is rebuilt on every
// step, so visitors can skip or repeat steps without corrupting the example.
const W=28,H=16,$=id=>document.getElementById(id),grid=$('regionGrid');
const small={x:11,y:5,w:9,h:6},large={x:7,y:2,w:16,h:11};
const seed=[[13,6],[15,6],[17,6],[15,8]];
const contains=(b,x,y)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
const idx=(x,y)=>y*W+x,desc=b=>'('+b.x+', '+b.y+') – ('+(b.x+b.w-1)+', '+(b.y+b.h-1)+')';
let step=0;
function makeWorld(filled){
 const world=Array.from({length:3},()=>Array(W*H).fill('empty')),put=(l,x,y,v)=>world[l][idx(x,y)]=v;
 for(let x=0;x<W;x++){put(1,x,14,'grass');put(1,x,15,'stone')}
 for(let x=1;x<6;x++)put(1,x,10,'half');
 for(let x=23;x<27;x++)put(1,x,7,'half');
 for(const [x,y] of [[1,9],[2,9],[3,9],[24,6],[25,6]])put(2,x,y,'coin');
 put(2,5,9,'fruit');put(2,26,6,'fruit');put(2,4,13,'slime');put(2,24,13,'ultra');
 for(const [x,y] of [[2,2],[3,2],[24,2],[25,2]])put(0,x,y,'cloud');
 const events=[];
 for(const [x,y] of seed){put(1,x,y,'question');events.push({x,y,before:'empty',after:'terrain block',source:'manual',box:1})}
 if(filled)for(let y=small.y;y<small.y+small.h;y++)for(let x=small.x;x<small.x+small.w;x++)if(world[1][idx(x,y)]==='empty'){
  put(1,x,y,'question');events.push({x,y,before:'empty',after:'terrain block',source:'chat fill',box:1});
 }
 return {world,events};
}
function snapshot(world,b){
 let terrain=0,objects=0;for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){if(world[1][idx(x,y)]!=='empty')terrain++;if(world[2][idx(x,y)]!=='empty')objects++}
 return {terrain,objects,cells:b.w*b.h};
}
const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=document.createElement('span');c.className='region-cell';c.dataset.x=x;c.dataset.y=y;c.setAttribute('aria-hidden','true');grid.append(c);cells.push({x,y,c})}
function outline(b,label,kind){
 const el=document.createElement('div');el.className='pewter-outline '+kind;el.style.left=b.x/W*100+'%';el.style.top=b.y/H*100+'%';el.style.width=b.w/W*100+'%';el.style.height=b.h/H*100+'%';const tag=document.createElement('span');tag.textContent=label;el.append(tag);grid.append(el);
}
function render(){
 const {world,events}=makeWorld(step>0),box=step<2?small:large,id=step<2?1:2,s=snapshot(world,box),history=events.filter(e=>contains(box,e.x,e.y)),fill=history.filter(e=>e.source==='chat fill').length,manual=history.length-fill;
 for(const {x,y,c} of cells){c.replaceChildren();world.forEach((l,i)=>{const v=l[idx(x,y)];if(v==='empty')return;const a=document.createElement('span');a.className='region-art '+v;a.dataset.layer=i;c.append(a)})}
 grid.querySelectorAll('.pewter-outline').forEach(e=>e.remove());if(id===2)outline(small,'Box 1','previous');outline(box,'Box '+id,'active');
 grid.setAttribute('aria-label','Box '+id+', '+box.w+' by '+box.h+' cells, '+s.terrain+' terrain blocks, '+s.objects+' collectibles or enemies inside');
 $('regionSelection').textContent='Box '+id+' · '+box.w+' × '+box.h;
 $('regionContext').textContent='BOX '+id;$('regionTileCount').textContent=s.terrain+' terrain blocks inside';$('regionPreviousKey').hidden=id===1;
 const scenes=[
  {prompt:'What is in this box?',answer:'The selected box contains '+s.terrain+' terrain blocks on the ground layer. The collectibles layer is empty.',title:'A question with spatial context.',text:'The assistant does not need the user to type coordinates. The selected box supplies its bounds and identity. A snapshot queries the actual tiles within those bounds, rather than guessing from conversation history.',trace:['getActiveBoxInfo → Box 1, '+desc(box),'getRegionSnapshot → '+s.terrain+' terrain blocks, '+s.objects+' collectibles']},
  {prompt:'Fill all the tiles in this box.',answer:'The '+box.w+' × '+box.h+' box now contains '+s.terrain+' terrain blocks. '+fill+' previously empty cells changed; the original '+manual+' blocks stayed in place.',title:'An instruction becomes a bounded edit.',text:'The model selects an editing tool and supplies region-relative arguments. Here the fill changes only the 50 empty cells inside the selected 54-cell rectangle. Each changed tile is recorded as an event.',trace:['getActiveBoxInfo → Box 1','placeGridofTiles → '+s.cells+' target cells','record tile events → '+fill+' changes']},
  {prompt:'What is in this box?',answer:'The new box spans '+box.w+' × '+box.h+' cells. It contains '+s.terrain+' terrain blocks from the earlier edit, even though this is a separate conversation.',title:'A new selection, the same world.',text:'The larger box overlaps the original one. Its conversation starts with fresh context, but its snapshot reads the same live tilemap. It can see existing blocks without being given the earlier chat.',trace:['getActiveBoxInfo → Box 2, '+desc(box),'getRegionSnapshot → '+s.terrain+' existing terrain blocks']},
  {prompt:'What is the history of this region?',answer:'I found '+history.length+' tile changes inside this box: '+manual+' manual placements and '+fill+' fill changes, all originally made in Box 1.',title:'History follows coordinates, not chat sessions.',text:'A history query intersects recorded world coordinates with the current box. It can recover edits from another region, even when the current conversation never requested those changes. The numbers in this example come from its own event records.',trace:['getActiveBoxInfo → Box 2','getRegionHistory → intersect world coordinates',''+manual+' manual + '+fill+' fill events = '+history.length+' events']}
 ];
 const scene=scenes[step];$('regionPrompt').textContent=scene.prompt;const log=$('regionChatLog');log.replaceChildren();
 for(const [role,text] of [['user',scene.prompt],['assistant',scene.answer]]){const row=document.createElement('div'),label=document.createElement('span'),p=document.createElement('p');row.className='region-chat-message '+role;label.textContent=role==='user'?'Human':'Assistant · example';p.textContent=text;row.append(label,p);log.append(row)}
 $('regionLessonKicker').textContent='STEP '+(step+1)+' OF 4';$('regionLessonTitle').textContent=scene.title;$('regionLessonText').textContent=scene.text;
 const trace=$('regionTrace');trace.replaceChildren();for(const text of scene.trace){const li=document.createElement('li');li.textContent=text;trace.append(li)}
 for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(Number(b.dataset.step)===step));
 $('regionNext').textContent=step===3?'Replay from start ↻':'Next step ↗';
}
function go(n){step=n;render()}
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>go(Number(b.dataset.step));
 $('regionNext').onclick=()=>go((step+1)%4);$('regionReset').onclick=()=>go(0);render();
 const sprite=new Image(),note=$('regionAssetStatus'),url='../assets/pewter/tileset.png?v=030cb51';
 sprite.onload=()=>{document.documentElement.style.setProperty('--pewter-sheet','url("'+url+'")');document.documentElement.classList.add('pewter-sprites')};
 sprite.onerror=()=>{note.firstChild.textContent='Original sprites unavailable; illustrative fallback shown. '};sprite.src=url;
})();