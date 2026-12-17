(()=>{
'use strict';
const W=24,H=14,$=id=>document.getElementById(id),grid=$('regionGrid'),layer=$('regionLayer'),tile=$('regionTile'),status=$('regionStatus'),trace=$('regionTrace');
const layers=['Background','Terrain','Objects'],colors=['#C66A50','#648D65','#547FC0'];let world,edits,seq,boxSeq,boxes,activeId,anchor,preview,focus,mode,cells=[],traces={};
const idx=(x,y)=>y*W+x,bounds=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1});
const contains=(b,x,y)=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
const active=()=>boxes.find(b=>b.id===activeId),desc=b=>'('+b.x+', '+b.y+') · '+b.w+' × '+b.h;
const overlap=(e,b)=>e.diffs.some(d=>contains(b,d.x,d.y));
function createBox(b){const box={id:++boxSeq,b:{...b},chat:[{role:'assistant',text:'This is Region '+boxSeq+'. Describe what you want to change here, or ask what is already in it.'}]};boxes.push(box);activeId=box.id;return box}
function setup(){
 world=Array.from({length:3},()=>Array(W*H).fill('empty'));
 const put=(l,x,y,v)=>world[l][idx(x,y)]=v;
 for(let x=0;x<W;x++){if(x===7||x===8||x===17)continue;const y=x<4||x>20?10:11;put(1,x,y,'grass');for(let j=y+1;j<H;j++)put(1,x,j,'stone')}
 for(let x=2;x<6;x++)put(1,x,7,'half');
 for(let x=10;x<14;x++)put(1,x,8,'half');
 for(let x=18;x<22;x++)put(1,x,5,'half');
 for(const [x,y] of [[10,4],[12,5],[15,7],[20,3]])put(1,x,y,'question');
 for(const [x,y] of [[2,2],[3,2],[17,1],[18,1],[19,1]])put(0,x,y,'cloud');
 for(const [x,y] of [[4,6],[18,4],[19,4]])put(2,x,y,'coin');
 put(2,5,6,'fruit');put(2,14,10,'fruit');put(2,3,9,'slime');put(2,20,10,'slime');put(2,22,9,'ultra');
 edits=[];seq=boxSeq=0;boxes=[];activeId=null;anchor=preview=focus=null;mode='select';traces={};layer.value='1';createBox({x:8,y:2,w:6,h:5});status.textContent='Try asking what is in this box, or add three coins.';render()
}
function showTrace(lines){trace.replaceChildren();for(const text of lines){const li=document.createElement('li');li.textContent=text;trace.append(li)}}
function change(actor,l,b,changes,note,selectionId=null){
 const diffs=changes.filter(d=>d.before!==d.after);if(!diffs.length)return 0;
 if(diffs.some(d=>!contains(b,d.x,d.y)||d.x<0||d.x>=W||d.y<0||d.y>=H))throw Error('Edit outside allowed bounds');
 for(const d of diffs)world[l][idx(d.x,d.y)]=d.after;
 edits.push({id:++seq,actor,layer:l,b:{...b},diffs,note,selectionId});return diffs.length;
}
const tileLayer=v=>['coin','fruit','slime','ultra'].includes(v)?2:v==='cloud'?0:1;
function choose(x,y){focus={x,y};if(mode==='paint'){
 const v=tile.value,l=v==='empty'?Number(layer.value):tileLayer(v),b={x,y,w:1,h:1},box=active();const n=change('manual',l,b,[{x,y,before:world[l][idx(x,y)],after:v}],'Paint tile',box&&contains(box.b,x,y)?box.id:null);status.textContent=n?'Tile updated.':'Tile unchanged.';render();return}
 if(!anchor){anchor={x,y};preview=bounds(anchor,anchor);activeId=null}else{preview=bounds(anchor,{x,y});anchor=null}render()
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const b=document.createElement('button');b.type='button';b.dataset.x=x;b.dataset.y=y;b.className='region-cell';b.onclick=()=>choose(x,y);b.onpointerenter=()=>{if(mode==='select'&&anchor){preview=bounds(anchor,{x,y});renderGrid()}};grid.append(b);cells.push({x,y,b})}
function renderGrid(){const box=active();for(const {x,y,b} of cells){const stack=world.map(l=>l[idx(x,y)]);b.className='region-cell';b.classList.toggle('preview',!!contains(preview,x,y));b.classList.toggle('finalized',!!contains(box?.b,x,y));b.classList.toggle('box-left',!!box&&contains(box.b,x,y)&&x===box.b.x);b.classList.toggle('box-right',!!box&&contains(box.b,x,y)&&x===box.b.x+box.b.w-1);b.classList.toggle('box-top',!!box&&contains(box.b,x,y)&&y===box.b.y);b.classList.toggle('box-bottom',!!box&&contains(box.b,x,y)&&y===box.b.y+box.b.h-1);b.classList.toggle('saved-region',boxes.some(r=>r.id!==activeId&&contains(r.b,x,y)));b.classList.toggle('focused',focus?.x===x&&focus?.y===y);b.replaceChildren();stack.forEach((v,l)=>{if(v==='empty')return;const s=document.createElement('span');s.className='region-art '+v;s.dataset.layer=l;b.append(s)});if(box&&x===box.b.x&&y===box.b.y){const tag=document.createElement('span');tag.className='region-box-label';tag.textContent='Box '+box.id;b.append(tag)}b.setAttribute('aria-label','Column '+(x+1)+', row '+(y+1)+': '+stack.join(', '));b.setAttribute('aria-pressed',String(!!contains(preview||box?.b,x,y)))}}
function renderChat(){const box=active(),log=$('regionChatLog');log.replaceChildren();$('regionContext').textContent=box?'REGION '+box.id+' · '+desc(box.b):'No active region · finalize a selection first';
 const messages=box?.chat||[{role:'assistant',text:'Select two corners of the world and finalize a region. I will use that box as the context for our conversation.'}];
 for(const m of messages){const row=document.createElement('div'),label=document.createElement('span'),p=document.createElement('p');row.className='region-chat-message '+m.role;label.textContent=m.role==='user'?'Human':'Assistant · example';p.textContent=m.text;row.append(label,p);log.append(row)}log.scrollTop=log.scrollHeight;
 showTrace(box&&traces[box.id]||['Waiting for a command.']);
}
function render(){const box=active();renderGrid();renderChat();$('regionFinalize').disabled=!preview||!!anchor;$('regionUndo').disabled=!edits.length;$('regionSelect').classList.toggle('selected',mode==='select');$('regionPaint').classList.toggle('selected',mode==='paint');$('regionSelect').setAttribute('aria-pressed',String(mode==='select'));$('regionPaint').setAttribute('aria-pressed',String(mode==='paint'));$('regionSelection').textContent=box?'Region '+box.id+' · '+desc(box.b):preview?'Preview '+desc(preview)+(anchor?' · choose opposite corner':' · ready to finalize'):'Select two corners to create a region.';
 const tabs=$('regionTabs');tabs.replaceChildren();for(const r of boxes){const t=document.createElement('button');t.type='button';t.className='smallbtn'+(r.id===activeId?' selected':'');t.textContent='Region '+r.id;t.setAttribute('aria-pressed',String(r.id===activeId));t.onclick=()=>{activeId=r.id;anchor=preview=focus=null;mode='select';status.textContent='Switched to Region '+r.id+'.';render()};tabs.append(t)}
 $('regionCount').textContent=edits.length+' edits';const hist=$('regionHistory');hist.replaceChildren();for(const e of [...edits].reverse()){const li=document.createElement('li');li.textContent='#'+e.id+' · '+e.actor+' · '+(e.selectionId?'Region '+e.selectionId+' · ':'')+layers[e.layer]+' · '+e.diffs.length+' tiles · '+e.note;hist.append(li)}if(!edits.length){const li=document.createElement('li');li.textContent='No edits yet.';hist.append(li)}
 const out=$('regionDetails');out.replaceChildren();const b=box?.b||(focus?{...focus,w:1,h:1}:null);if(!b){out.textContent='Select a region or paint a tile.';return}
 const matching=edits.filter(e=>overlap(e,b));const summary=document.createElement('p');summary.textContent=desc(b)+' · '+matching.length+' matching transactions across layers';out.append(summary);
 for(const e of matching.slice(-8).reverse()){const details=document.createElement('details'),s=document.createElement('summary');s.textContent='#'+e.id+' · '+(e.selectionId?'Region '+e.selectionId:'Manual')+' · '+layers[e.layer]+' · '+e.note;details.append(s);for(const d of e.diffs.filter(d=>contains(b,d.x,d.y))){const row=document.createElement('div');row.className='region-diff';row.textContent='('+d.x+', '+d.y+') '+d.before+' → '+d.after;details.append(row)}out.append(details)}
}
function execute(raw){
 const command=raw.trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' '),box=active();if(!command)return;
 if(!box){status.textContent='Finalize a region first.';showTrace(['getActiveBoxInfo → no active box','No changes made.']);return}
 const b=box.b,steps=['getActiveBoxInfo → Region '+box.id+' '+desc(b)],candidates=l=>{let out=[];for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)out.push({x,y,before:world[l][idx(x,y)]});return out};
 box.chat.push({role:'user',text:raw.trim()});let reply='',n=0,match;
 const finish=()=>{box.chat.push({role:'assistant',text:reply});traces[box.id]=steps;status.textContent=reply;render()};
 if(/^(what (is|s) (in|inside) (this |the )?(region|box)|what'?s in (this |the )?(region|box)|whats in (this |the )?(region|box)|show (current tiles|region snapshot)|inspect current tiles)$/.test(command)){
  const counts={};for(let l=0;l<3;l++)for(const d of candidates(l))if(d.before!=='empty')counts[d.before]=(counts[d.before]||0)+1;
  steps.push('getRegionSnapshot → read all three live layers');reply=Object.keys(counts).length?'Currently in this region: '+Object.entries(counts).map(([k,v])=>v+' '+k+' tile'+(v===1?'':'s')).join(', ')+'.':'This region is currently empty.';finish();return}
 if(/^(what is the history of (this|the) (region|box)|what changed here|what (did you|have you) change|show region history|inspect edit history|what was placed here)$/.test(command)){
  const h=edits.filter(e=>overlap(e,b));steps.push('getRegionHistory → query world coordinates across selections');reply=h.length?h.map(e=>e.note+' by '+e.actor+(e.selectionId?' in Region '+e.selectionId:'')+' ('+e.diffs.filter(d=>contains(b,d.x,d.y)).length+' tiles here)').join('; ')+'.':'No recorded edits intersect this region.';finish();return}
 if(/^(what is|what'?s|whats) the size of (this|the) (box|region)$/.test(command)){steps.push('getActiveBoxInfo → dimensions');reply='This box is '+b.w+' × '+b.h+' tiles ('+(b.w*b.h)+' cells per layer).';finish();return}
 let l=Number(layer.value),changes=[],note='',tool='';
 if(/^(add|create|build|make|place) (a |one )?(stone )?platform(?: (?:here|in (?:the |this )?region))?$/.test(command)){l=1;const y=b.y+Math.floor(b.h/2);changes=candidates(l).filter(d=>d.y===y).map(d=>({...d,after:'half'}));note='Add platform';tool='placeGridofTiles → terrain row '+y}
 else if((match=command.match(/^(?:add|place|create) (one|two|three|four|five|six|[1-9]|1[0-6]) coins?(?: (?:here|(?:inside|in) (?:the |this )?(?:selection|region)))?$/))){l=2;const number={one:1,two:2,three:3,four:4,five:5,six:6},count=number[match[1]]||Number(match[1]);const free=candidates(l).filter(d=>d.before==='empty'&&world[1][idx(d.x,d.y)]==='empty');if(free.length<count){steps.push('validate placement → rejected');reply='There are not enough free tiles in this region. Nothing changed.';finish();return}changes=free.slice(0,count).map(d=>({...d,after:'coin'}));note='Add '+count+' coins';tool='placeSingleTile × '+count}
 else if((match=command.match(/^(?:add|place|create) (a|one|two|three|four|five|six|[1-9]|1[0-6]) (apples?|fruits?|slimes?|enemies|enemy|ultra slimes?)(?: (?:here|inside (?:this |the )?(?:box|region)))?$/))){l=2;const numbers={a:1,one:1,two:2,three:3,four:4,five:5,six:6},count=numbers[match[1]]||Number(match[1]),v=/apple|fruit/.test(match[2])?'fruit':/ultra/.test(match[2])?'ultra':'slime';const free=candidates(l).filter(d=>d.before==='empty'&&world[1][idx(d.x,d.y)]==='empty');if(free.length<count){steps.push('validate placement → rejected');reply='Not enough free tiles in this box. Nothing changed.';finish();return}changes=free.slice(0,count).map(d=>({...d,after:v}));note='Add '+count+' '+v;tool='placeSingleTile × '+count}
 else if((match=command.match(/^fill (?:all (?:the )?tiles|(?:the )?selection|(?:this |the )?box) with tile ([2-9])$/))){const v=({2:'coin',3:'fruit',4:'half',5:'stone',6:'grass',7:'question',8:'ultra',9:'slime'})[match[1]];l=tileLayer(v);changes=candidates(l).map(d=>({...d,after:v}));note='Fill tile '+match[1];tool='placeGridofTiles → '+layers[l]}
 else if((match=command.match(/^fill (?:the )?selection with (grass|stone|cloud|coin)$/))){l=match[1]==='coin'?2:match[1]==='cloud'?0:1;changes=candidates(l).map(d=>({...d,after:match[1]}));note='Fill '+match[1];tool='placeGridofTiles → '+layers[l]}
 else if(/^(clear selection tiles|clear (?:this |the )?region|remove (?:the )?coins)$/.test(command)){if(command.includes('coins'))l=2;changes=candidates(l).filter(d=>!command.includes('coins')||d.before==='coin').map(d=>({...d,after:'empty'}));note='Clear '+layers[l];tool='clearTile → '+layers[l]}
 else{steps.push('Example interpreter → unsupported');reply='This offline example supports adding platforms, coins, fruit and enemies; filling a selection with tile IDs 2–9; and asking about current tiles, box size or past edits. No changes made.';finish();return}
 steps.push('validate requested cells → inside Region '+box.id,tool);n=change('chat',l,b,changes,note,box.id);steps.push('record tile events → '+n+' changed tile(s)');reply=n?note+' complete: '+n+' tiles changed inside Region '+box.id+'. Nothing outside the box changed.':'Those tiles already match your request.';finish()
}
$('regionFinalize').onclick=()=>{if(preview&&!anchor){createBox(preview);preview=null;status.textContent='Region '+activeId+' is ready for chat.';render()}};
$('regionClear').onclick=()=>{anchor=preview=focus=null;activeId=null;render()};
$('regionSelect').onclick=()=>{mode='select';activeId=null;anchor=preview=focus=null;render()};$('regionPaint').onclick=()=>{mode='paint';anchor=preview=null;render()};
layer.onchange=render;$('regionUndo').onclick=()=>{const e=edits.pop();if(!e)return;for(const d of e.diffs)world[e.layer][idx(d.x,d.y)]=d.before;status.textContent='Undid transaction #'+e.id+'.';render()};
$('regionReset').onclick=setup;$('regionForm').onsubmit=e=>{e.preventDefault();const input=$('regionCommand');const value=input.value;execute(value);if(active())input.value=''};for(const b of document.querySelectorAll('[data-command]'))b.onclick=()=>{$('regionCommand').value=b.dataset.command;$('regionCommand').focus()};setup();
// The exact sheet is linked to the public research repository for review, not copied into this portfolio.
const spriteURL='https://raw.githubusercontent.com/nameA42/Pewter-The-Platformer/83e2239b8d7555639ef1e29912b91cefdd88556c/public/phaserAssets/pewterPlatformerTilesetExtended.png';
const sprite=new Image(),assetNote=$('regionAssetStatus');
sprite.onload=()=>{document.documentElement.style.setProperty('--pewter-sheet','url("'+spriteURL+'")');document.documentElement.classList.add('pewter-sprites');assetNote.firstChild.textContent='Original Pewter sprite sheet · source-linked development preview. '};
sprite.onerror=()=>{assetNote.firstChild.textContent='Original sprite source unavailable; using built-in illustrative artwork. '};
sprite.src=spriteURL;
})();