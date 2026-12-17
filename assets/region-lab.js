(()=>{
'use strict';
const W=16,H=10,$=id=>document.getElementById(id),grid=$('regionGrid'),layer=$('regionLayer'),tile=$('regionTile'),status=$('regionStatus'),trace=$('regionTrace');
const types=['empty','grass','stone','coin','cloud'],layers=['Background','Terrain','Objects'];let world,edits,seq,anchor=null,preview=null,region=null,focus=null,mode='select',cells=[];
const idx=(x,y)=>y*W+x,bounds=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1});
const contains=(b,x,y)=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
const active=()=>Number(layer.value);
function setup(){world=Array.from({length:3},()=>Array(W*H).fill('empty'));for(let x=0;x<W;x++)world[1][idx(x,9)]='grass';for(let x=2;x<6;x++)world[1][idx(x,6)]='grass';for(let x=10;x<14;x++)world[1][idx(x,4)]='stone';for(const [x,y] of [[3,1],[4,1],[11,2],[12,2]])world[0][idx(x,y)]='cloud';world[2][idx(4,5)]='coin';edits=[];seq=0;anchor=preview=region=focus=null;mode='select';status.textContent='Choose and finalize a region first.';showTrace(['Waiting for a command.']);render()}
function showTrace(lines){trace.replaceChildren();for(const text of lines){const li=document.createElement('li');li.textContent=text;trace.append(li)}}
function change(actor,l,b,changes,note){
 const diffs=changes.filter(d=>d.before!==d.after);if(!diffs.length)return 0;
 for(const d of diffs)world[l][idx(d.x,d.y)]=d.after;
 edits.push({id:++seq,actor,layer:l,b:{...b},diffs,note});return diffs.length;
}
function choose(x,y){focus={x,y};if(mode==='paint'){
 const l=active(),v=tile.value,b={x,y,w:1,h:1};const n=change('manual',l,b,[{x,y,before:world[l][idx(x,y)],after:v}],'Paint tile');status.textContent=n?'Tile updated.':'Tile unchanged.';showTrace(['paint_tile('+x+', '+y+')','record_edit_history: '+n+' changed tile(s)']);render();return}
 if(!anchor){anchor={x,y};preview=bounds(anchor,anchor);region=null}else{preview=bounds(anchor,{x,y});anchor=null}render()
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const b=document.createElement('button');b.type='button';b.dataset.x=x;b.dataset.y=y;b.className='region-cell';b.onclick=()=>choose(x,y);b.onpointerenter=()=>{if(mode==='select'&&anchor){preview=bounds(anchor,{x,y});renderGrid()}};grid.append(b);cells.push({x,y,b})}
function renderGrid(){for(const {x,y,b} of cells){const stack=world.map(l=>l[idx(x,y)]),current=stack[active()];b.className='region-cell';b.classList.toggle('preview',!!contains(preview,x,y));b.classList.toggle('finalized',!!contains(region?.b,x,y)&&region.layer===active());b.classList.toggle('focused',focus?.x===x&&focus?.y===y);b.replaceChildren();stack.forEach((v,l)=>{if(v==='empty')return;const s=document.createElement('span');s.className='region-art '+v+(l!==active()?' other-layer':'');s.dataset.layer=l;b.append(s)});b.setAttribute('aria-label','Column '+(x+1)+', row '+(y+1)+', '+layers[active()]+': '+current);b.setAttribute('aria-pressed',String(!!contains(preview||region?.b,x,y)))}}
const desc=b=>'('+b.x+', '+b.y+') · '+b.w+' × '+b.h;
function render(){renderGrid();$('regionFinalize').disabled=!preview||!!anchor;$('regionUndo').disabled=!edits.length;$('regionSelect').classList.toggle('selected',mode==='select');$('regionPaint').classList.toggle('selected',mode==='paint');$('regionSelect').setAttribute('aria-pressed',String(mode==='select'));$('regionPaint').setAttribute('aria-pressed',String(mode==='paint'));$('regionSelection').textContent=region?'Finalized '+layers[region.layer]+' region '+desc(region.b):preview?'Preview '+desc(preview)+(anchor?' · choose opposite corner':' · ready to finalize'):'Select the first and second corners of a region.';
 $('regionCount').textContent=edits.length+' edits';const hist=$('regionHistory');hist.replaceChildren();for(const e of [...edits].reverse()){const li=document.createElement('li');li.textContent='#'+e.id+' · '+e.actor+' · '+layers[e.layer]+' · '+e.diffs.length+' tiles · '+e.note;hist.append(li)}if(!edits.length){const li=document.createElement('li');li.textContent='No edits yet.';hist.append(li)}
 const out=$('regionDetails');out.replaceChildren();const b=region?.b||(focus?{...focus,w:1,h:1}:null);if(!b){out.textContent='Select a region or paint a tile.';return}
 const l=active(),matching=edits.filter(e=>e.layer===l&&e.diffs.some(d=>contains(b,d.x,d.y)));const summary=document.createElement('p');summary.textContent=layers[l]+' '+desc(b)+' · '+matching.length+' matching transactions';out.append(summary);
 for(const e of matching.slice(-8).reverse()){const details=document.createElement('details'),s=document.createElement('summary');s.textContent='#'+e.id+' · '+e.actor+' · '+e.note;details.append(s);for(const d of e.diffs.filter(d=>contains(b,d.x,d.y))){const row=document.createElement('div');row.className='region-diff';row.textContent='('+d.x+', '+d.y+') '+d.before+' → '+d.after;details.append(row)}out.append(details)}
}
function execute(raw){
 const command=raw.trim().toLowerCase().replace(/[.!]$/,'').replace(/\s+/g,' '),r=region;
 if(!r||r.layer!==active()){status.textContent='Finalize a region on this layer first.';showTrace(['get_current_selection → none','No changes made.']);return}
 const b=r.b,l=r.layer,candidates=[];for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)candidates.push({x,y,before:world[l][idx(x,y)]});
 const steps=['get_current_selection → '+desc(b),'validate_region → '+layers[l]];
 let changes=[],note='',match=command.match(/^fill (?:the )?selection with (grass|stone|cloud|coin)$/);
 if(match){changes=candidates.map(d=>({...d,after:match[1]}));note='Fill '+match[1];steps.push('fill_selection(tile='+match[1]+')')}
 else if((match=command.match(/^add ([1-9]|1[0-6]) coins?(?: (?:inside|in) (?:the )?selection)?$/))){const n=Number(match[1]),free=candidates.filter(d=>d.before==='empty');if(l!==2||free.length<n){status.textContent=l!==2?'Choose the Objects layer and finalize a region for coins.':'Not enough empty tiles for that command.';showTrace([...steps,'validate placement → rejected','No changes made.']);return}changes=free.slice(0,n).map(d=>({...d,after:'coin'}));note='Add '+n+' coins';steps.push('place_coins(count='+n+')')}
 else if(command==='clear selection tiles'){changes=candidates.map(d=>({...d,after:'empty'}));note='Clear region tiles';steps.push('fill_selection(tile=empty)')}
 else if(command==='show region history'){showTrace([...steps,'get_region_history → '+edits.filter(e=>e.layer===l&&e.diffs.some(d=>contains(b,d.x,d.y))).length+' matching transaction(s)']);status.textContent='Inspect matching transactions below.';render();return}
 else{status.textContent='Unsupported instruction. Try one of the example commands.';showTrace([...steps,'parse_command → unsupported','No changes made.']);return}
 const n=change('command',l,b,changes,note);showTrace([...steps,'record_edit_history → '+n+' changed tile(s)']);status.textContent=n?n+' tiles updated in the selected region.':'No tiles needed changing.';render()
}
$('regionFinalize').onclick=()=>{if(preview&&!anchor){region={b:{...preview},layer:active()};preview=null;render()}};
$('regionClear').onclick=()=>{anchor=preview=region=focus=null;render()};
$('regionSelect').onclick=()=>{mode='select';render()};$('regionPaint').onclick=()=>{mode='paint';anchor=preview=region=null;render()};
layer.onchange=()=>{anchor=preview=region=focus=null;render()};
$('regionUndo').onclick=()=>{const e=edits.pop();if(!e)return;for(const d of e.diffs)world[e.layer][idx(d.x,d.y)]=d.before;status.textContent='Undid transaction #'+e.id+'.';showTrace(['undo_transaction('+e.id+')','Restored '+e.diffs.length+' tile(s).']);render()};
$('regionReset').onclick=setup;$('regionForm').onsubmit=e=>{e.preventDefault();execute($('regionCommand').value)};for(const b of document.querySelectorAll('[data-command]'))b.onclick=()=>{$('regionCommand').value=b.dataset.command;$('regionCommand').focus()};setup();
})();