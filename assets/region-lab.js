(()=>{
'use strict';
// Guided reconstruction of the December recording. The data is rebuilt on every
// step, so visitors can skip or repeat steps without corrupting the example.
const W=28,H=16,$=id=>document.getElementById(id),grid=$('regionGrid');
const small={x:11,y:5,w:9,h:6},large={x:7,y:2,w:16,h:11};
const seed=Array.from({length:5},(_,i)=>[11+i,10]);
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
 function record(l,x,y,v,source){
  if(!contains(small,x,y)||world[l][idx(x,y)]!=='empty')throw Error('Invalid example placement');
  if(l===2&&(world[1][idx(x,y)]!=='empty'||y+1>=H||!['half','grass','stone'].includes(world[1][idx(x,y+1)])))throw Error('Unsupported object placement');
  put(l,x,y,v);events.push({layer:l,x,y,before:'empty',after:v,source,box:1});
 }
 for(const [x,y] of seed)record(1,x,y,'half','manual');
 if(filled){
  for(let x=15;x<=19;x++)record(1,x,7,'half','chat');
  for(const x of [11,12,13])record(2,x,9,'coin','chat');
  record(2,14,9,'fruit','chat');record(2,16,6,'fruit','chat');
  record(2,15,9,'slime','chat');record(2,19,6,'ultra','chat');
 }
 return {world,events};
}
function snapshot(world,b){
 const s={terrain:0,coins:0,apples:0,enemies:0,cells:b.w*b.h};
 for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++){
  if(world[1][idx(x,y)]!=='empty')s.terrain++;
  const v=world[2][idx(x,y)];
  if(v==='coin')s.coins++;if(v==='fruit')s.apples++;if(v==='slime'||v==='ultra')s.enemies++;
 }
 return s;
}
const summary=s=>s.terrain+' platform tiles, '+s.coins+' coins, '+s.apples+' apples, '+s.enemies+' enemies';
const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=document.createElement('span');c.className='region-cell';c.dataset.x=x;c.dataset.y=y;c.setAttribute('aria-hidden','true');grid.append(c);cells.push({x,y,c})}
function outline(b,label,kind){
 const el=document.createElement('div');el.className='pewter-outline '+kind;el.style.left=b.x/W*100+'%';el.style.top=b.y/H*100+'%';el.style.width=b.w/W*100+'%';el.style.height=b.h/H*100+'%';const tag=document.createElement('span');tag.textContent=label;el.append(tag);grid.append(el);
}
function render(){
 const {world,events}=makeWorld(step>0),box=step<2?small:large,id=step<2?1:2,s=snapshot(world,box),history=events.filter(e=>contains(box,e.x,e.y)),added=history.filter(e=>e.source==='chat').length,manual=history.length-added;
 for(const {x,y,c} of cells){c.replaceChildren();world.forEach((l,i)=>{const v=l[idx(x,y)];if(v==='empty')return;const a=document.createElement('span');a.className='region-art '+v;a.dataset.layer=i;c.append(a)})}
 grid.querySelectorAll('.pewter-outline').forEach(e=>e.remove());if(id===2)outline(small,'Box 1','previous');outline(box,'Box '+id,'active');
 grid.setAttribute('aria-label','Box '+id+', '+box.w+' by '+box.h+' cells, '+summary(s)+' inside');
 $('regionSelection').textContent='Box '+id+' · '+box.w+' × '+box.h;
 $('regionContext').textContent='BOX '+id;$('regionTileCount').textContent=summary(s);$('regionPreviousKey').hidden=id===1;
 const scenes=[
  {prompt:'What is in this box?',answer:'There is a grass platform made of '+s.terrain+' tiles. No coins, apples or enemies are inside the selected area yet.',title:'A question with spatial context.',text:'The active box supplies the world-coordinate bounds. A snapshot reads the terrain and object layers together, rather than relying on earlier chat messages.',trace:['getActiveBoxInfo → Box 1, '+desc(box),'getRegionSnapshot → '+summary(s)]},
  {prompt:'Add a higher platform, three coins, two apples and two enemies.',answer:'Done. The selected area now has two platforms, '+s.coins+' coins, '+s.apples+' apples and '+s.enemies+' slime enemies. All objects are positioned above a supporting platform.',title:'One instruction, several bounded edits.',text:'The original research explored converting natural-language requests into multiple editor tool calls. This guided example adds a second platform, then places collectibles and enemies in supported cells. All '+added+' new tile events stay inside Box 1.',trace:['getActiveBoxInfo → Box 1','placeGridofTiles → 5 platform tiles','placeSingleTile → 3 coins, 2 apples, 2 enemies','record tile events → '+added+' changes']},
  {prompt:'What is in this box?',answer:'This larger selection spans '+box.w+' × '+box.h+' cells. I can see '+summary(s)+' from the earlier edit.',title:'A new selection, the same world.',text:'The larger box overlaps the original one. Its conversation starts with fresh context, but its snapshot reads the same live tilemap across layers. Earlier edits are visible without copying the previous conversation.',trace:['getActiveBoxInfo → Box 2, '+desc(box),'getRegionSnapshot → '+summary(s)]},
  {prompt:'What is the history of this region?',answer:'I found '+history.length+' tile events: '+manual+' manual platform placements and '+added+' chat-driven changes (5 platform tiles, 3 coins, 2 apples and 2 enemies). All came from Box 1.',title:'History follows coordinates, not chat sessions.',text:'The history query intersects world-coordinate event records with the new box. It retrieves the original source, layer and tile changes even though Box 2 has a separate conversation. These counts are calculated from the example data.',trace:['getActiveBoxInfo → Box 2','getRegionHistory → intersect world coordinates',manual+' manual + '+added+' chat events = '+history.length+' events']}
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