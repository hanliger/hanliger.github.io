const sheet=document.createElement('canvas');
sheet.width=surface.width;sheet.height=surface.height;
function prepareSheet(){
  const pen=sheet.getContext('2d'),random=seeded(1859);
  const wash=pen.createRadialGradient(1200,660,100,1200,660,1430);
  wash.addColorStop(0,'#faf1da');wash.addColorStop(.79,paper);wash.addColorStop(1,'#decba4');
  pen.fillStyle=wash;pen.fillRect(0,0,sheet.width,sheet.height);
  const grain=pen.getImageData(0,0,sheet.width,sheet.height);
  for(let index=0;index<grain.data.length;index+=4){
    const delta=(random()+random()-1)*13;
    for(let channel=0;channel<3;channel++)grain.data[index+channel]+=delta;
  }
  pen.putImageData(grain,0,0);pen.scale(1.5,1.5);
  for(let index=0;index<7600;index++){
    pen.fillStyle=index%4?'#70481812':'#ffffff37';
    pen.fillRect(random()*1600,random()*900,random()*5+.4,random()+.2);
  }
  for(const inset of [22,28]){
    pen.lineWidth=inset===22?2:.8;pen.strokeStyle='#715933aa';
    pen.strokeRect(inset,inset,1600-inset*2,900-inset*2);
  }
  for(const left of [38,1562])for(const top of [38,862]){
    pen.save();pen.translate(left,top);pen.scale(left>800?-1:1,top>450?-1:1);
    pen.strokeStyle='#6e5738';pen.lineWidth=1.2;pen.fillStyle='#705531';
    pen.stroke(new Path2D('M0 64V0H64M0 32Q6 6 32 0M13 13Q38 8 17 17Q8 38 13 13'));
    pen.fill(new Path2D('M0 0L13 4L5 5L4 13Z'));pen.restore();
  }
}
prepareSheet();
function drawPaper(){
  ctx.drawImage(sheet,0,0,1600,900);
  const scene=cuts[current].i;
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII'];
  line(94,751,721,751,'#987c50',1);line(879,751,1506,751,'#987c50',1);
  textAt('Plate '+roman[scene]+'.',800,751,20,muted,400,'center',135,'Caslon');
  for(const left of [721,879]){circle(left,751,3,muted);circle(left,751,6,muted,false,1);}
}
function etch(path,fill,stroke=inkText,width=1.6){
  const shape=new Path2D(path);
  if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(shape);return shape;
}
function hatch(shape,spacing,angle,color){
  ctx.save();ctx.clip(shape);ctx.rotate(angle);
  ctx.beginPath();
  for(let offset=-510;offset<510;offset+=spacing){ctx.moveTo(offset,-510);ctx.lineTo(offset+9,510);}
  ctx.lineWidth=.8;ctx.strokeStyle=color;ctx.stroke();ctx.restore();
}
function drawFinch(fat){
  const cheek=etch('M-130 87Q-96 42 -79 -30C-46 -126 58 -102 80 -27L72 12Q31 30 19 88Q-60 122 -130 87Z','#e5d2a6');
  hatch(cheek,3.6,.58,'#76513580');
  const crown=etch('M-86 -7C-62 -104 44 -124 80 -27Q48 -50 21 -46Q-29 -52 -86 -7Z',fat?'#67543c':'#58614a');
  hatch(crown,3.2,1.03,'#f0e4c4ac');
  etch('M-55 -8Q12 -59 69 -25Q16 -44 -55 -8Z','#fff0cb',muted,1);
  etch('M-52 20Q35 6 70 -14Q10 30 -52 20Z','#543e28');
  circle(34,-24,14,'#f8eacc');circle(34,-24,11,inkText);circle(38,-28,3,paper);
  const beak=etch(fat?'M74 -34Q136 -21 151 21L65 28Z':'M74 -21L187 6L67 11Z','#bd8a47');
  hatch(beak,4,1.9,'#573d25bb');line(73,0,fat?151:187,fat?21:6,inkText,2.3);
  circle(87,-10,3,inkText);
  for(let row=0;row<3;row++)for(let pos=0;pos<12;pos++){
    const left=-66+pos*8-row*5,top=32+row*17+Math.sin(pos)*3;
    etch(`M${left} ${top}q-3 10 -14 17q3 -8 3 -13`,null,'#725633',1);
  }
}
function leaf(cx,cy,angle,size,shade){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(size,size);
  etch('M0 0Q-48 -60 10 -128Q54 -39 0 0Z',shade,'#364831',1.6);
  etch('M0 13Q-1 -65 10 -128',null,'#364831');
  for(let pos=1;pos<17;pos++){
    const top=-pos*6,span=21*Math.sin(pos*.16);
    const base=pos*pos*.021;
    for(const side of [-1,1])etch(`M${base} ${top}q${span*side*.7} -10 ${span*side} -22`,null,'#364831bc',.85);
  }
  ctx.restore();
}
function birdPlate(){
  const tail=etch('M43 51L251 208L239 227L26 87Z','#6f6048');hatch(tail,5,-.91,'#f6e7c7');
  etch('M62 69L262 189L251 208L29 84Z','#907f5e');
  for(let index=0;index<6;index++)line(89,98,253-index*3,191+index*4,inkText,1);
  for(const left of [-43,15]){
    graph([[left,94],[left+10,147],[left-10,191],[left-38,200]],inkText,5);
    graph([[left+12,149],[left-5,191],[left+14,199]],'#815428',3);
    line(left-10,191,left-22,205,inkText,3);
  }
  const body=etch('M-173 -97C-139 -161 -78 -149 -20 -80C39 -31 88 -15 171 118Q97 102 42 124C-45 164 -158 104 -153 14Q-147 -30 -173 -97Z','#e6c994');
  hatch(body,4,.48,'#72553280');
  ctx.save();ctx.clip(body);
  const random=seeded(837);
  for(let pos=0;pos<600;pos++){
    const left=-166+random()*250,top=-78+random()*225;
    etch(`M${left} ${top}q${random()*8} 9 12 12`,null,'#5a442569',1.1);
  }
  ctx.restore();
  const cap=etch('M-173 -97Q-114 -202 -16 -77L32 -37Q-75 -27 -146 -57Z','#594d3d');hatch(cap,3,-1.14,'#d5c39caa');
  etch('M-174 -95Q-135 -133 -61 -91Q-110 -103 -165 -76Z',paper,muted);
  const bill=etch('M-169 -100Q-206 -95 -231 -66L-164 -55Z','#d0a663');hatch(bill,3,1.45,'#61422faa');
  line(-229,-66,-168,-73,inkText,2);circle(-179,-84,3,inkText);
  circle(-130,-85,14,'#e5c98e');circle(-130,-85,11,inkText);circle(-134,-89,3,paper);
  etch('M-165 -57Q-121 -54 -76 -75Q-108 -41 -145 -20Z','#71593a');
  const wing=etch('M-90 -18C-29 -93 50 -5 179 112Q-58 101 -90 -18Z','#7b7953');hatch(wing,3,-.78,'#e3cca18a');
  for(let pos=0;pos<9;pos++){
    const left=-71+pos*10,top=-12+pos*6;
    const plume=etch(`M${left} ${top}q50 -10 ${239-pos*19} ${118-pos*7}q-100 -13 ${-239+pos*19} ${-118+pos*7}Z`,pos%2?'#ae9565':'#867452',inkText,1.2);
    hatch(plume,3.8,-.86,'#493928aa');
  }
  for(let row=0;row<3;row++)for(let col=0;col<7;col++){
    const left=-80+col*13+row*18,top=-16+row*15+col*3;
    etch(`M${left} ${top}q16 0 27 15q-20 1 -27 -15Z`,row===1?'#e5cf9d':'#a49361',inkText,1);
  }
}
function specimen(left,top,scale){
  put('specimen',[left,top,scale],(cx,cy,size)=>{
    const time=reduced.matches?0:(performance.now()+waveOffset)*.001;
    ctx.translate(cx,cy);ctx.scale(size,size);
    const near=clamp(1-Math.hypot(pointer.left-cx,pointer.top-cy)/420);
    circle(0,0,272,'#a5916185',false,1);circle(0,0,263,'#a5916185',false,1);
    for(let index=0;index<120;index++){
      const angle=index*tau/120,radius=index%5?267:254;
      line(Math.cos(angle)*radius,Math.sin(angle)*radius,Math.cos(angle)*272,Math.sin(angle)*272,'#876d4590',1);
    }
    const twig=etch('M-303 210Q-164 153 -6 186Q134 206 282 60L300 52Q159 225 -17 199Q-144 168 -303 210Z','#99835a');
    hatch(twig,4,.56,'#453827');
    etch('M90 175Q250 62 164 -202M-128 180Q-236 194 -266 44M191 -66Q207 -135 261 -153',null,'#56462c',4);
    const leaves=[[176,-160,-.27],[186,-116,.78],[241,-141,.43],[193,-58,-.9],[193,-19,.87],[182,53,-.79],[255,94,1.14],[-258,76,-.42],[-228,138,-.99],[-229,144,.27],[-172,177,-1.99],[-132,182,2.66]];
    leaves.forEach(([xx,yy,angle],index)=>leaf(xx,yy,angle+(reduced.matches?0:.045*Math.sin(time*1.4+index)+near*.14),.68+index%3*.14,['#b8b581','#93976d','#c2bf91'][index%3]));
    ctx.save();ctx.translate(-12,-6);ctx.rotate(reduced.matches?0:.008*Math.sin(time*1.2));birdPlate();ctx.restore();
    textAt('Fig. 1.    Geospiza',-71,-205,22,muted,400,'center',260,'Caslon');
    if(!reduced.matches&&near>.31&&cuts[current].scene.id==='cover'){
      const posX=(pointer.left-cx)/size,posY=(pointer.top-cy)/size;
      ctx.save();ctx.beginPath();ctx.arc(posX,posY,90,0,tau);ctx.clip();
      ctx.drawImage(surface,(pointer.left-50*size)*1.5,(pointer.top-50*size)*1.5,150*size,150*size,posX-90,posY-90,180,180);ctx.restore();
      circle(posX,posY,90,inkText,false,5);circle(posX,posY,96,rust,false,2);
      line(posX+68,posY+68,posX+127,posY+127,inkText,12);
    }
  });
}
layers.cover=step=>{
  specimen(1151,382,step===1?1.11:1);
  tag('edition','FIELD NOTES    ·    ICLR 2026',126,126,rust,'left',23);
  rule('titleRule',123,173,728,173,muted,1.3);
  if(step<2){
    label('darwin','Darwin Gödel',116,284,step?95:91,inkText,570,'left',684);
    label('machine','Machine',116,407,step?127:119,pine,550,'left',696);
    put('subtitle',[],()=>{
      ctx.font='italic 400 32px Caslon';ctx.fillStyle=muted;ctx.textBaseline='middle';ctx.textAlign='left';
      ctx.fillText('Open-Ended Evolution of',125,531);ctx.fillText('Self-Improving Agents',125,576);
    });
    rule('authorRule',125,622,733,622,muted,1);
    label('authors','Jenny Zhang  ·  Shengran Hu  ·  Cong Lu',125,657,23,inkText,460);
    label('authors2','Robert Lange  ·  Jeff Clune',125,692,23,inkText,460);
  }else{
    label('initials','DGM',116,320,150,pine,600);
    label('idea','다음 에이전트를 만드는',124,479,51,inkText,700);
    label('idea2','에이전트',124,560,58,rust,700);
  }
};
