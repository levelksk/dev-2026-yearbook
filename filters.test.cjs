const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

const page = readFileSync(join(__dirname,'index.html'),'utf8');
const catalog = readFileSync(join(__dirname,'catalog.html'),'utf8');
const postcard = readFileSync(join(__dirname,'postcard.html'),'utf8');
assert(page.includes("café's posts and skipped every one I'd written myself."));
for(const html of [page,catalog,postcard])assert.doesNotMatch(html,/[A-Za-zé][‘’]\s*[A-Za-z]/u);
for(const html of [page,catalog,postcard])assert.match(html,/<footer><p data-zh="Xu Lingfeng · /);
assert.match(page,/data-zh="Xu Lingfeng · 二〇二六年卷"/);
assert(page.includes('href="postcard.html?season=winter"') && page.includes('id="your-page"'));
assert(page.includes('href="#your-page" data-zh="给自己的 2026 写张明信片 ↓">Make your own 2026 postcard ↓'));
assert(page.indexOf('href="#your-page"')<page.indexOf('id="timeline"'));
assert.equal(new Set(Array.from(postcard.matchAll(/data-leaf="([\d.]+)"/g),m=>m[1])).size,8);
assert.equal((postcard.match(/data:image\/webp;base64,/g)||[]).length,8);
assert.equal((postcard.match(/data-quarter=/g)||[]).length,4);
assert.doesNotMatch(postcard.split('<script>')[1],/fetch\(|XMLHttpRequest|sessionStorage|localStorage|sendBeacon/);
assert(!page.includes('class="entry"'));
const entries = Array.from(catalog.matchAll(/<li class="entry" data-month="(\d+)" data-series="(\d+)" data-summary="([01])">(.*?)<\/li>/gs),
  ([,month,series,summary,body])=>({dataset:{month,series,summary},textContent:body.replace(/<[^>]+>/g,' '),hidden:false,querySelectorAll:()=>Array.from(body.matchAll(/data-zh="([^"]+)"/g),m=>node({zh:m[1]}))}));
const links = Array.from(catalog.matchAll(/class="entry"[^>]*>.*?<h3><a href="([^"]+)"/gs),m=>m[1]);
assert.equal(entries.length,102);
assert.equal(new Set(links).size,102);
assert.equal(entries.filter(e=>e.dataset.summary==='1').length,19);
assert.deepEqual(['05','06','07','08','09','10','11','12'].map(m=>entries.filter(e=>e.dataset.month===m).length),[12,20,22,11,8,4,14,11]);
assert(!page.includes('{{'));

const listeners = {};
const elements = {'#filters':{hidden:true,addEventListener:(name,cb)=>{listeners[name]=cb}},'#query':{value:''},'#month':{value:''},'#series':{value:''},'#summaries':{checked:false},'#count':{},'#empty':{}};
function node(dataset={}) {
  return {dataset,hidden:false,attrs:{},events:{},addEventListener(k,f){this.events[k]=f},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},focus(){this.focused=true}};
}
const tabs=Array.from(page.matchAll(/data-issue="(\d+)" aria-controls="(issue-\d+)"/g),([,issue,id])=>node({issue,id}));
const issues=Array.from(page.matchAll(/id="(issue-\d+)" data-issue-page="(\d+)"/g),([,id,issue])=>node({issue,id}));
const monthLinks=Array.from(page.matchAll(/data-filter-month="(\d+)"/g),([,filterMonth])=>node({filterMonth}));
assert.equal(tabs.length,8);
assert.deepEqual(tabs.map(t=>t.dataset),issues.map(t=>t.dataset));
assert.deepEqual(monthLinks.map(t=>t.dataset.filterMonth),tabs.map(t=>t.dataset.issue));
for(const tab of tabs) assert(page.includes(`href="catalog.html?month=${tab.dataset.issue}"`));
for (const id of ['controls','footer','status','prev','next']) elements['#issue-'+id]=node();
for (const id of ['pagination','page-prev','page-next','page-label','back-to-scroll','count']) elements['#'+id]=node();
const groups={'.entry':entries,'[data-issue]':tabs,'[data-issue-page]':issues,'[data-filter-month]':monthLinks};
const root=node();
elements['#issue-footer'].getBoundingClientRect=()=>({top:30,bottom:80});
for (const id of ['#language','.season-picker','.paths','#window-art','.issue-stage']) elements[id]=node();
const weather=groups['[data-weather]']=['spring','summer','autumn','winter'].map(x=>node({weather:x}));
const paths=groups['[data-path]']=['sky','earth','people'].map(x=>node({path:x}));
const panels=groups['[data-panel]']=['sky','earth','people'].map(x=>node({panel:x}));
const sample=node({zh:'中文说明'}); sample.textContent='English note';
groups['[data-zh]']=[sample];
const tasks=[];
function run(html,search){vm.runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1],{
  document:{documentElement:root,querySelector:s=>elements[s],querySelectorAll:s=>groups[s]||[]},
  setTimeout:f=>tasks.push(f),
  location:{search},URLSearchParams,innerHeight:800,
});}
run(catalog,'?month=07');
const visible=()=>entries.filter(e=>!e.hidden).length;
assert.equal(elements['#filters'].hidden,false);
assert.equal(visible(),12); assert.match(elements['#count'].textContent,/of 22 posts/);
assert.equal(elements['#back-to-scroll'].href,'index.html?month=07#timeline');
elements['#page-next'].events.click();assert.equal(visible(),10);
elements['#language'].events.click();assert.equal(root.lang,'zh-CN');assert.equal(visible(),10);assert.equal(sample.textContent,'中文说明');
assert.equal(elements['#back-to-scroll'].href,'index.html?month=07&lang=zh#timeline');
elements['#series'].value='41202'; listeners.change(); assert.equal(visible(),12);assert.match(elements['#count'].textContent,/共 20 篇.*1–12/);
elements['#summaries'].checked=true; listeners.change(); assert.equal(visible(),3);
elements['#query'].value='不存在的搜索短语'; listeners.input(); assert.equal(visible(),0); assert.equal(elements['#empty'].hidden,false);
listeners.reset();
elements['#month'].value=elements['#series'].value=elements['#query'].value=''; elements['#summaries'].checked=false;
tasks.shift()(); assert.equal(visible(),12);assert.match(elements['#count'].textContent,/共 102 篇/); assert.equal(elements['#empty'].hidden,true);
elements['#query'].value='ＳＱＬｉｔｅ'; listeners.input(); assert(visible()>0&&visible()<102);
let prevented=false; listeners.submit({preventDefault:()=>{prevented=true}}); assert(prevented);
const selected = ()=>issues.findIndex(e=>!e.hidden);
run(page,'?month=07&lang=zh'); assert.equal(selected(),2);assert.equal(root.lang,'zh-CN');assert.equal(root.dataset.season,'summer');
for(const button of weather){button.events.click();assert.equal(root.dataset.season,button.dataset.weather);}
paths[2].events.click();assert.equal(panels[2].hidden,false);assert.equal(panels[0].hidden,true);
elements['#language'].events.click();assert.equal(panels[2].hidden,false);assert.equal(root.lang,'en');
sample.textContent='English note';
run(page,'');
assert.equal(root.lang,'en');assert.equal(root.dataset.season,'spring');
assert.equal(selected(),0); assert.equal(elements['#issue-prev'].attrs['aria-disabled'],'true');
elements['#issue-prev'].events.click(); assert.equal(selected(),0);
elements['#issue-next'].events.click(); assert.equal(selected(),1);
tabs[1].events.keydown({key:'End',preventDefault(){}}); assert.equal(selected(),7); assert.equal(tabs[7].focused,true);
assert.equal(tabs[7].attrs['aria-pressed'],'true'); assert.equal(elements['#issue-next'].attrs['aria-disabled'],'true');
elements['#issue-next'].events.click(); assert.equal(selected(),7);
tabs[2].events.click(); assert.equal(selected(),2);
const gestures=elements['.issue-stage'].events;
const finger={isPrimary:true,pointerType:'touch',pointerId:1,clientX:150,clientY:40,target:{closest:()=>null}};
gestures.pointerdown(finger);gestures.pointerup({...finger,clientX:30});assert.equal(selected(),3);
gestures.pointerdown(finger);gestures.pointerup({...finger,clientX:50,clientY:240});assert.equal(selected(),3);
assert.equal((catalog.match(/<p data-zh="[^"]+">[^<]+<\/p>/g)||[]).length>=102,true);
for(const html of [page,catalog]){
  assert(html.includes('<html lang="en"'));
  const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
}
console.log('PASS: bilingual notes, language and page retention, seasons, paths, unique IDs, catalog filters, reset, keyboard and month navigation.');
