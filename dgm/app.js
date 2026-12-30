const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search), audience=params.has('audience');
const host=audience?window.opener:null;
const icons={
 list:'M5 5h15M5 12h15M5 19h15M2 5h.1M2 12h.1M2 19h.1',
 prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7M19 5v14',x:'M5 5l14 14M19 5 5 19',
 screens:'M2 4h13v4M2 4v11h6m1 0v4H5m6-9h11v10H11z',
 notes:'M5 2h14v16l-4 4H5zM9 8h6m-6 4h6m-6 4h3',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 cc:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m6 5c-5-3-5 9 0 6m7-6c-5-3-5 9 0 6'
};
for(const el of document.querySelectorAll('[data-icon]')){
  el.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[el.dataset.icon]}"/></svg>`);
  if(el.title)el.setAttribute('aria-label',el.title);
}
const first=i=>cuts.findIndex(c=>c.i===i);
const stage=$('screen'),frame=$('frame'),actions=$('actions');
const display=audience?null:presenterDisplay(onKey);
const settings={children:5,budget:50,prune:false,food:1,pick:0,total:100};
let current=-1,cc=params.get('cc')!=='0',ready=false;
const live=['cover','patch','designer','machine','synthesis','loop','bench','feedback','safety','lessons','sources'];
function locate(){
  const [key,number]=location.hash.slice(1).split('/');
  const index=sceneList.findIndex((scene,pos)=>scene.id===key||key===String(pos+1));
  return index===-1?0:first(index)+clamp((parseInt(number,10)||1)-1,0,sceneList[index].lines.length-1);
}
function resize(){
  const box=stage.getBoundingClientRect();
  frame.style.setProperty('--scale',Math.min(box.width/1600,box.height/900));
}
function actionElement(key,tagName,left,top,width){
  let element=$('action-'+key);
  if(!element){element=document.createElement(tagName);element.id='action-'+key;actions.append(element);}
  element.style.left=left+'px';element.style.top=top+'px';element.style.width=width+'px';
  return element;
}
function choice(key,left,top,width,word,handler,hit=false){
  const button=actionElement(key,'button',left,top,width);
  button.className=hit?'hit':'';button.textContent=word;button.onclick=handler;
}
function link(word,left,top,width,url){
  const anchor=actionElement('link'+top+left,'a',left,top,width);
  anchor.href=url;anchor.textContent=word;anchor.target='_blank';anchor.rel='noopener';
}
function range(key,word,min,max,step,value,left,top,width,color){
  const slider=actionElement(key,'input',left,top,width);
  Object.assign(slider,{type:'range',min,max,step,value});slider.setAttribute('aria-label',word);
  slider.style.setProperty('--fill',color);slider.style.setProperty('--pos',(value-min)/(max-min)*100+'%');
  slider.oninput=()=>change(key,Number(slider.value),true);
  slider.onchange=()=>slider.blur();
}
function change(key,value,instant=false){
  if(key==='prune')actions.replaceChildren();
  settings[key]=value;cue(current,instant);
}
function clean(on){document.body.classList.toggle('clean',audience||on);resize();}
function toggleNotes(on=$('notes').hidden){
  $('notes').hidden=!on;$('note').setAttribute('aria-pressed',on);resize();
  if(on)follow();
}
function follow(){
  const focus=$('noteLines').querySelector('[aria-current=true]');
  if(focus&&!$('notes').hidden)focus.scrollIntoView({block:'nearest'});
}
function annotate(cut,changed){
  if(changed){
    $('noteTitle').textContent=cut.scene.title;$('direction').textContent=cut.scene.direction;
    $('noteLines').innerHTML=cut.scene.lines.map((phrase,index)=>`<button data-line="${first(cut.i)+index}">${lineHTML(phrase)}</button>`).join('');
    $('scriptLink').href='?script=1#'+cut.scene.id;$('notes').scrollTop=0;
    $('chapters').querySelectorAll('button').forEach(button=>button.setAttribute('aria-current',Number(button.dataset.goto)===cut.i));
    $('act').textContent=acts.filter(([start])=>start<=cut.i).pop()[1];
  }
  [...$('noteLines').children].forEach((button,index)=>button.setAttribute('aria-current',index===cut.k));
  follow();
  $('back').disabled=!current;$('forward').disabled=cut.i===sceneList.length-1;
  $('sceneLabel').textContent=`${cut.scene.title}　${cut.k+1} / ${cut.scene.lines.length}`;
  $('nextText').textContent=current===cuts.length-1?'처음부터':'다음 구절';
  $('slider').value=current;$('slider').setAttribute('aria-valuetext',$('sceneLabel').textContent);
  $('timeline').style.setProperty('--percent',100*current/(cuts.length-1)+'%');
  $('cc').setAttribute('aria-pressed',cc);
}
function caption(cut){
  const target=$('captions');target.hidden=!cc;
  let line=cut.line;
  if(cut.scene.id==='patch'&&cut.k===2&&settings.total!==100)line='이 입력에서는 정답입니다. *100원*으로 움직여 보세요.';
  if(cut.scene.id==='safety'&&cut.k===2&&settings.pick)line=`*#${settings.pick} 선택*  ·  ${settings.pick===114?'만점의 근거부터 확인해 보겠습니다.':'실제 호출과 대조한 쪽을 골랐습니다.'}`;
  if(settings.prune&&cut.scene.id==='lineage'&&cut.k)line='4번을 버리면 *64번으로 이어진 이 경로*가 통째로 사라집니다.';
  if(cut.scene.id==='darwin'&&cut.k===4)line=settings.food?'틈 속의 벌레에는 *가는 부리*가 유리합니다. 먹이를 다시 바꿔 보세요.':'씨앗이 많아지면 *굵은 부리* 쪽으로 분포가 달라집니다.';
  const html='<span>'+lineHTML(line)+'</span>';
  if(target.innerHTML!==html){
    target.innerHTML=html;
    if(cc&&!reduced.matches)target.firstChild.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
  }
  surface.setAttribute('aria-label',cut.scene.title+'. '+target.textContent);
}
function cue(index,instant=false,remote=false){
  if(!ready||!cuts[index])return;
  const cut=cuts[index],before=cuts[current],changed=!before||before.i!==cut.i;
  if(index!==current){
    actions.replaceChildren();
    if(!remote){
      settings.prune=false;
      if(changed||cut.k===0){settings.food=1;settings.children=5;settings.budget=50;settings.pick=0;}
      settings.total=100;
      if(cut.scene.id==='safety'&&cut.k===1)settings.pick=0;
    }
  }
  const duration=index===current?520:changed?880:cut.scene.id==='lineage'?1080:790;
  current=index;
  if(location.hash!==address(cut))history.replaceState(null,'',address(cut));
  caption(cut);
  roll(compose(cut),instant?0:duration,live.includes(cut.scene.id));
  if(!audience){annotate(cut,changed);display.sync(index,cc,settings);}
}
function advance(dir=1){cue(current===cuts.length-1&&dir===1?0:current+dir);}
function jump(index){if(sceneList[index])cue(first(index));}
function overview(){
  if($('menu').open)return $('menu').close();
  $('menu').showModal();$('chapters').querySelector('[aria-current=true]').focus();
}
async function fullscreen(){
  if(document.fullscreenElement)return document.exitFullscreen();
  if(display&&display.active())return $('focusDisplay').click();
  try{await document.documentElement.requestFullscreen();}
  catch{if(host)send({type:'dgm-fullscreen-error'});else clean(true);}
}
function onKey(key){
  if(!ready||current<0)return;
  const index=cuts[current].i;
  switch(key){
    case 'arrowright':case ' ':advance();break;
    case 'arrowleft':advance(-1);break;
    case 'pageup':jump(index-1);break;
    case 'pagedown':jump(index+1);break;
    case 'home':jump(0);break;
    case 'end':cue(cuts.length-1);break;
    case 'r':jump(index);break;
    case 'c':cc=!cc;cue(current,true);break;
    case 'o':overview();break;
    case 'h':clean(!document.body.classList.contains('clean'));break;
    case 'n':clean(false);toggleNotes();break;
    case 'p':$('present').click();break;
    case 'f':fullscreen();break;
  }
}
function send(data){if(host&&!host.closed)host.postMessage(data,displayOrigin);}
function announce(){send({type:'dgm-ready',full:!!document.fullscreenElement});}
function scriptView(){
  document.body.className='script';
  document.body.innerHTML=`<article><h1>Darwin Gödel Machine</h1><p>발표 대본 · ${sceneList.length}장면 / ${cuts.length}구절</p>${sceneList.map((scene,index)=>`<section id="${scene.id}"><h2><a href="?cc=1#${scene.id}">${index+1}. ${scene.title} ↗</a></h2>${scene.lines.map(word=>`<p>${lineHTML(word)}</p>`).join('')}<aside>${scene.direction}</aside></section>`).join('')}<h2>자료 출처</h2>
  <p><a href="https://arxiv.org/html/2505.22954v3">논문 v3</a> · <a href="https://openreview.net/forum?id=pUpzQZTvGY">OpenReview</a> · <a href="https://github.com/jennyzzt/dgm">공식 코드</a></p>
  <p>방법 §3, 부록 C · 평가 §4 · 결과 Figure 2 · 계보 Figure 3 · 전이 Figure 4 · 대조 실험 Table 1 · 편집기 부록 G · 채점 우회 부록 H</p>
  <p><a href="https://darwin-online.org.uk/converted/published/1859_Origin_F373/1859_Origin_F373.html">다윈 『종의 기원』 4장</a> · <a href="https://plato.stanford.edu/entries/goedel-incompleteness/">괴델의 불완전성 정리</a> · <a href="https://arxiv.org/abs/cs/0309048">Schmidhuber, Gödel Machines</a></p>
  <p>공개 도메인 사진 · <a href="https://commons.wikimedia.org/wiki/File:Charles_Darwin_photograph_by_Julia_Margaret_Cameron,_1868.jpg">다윈, J. M. Cameron (1868)</a> · <a href="https://commons.wikimedia.org/wiki/File:1925_kurt_g%C3%B6del.png">괴델, 작가 미상 (1925)</a></p>
  <p>발표 프레임과 전환 엔진 · <a href="https://uye01.github.io/hankyeol-presentation/paper-you-should-read/dssd/">DSSD 발표</a> 제공본을 바탕으로 구성</p></article>`;
  const section=$(location.hash.slice(1));if(section)section.scrollIntoView();
}
function setup(){
  new ResizeObserver(resize).observe(stage);
  stage.onpointermove=event=>{
    if(current<0||cuts[current].scene.id!=='cover'||reduced.matches)return;
    const box=frame.getBoundingClientRect();
    pointer.left=(event.clientX-box.left)*1600/box.width;
    pointer.top=(event.clientY-box.top)*900/box.height;
  };
  stage.onpointerleave=()=>{pointer.left=-1000;};
  $('back').onclick=()=>advance(-1);$('next').onclick=()=>advance();
  $('forward').onclick=()=>jump(cuts[current].i+1);$('note').onclick=()=>toggleNotes();
  $('hideNotes').onclick=()=>toggleNotes(false);$('cc').onclick=()=>onKey('c');$('full').onclick=fullscreen;
  $('exitMenu').onclick=overview;$('browse').onclick=overview;
  $('slider').max=cuts.length-1;
  $('slider').oninput=event=>cue(Number(event.target.value),true);
  $('slider').onchange=event=>event.target.blur();
  $('ticks').innerHTML=sceneList.slice(1).map((_,pos)=>`<i style="left:${first(pos+1)*100/(cuts.length-1)}%"></i>`).join('');
  $('chapters').innerHTML=acts.map(([start,title],index)=>`<section><b>${title}</b>${sceneList.slice(start,acts[index+1]?acts[index+1][0]:sceneList.length).map((scene,pos)=>`<button data-goto="${start+pos}">${aligned(start+pos+1)}　${scene.title}</button>`).join('')}</section>`).join('');
  $('chapters').onclick=event=>{const button=event.target.closest('button');if(button){$('menu').close();jump(Number(button.dataset.goto));}};
  $('menu').onclick=event=>{if(event.target===$('menu'))$('menu').close();};
  $('noteLines').onclick=event=>{const button=event.target.closest('button');if(button)cue(Number(button.dataset.line));};
  document.addEventListener('fullscreenchange',()=>{clean(!!document.fullscreenElement);if(host)announce();});
  document.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey||$('menu').open||!ready)return;
    const key=event.shiftKey&&event.key===' '?'arrowleft':event.key.toLowerCase();
    if(![' ','arrowleft','arrowright','home','end','pageup','pagedown','c','r','o','h','p','n','f'].includes(key))return;
    const target=event.target instanceof Element?event.target:document.body;
    if(target.matches('input')&&['arrowleft','arrowright','home','end'].includes(key))return;
    if(key===' '&&target.matches('button:focus-visible'))return;
    event.preventDefault();if(event.repeat)return;
    if(host&&key!=='f')send({type:'dgm-key',key});else onKey(key);
  });
  document.addEventListener('click',event=>{const button=event.target.closest('button');if(button&&event.detail)button.blur();},true);
  let touch=null,swiped=0;
  const move=direction=>host?send({type:'dgm-key',key:direction>0?'arrowright':'arrowleft'}):advance(direction);
  stage.addEventListener('touchstart',event=>{touch=!event.target.closest('button,a,input')&&event.touches.length===1?event.touches[0]:null;},{passive:true});
  stage.addEventListener('touchend',event=>{
    if(!touch)return;
    const distance=event.changedTouches[0].clientX-touch.clientX;
    if(Math.abs(distance)>60&&Math.abs(distance)>2*Math.abs(event.changedTouches[0].clientY-touch.clientY)){swiped=Date.now();move(distance<0?1:-1);}
    touch=null;
  });
  stage.onclick=event=>{if(event.target.closest('button,a,input')||Date.now()-swiped<400||!ready)return;
    if(host&&!document.fullscreenElement)fullscreen();else move(1);
  };
  window.addEventListener('hashchange',()=>{if(!host)cue(locate());});
  if(audience){
    actions.inert=true;
    window.addEventListener('message',event=>{
      if(!ready||!fromDisplay(event,host)||!event.data||event.data.type!=='dgm-frame')return;
      const data=event.data;if(!Number.isInteger(data.index)||!cuts[data.index])return;
      if(settings.prune!==data.settings.prune)actions.replaceChildren();
      cc=!!data.cc;Object.assign(settings,data.settings);waveOffset=performance.timeOrigin-data.epoch;cue(data.index,false,true);
    });
  }
  reduced.addEventListener('change',()=>cue(current,true));
  clean(params.has('clean'));resize();
  if(params.has('notes')&&!audience)toggleNotes(true);
  $('controls').inert=true;
  mediaReady.then(()=>{ready=true;$('controls').inert=false;if(host)announce();else cue(locate(),true);});
}
if(params.has('script'))scriptView();else setup();
