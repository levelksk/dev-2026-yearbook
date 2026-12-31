const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

const page = readFileSync(join(__dirname,'index.html'),'utf8');
const catalog = readFileSync(join(__dirname,'catalog.html'),'utf8');
assert(!page.includes('class="entry"'));
const entries = Array.from(catalog.matchAll(/<li class="entry" data-month="(\d+)" data-series="(\d+)" data-summary="([01])">(.*?)<\/li>/gs),
  ([,month,series,summary,body])=>({dataset:{month,series,summary},textContent:body.replace(/<[^>]+>/g,' '),hidden:false}));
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
const tasks=[];
function run(html,search){vm.runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1],{
  document:{querySelector:s=>elements[s],querySelectorAll:s=>groups[s]||[]},
  setTimeout:f=>tasks.push(f),
  location:{search},URLSearchParams,
});}
run(catalog,'?month=07');
const visible=()=>entries.filter(e=>!e.hidden).length;
assert.equal(elements['#filters'].hidden,false);
assert.equal(visible(),12); assert.match(elements['#count'].textContent,/共 22 篇/);
assert.equal(elements['#back-to-scroll'].href,'index.html?month=07#timeline');
elements['#page-next'].events.click();assert.equal(visible(),10);
elements['#series'].value='41202'; listeners.change(); assert.equal(visible(),12);assert.match(elements['#count'].textContent,/共 20 篇.*1–12/);
elements['#summaries'].checked=true; listeners.change(); assert.equal(visible(),3);
elements['#query'].value='不存在的搜索短语'; listeners.input(); assert.equal(visible(),0); assert.equal(elements['#empty'].hidden,false);
listeners.reset();
elements['#month'].value=elements['#series'].value=elements['#query'].value=''; elements['#summaries'].checked=false;
tasks.shift()(); assert.equal(visible(),12);assert.match(elements['#count'].textContent,/共 102 篇/); assert.equal(elements['#empty'].hidden,true);
elements['#query'].value='ＳＱＬｉｔｅ'; listeners.input(); assert(visible()>0&&visible()<102);
let prevented=false; listeners.submit({preventDefault:()=>{prevented=true}}); assert(prevented);
const selected = ()=>issues.findIndex(e=>!e.hidden);
run(page,'?month=07'); assert.equal(selected(),2);
run(page,'');
assert.equal(selected(),0); assert.equal(elements['#issue-prev'].attrs['aria-disabled'],'true');
elements['#issue-prev'].events.click(); assert.equal(selected(),0);
elements['#issue-next'].events.click(); assert.equal(selected(),1);
tabs[1].events.keydown({key:'End',preventDefault(){}}); assert.equal(selected(),7); assert.equal(tabs[7].focused,true);
assert.equal(tabs[7].attrs['aria-pressed'],'true'); assert.equal(elements['#issue-next'].attrs['aria-disabled'],'true');
elements['#issue-next'].events.click(); assert.equal(selected(),7);
tabs[2].events.click(); assert.equal(selected(),2);
console.log('PASS: story page contains no catalog rows; 102 unique articles, initial month routing, 12 per page, filters, reset, keyboard and restored issue.');
