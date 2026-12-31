const el=id=>document.getElementById(id);
const canvas=el('paper'), ctx=canvas.getContext('2d');
const note=el('memory'),poem=el('poem'),save=el('save-card'),statusLine=el('card-status');
const sign=el('signature'),openPNG=el('show-png'),viewer=el('png-viewer'),pngImage=el('png-image');
let customWork=false,customVerse=false;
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
function chars(s,cap=Infinity){
  const result=[];
  if(seg){
    for(const item of seg.segment(s)){result.push(item.segment);if(result.length>=cap)break;}
  }else{
    for(const c of s){
      const last=result.at(-1)||'';
      if(last && (/^[\p{M}\p{Emoji_Modifier}\u200d\uFE0F]$/u.test(c)||last.endsWith('\u200d')||(/^\p{Regional_Indicator}$/u.test(last)&&/^\p{Regional_Indicator}$/u.test(c))))result[result.length-1]+=c;
      else{if(result.length>=cap)break;result.push(c);}
    }
  }
  return result;
}
const opening=/^[（《「『【“‘〈〔(\[]/u,closing=/^[，。！？、；：）》」』】”’〉〕…,.!?:;)\]]/u;
function linesFor(s,width){
  const lines=[];
  for(const line of s.split('\n')){
    const glyphs=chars(line.trim());
    if(!glyphs.length){lines.push('');continue;}
    const word=g=>/^[\p{Script=Latin}0-9’'_-]/u.test(g||'');
    let pos=0;
    while(pos<glyphs.length){
      let end=pos;
      while(end<glyphs.length&&ctx.measureText(glyphs.slice(pos,end+1).join('')).width<=width)end++;
      if(end===pos)end++;
      if(end<glyphs.length){
        let cut=end;
        while(cut>pos && word(glyphs[cut-1]) && word(glyphs[cut]))cut--;
        if(cut>pos)end=cut;
        // Keep closing marks with the preceding word and opening marks with the next.
        while(end>pos+1&&(closing.test(glyphs[end])||opening.test(glyphs[end-1]))){
          end--;
          let start=end;
          while(start>pos&&word(glyphs[start])&&word(glyphs[start-1]))start--;
          if(start>pos)end=start;
        }
        const rest=glyphs.slice(end).join('').trimStart();
        if(chars(rest).length===1 && end>pos+2){
          let start=end-1;
          while(start>pos+1&&(!glyphs[start].trim()||closing.test(glyphs[start])||word(glyphs[start])&&word(glyphs[start-1])))start--;
          if(!word(glyphs[start-1])&&!opening.test(glyphs[start-1])&&ctx.measureText(glyphs.slice(start).join('')).width<=width)end=start;
        }
      }
      lines.push(glyphs.slice(pos,end).join('').trimEnd());
      pos=end;while(pos<glyphs.length&&!glyphs[pos].trim())pos++;
    }
  }
  return lines;
}
function draw(){
  frame=0;
  const [cn,en,color]=palette[season], image=works[work].querySelector('img');
  const units=chars(note.value,321),signed=chars(sign.value,65);
  const size=units.length,over=size>160,badSign=signed.length>32;
  const value=units.slice(0,160).join('').trim(),signature=signed.slice(0,32).join('').trim();
  save.disabled=openPNG.disabled=true;statusLine.textContent='';
  const artwork=works[work].querySelector('span');
  const name=artwork.dataset.zh+' · '+artwork.dataset.enTitle;
  if(el('chosen-art').textContent!==name)el('chosen-art').textContent=name;
  el('credit').href='https://www.clevelandart.org/art/'+works[work].dataset.leaf;
  el('verse-note').textContent=verse<0?'':verses[verse][0]+' '+verses[verse][1];
  seasons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===season)));
  works.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===work)));
  ctx.font=`44px ${serif}`;
  const allRows=value?linesFor(units.join('').trim(),1020):[];
  const tall=allRows.length>10,invalid=over||tall||badSign;
  const rows=over?linesFor(value,1020).slice(0,10):allRows.slice(0,10);
  const unitsLabel=size>=321?'320+':String(size),lineLabel=size>=321?'≥'+allRows.length:allRows.length;
  el('limit').textContent=text(`${unitsLabel}/160 characters · ${lineLabel}/10 lines`,`${unitsLabel}/160 字 · ${lineLabel}/10 行`);
  el('sign-limit').textContent=`${signed.length>=65?'64+':signed.length}/32`;
  note.setAttribute('aria-invalid',String(over||tall));sign.setAttribute('aria-invalid',String(badSign));
  const explain=over?text('Please shorten your note to 160 characters.','请将回忆缩短到 160 字以内。'):tall?text(`Your note takes ${allRows.length} lines. Remove a line break or shorten it to fit 10.`,`排版后共 ${allRows.length} 行，请减少换行或缩短到 10 行以内。`):'';
  const signError=badSign?text('Use 32 characters or fewer for your signature.','署名请控制在 32 字以内。'):'';
  el('note-error').textContent=explain;el('sign-error').textContent=signError;
  el('proof-error').textContent=invalid?text('Partial preview only. Your full text is still in the editor.','这里只预览能放下的部分，完整内容仍在输入框里。'):'';
  const signY=986+Math.max(2,rows.length)*61;
  const quoteY=signY+(signature?70:0);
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
  if(signature)label('— '+signature,1116,signY+26,`italic 35px ${serif}`,color,'right',1020);
  line(quoteY);
  if(verse>=0){
    const [zhLine,enLine,who,author]=verses[verse];
    label(zhLine,84,quoteY+72,`44px ${serif}`,color);
    label(enLine,84,quoteY+132,`italic 32px ${serif}`,'#433227');
    label(who+'   /   '+author,84,quoteY+184,`25px ${sans}`,'#765238');
  }
  label('查士标  ·  Zha Shibiao, 1684     /     The Cleveland Museum of Art     /     '+works[work].dataset.leaf+'  ·  CC0',84,H-62,`23px ${sans}`,'#72553e');
  if(!ready)statusLine.textContent=text('Waiting for the painting. If it fails to load, choose another.','正在等画作载入，如未显示请换一幅。');
  else if(invalid)statusLine.textContent=explain||signError;
  else if(!value)statusLine.textContent=text('Write a line to enable download.','写下一句话，就能保存了。');
  else save.disabled=openPNG.disabled=false;
}
function scheduleDraw(){save.disabled=openPNG.disabled=true;if(!frame)frame=requestAnimationFrame(draw);}
function refresh(){
  note.placeholder=text('I still remember the afternoon when…','我还记得那天下午……');
  poem.replaceChildren(...verses.map((v,i)=>new Option(zh?v[2]:v[3].split(' · ')[1],String(i))),new Option(text('No verse','不加诗句'),'-1'));
  poem.value=String(verse);scheduleDraw();
}
function pairSeason(){
  if(!customWork)work=palette[season][3];
  if(!customVerse)verse=season;
  refresh();
}
seasons.forEach((b,i)=>b.addEventListener('click',()=>{if(season!==i){season=i;pairSeason();}}));
el('restore').addEventListener('click',()=>{customVerse=customWork=false;pairSeason();});
works.forEach((b,i)=>{
  const title=b.querySelector('span');title.dataset.enTitle=title.textContent;
  b.addEventListener('click',()=>{work=i;customWork=true;scheduleDraw();});
  b.querySelector('img').addEventListener('load',()=>{if(i===work)scheduleDraw();});
});
note.addEventListener('input',scheduleDraw);
sign.addEventListener('input',scheduleDraw);
el('remove-sign').addEventListener('click',()=>{sign.value='';scheduleDraw();sign.focus();});
poem.addEventListener('change',()=>{verse=Number(poem.value);customVerse=true;scheduleDraw();});
el('erase').addEventListener('click',()=>{note.value='';scheduleDraw();note.focus();});
openPNG.addEventListener('click',()=>{
  if(openPNG.disabled)return;
  try{
    const data=canvas.toDataURL('image/png');if(!data.startsWith('data:image/png;'))throw Error();
    pngImage.src=data;viewer.showModal();
  }catch{statusLine.textContent=text('Could not open the PNG. Try the download button.','图片无法打开，请尝试下载按钮。');}
});
viewer.addEventListener('close',()=>pngImage.removeAttribute('src'));
save.addEventListener('click',()=>{
  if(save.disabled)return;
  const a=document.createElement('a');a.download='my-2026-'+seasons[season].dataset.quarter+'.png';
  try{
    a.href=canvas.toDataURL('image/png');if(!a.href.startsWith('data:image/png;'))throw Error();
    document.body.append(a);a.click();a.remove();
    statusLine.textContent=text('Download requested. If it didn’t save, choose “Open PNG” below the download button.','已请求下载。如果没有保存，请点「打开 PNG，长按保存」。');
  }catch{statusLine.textContent=text('Image export failed. Try another browser.','图片导出失败，请尝试其他浏览器。');}
});
onLocale=refresh;setLocale();document.querySelector('.desk').hidden=false;
