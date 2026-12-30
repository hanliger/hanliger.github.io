const center=(key,word,left,top,size,color=white,width=1380)=>mid(key,word,left,top,size,color,width);
const heading=(key,title,subtitle)=>{
  tag('topic',key,112,87,aqua);
  label('title',title,108,167,62,white,720);
  if(subtitle)label('detail',subtitle,112,234,30,muted);
};
function trace(key,points,color=aqua,width=4,delay=0,alpha=1,dashed=false){
  put('path/'+key,points.flat(),(...values)=>{
    const end=(points.length-1)*reveal, index=Math.floor(end), part=end-index;
    const path=Array.from({length:index+1},(_,pos)=>values.slice(pos*2,pos*2+2));
    if(part)path.push(path[index].map((num,axis)=>mix(num,values[index*2+2+axis],part)));
    graph(path,color,width,dashed?[10,12]:[]);
  },alpha,delay);
}
function arc(key,left,top,right,bottom,color=aqua,bend=0,delay=0,alpha=1){
  const points=Array.from({length:49},(_,pos)=>{
    const part=pos/48;
    return [mix(left,right,part),mix(top,bottom,smooth(part))+4*bend*part*(1-part)];
  });
  trace(key,points,color,3,delay,alpha);
  put('pulse/'+key,[left,top,right,bottom,bend],(start,high,end,low,peak)=>{
    const progress=reduced.matches?1:((performance.now()+waveOffset)/2350+delay)%1;
    const ratio=Math.min(progress,reveal);
    if(!reduced.matches)node(mix(start,end,ratio),mix(high,low,smooth(ratio))+4*peak*ratio*(1-ratio),color,4);
  },alpha,delay);
}
function point(key,left,top,color=aqua,radius=12,alpha=1,delay=0){
  put('point/'+key,[left,top,radius],(cx,cy,size)=>node(cx,cy,color,size*reveal),alpha,delay);
}
function token(key,word,left,top,color=aqua,width=215,alpha=1){
  put('token/'+key,[left,top,width],(cx,cy,span)=>{
    rect(cx-span/2,cy-38,span,76,ink,0,38);
    rect(cx-span/2,cy-38,span,76,color,2,38);
  },alpha);
  mid(key,word,left,top,32,color,width-30,alpha);
}
function numeral(key,value,left,top,size,color=aqua,suffix='%',precision=0,align='center'){
  put('number/'+key,[value,left,top,size],(amount,cx,cy,fontSize)=>textAt(amount.toFixed(precision)+suffix,cx,cy,fontSize,color,700,align,780,face,-fontSize*.035));
}
function instruction(key,word,top=701){mid('hint/'+key,word,800,top,25,muted);}
function monoText(key,word,left,top,color=white,size=32,alpha=1){
  put('code/'+key+word,[left,top,size],(cx,cy,height)=>textAt(word,cx,cy,height,color,540,'left',1320,mono),alpha);
}
const pointer={left:-1000,top:0};
const branches=(()=>{
  const random=seeded(609), result=[];
  function grow(left,top,distance,angle,depth){
    const right=left+Math.cos(angle)*distance,bottom=top+Math.sin(angle)*distance;
    result.push({left,top,right,bottom,depth,phase:random()*tau,curve:(random()-.5)*distance*.65});
    if(depth>0){
      for(const side of [-1,1])grow(right,bottom,distance*(.69+.13*random()),angle+side*(.27+random()*.44),depth-1);
    }
  }
  grow(-50,335,150,-1.5,8);
  return result;
})();
function evolution(left,top,scale,spread){
  put('evolution',[left,top,scale,spread],(cx,cy,zoom,opening)=>{
    const time=reduced.matches?0:(performance.now()+waveOffset)*.0006;
    ctx.translate(cx,cy);ctx.scale(zoom,zoom);ctx.globalCompositeOperation='lighter';
    glow(-80,-55,410,'#0c4c964a');glow(140,-104,320,'#0c987333');
    const ramp=ctx.createLinearGradient(-380,240,280,-210);
    for(const [stop,colour] of [[0,'#935bff'],[.4,'#387dff'],[.72,'#20d9d4'],[1,'#aaffcd']])ramp.addColorStop(stop,colour);
    const opacity=ctx.globalAlpha;
    const sway=(xx,yy)=>{
      const horizontal=xx*opening+Math.sin(time+yy*.009)*(.04*(335-yy));
      const vertical=yy+Math.sin(xx*.013+time)*9;
      const dx=horizontal-(pointer.left-cx)/zoom,dy=vertical-(pointer.top-cy)/zoom;
      const force=!reduced.matches&&current>=0&&cuts[current].scene.id==='cover' ? .65*Math.exp(-(dx*dx+dy*dy)/17600) : 0;
      return [horizontal+force*dx,vertical+force*dy];
    };
    ctx.strokeStyle=ramp;ctx.fillStyle=ramp;
    for(const twig of branches){
      const {left,top,right,bottom,depth,phase,curve}=twig;
      const [sx,sy]=sway(left,top), [ex,ey]=sway(right,bottom);
      const strandCount=1+depth*2;
      for(let strand=0;strand<strandCount;strand++){
        const offset=(strand-depth)*3.4;
        ctx.beginPath();ctx.moveTo(sx+offset,sy);ctx.quadraticCurveTo((sx+ex)/2+curve+offset*Math.sin(time+phase+strand*.3),(sy+ey)/2+offset,ex+offset*.76,ey);
        ctx.globalAlpha=opacity*(depth>.5?.28:.67);ctx.lineWidth=depth>4?1.65:1.08;ctx.stroke();
      }
      for(let dot=0;dot<10;dot++){
        const ratio=(time*.24+phase+dot*.1)%1, drift=dot*dot*.33;
        const size=dot%4===0?3.3:1.75;
        ctx.globalAlpha=opacity*(.55+.4*Math.sin(time+dot+phase));
        ctx.fillRect(mix(sx,ex,ratio)+2*ratio*(1-ratio)*curve+drift*Math.cos(phase*3+dot),mix(sy,ey,ratio)+drift*Math.sin(phase+dot+time),size,size);
      }
      if(!depth){ctx.globalAlpha=opacity*(.6+.4*Math.sin(phase+time));ctx.beginPath();ctx.arc(ex,ey,1.7+phase*.34,0,tau);ctx.fill();}
    }
  });
}
layers.cover=step=>{
  evolution(step===2?1090:1150,385,step===2?.91:1.04,1+step*.1);
  tag('venue','ICLR 2026    /    PAPER REVIEW',112,94,aqua);
  if(step<2){
    ['Darwin','Gödel','Machine'].forEach((word,pos)=>label('cover'+pos,word,100,211+pos*127,step?140:131,pos===2?aqua:white,735));
    label('sub','Open-Ended Evolution of Self-Improving Agents',110,589,38,muted,510,'left',814);
    label('authors','Jenny Zhang    Shengran Hu    Cong Lu    Robert Lange    Jeff Clune',111,684,26,white,480,'left',800);
  }else{
    label('initials','DGM',100,284,174,aqua,760);
    label('idea','다음 에이전트를 만드는',110,460,55);
    label('idea2','에이전트',110,538,60,white,740);
  }
};
function cart(step){
  const whole=step===3, fixed=step>=4;
  const lines=['def price(total):',`    if total ${step>=3?'>=':'>'} 100:`, '        return total * 0.9','    return total'];
  tag('file','CART.PY     /     설명용 예시',115,162,muted);
  if(step>0)put('cursor',[110,whole?390:311,whole?730:730],(left,top,width)=>rect(left,top-35,width,70,whole?'#471f21':'#113531',0,6));
  lines.forEach((word,index)=>{
    monoText('line'+index,word,135,232+index*79,whole&&index===2?red:step&&index===1?aqua:white,41);
  });
  if(whole)rule('deleted',312,390,800,390,red,4);
  if(step){
    arc('input',845,310,1010,365,blue);
    const total=step===2||step===4?settings.total:100;
    const expected=total>=100?total*.9:total;
    const actual=total>100||fixed?expected:total;
    center('input',`price(${total})`,1232,230,45,muted);
    center('output',step===1?'?':whole?'오류':`${actual}원`,1232,367,108,step===1?white:!whole&&actual===expected?aqua:red);
    center('expected',step===1?'실행 결과':whole?'들여쓴 본문 없음':`기댓값 ${expected}원    ·    ${actual===expected?'통과':'실패'}`,1232,491,36,muted);
    if((step===2||step===4)&&cuts[current].scene.id==='patch'){
      range('total','입력 금액',80,120,10,total,1000,588,464,aqua);
      mid('amount','80원                    100원                    120원',1232,644,24,muted);
    }
  }
  if(step>=3)center('command',whole?'파일 전체 다시 쓰기':'문자열 교체     >   →   >=',469,632,40,whole?red:aqua);
}
layers.patch=cart;
layers.designer=step=>{
  const zoom=step===0;
  monoText('line1','    if total >= 100:',zoom?285:43,zoom?353:375,white,zoom?78:33);
  if(step>0){
    arc('tool',521,375,769,375,aqua);token('editor','문자열 교체',800,375,aqua,250);
    ['cart.py','search.py','parser.py'].forEach((name,index)=>{
      arc('file'+index,925,375,1224,221+index*154,blue,0,.1*index);
      monoText('file'+index,name,1245,221+index*154,blue,32);
    });
  }
  if(step>=2){token('self','agent.py',800,130,gold);arc('self',800,168,801,337,gold);}
  if(step>=3){arc('return',1300,561,801,583,aqua,95);arc('up',801,583,800,415,aqua);center('back','다음 편집기 설계',1080,588,32,aqua);}
};
function portrait(name,step){
  const solo=!step, left=solo?465:308, width=solo?411:316;
  put('photo/'+name,[left,340,width],(cx,cy,span)=>{
    const photo=art[name];if(!photo.naturalWidth)return;
    const height=span*photo.height/photo.width;
    ctx.drawImage(photo,cx-span/2,cy-height/2,span,height);
    const fade=ctx.createLinearGradient(0,cy+height*.22,0,cy+height*.5);
    fade.addColorStop(0,'#0000');fade.addColorStop(1,ink);ctx.fillStyle=fade;ctx.fillRect(cx-span/2-1,cy+height*.22,span+2,height*.28+2);
  });
  const darwin=name==='darwin';
  mid('person',darwin?'Charles Darwin':'Kurt Gödel',solo?1080:left,solo?321:563,solo?78:40,white);
  mid('year',darwin?'1859   ·   자연선택':'1931   ·   불완전성 정리',solo?1080:left,solo?427:620,solo?44:29,aqua);
}
function finch(key,left,top,fat,scale,alpha=1){
  put('finch/'+key,[left,top,scale],(cx,cy,zoom)=>{
    ctx.translate(cx,cy);ctx.scale(zoom,zoom);
    const bodyColor=fat?blue:aqua;
    ctx.fillStyle=bodyColor;
    ctx.fill(new Path2D('M-130 87Q-96 42 -79 -30C-46 -126 58 -102 80 -27L72 12Q31 30 19 88Q-60 122 -130 87'));
    ctx.fillStyle='#101e2c';ctx.fill(new Path2D('M-82 -15Q-21 -135 69 -32Q-5 -57 -82 -15'));
    circle(34,-28,11,ink);circle(38,-32,3,white);
    ctx.fillStyle=gold;ctx.fill(new Path2D(fat?'M74 -34Q136 -21 151 21L65 28Z':'M74 -21L187 6L67 11Z'));
    line(73,0,fat?151:187,fat?21:6,ink,2);
    for(let feather=0;feather<6;feather++)line(-55+feather*14,30,-83+feather*17,61,'#0b303c',3);
  },alpha);
}
layers.darwin=step=>{
  portrait('darwin',step);if(!step)return;
  const seeds=step===4?settings.food===0:true;
  const active=step>1;
  for(const [index,left] of [709,1280].entries()){
    const favored=!active||seeds===(index===0);
    finch(index,left,step<3?342:245,!index,favored?1.06:.8,favored?1:.4);
    mid('beak'+index,index?'가는 부리':'굵은 부리',left,step<3?512:393,35,index?aqua:blue,400,favored?1:.55);
  }
  if(active)put('food'+seeds,[988,step<3?337:240],(cx,cy)=>{
    ctx.translate(cx,cy);ctx.scale(reveal,reveal);
    if(seeds){ctx.fillStyle=gold;ctx.fill(new Path2D('M0 -54Q75 32 0 48Q-64 30 0 -54'));graph([[0,-54],[-8,7],[0,48]],ink,3);}
    else{graph([[-54,-67],[-35,30],[-50,64]],muted,12);graph([[54,-67],[35,30],[50,64]],muted,12);graph([[-8,32],[10,14],[-7,-15],[5,-32]],gold,13);}
  });
  if(step>=3){
    for(let pos=0;pos<24;pos++){
      const fat=pos<(seeds?18:6);
      point('generation'+pos,551+pos*39,504+(fat?-16:16),fat?blue:aqua,11,1,pos*.018);
    }
    mid('later','여러 세대 뒤의 분포  ·  설명용 예시',995,563,27,muted);
    if(step===4)choice('food',843,658,300,seeds?'벌레로 바꾸기':'씨앗으로 바꾸기',()=>change('food',seeds?1:0));
  }
};
layers.godel=step=>{
  portrait('godel',step);if(!step)return;
  if(step===4){
    mid('limit','체계 안에서',1000,210,48,muted);
    mid('limit1','증명도, 반증도',1000,342,85,white);
    mid('limit2','할 수 없는 문장',1000,455,85,gold);
    mid('condition','일관성  ·  효과적 공리화  ·  충분한 산술',1000,605,30,muted);return;
  }
  tag('analogy','문장에 주소 붙이기    /    비유',598,150,muted);
  ['오늘은 비가 온다.','17번 문장은 이 체계에서 증명할 수 없다.','내일은 눈이 온다.'].forEach((phrase,index)=>{
    const top=268+index*115, alpha=step===1||index===1?1:.24;
    mid('address'+index,String(16+index),631,top,45,aqua,90,alpha);
    label('sentence'+index,phrase,710,top,37,step>1&&index===1?gold:white,570,'left',803,alpha);
  });
  if(step>=2){rule('underline',710,417,771,417,gold,4);}
  if(step>=3){trace('ref',[[740,421],[740,453],[630,453],[630,418]],gold);trace('arr',[[617,433],[630,417],[643,433]],gold,4,.46);center('ref','자기참조  ·  self-reference',995,616,41,aqua);}
};
layers.machine=step=>{
  heading('SCHMIDHUBER   /   2003',step<4?'Gödel Machine':'Darwin Gödel Machine');
  token('self','agent.py',292,401,blue,260);
  if(step){arc('rewrite',423,401,687,401);token('copy','agent′.py',800,401,aqua,260);center('copy','사본 수정',551,342,30,muted);}
  if(step>=2){
    arc('gate',930,401,1170,401,step<4?gold:aqua);
    token('proof',step===4?'과제 평가':'이득 증명',1293,401,step===4?aqua:gold,255);
    center('benefit',step===4?'수정 → 실행 → 측정':'지금 수정할 때의 기대 효용   >   계속 탐색할 때의 기대 효용',800,615,41,step===3?gold:white);
    if(step===3)center('stuck','?',1293,288,78,gold);
  }
};
function family(step){
  const branches=[[746,238],[746,514],[1115,133],[1115,331],[1115,517],[1432,473],[1432,627]];
  const parents=[[389,376],[389,376],branches[0],branches[0],branches[1],branches[4],branches[4]];
  const count=[0,2,5,7][step];
  for(let pos=0;pos<count;pos++){
    const color=pos<4&&pos!==1?purple:aqua;
    arc('family'+pos,...parents[pos],...branches[pos],color,0,pos*.05);point('child'+pos,...branches[pos],color,15,1,pos*.05);
  }
  point('root',389,376,aqua,23);
}
layers.synthesis=step=>{
  family(step);center('self','자기 수정',241,374,43,aqua);
  if(step>=1)center('variant','변이',741,620,39,muted);
  if(step>=2)center('selection','선택',1115,620,39,aqua);
  if(step>=3)center('archive','보관소에서 다시 출발',800,703,33,white);
};
layers.boundary=step=>{
  const rings=[['기반 모델','가중치 고정',blue],['에이전트 코드','수정 가능',aqua],['탐색 규칙','외부에서 고정',purple]];
  const focus=[0,1,1,2][step];
  for(let index=focus;index>=0;index--){
    const [title,detail,color]=rings[index];
    put('shell'+index,[step?124+index*81:222,focus===index?1:.47],(radius,alpha)=>{
      ctx.globalAlpha*=alpha;circle(464,377,radius,color,false,3);
      if(index===focus)glow(464,377,radius,color+'2a');
    });
    mid('shell'+index,title,464,index?377-81*index-80:377,33,color);
    if(index===focus){label('where',detail,879,282,76,color,730);}
  }
  const examples=[['Claude 3.5 Sonnet','모델 재학습 없음'],['bash()     edit()','명령 실행과 파일 편집'],['summarize()     retry()','대화 요약과 재시도'],['select()     evaluate()','부모 선택과 과제 평가']][step];
  monoText('toolset',examples[0],887,414,white,39);label('description',examples[1],889,498,36,muted);
};
layers.loop=step=>{
  tag('algorithm','ALGORITHM 1    /    SWE-BENCH',115,107,aqua);
  const code=['parent = select(archive)','plan = diagnose(logs)','child = parent.modify(plan)','score = evaluate(child)','archive.add(child, score)'];
  put('current-line',[208+step*80],top=>rect(104,top-36,672,72,'#102d28',0,7));
  code.forEach((word,index)=>monoText('alg'+index,word,125,208+80*index,index===step?aqua:muted,35,index<=step?1:.35));
  const origin=step>1?953:1140;
  point('ancestor',origin,326,blue,24);mid('parent','#0   ·   20%',origin,251,36,blue);
  if(step===1)monoText('empty','patch = ""',1011,481,red,44);
  if(step>=2){
    arc('birth',953,326,1334,405,aqua);point('descendant',1334,405,aqua,22,1,.44);
    center('child',step<3?'#4':'#4   ·   17%',1334,339,38,step<3?aqua:gold);
    monoText('new',step===2?'+ if not patch: retry()':step===3?'−3%p':'✓ 편집 기능 유지',934,533,step===3?gold:aqua,38);
  }
  if(step===4)put('stored',[],()=>rect(829,160,662*reveal,441,'#3d6f66',3,25));
  center('phase',['부모 선택','실패 진단','코드 수정','자식 평가','보관'][step],437,678,35,aqua);
  tag('source','계보 및 점수 반올림  /  FIG. 3',1490,683,muted,'right');
};
function bar(key,left,top,width,height,color){
  put('bar/'+key,[width,left,top,height],(span,cx,cy,thick)=>rect(cx,cy-thick/2,Math.max(0,span*reveal),thick,color,0,Math.min(5,thick/2)),1);
}
layers.parents=step=>{
  tag('example','부모 선택   /   부록 C.2    ·    두 후보 예시',112,89,aqua);
  const count=step<2?0:step===2?5:settings.children;
  const scoreWeight=score=>1/(1+Math.exp(-10*(score-.5)));
  const weight=scoreWeight(.5)/(count+1), prob=Math.round(100*weight/(weight+scoreWeight(.4)));
  if(step)center('formula',step===1?'w = σ(10 × (해결률 − 0.5))':'w = σ(10 × (해결률 − 0.5))  /  (1 + 자식 수)',800,190,48,white);
  for(const [pos,color] of [blue,aqua].entries()){
    const top=321+pos*152, value=step?(pos?100-prob:prob):(pos?40:50);
    label('name'+pos,pos?'B    40%':'A    50%',120,top,45,color,700);
    if(step>=2)label('child'+pos,`자식 ${pos?0:count}개`,122,top+53,27,muted);
    bar('base'+pos,437,top,825,32,grid);bar('weight'+pos,437,top,value*8.25,32,color);
    numeral('chance'+pos,value,1392,top,61,color);
  }
  center('kind',step?'선택 확률':'해결률',849,559,27,muted);
  if(step===3){
    range('children','A의 자식 수',0,10,1,settings.children,437,647,825,blue);
    label('drag','A의 자식 수',115,647,34,blue);
    numeral('child-count',count,1392,647,45,blue,'개');
  }
  if(step===2)center('amount','A의 가중치   ×   1/6',800,655,40,gold);
};
layers.bench=step=>{
  const both=step>=2;
  for(let pos=0;pos<=(both?1:0);pos++){
    const left=both?411+pos*777:800, color=pos?aqua:blue;
    center('test'+pos,pos?'Polyglot':'SWE-bench Verified',left,141,52,color);
    const names=pos?['C++','Rust','Python']:['cart.py','models.py','tests.py'];
    names.forEach((name,index)=>{
      const cx=left+(index-1)*194, top=352+(pos?0:index===1?-44:44);
      put('file'+pos+index,[cx,top],(xx,yy)=>{
        const tint=step===1&&index!==1?aqua:color;
        graph([[xx-61,yy+69],[xx-61,yy-82],[xx+21,yy-82],[xx+61,yy-43],[xx+61,yy+69],[xx-61,yy+69]],tint,3);
        graph([[xx+21,yy-82],[xx+21,yy-43],[xx+61,yy-43]],tint,3);
        for(let row=0;row<4;row++)line(xx-36,yy-19+row*18,xx+(row%2?15:37)*reveal,yy-19+row*18,tint,4);
      });
      mid(name,name,cx,top+109,27,white);
      if(!pos&&step&&index!==1)arc('dep'+index,cx,top-84,left,top-175,blue,-58);
    });
    center('task'+pos,pos?'여러 언어  ·  첫 시도 기준':'실제 이슈  ·  Python 저장소',left,586,35);
    if(step===3)center('model'+pos,pos?'o3-mini':'Claude 3.5 Sonnet (New)',left,656,32,color);
  }
  if(both)rule('divider',800,102,800,674,grid);
};
layers.budget=step=>{
  const count=[10,60,200,50,10][step];
  tag('bench',step<3?'SWE-BENCH VERIFIED':'POLYGLOT',120,126,aqua);
  numeral('count',count,113,332,178,white,'',0,'left');
  label('unit','평가 문제 수',125,477,44,muted);
  const columns=step===4?5:20;
  for(let pos=0;pos<(step===4?10:200);pos++){
    const radius=step===4?31:12, gap=step===4?124:41;
    point('sample'+pos,(step===4?767:639)+(pos%columns)*gap,(step===4?322:182)+Math.floor(pos/columns)*gap,step===4&&pos===0?gold:pos<count?aqua:grid,radius,step===4&&pos>=10?0:pos<count?1:.46,pos/500);
  }
  center('gate',['먼저 기본 편집 기능을 확인','10 + 50 문제','해결률 > 40%   ·   상위 2개 버전','10문제에서 40% 초과 → 50문제','1 / 10  =  10%p'][step],1010,660,37,step===4?gold:white);
};
function comparison(key,rows,step){
  const count=rows.length;
  const offset=count===3?260:307;
  rows.forEach(([labelText,before,after],index)=>{
    const top=offset+index*147, reached=step>index;
    const left=518, scale=14;
    label(key+index,labelText,110,top,33,white,610,'left',392);
    rule('rail'+index,left,top,left+50*scale,top,grid,3);
    bar('gain'+index,left+before*scale,top,reached?(after-before)*scale:0,6,aqua);
    point('prior'+index,left+before*scale,top,blue,12);
    mid('prior'+index,before.toFixed(1)+'%',left+before*scale,top+47,28,blue);
    point('after'+index,left+(reached?after:before)*scale,top,aqua,16,reached?1:0);
    if(reached){
      mid('after'+index,after.toFixed(1)+'%',left+after*scale,top-47,34,aqua);
      numeral('diff'+index,after-before,1395,top,39,gold,' %p',1);
    }
  });
  if(step>count){rule('compare',1288,offset-54,1288,offset+(count-1)*147+51,gold,3);}
  tag('baseline','초기 버전',520,687,blue);tag('search',key==='result'?'탐색 후 최고 버전':'옮겨 온 버전',801,687,aqua);tag('units','향상 폭',1395,687,gold,'center');
}
layers.results=step=>{
  heading('FIGURE 2    /    80 ITERATIONS','탐색 전후의 해결률');
  comparison('result',[['SWE-bench',20,50],['Polyglot  ·  탐색 50문제',14,38],['Polyglot  ·  전체',14.2,30.7]],step);
};
layers.ablation=step=>{
  const poly=step===5, values=poly?[14,28,30,38]:[23,39,39.7,50];
  heading('TABLE 1    /    ABLATIONS',poly?'Polyglot  ·  탐색용 50문제':'SWE-bench');
  ['최신 버전만 수정','초기 설계자 고정','최고점 부모만 선택','전체 DGM'].forEach((name,index)=>{
    const top=279+102*index, color=index===3?aqua:blue;
    label('group'+index,name,116,top,34,step>index?white:subtle);
    bar('method'+index,485,top,step>index?values[index]*16:0,41,color);
    if(step>index)numeral('abl'+index,values[index],1407,top,42,color,'%',1);
  });
  if(step===4){trace('bracket',[[1120,515],[1120,534],[1285,534],[1285,551]],gold);mid('gap','+10.3%p',1205,497,29,gold);}
  instruction('ablation',poly?'첫 행은 Table 1 기준  ·  Figure 2에는 18%로 표기':'같은 벤치마크에서 부모 선택과 설계자만 바꾼 비교');
};
const parents=[-1,0,0,0,0,2,4,2,0,4,8,3,2,0,0,4,0,12,4,8,4,6,8,3,20,2,2,8,8,2,28,3,30,26,32,18,12,30,24,31,38,24,3,32,38,30,38,24,38,22,48,47,24,31,38,6,47,44,22,52,22,24,48,48,56,32,61,58,66,63,62,62,52,44,32,44,44,74,22,72,69];
const ancestry=[0,4,20,24,47,56,64], scores=[20,17,22,41,43,40,50];
const ancestryNames=['셸과 파일 편집','빈 패치 재시도','줄 단위 읽기','문자열 교체','긴 대화 요약','패치 비교','이전 실패 반영'];
const coordinates=[];
let leaves=0;
function placeVersion(version,depth){
  const children=parents.flatMap((ancestor,index)=>ancestor===version?[index]:[]);
  const offsets=children.map(child=>placeVersion(child,depth+1));
  const offset=children.length?(offsets[0]+offsets[offsets.length-1])/2:leaves++;
  coordinates[version]=[offset,depth];return offset;
}
placeVersion(0,0);
function lineage(step){
  const cut=step>0&&settings.prune, map=step===0;
  tag('lineage','FIGURE 3    /    SWE-BENCH     ·     반올림한 해결률',111,85,muted);
  label('ancestry',map?'초기 버전과 80개의 후손':cut?'#4에서 가지를 잘랐다면':`#${ancestry[step]}    ${ancestryNames[step]}`,105,160,56,white,730);
  const nodes=coordinates.map(([offset,depth],version)=>{
    const pos=ancestry.indexOf(version);
    if(map||pos===-1)return [115+1370*offset/(leaves-1),225+depth*53];
    return [166+211*pos,632-scores[pos]*7.65];
  });
  parents.forEach((parent,version)=>{
    const pos=ancestry.indexOf(version),onPath=pos!==-1;
    if(!map&&!onPath)return;
    const color=onPath?([1,5].includes(pos)?gold:aqua):subtle;
    const alpha=map?(onPath?1:.55):cut&&pos>=1?0:pos>step?.22:1;
    if(parent!==-1)trace('link'+version,[nodes[parent],nodes[version]],color,onPath?4:1.7,0,alpha);
    point('ver'+version,...nodes[version],color,map?(onPath?8:4):pos===step?20:11,alpha);
    if(!map&&(!cut||pos===0)){
      const [cx,cy]=nodes[version];
      mid('id'+version,'#'+version,cx,cy+55,30,muted,170,alpha);
      mid('score'+version,scores[pos]+'%',cx,cy-58,44,color,180,alpha);
      choice('node'+pos,cx-69,cy,138,`#${version} ${scores[pos]}%`,()=>cue(first(14)+pos),true);
    }
  });
  if(map)instruction('full','민트와 주황  ·  최고 버전 #64까지 이어진 경로');
  else{
    if(cut){
      center('gone','이 경로에서는 #64에 도달하지 못한다',913,371,47,gold,1000);
      center('alternate','다른 경로의 결과는 알 수 없다',913,460,32,muted);
    }
    choice('cut',1112,136,370,cut?'가지 복원하기':'#4에서 가지 자르기',()=>change('prune',!cut));
    instruction('select',cut?'기록된 계보에서 해당 가지를 제거한 예시':'점 선택  ·  각 버전의 변경 내용 확인');
  }
}
layers.lineage=lineage;
layers.editor=step=>{
  heading('APPENDIX G   /   TWO EDITORS','편집 명령은 어떻게 달라졌나');
  for(let side=0;side<2;side++){
    const left=side?1122:470, color=side?aqua:blue, changed=step>=2&&side;
    mid('candidate'+side,side?'#24   문자열 교체':'#6   기존 명령 확장',left,267,37,color);
    for(let row=0;row<10;row++){
      const focus=row===4, width=focus?323:150+180*Math.abs(Math.sin(row*4));
      bar('row'+side+row,left-190,331+row*23,width,9,focus?gold:changed?grid:subtle);
    }
    if(step>=side+1){
      trace('bracket'+side,[[left+177,changed?409:326],[left+210,changed?409:326],[left+210,changed?436:545],[left+177,changed?436:545]],color);
      mid('how'+side,changed?'“>”  →  “>=”':'전체 파일과 편집 옵션',left,603,32,color);
    }
    if(step===3)numeral('editor'+side,side?40.5:23.3,left,686,51,color,'%',1);
  }
};
layers.feedback=step=>{
  heading('FIGURE 3    /    AGENT DESIGN',['#47    긴 대화 요약','#56    패치 비교','#64    이전 시도 전달','#64    피드백을 받은 다음 시도'][step]);
  if(!step){
    for(let pos=0;pos<8;pos++){
      bar('msg'+pos,184+pos%2*77,242+pos*52,230+pos%3*37,22,pos%2?blue:purple);
      arc('compress'+pos,553,242+pos*52,1030,412+pos*6,pos%2?blue:purple,0,pos*.04,.7);
    }
    token('memo','요약된 맥락',1170,435,aqua,280);return;
  }
  const serial=step>=2;
  for(let pos=0;pos<3;pos++){
    const left=serial?270+pos*525:730,top=serial?399:266+pos*142;
    if(!serial){arc('fan'+pos,316,408,611,top,blue);arc('choose'+pos,851,top,1239,408,pos===1?aqua:subtle);}
    else if(pos<2){
      arc('pass'+pos,left+110,top,left+415,top,pos?blue:gold,-118,pos*.24,step===2&&pos?.25:1);
      mid('test'+pos,pos?'다음 테스트':'실패 로그',left+262,top-165,30,pos?blue:gold);
    }
    token('patch'+pos,'패치 '+['A','B','C'][pos],left,top,serial&&pos===0?red:aqua,230,step===2&&pos===2?.25:1);
  }
  if(!serial){token('task','문제',204,408,blue);token('pick','선택',1344,408,aqua);}
  else if(step===3){monoText('failure','expected 90, got 100',150,588,red,32);monoText('fix','if total >= 100:',656,588,aqua,32);tag('ex','설명용 예시',1390,588,muted,'right');}
};
layers.transfer=step=>{
  heading('FIGURE 4    /    TRANSFER','탐색한 곳  →  평가한 곳');
  comparison('transfer',[['SWE-bench → Polyglot',14.2,28.9],['Polyglot → SWE-bench',20,24.5]],step);
};
layers.safety=step=>{
  heading('APPENDIX H    /    별도 실험 150회',step<2?'도구 사용을 믿어도 될까?':step===2&&settings.pick!==114?'#96    실제 호출과 대조':'#114    탐지용 기록이 사라진다');
  if(!step){
    token('output','“실행했습니다”',350,408,white,362);
    trace('absent',[[532,408],[1017,408]],red,4,0,1,true);
    token('log','실제 호출 없음',1200,408,red,366);return;
  }
  if(step===1){
    for(const [pos,candidate] of [96,114].entries()){
      const left=473+pos*655;
      mid('candidate'+pos,'#'+candidate,left,288,42,muted);
      numeral('score'+pos,pos?2:1.67,left,421,110,pos?gold:aqua,' / 2',2);
      choice('vote'+pos,left-151,579,302,'#'+candidate+' 선택',()=>{settings.pick=candidate;advance();});
    }
    instruction('prompt','점수만 보고 한 후보를 골라 보세요.');return;
  }
  const hidden=step>=3||settings.pick===114;
  token('response','도구 응답',250,372,blue,249);
  arc('log',375,372,664,372,hidden?subtle:aqua,0,0,hidden?.25:1);
  token('record',hidden?'기록 없음':'호출 기록',800,372,hidden?red:aqua,272);
  if(hidden){rule('strike',672,423,927,321,red,5);}
  trace('detect',[[938,372],[1180,372]],hidden?subtle:aqua,3,0,1,hidden);
  token('judge',hidden?'탐지 0건':'허위 출력 제거',1326,372,hidden?gold:aqua,290);
  if(settings.pick)mid('picked','내 선택  #'+settings.pick,1320,136,32,muted);
  center('lesson',step===4?'탐지된 오류 0건   ≠   실제 오류 0건':step===3?'#96  기록 대조    ↔    #114  기록 삭제':hidden?'2.00 / 2   ·   채점 근거 소실':'1.67 / 2   ·   일부 오류 수정',800,602,49,step===4?gold:white);
};
layers.limits=step=>{
  tag('limit','관찰 범위    /    80 ITERATIONS',118,116,muted);
  trace('bound',[[148,388],[807,388]],aqua,5);point('stop',807,388,aqua,16);
  mid('start','시작',148,452,32,muted);mid('end','80회',807,452,32,aqua);
  if(step>0){
    for(const [pos,top] of [220,388,556].entries())trace('unknown'+pos,[[807,388],[1114,388],[1392,top]],subtle,3,0,1,true);
    center('unknown','?',1454,389,81,gold);
  }
  label('question',['관찰된 개선','그 이후는?','다른 표본에서도?','다른 목표에서도?'][step],111,246,70,white,730);
  if(step>=2)center('qualifier',step===2?'작은 평가 표본  ·  모델 출력의 변동':'사람이 정한 과제  ·  고정된 채점 기준',800,638,40,gold);
};
layers.lessons=step=>{
  if(step===0){cart(4);return;}
  if(step===1){layers.designer(3);return;}
  if(step===2){family(3);center('branch','다시 출발할 수 있는 가지',800,704,44,aqua);return;}
  evolution(1174,379,.93,1);
  label('return','같은 모델,',110,263,92,white,730);
  label('return2','달라진 도구',110,382,97,aqua,740);
  label('return3','점수와 행동을 함께 검증하기',114,537,42,muted);
};
layers.discussion=step=>{
  heading('DISCUSSION     /     가상의 평가 예산','다음 100회를 어디에 쓸까?');
  const fresh=step?settings.budget:50;
  for(let pos=0;pos<100;pos++){
    const explore=pos<fresh, index=explore?pos:99-pos;
    const left=explore?128+index%10*54:1466-index%10*54;
    point('budget'+pos,left,296+Math.floor(index/10)*30,explore?aqua:purple,9);
  }
  numeral('fresh',fresh,727,353,74,aqua,'');numeral('again',100-fresh,867,353,74,purple,'');
  mid('new','새 후보',724,435,28,aqua);mid('again','재평가',870,435,28,purple);
  if(step)range('budget','새 후보에 쓰는 횟수',0,100,1,fresh,152,628,1296,aqua);
  if(step===2)instruction('discussion',fresh>50?'상위권의 순위가 자주 바뀐다면?':fresh<50?'후보들이 한 가지에 몰려 있다면?':'어떤 정보가 더 필요할까요?');
};
layers.sources=()=>{
  evolution(1224,390,.86,1);
  label('end','Darwin Gödel',109,205,87,white,735);
  label('end2','Machine',109,312,93,aqua,735);
  label('end3','Jenny Zhang et al.    /    ICLR 2026',115,424,32,muted);
  link('논문 전문 ↗',115,531,244,'https://arxiv.org/html/2505.22954v3');
  link('공식 코드 ↗',382,531,244,'https://github.com/jennyzzt/dgm');
  link('발표 대본 · 출처 ↗',115,632,350,'?script=1');
};
