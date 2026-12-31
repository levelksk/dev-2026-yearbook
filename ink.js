// A transient pigment layer. Neither the source image nor the full-size viewer is painted on.
const ink = (() => {
  const noop={turn(){},window(){}};
  const control=document.querySelector('#ink-switch');
  if (!control || typeof matchMedia!=='function' || typeof requestAnimationFrame!=='function') return noop;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=true, active=null, frame=0, last=0, previous=null, marks=[], reveal=null;
  try{enabled=localStorage.getItem('yearbook-ink')!=='off';}catch{}
  const allowed=()=>enabled&&!media.matches;
  function clear(){
    cancelAnimationFrame(frame);frame=0;
    if(active)active.canvas.remove();
    active=null;previous=null;marks=[];reveal=null;last=0;
  }
  function sync(){
    if(root.dataset.ink){
      root.classList.add('intro-done');
      document.querySelector('.issue-stage').classList.add('opened','interacted');
    }
    clear();root.dataset.ink=allowed()?'on':'off';
    control.hidden=media.matches;
    control.setAttribute('aria-pressed',String(allowed()));
  }
  control.addEventListener('click',()=>{
    enabled=!enabled;sync();
    try{localStorage.setItem('yearbook-ink',enabled?'on':'off');}catch{}
  });
  media.addEventListener?.('change',sync);
  sync();
  setTimeout(()=>root.classList.add('intro-done'),3000);
  document.addEventListener('visibilitychange',clear);
  window.addEventListener('resize',()=>{
    if(active && active.w!==active.host.clientWidth)clear();
  });
  const scene=document.querySelector('.cafe-scene');
  // Every month has its own brush path. Coordinates are relative to the painting.
  const strokes=[
    [[.5,.51,0],[.28,.4,.24],[.78,.62,.39]],
    [[.03,.82,0],[.29,.65,.15],[.51,.32,.32],[.85,.15,.49]],
    [[.13,.28,0],[.84,.72,.09],[.5,.5,.45]],
    [[.53,.09,0],[.37,.37,.21],[.59,.62,.36],[.48,.9,.52]],
    [[.05,.45,0],[.34,.22,.16],[.67,.7,.33],[.94,.43,.47]],
    [[.9,.12,0],[.67,.37,.18],[.32,.62,.35],[.08,.84,.53]],
    [[.04,.5,0],[.96,.5,.04],[.5,.75,.48]],
    [[.1,.08,0],[.8,.19,.08],[.45,.42,.26],[.22,.82,.44],[.87,.93,.56]]
  ];
  const ratios=[[.76,.94],[.66,.87],[.63,.97],[.86,.46],[.54,.98],[.63,.78],[.59,1.1],[.52,.68]];
  function preparePaper(w,h,oldImage,overlay){
    const paper=document.createElement('canvas');
    paper.width=active.canvas.width;paper.height=active.canvas.height;
    const c=paper.getContext('2d');
    if(!c)return null;
    c.scale(paper.width/w,paper.height/h);
    c.fillStyle='#f2e4c8';c.fillRect(0,0,w,h);
    if(oldImage?.naturalWidth){
      const iw=oldImage.naturalWidth,ih=oldImage.naturalHeight;
      const scale=Math.max((w-8)/iw,(h-8)/ih);
      const sw=(w-8)/scale,sh=(h-8)/scale;
      c.drawImage(oldImage,(iw-sw)/2,(ih-sh)/2,sw,sh,4,4,w-8,h-8);
      if(overlay)c.drawImage(overlay,0,0,w,h);
    }
    return paper;
  }
  // Unroll only on the first encounter, not on every scroll back up.
  if(allowed() && typeof IntersectionObserver==='function'){
    const stage=document.querySelector('.issue-stage');
    // Focus or an explicit gesture takes precedence over the opening sequence.
    const skipOpening=()=>stage.classList.add('interacted');
    stage.addEventListener('focusin',skipOpening);
    stage.addEventListener('pointerdown',skipOpening);
    stage.addEventListener('animationend',e=>{if(e.animationName==='write-on-paper')skipOpening();});
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        observer.unobserve(entry.target);
        if(allowed()){
          entry.target.classList.add('unfurled','opened');
          if(entry.target!==stage)setTimeout(()=>entry.target.classList.remove('unfurled'),2300);
        }
      }
    },{threshold:.08});
    document.querySelectorAll('.section-head,.issue-nav,.issue-stage,#route,#checkpoints,.milestone').forEach(el=>{
      el.classList.add('rolled');observer.observe(el);
    });
  }
  function attach(host){
    if(!allowed()||!host)return false;
    if(active?.host===host)return true;
    clear();
    const w=host.clientWidth,h=host.clientHeight;
    if(w<2||h<2)return false;
    const canvas=document.createElement('canvas');
    const ratio=Math.min(1.5,window.devicePixelRatio||1,960/w);
    canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio);
    canvas.className='ink-field';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');if(!ctx)return false;
    ctx.scale(ratio,ratio);host.append(canvas);
    active={host,canvas,ctx,w,h};return true;
  }
  // Uneven, overlapping contours imitate pigment spreading between paper fibres.
  function contour(ctx,x,y,rx,ry,seed){
    ctx.beginPath();
    const samples=90;
    for(let i=0;i<samples;i++){
      const a=i*Math.PI*2/samples;
      const r=1+.099*Math.sin(a*3+seed)+.063*Math.cos(a*7+seed*4)+.035*Math.sin(a*17+seed*8)+.026*Math.cos(a*37+seed);
      ctx.lineTo(x+rx*r*Math.cos(a),y+ry*r*Math.sin(a));
    }
    ctx.closePath();ctx.fill();
  }
  const colors={spring:'#7b372b',summer:'#1e5146',autumn:'#934325',winter:'#213e53'};
  function animate(now){
    frame=0;if(!active)return;
    const {ctx,w,h,canvas}=active;
    ctx.clearRect(0,0,w,h);
    if(reveal){
      const t=Math.min(1,Math.max(0,(now-reveal.time)/reveal.duration));
      const [rx,ry]=reveal.ratio;
      const tail=Math.max(0,(t-.68)/.32);
      ctx.globalAlpha=1-tail*tail*(3-2*tail);
      ctx.drawImage(reveal.paper,0,0,w,h);
      ctx.globalAlpha=.21*Math.sin(Math.PI*t);
      ctx.fillStyle='#f5e5c1';ctx.fillRect(0,0,w,h);
      ctx.fillStyle=colors[root.dataset.season];
      for(const [x,y,delay,seed] of reveal.seeds){
        if(t<=delay)continue;
        const p=(t-delay)/(1-delay);
        ctx.globalAlpha=.25*Math.sin(Math.PI*p)*(1-tail);
        contour(ctx,x*w,y*h,w*p*rx*1.08,h*p*ry*1.08,seed);
        ctx.globalCompositeOperation='destination-out';
        for(let j=0;j<6;j++){
          ctx.globalAlpha=.16+j*.122;
          const k=p*(1.04-j*.065);
          contour(ctx,x*w,y*h,w*k*rx,h*k*ry,seed+j*.07);
        }
        ctx.globalCompositeOperation='source-over';
      }
      if(t>=1){reveal=null;canvas.classList.remove('wash');}
    }
    marks=marks.filter(m=>now-m.at<1100);
    for(const m of marks){
      const t=Math.max(0,(now-m.at)/1100),r=m.size*(.18+Math.sqrt(t)*1.45);
      ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.angle);
      ctx.fillStyle=m.color;
      for(let j=0;j<5;j++){
        ctx.globalAlpha=(.085-j*.009)*(1-t)**1.8;
        contour(ctx,0,0,r*(1+j*.16),r*(.46+j*.13),m.seed+.36*j);
      }
      ctx.globalAlpha=.36*(1-t)**2;
      contour(ctx,0,0,r*.55,r*.17,m.seed);
      ctx.restore();
    }
    ctx.globalAlpha=1;
    if(reveal||marks.length)frame=requestAnimationFrame(animate);else clear();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(animate);}
  function drop(x,y,size,angle){
    marks.push({x,y,size,angle,at:performance.now(),seed:Math.random()*6,color:colors[root.dataset.season]});
    if(marks.length>14)marks.shift();schedule();
  }
  function bloom(host){
    if(!attach(host))return;
    const {w,h}=active;
    drop(w*.48,h*.54,Math.min(w,h)*.16,-.12);
    drop(w*.61,h*.46,Math.min(w,h)*.1,.2);
  }
  for(const host of [scene,...document.querySelectorAll('.enlarge')]){
    host.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||!allowed()||performance.now()-last<52)return;
      const rect=host.getBoundingClientRect();
      const x=e.clientX-rect.left,y=e.clientY-rect.top;
      if(active?.host===host && previous && Math.hypot(x-previous.x,y-previous.y)<9)return;
      if(reveal||!attach(host))return;
      const angle=previous?Math.atan2(y-previous.y,x-previous.x):-.24;
      drop(x,y,12+Math.random()*9,angle);last=performance.now();previous={x,y};
    },{passive:true});
    host.addEventListener('pointerleave',()=>{previous=null;});
  }
  scene.addEventListener('click',e=>{
    if(!attach(scene))return;
    const rect=scene.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    drop(x,y,40,-.3);drop(x+16,y-8,19,.27);drop(x-25,y+12,8,.45);
  });
  document.querySelector('#painting').addEventListener('close',clear);
  return {window(){bloom(scene);},turn(page,oldPage,index,back){
    const overlay=reveal?active.canvas:null;
    clear();if(!attach(page.querySelector('.enlarge')))return;
    const paper=preparePaper(active.w,active.h,oldPage.querySelector('.enlarge img'),overlay);
    if(!paper){clear();return;}
    const seeds=strokes[index].map(([x,y,delay])=>[x,y,delay,Math.random()*Math.PI*2]);
    if(back)for(const pt of seeds)pt[0]=1-pt[0];
    active.canvas.classList.add('wash');
    reveal={time:performance.now(),seeds,paper,ratio:ratios[index],duration:2300+index%3*150};
    animate(reveal.time);
  }};
})();
