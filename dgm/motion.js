

const white='#f4f5f7',muted='#a7afbf',subtle='#758195',grid='#28303c',ink='#000000';
const aqua='#66f4db',purple='#b09bff',gold='#ffb967',blue='#72afff',red='#ff8268';
const palette=[aqua,gold,blue,red,purple,'#e4f28b'];
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(t,b));
const mix=(a,b,f)=>a+(b-a)*f;
const smooth=t=>t*t*(3-2*t);
const fix=(x,n=2)=>x.toFixed(n).replace('-','−');
const aligned=(s,n=2)=>String(s).padStart(n,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const surface=document.querySelector('#image');
const ctx=surface.getContext('2d',{alpha:false});
const face='Pretendard,Arial,sans-serif',mono='ui-monospace,"SFMono-Regular",Consolas,monospace';
const art={};
const tau=Math.PI*2;
let waveOffset=0;
const mediaReady=Promise.allSettled([document.fonts.load('600 42px Pretendard'), ...['darwin','godel'].map(name=>{
  const image=new Image();art[name]=image;image.src=name+'.jpg';return image.decode();
})]);
const layers={};
let reveal=1;
let building,showing=new Map(),raf=0;
function put(key,params,paint,alpha=1,delay=0){
  if(building.has(key))throw Error('Duplicate visual '+key);
  building.set(key,{params,paint,alpha,delay});
}
function compose(cut){
  building=new Map();
  const {scene,i,k}=cut;
  layers[scene.id](k);
  return building;
}
function paintFrame(nodes){
  ctx.setTransform(surface.width/1600,0,0,surface.height/900,0,0);
  ctx.fillStyle=ink;ctx.fillRect(0,0,1600,900);
  ctx.save();ctx.beginPath();ctx.rect(0,0,1600,756);ctx.clip();
  for(const obj of nodes.values()){
    if(obj.alpha<=.001) continue;
    ctx.save();ctx.globalAlpha=obj.alpha;
    if(obj.rise)ctx.translate(0,obj.rise);
    reveal=obj.reveal===undefined?1:obj.reveal;
    obj.paint(...obj.params);
    ctx.restore();
  }
  ctx.restore();
}
function roll(target,ms=680,continuous=false){
  cancelAnimationFrame(raf);

  function hold(){
    showing=target;
    paintFrame(target);
    if(continuous&&!reduced.matches)raf=requestAnimationFrame(hold);
  }
  if(!showing.size||reduced.matches||!ms)return hold();
  const from=showing, start=performance.now();
  const leaving=[...from].filter(([id])=>!target.has(id));
  function step(now){
    const fraction=clamp((now-start)/ms);
    if(fraction>=1)return hold();
    const visible=new Map();
    for(const [key,a] of leaving){
      const t=smooth(clamp(fraction/.42));
      if(t<1)visible.set(key,{...a,alpha:a.alpha*(1-t),rise:(a.rise||0)-t*10});
    }
    for(const [key,b] of target){
      const a=from.get(key);
      const s=clamp((fraction-b.delay)/(1-b.delay));
      if(a&&a.params.length===b.params.length){
        const f=smooth(s);
        visible.set(key,{...b,params:b.params.map((v,j)=>mix(a.params[j],v,f)),alpha:mix(a.alpha,b.alpha,f),rise:(a.rise||0)*(1-f),reveal:mix(a.reveal===undefined?1:a.reveal,1,f)});
      }else{
        const f=smooth(clamp((s-.13)/.76));
        visible.set(key,{...b,alpha:f*b.alpha,rise:(1-f)*19,reveal:f});
      }
    }
    showing=visible;paintFrame(visible);
    raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}
function textAt(value,x,y,size,color=white,weight=540,align='left',width=1500,font=face,space=0){
  ctx.font=weight+' '+size+'px '+font;
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.letterSpacing=space+'px';
  ctx.fillText(value,x,y,width);ctx.letterSpacing='0px';
}
function label(id,value,x,y,size,color=white,weight=590,align='left',width=1450,opacity=1,delay=0){
  put('type/'+id+'/'+value,[x,y,size,width],(xx,yy,ss,ww)=>{
    textAt(value,xx,yy,ss,color,weight,align,ww,face,ss>44?-ss*.035:-.3);
  },opacity,delay);
}
const mid=(id,value,x,y,size,color=white,width=1400,alpha=1,weight=610)=>label(id,value,x,y,size,color,weight,'center',width,alpha);
function tag(id,value,x,y,color=muted,align='left',size=20,alpha=1){
  put('tag/'+id+'/'+value,[x,y,size],(a,b,s)=>textAt(value.replace(/[a-z]+/g,s=>s.toUpperCase()),a,b,s,color,620,align,1500,face,s*.125),alpha);
}
function line(x,y,u,v,color=grid,w=2,dash=[]){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
}
function circle(x,y,r,col,fill=true,w=2){
  ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,tau);
  if(fill){ctx.fillStyle=col;ctx.fill();}else{ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();}
}
function glow(x,y,r,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function node(x,y,col,r=8){
  glow(x,y,r*3.7,col+'4a');circle(x,y,r+3,ink);circle(x,y,r,col);
}
function rect(x,y,w,h,color,stroke=0,r=0){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke();}
  else{ctx.fillStyle=color;ctx.fill();}
}
function rule(id,x,y,u,v,c=grid,weight=2,alpha=1){
  put('rule/'+id,[x,y,u,v,weight],(a,b,d,e,w)=>line(a,b,mix(a,d,reveal),mix(b,e,reveal),c,w),alpha);
}
function graph(pts,color,w=4,dash=[]){
  if(!pts.length)return;
  ctx.beginPath();ctx.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
  ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;
  ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
}
function midway(key,word,second,accent=aqua){
  mid(key,word,800,335,112,white,1440);
  mid(key+'2',second,800,475,112,accent,1440);
}
function seeded(seed){
  let n=seed;
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return (n+.5)/4294967296;};
}
