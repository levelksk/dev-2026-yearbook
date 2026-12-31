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
  document.addEventListener('visibilitychange',clear);
  window.addEventListener('resize',clear);
  const scene=document.querySelector('.cafe-scene');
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
      const t=Math.min(1,Math.max(0,(now-reveal.time)/780));
      ctx.fillStyle='#fff2d3';ctx.globalAlpha=.9*(1-t*t);ctx.fillRect(0,0,w,h);
      ctx.fillStyle=colors[root.dataset.season];
      for(const [x,y,s] of reveal.seeds){
        const p=Math.max(0,(t-s*.14)*1.3);
        ctx.globalAlpha=.19*(1-t);
        contour(ctx,x*w,y*h,w*p*.92,h*p*1.18,s);
      }
      ctx.globalCompositeOperation='destination-out';
      for(const [x,y,s] of reveal.seeds){
        const p=Math.max(0,(t-s*.14)*1.3);
        for(let j=0;j<5;j++){
          ctx.globalAlpha=.27+j*.11;
          contour(ctx,x*w,y*h,w*p*(.87-j*.05),h*p*(1.14-j*.06),s+j*.12);
        }
      }
      ctx.globalCompositeOperation='source-over';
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
      if(!attach(host)||reveal)return;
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
  return {window(){bloom(scene);},turn(page,back){
    clear();if(!attach(page.querySelector('.enlarge')))return;
    const seeds=[[.16,.55,0],[.39,.26,1],[.5,.74,2],[.74,.35,3],[.94,.8,4]];
    if(back)for(const pt of seeds)pt[0]=1-pt[0];
    active.canvas.classList.add('wash');reveal={time:performance.now(),seeds};
    animate(reveal.time);
  }};
})();
