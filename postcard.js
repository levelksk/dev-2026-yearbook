const el=id=>document.getElementById(id);
const canvas=el('paper'), ctx=canvas.getContext('2d');
const note=el('memory'),poem=el('poem'),save=el('save-card'),statusLine=el('card-status');
const seasons=[...document.querySelectorAll('[data-quarter]')];
const works=[...document.querySelectorAll('[data-leaf]')];
const palette=[['春','Spring','#8e392f',0],['夏','Summer','#276350',2],['秋','Autumn','#934621',5],['冬','Winter','#36566c',7]];
// Original English glosses of public-domain Chinese verses.
const verses=[
 ['春眠不觉晓，处处闻啼鸟。','I slept through the spring dawn. Birds called on every side.','孟浩然《春晓》','Meng Haoran · Spring Dawn'],
 ['小荷才露尖尖角，早有蜻蜓立上头。','A lotus tip just breaks the water. A dragonfly is there already.','杨万里《小池》','Yang Wanli · The Little Pond'],
 ['空山新雨后，天气晚来秋。','Fresh rain in the empty hills. By dusk, the air feels like autumn.','王维《山居秋暝》','Wang Wei · Autumn Evening in the Mountains'],
 ['晚来天欲雪，能饮一杯无？','It looks like snow tonight. Will you stay for a cup?','白居易《问刘十九》','Bai Juyi · To Liu Shijiu'],
 ['行到水穷处，坐看云起时。','I walk to where the stream ends, then sit and watch the clouds rise.','王维《终南别业》','Wang Wei · My Retreat at Zhongnan'],
 ['嘤其鸣矣，求其友声。','A bird calls out, seeking the voice of a friend.','《诗经·小雅·伐木》','Book of Songs · Felling Trees']
];
let season=Math.max(0,seasons.findIndex(b=>b.dataset.quarter===params.get('season')));
let work=palette[season][3],verse=season,frame=0;
const text=(en,cn)=>zh?cn:en;
const serif='Georgia, "Songti SC", SimSun, serif',sans='Arial, "Microsoft YaHei", sans-serif';
const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const chars=s=>seg?Array.from(seg.segment(s),v=>v.segment):Array.from(s);
function linesFor(s,width){
  const lines=[];
  for(const line of s.split('\n')){
    let row='';
    for(const token of line.match(/[a-zA-Z0-9’'_-]+|\s+|[^a-zA-Z0-9’'\s_-]+/gu)||[]){
      if(row && /^[a-zA-Z0-9]/.test(token) && ctx.measureText(row+token).width>width){lines.push(row.trimEnd());row='';}
      for(const ch of chars(token)){
        if(row && ctx.measureText(row+ch).width>width){lines.push(row.trimEnd());row='';}
        if(row||ch.trim())row+=ch;
      }
    }
    lines.push(row.trimEnd());
  }
  return lines;
}
function draw(){
  frame=0;
  const [cn,en,color]=palette[season], image=works[work].querySelector('img');
  const value=note.value.trim(),size=chars(note.value.slice(0,1200)).length;
  const over=size>160||note.value.length>1200;
  save.disabled=true;statusLine.textContent='';
  el('limit').textContent=(over?'160+':size)+' / 160';el('limit').classList.toggle('over',over);
  note.setAttribute('aria-invalid',String(over));
  el('credit').href='https://www.clevelandart.org/art/'+works[work].dataset.leaf;
  el('verse-note').textContent=verse<0?'':verses[verse][0]+' '+verses[verse][1];
  seasons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===season)));
  works.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===work)));
  const memory=over?'':value;
  ctx.font=`44px ${serif}`;
  let rows=linesFor(memory,1020);
  const tall=rows.length>10;
  if(tall)rows=[];
  const quoteY=980+Math.max(2,rows.length)*61;
  canvas.height=quoteY+(verse<0?152:350);
  const H=canvas.height;
  ctx.fillStyle='#fff7e6';ctx.fillRect(0,0,1200,H);
  ctx.strokeStyle='#c69864';ctx.lineWidth=2;ctx.strokeRect(25,25,1150,H-50);
  function line(y){ctx.fillStyle='#d6b583';ctx.fillRect(82,y,1036,2);}
  function label(str,x,y,font,ink,align='left',width=1036){ctx.font=font;ctx.fillStyle=ink;ctx.textAlign=align;ctx.fillText(str,x,y,width);}
  label('2026   /   '+en.toUpperCase(),82,105,`bold 39px ${serif}`,color);
  label('THE THIRD CUP',1012,101,`bold 25px ${serif}`,'#79533b','right');
  ctx.fillStyle='#aa3224';ctx.fillRect(1048,54,66,69);label(cn,1081,105,`bold 44px ${serif}`,'#fff1d8','center');
  const ready=image.complete && image.naturalWidth>0;
  if(ready){
    const ratio=Math.min(1036/image.naturalWidth,720/image.naturalHeight);
    const w=image.naturalWidth*ratio,h=image.naturalHeight*ratio;
    ctx.drawImage(image,(1200-w)/2,148+(720-h)/2,w,h);
  }
  label('MY 2026    /    我想记住的那一天',84,939,`bold 27px ${sans}`,color);
  if(!value&&!over)label(text('Your memory will appear here…','你写下的那件事，会留在这里。'),84,1022,`italic 38px ${serif}`,'#876e54');
  rows.forEach((line,i)=>label(line,84,1017+61*i,`44px ${serif}`,'#372b24'));
  line(quoteY);
  if(verse>=0){
    const [zhLine,enLine,who,author]=verses[verse];
    label(zhLine,84,quoteY+72,`44px ${serif}`,color);
    label(enLine,84,quoteY+132,`italic 32px ${serif}`,'#433227');
    label(who+'   /   '+author,84,quoteY+184,`25px ${sans}`,'#765238');
  }
  label('查士标  ·  Zha Shibiao, 1684     /     The Cleveland Museum of Art     /     '+works[work].dataset.leaf+'  ·  CC0',84,H-62,`23px ${sans}`,'#72553e');
  if(!ready)statusLine.textContent=text('Waiting for the painting. If it fails to load, choose another.','正在等画作载入，如未显示请换一幅。');
  else if(over||tall)statusLine.textContent=text('Please keep your note to 160 characters and 10 lines. Nothing will be cut off.','请缩短到 160 字、10 行以内，不会自动截断原文。');
  else if(!value)statusLine.textContent=text('Write a line to enable download.','写下一句话，就能保存了。');
  else save.disabled=false;
}
function scheduleDraw(){save.disabled=true;if(!frame)frame=requestAnimationFrame(draw);}
function refresh(){
  note.placeholder=text('I still remember the afternoon when…','我还记得那天下午……');
  poem.replaceChildren(...verses.map((v,i)=>new Option(zh?v[2]:v[3].split(' · ')[1],String(i))),new Option(text('No verse','不加诗句'),'-1'));
  poem.value=String(verse);scheduleDraw();
}
seasons.forEach((b,i)=>b.addEventListener('click',()=>{season=i;work=palette[i][3];verse=i;refresh();}));
works.forEach((b,i)=>{
  b.addEventListener('click',()=>{work=i;scheduleDraw();});
  b.querySelector('img').addEventListener('load',()=>{if(i===work)scheduleDraw();});
});
note.addEventListener('input',scheduleDraw);
poem.addEventListener('change',()=>{verse=Number(poem.value);scheduleDraw();});
el('erase').addEventListener('click',()=>{note.value='';scheduleDraw();note.focus();});
save.addEventListener('click',()=>{
  if(save.disabled)return;
  const a=document.createElement('a');a.download='my-2026-'+seasons[season].dataset.quarter+'.png';
  try{
    a.href=canvas.toDataURL('image/png');if(!a.href.startsWith('data:image/png;'))throw Error();
    document.body.append(a);a.click();a.remove();
    statusLine.textContent=text('Download requested. If needed, press and hold the image to save it.','已请求下载。如浏览器未保存，可长按卡片试试。');
  }catch{statusLine.textContent=text('Image export failed. Try another browser.','图片导出失败，请尝试其他浏览器。');}
});
onLocale=refresh;setLocale();document.querySelector('.desk').hidden=false;
