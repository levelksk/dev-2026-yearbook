const form = document.querySelector('#filters');
const query = document.querySelector('#query');
const month = document.querySelector('#month');
const series = document.querySelector('#series');
const summaries = document.querySelector('#summaries');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const entries = Array.from(document.querySelectorAll('.entry'));
const normalize = text => text.normalize('NFKC').replace(/[‘’]/g,"'").toLowerCase().trim();
const haystacks = entries.map(entry => normalize(entry.textContent+' '+Array.from(entry.querySelectorAll('[data-zh]'),el=>el.dataset.zh).join(' ')));
const pagination = document.querySelector('#pagination');
const pagePrev = document.querySelector('#page-prev');
const pageNext = document.querySelector('#page-next');
const pageLabel = document.querySelector('#page-label');
const initialMonth = new URLSearchParams(location.search).get('month');
let pageNumber = 0;
const pageSize = 12;
if (/^(0[5-9]|1[0-2])$/.test(initialMonth || '')) {
  month.value = initialMonth;
  document.querySelector('#back-to-scroll').href = `index.html?month=${initialMonth}#timeline`;
}
function filter(){
  const words=normalize(query.value).split(/\s+/).filter(Boolean);
  const results=entries.filter(({dataset:d},i)=>{
    return (!month.value||d.month===month.value)&&(!series.value||d.series===series.value)&&(!summaries.checked||d.summary==='1')&&words.every(word=>haystacks[i].includes(word));
  });
  const pages=Math.max(1,Math.ceil(results.length/pageSize));
  pageNumber=Math.max(0,Math.min(pageNumber,pages-1));
  const start=pageNumber*pageSize;
  const shown=new Set(results.slice(start,start+pageSize));
  entries.forEach(entry=>{entry.hidden=!shown.has(entry);});
  count.textContent=results.length?(zh?`共 ${results.length} 篇 · 正在看第 ${start+1}–${start+shown.size} 篇`:`${start+1}–${start+shown.size} of ${results.length} posts`):(zh?'没有符合条件的文章':'No matching posts');
  empty.hidden=results.length!==0;
  pagination.hidden=pages===1;
  pageLabel.textContent=zh?`第 ${pageNumber+1} / ${pages} 页`:`Page ${pageNumber+1} / ${pages}`;
  const selected = month.value || (/^(0[5-9]|1[0-2])$/.test(initialMonth||'') ? initialMonth : '');
  const back = new URLSearchParams();
  if(selected) back.set('month',selected);
  if(zh) back.set('lang','zh');
  document.querySelector('#back-to-scroll').href='index.html'+(back.toString()?'?'+back:'')+'#timeline';
  pagePrev.setAttribute('aria-disabled',String(pageNumber===0));
  pageNext.setAttribute('aria-disabled',String(pageNumber===pages-1));
}
function refilter(){pageNumber=0;filter();}
function turn(button, by){
  if(button.getAttribute('aria-disabled')==='true') return;
  pageNumber+=by;filter();
  count.focus();
}
count.tabIndex=-1;
pagePrev.addEventListener('click',()=>turn(pagePrev,-1));
pageNext.addEventListener('click',()=>turn(pageNext,1));
form.addEventListener('input',refilter);
form.addEventListener('change',refilter);
form.addEventListener('reset',()=>setTimeout(refilter,0));
form.addEventListener('submit',event=>event.preventDefault());
form.hidden=false;
onLocale=filter;
setLocale();
