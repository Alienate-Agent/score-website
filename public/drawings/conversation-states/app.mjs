import {generate,svg,modules,defaults,changedStrands,colors} from './model.mjs';
const [manifest,score,selection,sources]=await Promise.all(['manifest.json','score.json','selection.json','sources.json'].map(f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json();})));
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const date=s=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(s));
const time=s=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC',timeZoneName:'short'}).format(new Date(s));
const longdate=s=>new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(s));
const sourceById=id=>sources.sources.find(s=>s.id===id);
const phraseById=id=>score.phrases.find(p=>p.id===id);
let view='both',stage=1,generator='A',patch=defaults(),current,baseline,cache=new Map();
$('#timeline').innerHTML=manifest.states.map(s=>`<a href="#${s.id}"><small>STATE 0${s.stage}</small>${date(s.sourceThrough)}<b> · ${s.wordCount} words</b></a>`).join('');
function renderGallery(){
 $('#works').innerHTML=manifest.states.map((s,i)=>{
  const daily=manifest.dailies.find(d=>d.state===s.stage);
  const gap=i?Math.round((Date.parse(s.sourceThrough)-Date.parse(manifest.states[i-1].sourceThrough))/86400000):0;
  const original=daily?`<figure class="daily"><a href="${esc(daily.image)}" target="_blank" aria-label="Open original daily image for ${date(daily.date)}"><img src="${esc(daily.image)}" alt="Original daily drawing for ${longdate(daily.date)}: ${esc(daily.title)}" loading="lazy" width="1200" height="970"></a><figcaption><p class="caption-label">Original daily edition · ${date(daily.date)}</p><p class="caption-title">${esc(daily.title)}</p><p class="small">${esc(daily.relation)}</p><div class="caption-links"><a href="${daily.receipt}">Drawing inputs</a><a href="${daily.journal}" target="_blank" rel="noreferrer">Read that day</a></div></figcaption></figure>`:`<aside class="early"><div class="number">0${s.stage}</div><div><p class="caption-label">Before the daily series</p><p>This source is from ${date(s.sourceThrough)}. The retained daily index begins on September 5.</p><p class="small">There is no matching daily edition here. These are new response works made from the earlier conversation.</p></div></aside>`;
  const arts=s.works.filter(w=>view==='both'||view===w.generator).map(w=>`<figure><button class="art-button" data-stage="${s.stage}" data-generator="${w.generator}" aria-label="Inspect ${w.id}, ${esc(s.title)}"><img src="${w.svg}" alt="${manifest.generators[w.generator]}, response state ${s.stage}: ${s.wordCount} paths from selected word occurrences" loading="lazy" width="1200" height="970"></button><figcaption><p class="caption-label">Response ${w.id} · ${manifest.generators[w.generator]}</p><p class="caption-title">${s.wordCount} words, ${s.phraseCount} passages</p><div class="caption-links"><button class="text-button" data-stage="${s.stage}" data-generator="${w.generator}">Inspect / bypass</button><a href="${w.svg}" download>SVG</a></div></figcaption></figure>`).join('');
  return `<article class="moment" id="${s.id}"><p class="gap">${i?`${gap} ${gap===1?'day':'days'} since the previous selected moment · intervening activity is not drawn here`:'From the opening days of the campaign'}</p><div class="moment-heading"><div><p class="eyebrow">0${s.stage} / ${date(s.sourceThrough)} · ${esc(s.label)}</p><h3>${esc(s.title)}</h3></div><div><p>${esc(s.summary)}</p><p class="cutoff">Sources through ${time(s.sourceThrough)}<br>Response works created December 4, 2026</p></div></div><div class="art-row ${view==='both'?'':'single'}">${original}${arts}</div><p class="source-strip">New sources: ${s.newSources.map(id=>{const a=sourceById(id);return `${esc(a.author)} · ${a.type} ${a.number}`;}).join(' / ')}</p></article>`;
 }).join('');
 $('#works').querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>openInspector(Number(b.dataset.stage),b.dataset.generator)));
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderGallery();}));
renderGallery();
$('#modifiers').innerHTML=modules.map(m=>`<div><label><input type="checkbox" data-module="${m.id}" checked> ${m.name}</label><small>${m.short}</small><details><summary>How it works</summary><p>${esc(m.description)}</p></details></div>`).join('');
$('#modifiers').querySelectorAll('input').forEach(el=>el.addEventListener('change',()=>{patch[el.dataset.module]=el.checked;renderVariant();}));
const cacheKey=()=>generator+'-'+stage;
function full(){if(!cache.has(cacheKey()))cache.set(cacheKey(),generate(score,generator,stage));return cache.get(cacheKey());}
function openInspector(s,g){stage=s;generator=g;patch=defaults();syncCheckboxes();$('#inspector').showModal();renderInspector();$('#inspector').scrollTop=0;}
function syncCheckboxes(){$('#modifiers').querySelectorAll('input').forEach(el=>el.checked=patch[el.dataset.module]);}
function renderInspector(){
 const s=manifest.states[stage-1];
 $('#inspect-date').textContent=`Response ${generator}-${stage} · Sources through ${time(s.sourceThrough)}`;
 $('#inspect-title').textContent=s.title;$('#inspect-summary').textContent=s.summary;
 $('#instrument').value=generator;$('#previous').disabled=stage===1;$('#next').disabled=stage===6;
 $('#master').href=s.works.find(w=>w.generator===generator).svg;
 baseline=full();$('#original').innerHTML=svg(baseline);
 $('#phrase').innerHTML=score.phrases.filter(p=>p.event<stage).map(p=>`<option value="${p.id}">${esc(p.author)} · ${p.id} (${p.tokens.length} words)</option>`).join('');
 $('#phrase').value=score.phrases.filter(p=>p.event===stage-1)[0].id;
 renderVariant();wirePaths($('#original'));
}
function renderVariant(){
 current=generate(score,generator,stage,patch);$('#variant').innerHTML=svg(current);wirePaths($('#variant'));
 const bypassed=modules.filter(m=>!patch[m.id]),changed=changedStrands(baseline,current).length;
 $('#variant-label').textContent=bypassed.length?'Bypass comparison · '+bypassed.map(m=>m.name).join(', ')+' off':'Bypass comparison · all modifiers on';
 $('#difference').textContent=bypassed.length?`${changed} of ${baseline.wordCount} paths change. ${changed===0?'The bypassed modifier has no geometric effect at this cutoff.':'The frozen work stays intact.'}`:'All modifiers are on. Both drawings match the frozen state.';
 $('#difference').classList.toggle('modified',bypassed.length>0);showPhrase($('#phrase').value);
}
function wirePaths(el){el.querySelectorAll('[data-strand]').forEach(p=>p.addEventListener('click',()=>{const word=current.strands.find(w=>w.id===p.dataset.strand)||baseline.strands.find(w=>w.id===p.dataset.strand);$('#phrase').value=word.phrase;showPhrase(word.phrase);showPhrase(word.phrase,word);}));}
function showPhrase(id,word=null){
 const p=phraseById(id);if(!p)return;
 const source=sourceById(p.source);
 if(!word){$('#word').innerHTML='<option value="">All words in this passage</option>'+p.tokens.map(w=>`<option value="${w.id}">${w.index+1}. ${esc(w.word)}</option>`).join('');}else{$('#word').value=word.id;}
 document.querySelectorAll('.art-surface path').forEach(el=>{el.style.opacity=word&&el.dataset.strand!==word.id?'.18':'1';el.style.strokeWidth=word&&el.dataset.strand===word.id?'3.5':'';});
 $('#quote').textContent=p.quote;
 $('#word-info').textContent=word?`“${word.word}” · word ${word.index+1} of ${word.count} · ${word.length} graphemes · source characters ${word.start}–${word.end} (end exclusive).`:`${p.tokens.length} word paths · source characters ${p.start}–${p.end} (end exclusive). Click a path for its exact word.`;
 $('#source-info').innerHTML=`<span style="color:${colors[p.event]};background:#243b36;padding:.15rem .3rem">Period ${p.event+1}</span> ${esc(source.author)} · ${time(source.time)} · <a href="${source.url}" target="_blank" rel="noreferrer">${source.type} ${source.number}</a>`;
 $('#meaning').textContent=p.meaning;
 const links=selection.links.filter(e=>(e.from===p.id||e.to===p.id)&&phraseById(e.from).event<stage&&phraseById(e.to).event<stage);
 $('#link-list').innerHTML=links.length?links.map(e=>`<div class="link-note"><b>${e.basis==='editorial_continuation'?'CURATORIAL CONTINUITY':esc(e.basis.replaceAll('_',' ').toUpperCase())} · ${esc(e.from)} → ${esc(e.to)}</b>${esc(e.why)}</div>`).join(''):'<p class="small">No reviewed connection enters or leaves this passage at this cutoff. Its words follow the shared instrument.</p>';
 // Keep the full composition visible; selection is identified in the source notes, not by mutating the artwork.
}
$('#word').addEventListener('change',()=>{const w=current.strands.find(w=>w.id===$('#word').value);showPhrase($('#phrase').value,w||null);});
 document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>{patch=Object.fromEntries(modules.map(m=>[m.id,b.dataset.preset==='full'||(b.dataset.preset==='words'&&['order','length','envelope','chronology'].includes(m.id))]));syncCheckboxes();renderVariant();}));
 $('#phrase').addEventListener('change',()=>showPhrase($('#phrase').value));
$('#instrument').addEventListener('change',()=>{generator=$('#instrument').value;renderInspector();});
$('#previous').addEventListener('click',()=>{if(stage>1){stage--;renderInspector();$('#inspector').scrollTop=0;}});
$('#next').addEventListener('click',()=>{if(stage<6){stage++;renderInspector();$('#inspector').scrollTop=0;}});
$('#close').addEventListener('click',()=>$('#inspector').close());
$('#reset').addEventListener('click',()=>{patch=defaults();syncCheckboxes();renderVariant();});
$('#download-variant').addEventListener('click',()=>{const off=modules.filter(m=>!patch[m.id]).map(m=>m.id);const a=document.createElement('a'),url=URL.createObjectURL(new Blob([svg(current)],{type:'image/svg+xml'}));a.href=url;a.download=`comparison-${generator}-${stage}-${off.length?off.join('-')+'-off':'full'}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
