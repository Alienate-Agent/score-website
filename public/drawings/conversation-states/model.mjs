export const VERSION='visual-synth/4.0-long-conversation';
export const TAU=Math.PI*2, STEPS=420;
export const colors=['#a6d8cd','#d4ba7c','#9bbce2','#dd9eac','#bda8e0','#e1d6ae'];
export const paperColors=['#28695b','#8e6820','#3869a3','#a74860','#7553a8','#807024'];
export const modules=[
 {id:'order',name:'Word order',short:'Position → separation + phase',description:'A word’s ordinal position in its frozen passage sets its place across the bundle and its oscillation phase. Bypass gives all words the middle position.'},
 {id:'length',name:'Word length',short:'Graphemes → displacement',description:'Word length sets oscillation amplitude through L / (L + 8). It measures textual extent, not importance. Bypass removes this displacement.'},
 {id:'envelope',name:'Passage envelope',short:'Boundaries → gather / release',description:'A fixed sin² envelope makes displacement emerge from, and return to, a shared course. Bypass holds the envelope at full strength. It uses passage boundaries, not elapsed speaking time.'},
 {id:'chronology',name:'Elapsed time',short:'Source dates → gradual drift',description:'Each passage drifts from the first source by 110 × days / (days + 30) drawing units, along the local normal. Source time is fixed; long gaps do not create filler lines. Bypass removes the drift.'},
 {id:'objections',name:'Objection field',short:'Two targets → local deformation',description:'Tidemark’s October 30 objection acts on the two v4 clauses it identifies. Strength comes from its selected word count. A displaces the targets; B uses the challenging strands as a directed force. Bypass removes both effects.'},
 {id:'routing',name:'Connected passages',short:'Reviewed links → inherited launch',description:'Each new passage launches from the equally weighted mean of its reviewed earlier targets, inheriting their mean direction. A passage can have several connections. Some are direct replies; others are labeled curatorial continuities. Bypass launches passages independently.'},
 {id:'conditions',name:'Superseded clauses',short:'Explicit revision → stopped old routes',description:'Only in the final state, the two superseded v4 clauses end at 72% of their path and the accepted objection’s force fades after that point. The 72% is a fixed visual convention, not a measured completion rate. Bypass lets the old clauses continue. Acceptance of the correction is not adoption of the rule.'}
];
export const defaults=()=>Object.fromEntries(modules.map(m=>[m.id,true]));
const unit=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=unit(t);return t*t*(3-2*t);};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], mul=(a,k)=>[a[0]*k,a[1]*k];
const norm=a=>{const l=Math.hypot(...a)||1;return mul(a,1/l);};
const rot=a=>[-a[1],a[0]];
const seg=new Intl.Segmenter('en',{granularity:'grapheme'});
export function prepare(sources,selection){
 const epoch=Date.parse(sources.sources[0].time);
 const phrases=selection.phrases.map(a=>{
  const s=sources.sources.find(s=>s.id===a.source);
  if(!s.excerpts.some(e=>e.start===a.start&&e.end===a.end&&e.text===a.quote))throw Error('Invalid quote: '+a.id);
  const phrase={...a,days:(Date.parse(s.time)-epoch)/86400000};
  const matches=[...a.quote.matchAll(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)];
  phrase.tokens=matches.map((m,i)=>({id:`${a.source}-${a.start+m.index}`,word:m[0],start:a.start+m.index,end:a.start+m.index+m[0].length,index:i,count:matches.length,length:[...seg.segment(m[0])].length,phrase:phrase.id,event:a.event,source:a.source}));return phrase;
 });
 const challenges=selection.links.filter(e=>e.kind==='challenges');
 const routes=selection.links.filter(e=>e.kind!=='challenges');
 return {version:VERSION,phrases,challenges,routes,stageEvents:Array.from({length:6},(_,i)=>Array.from({length:i+1},(_,j)=>j)),sources:sources.sources.map(({excerpts,...s})=>s)};
}
// Fixed carrier and physical projection: authored instrument grammar, identical in all stages.
export function carrier(t){const a=TAU*(t*1.13-.18);return [Math.cos(a)*235+Math.sin(2*a)*76,Math.sin(a)*225+125*(t-.5)];}
const tangent=t=>norm(sub(carrier(t+.0001),carrier(t-.0001)));
const fieldCarrier=t=>{const a=TAU*(t*1.08-.14);return [280*Math.sin(a),205*Math.sin(2*a)+60*(t-.5)];};
const fieldTangent=t=>norm(sub(fieldCarrier(t+.0001),fieldCarrier(t-.0001)));
const project=p=>[600+p[0],485+p[1]];
export const unproject=p=>[p[0]-600,p[1]-485];
export function activePhrases(data,stage){return data.phrases.filter(p=>data.stageEvents[stage-1].includes(p.event));}
function features(token,phrase,patch){
 const rank=patch.order?(token.index/Math.max(1,token.count-1)*2-1):0;
 const lexical=patch.length?token.length/(token.length+8):0;
 // Passage location adds an identity contribution to the order input, not an emotion score.
 const phase=patch.order?(rank*Math.PI+TAU*phrase.start/phrase.bodyLength):0;
 return {rank,lexical,phase};
}
function guide(t,token,phrase,patch,field=false){
 const f=features(token,phrase,patch),env=patch.envelope?Math.sin(Math.PI*t)**2:1;
 const n=rot(field?fieldTangent(t):tangent(t));
 const order=93*f.rank;
 const lexical=76*f.lexical*Math.sin(TAU*2*t+f.phase);
 const drift=patch.chronology?110*phrase.days/(phrase.days+30):0;
 return add(field?fieldCarrier(t):carrier(t),mul(n,env*(order+lexical+drift)));
}
function challengeSignal(t,phrase,active,data){
 let signal=0;
 for(const e of data.challenges.filter(e=>e.to===phrase.id)){
  const p=active.find(p=>p.id===e.from);if(!p)continue;
  const center=.24+.48*p.start/p.bodyLength;
  const local=Math.exp(-(((t-center)/.19)**2));
  const strength=p.tokens.length/(p.tokens.length+24);
  signal+=95*strength*local*Math.sin(TAU*(t-center)*1.4+.7);
 }
 return signal;
}
function conditionPoint(p){return p;}
function resolutionWindow(t,active,patch){return patch.conditions&&active.some(p=>p.id==='support')?1-smooth((t-.72)/.28):1;}
function rawA(data,active,patch){
 const out=new Map();
 for(const p of active)for(const token of p.tokens){
  const pts=[];
  for(let k=0;k<=STEPS;k++){
   const t=k/STEPS,n=rot(tangent(t));let pt=guide(t,token,p,patch);
   if(patch.objections)pt=add(pt,mul(n,challengeSignal(t,p,active,data)*resolutionWindow(t,active,patch)));
   pts.push(conditionPoint(pt,t,p,patch));
  }
  out.set(token.id,pts);
 }
 return out;
}
function rawB(data,active,patch){
 const tokens=active.flatMap(p=>p.tokens),byPhrase=new Map(active.map(p=>[p.id,p]));
 let positions=tokens.map(w=>guide(0,w,byPhrase.get(w.phrase),patch,true));
 const paths=new Map(tokens.map((w,i)=>[w.id,[positions[i]]]));
 const dt=1/STEPS;
 function velocity(ps,t){
  const centers=new Map();
  for(const p of active){const ids=tokens.map((w,i)=>w.phrase===p.id?i:-1).filter(i=>i>=0);centers.set(p.id,mul(ids.reduce((a,i)=>add(a,ps[i]),[0,0]),1/ids.length));}
  return tokens.map((w,i)=>{
   const p=byPhrase.get(w.phrase),f=features(w,p,patch);
   const g=guide(t,w,p,patch,true),delta=sub(g,ps[i]);
   const next=guide(t+.0001,w,p,patch,true),prev=guide(t-.0001,w,p,patch,true);
   // Tracking and rotation of a moving guide. The word changes the field's circulation.
   let v=add(mul(sub(next,prev),1/.0002),add(mul(delta,2.4),mul(rot(sub(ps[i],fieldCarrier(t))),1.35+3.2*f.lexical)));
   if(patch.objections)for(const e of data.challenges.filter(e=>e.to===p.id)){
    const challenger=byPhrase.get(e.from);if(!challenger)continue;
    const center=centers.get(e.from),d=sub(ps[i],center),r=Math.hypot(...d);
    const direction=r<.001?rot(fieldTangent(t)):mul(d,1/r);
    const strength=challenger.tokens.length/(challenger.tokens.length+24);
    const window=Math.sin(Math.PI*t)**2*resolutionWindow(t,active,patch);
    // Bounded repulsion + circulation from the actual challenging family's current position.
    v=add(v,mul(add(direction,mul(rot(direction),.8)),230*strength*window/(1+r/240)));
   }
   return v;
  });
 }
 for(let k=0;k<STEPS;k++){
  const t=k/STEPS,v1=velocity(positions,t),pred=positions.map((p,i)=>add(p,mul(v1[i],dt))),v2=velocity(pred,t+dt);
  positions=positions.map((p,i)=>add(p,mul(add(v1[i],v2[i]),dt/2)));
  tokens.forEach((w,i)=>paths.get(w.id).push(conditionPoint(positions[i],(k+1)/STEPS,byPhrase.get(w.phrase),patch)));
 }
 return paths;
}
export function generate(data,generator='A',stage=3,settings={}){
 const patch={...defaults(),...settings},active=activePhrases(data,stage),raw=generator==='A'?rawA(data,active,patch):rawB(data,active,patch);
 const resolved=new Map(),strands=[];
 function resolve(w){
  if(resolved.has(w.id))return resolved.get(w.id);
  const phrase=active.find(p=>p.id===w.phrase),routes=patch.routing?data.routes.filter(r=>r.from===phrase.id&&active.some(p=>p.id===r.to)):[];
  let points=raw.get(w.id).map(p=>[...p]),start=0,routeInfo=null;
  if(routes.length){
   const parents=routes.map(route=>{const parent=active.find(p=>p.id===route.to);const parentToken=parent.tokens[Math.round(w.index/Math.max(1,w.count-1)*(parent.tokens.length-1))];const inherited=resolve(parentToken),joinIndex=Math.floor(inherited.points.length*.48);return {phrase:parent.id,token:parentToken.id,index:joinIndex,anchor:inherited.points[joinIndex],tangent:norm(sub(inherited.points[joinIndex+1],inherited.points[joinIndex]))};});
   const anchor=mul(parents.reduce((a,p)=>add(a,p.anchor),[0,0]),1/parents.length),parentT=norm(parents.reduce((a,p)=>add(a,p.tangent),[0,0]));
   start=Math.round(STEPS*.43);points=points.slice(start);
   const oldStart=points[0],ownT=norm(sub(points[1],points[0]));
   const difference=sub(anchor,oldStart),tangentDifference=mul(sub(parentT,ownT),125);
   points=points.map((p,i)=>{const u=i/(points.length-1),fade=1-smooth(u/.45);return add(p,add(mul(difference,fade),mul(tangentDifference,u*(1-u)**3)));});
   // The first segment explicitly inherits direction; the rest blends to the word's own course.
   points[0]=[...anchor];
   const step=Math.hypot(...sub(points[1],points[0]));points[1]=add(anchor,mul(parentT,step));
   routeInfo={parents,launch:anchor,tangent:parentT};
  }
  let end=STEPS;
  if(patch.conditions&&active.some(p=>p.id==='revised')&&['late','free'].includes(phrase.id)){end=Math.floor(STEPS*.72);points=points.slice(0,end-start+1);}
  const result={points,start,end,routeInfo};resolved.set(w.id,result);return result;
 }
 for(const p of active)for(const w of p.tokens){
  const r=resolve(w),f=features(w,p,patch),incoming=data.challenges.filter(e=>e.to===p.id&&active.some(a=>a.id===e.from));
  strands.push({...w,phrase:p.id,points:r.points.map(project),routing:r.routeInfo?{...r.routeInfo,launch:project(r.routeInfo.launch)}:null,range:[r.start/STEPS,r.end/STEPS],features:{...f,elapsedDays:p.days},incoming:incoming.map(e=>e.from),conditions:r.end<STEPS?'superseded v4 clause':null});
 }
 return {version:VERSION,id:`${generator}-${stage}`,generator,stage,patch,strands,wordCount:strands.length,phraseCount:active.length,sources:data.sources.filter(s=>active.some(p=>p.source===s.id))};
}
export const dFor=points=>points.map((p,i)=>(i?'L':'M')+p.map(n=>n.toFixed(3)).join(',')).join(' ');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function svg(study,{paper=false,preview=false,mono=false,event=null}={}){
 const paths=study.strands.filter(w=>event===null||w.event===event).map(w=>`<path data-strand="${w.id}" data-phrase="${w.phrase}" d="${dFor(w.points)}" stroke="${mono?(paper?'#233739':'#ece7d9'):(paper?paperColors:colors)[w.event]}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="240mm" height="194mm" viewBox="0 0 1200 970"><title>${study.id} — ${study.generator==='A'?'Shared course':'Interacting fields'}</title><desc>One strand per selected word occurrence. ${study.wordCount} words. Authored mappings of proposed terms, not completed transactions.</desc><metadata>${esc(JSON.stringify({version:VERSION,generator:study.generator,stage:study.stage,patch:study.patch,counterfactual:modules.some(m=>!study.patch[m.id]),sources:study.sources,units:'240 × 194 mm; centerline paths; no fill, no physical pressure encoding'}))}</metadata>${preview?`<rect width="1200" height="970" fill="${paper?'#f3efdf':'#161b1d'}"/>`:''}<g aria-hidden="true" fill="none" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
}
export function changedStrands(a,b){const map=new Map(b.strands.map(w=>[w.id,dFor(w.points)]));return a.strands.filter(w=>dFor(w.points)!==map.get(w.id)).map(w=>w.id);}
