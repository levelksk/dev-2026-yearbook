const issueControls = document.querySelector('#issue-controls');
const issueFooter = document.querySelector('#issue-footer');
const issueStatus = document.querySelector('#issue-status');
const previousIssue = document.querySelector('#issue-prev');
const nextIssue = document.querySelector('#issue-next');
const issueButtons = Array.from(document.querySelectorAll('[data-issue]'));
const issues = Array.from(document.querySelectorAll('[data-issue-page]'));
if (issueButtons.length && issueButtons.length === issues.length) {
  let selected = 0;
  const seasons = ['spring','summer','summer','summer','autumn','autumn','autumn','winter'];
  const weatherButtons = Array.from(document.querySelectorAll('[data-weather]'));
  const paths = Array.from(document.querySelectorAll('[data-path]'));
  const panels = Array.from(document.querySelectorAll('[data-panel]'));
  const viewer=document.querySelector('#painting');
  document.querySelectorAll('.enlarge').forEach(button=>button.addEventListener('click',()=>{
    const img=button.querySelector('img');
    const full=viewer.querySelector('img');
    full.src=img.src;full.alt=img.alt;
    viewer.querySelector('#painting-title').textContent=`${img.alt} · ${zh?'查士标':'Zha Shibiao'} · 1684`;
    viewer.querySelector('a').href=`https://www.clevelandart.org/art/${button.dataset.art}`;
    viewer.showModal();
  }));
  function choosePath(name){
    paths.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.path===name)));
    panels.forEach(p=>{p.hidden=p.dataset.panel!==name;});
  }
  function describeIssue(){
    const monthName=['May','June','July','August','September','October','November','December'][selected];
    issueStatus.textContent=`${zh?`${selected+5} 月`:monthName} · 0${selected+1} / 08`;
    const art=document.querySelector('#window-art');
    if(art) art.setAttribute('aria-label',zh?'四季窗景：一杯咖啡、一卷书，窗外远山与归舟。':'A coffee and a scroll beside a round window overlooking hills and a little boat.');
  }
  function showIssue(index) {
    const oldIndex=selected;
    selected = Math.max(0, Math.min(issues.length - 1, index));
    issues.forEach((page, i) => { page.hidden = i !== selected; });
    issueButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    previousIssue.setAttribute('aria-disabled', String(selected === 0));
    nextIssue.setAttribute('aria-disabled', String(selected === issues.length - 1));
    root.dataset.season = seasons[selected];
    if (issueFooter.hidden===false && selected!==oldIndex) {
      stage.classList?.add('interacted');
      issues[selected].classList?.add('month-turn');
      ink.turn(issues[selected],issues[oldIndex],selected,selected<oldIndex);
    }
    weatherButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.weather===seasons[selected])));
    describeIssue();
    remember({month:issueButtons[selected].dataset.issue});
  }
  issueButtons.forEach((button, i) => {
    button.addEventListener('click', () => {showIssue(i);revealLeaf();});
    button.addEventListener('keydown', event => {
      const target = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:issues.length - 1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      showIssue(target);
      issueButtons[selected].focus();
      revealLeaf();
    });
  });
  function revealLeaf(){
    const box=issueFooter.getBoundingClientRect();
    if(box.top<0 || box.bottom+Math.min(260,innerHeight*.45)>innerHeight) {
      const anchor=innerHeight>560?issueControls:issueFooter;
      anchor.scrollIntoView({block:'start'});
    }
  }
  previousIssue.addEventListener('click', () => {showIssue(selected - 1);revealLeaf();});
  nextIssue.addEventListener('click', () => {showIssue(selected + 1);revealLeaf();});
  const stage=document.querySelector('.issue-stage');
  let start=null;
  stage.addEventListener('pointerdown',e=>{
    start=e.isPrimary && e.pointerType==='touch' && !e.target.closest('a,button') ? e : null;
  });
  stage.addEventListener('pointercancel',()=>{start=null;});
  stage.addEventListener('pointerup',e=>{
    if(!start || start.pointerId!==e.pointerId) return;
    const dx=e.clientX-start.clientX, dy=e.clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) showIssue(selected+(dx<0?1:-1));
  });
  weatherButtons.forEach(b=>b.addEventListener('click',()=>{
    choosePath('sky');
    showIssue(seasons.indexOf(b.dataset.weather));
    ink.window();
  }));
  paths.forEach(b=>b.addEventListener('click',()=>choosePath(b.dataset.path)));
  choosePath('sky');
  document.querySelector('.season-picker').hidden=false;
  document.querySelector('.paths').hidden=false;
  const requested = params.get('month');
  showIssue(issueButtons.findIndex(button => button.dataset.issue === requested));
  onLocale=describeIssue;
  setLocale();
  issueControls.hidden = issueFooter.hidden = false;
}
