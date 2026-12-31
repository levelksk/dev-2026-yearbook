const params = new URLSearchParams(location.search);
const root = document.documentElement;
const toggle = document.querySelector('#language');
const copy = Array.from(document.querySelectorAll('[data-zh]'), el => [el, el.textContent]);
const labels = Array.from(document.querySelectorAll('[data-label]'), el => [el, el.getAttribute('aria-label')]);
const pictures = Array.from(document.querySelectorAll('[data-alt]'), el => [el,el.alt]);
const localLinks = Array.from(document.querySelectorAll('a[href^="catalog.html"], a[href^="index.html"], a[href^="postcard.html"]'));
const titleEN = document.title;
let zh = params.get('lang') === 'zh';
let onLocale = () => {};
function remember(values) {
  if (!location.href || typeof history === 'undefined') return;
  const url = new URL(location.href);
  for (const [key,value] of Object.entries(values)) {
    if (value) url.searchParams.set(key,value); else url.searchParams.delete(key);
  }
  try { history.replaceState(null,'',url.href); } catch { /* Standalone file viewers may restrict history. */ }
}
function setLocale(){
  root.lang = zh ? 'zh-CN' : 'en';
  document.title = zh ? (document.querySelector('#memory') ? '最后一页，留给你 · 2026' : document.querySelector('#filters') ? '文章索引 · 我在 DEV 的第一年' : '我在 DEV 的第一年 · 2026') : titleEN;
  toggle.textContent = zh ? 'English' : '中文';
  toggle.lang = zh ? 'en' : 'zh-CN';
  toggle.setAttribute('aria-label',zh?'Switch to English':'切换到中文');
  for(const [el,en] of copy) el.textContent = zh ? el.dataset.zh : en;
  for(const [el,en] of labels) el.setAttribute('aria-label',zh ? el.dataset.label : en);
  for(const [el,en] of pictures) el.alt=zh?el.dataset.alt:en;
  for(const link of localLinks){
    const url = new URL(link.href,location.href);
    if(zh) url.searchParams.set('lang','zh'); else url.searchParams.delete('lang');
    link.href = url.pathname.split('/').pop()+url.search+url.hash;
  }
  onLocale();
}
toggle.addEventListener('click',()=>{zh=!zh;setLocale();remember({lang:zh?'zh':''});});
