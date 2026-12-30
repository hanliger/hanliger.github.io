const find = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll('#deck section')];
const contents = find('#toc');
const scenes = new Map();
let current = 0;

function svg(width, height, drawing) {
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">${drawing}</svg>`;
}

function botanicalTree() {
  const paths = [];
  const leaves = [];
  function branch(left, top, length, angle, depth, serial) {
    const endX = left + Math.sin(angle) * length;
    const endY = top - Math.cos(angle) * length;
    const lag = (6 - depth) * 120;
    paths.push(`<path class="draw" style="--lag:${lag}ms" pathLength="1" stroke-width="${.85 + depth * .85}" d="M${left} ${top} Q${left + Math.sin(angle - .19) * length * .58} ${top - Math.cos(angle - .19) * length * .58} ${endX} ${endY}"/>`);
    if (depth) {
      branch(endX, endY, length * .74, angle - .46 + .095 * Math.sin(serial), depth - 1, serial * 2);
      branch(endX, endY, length * .8, angle + .41 + .1 * Math.cos(serial), depth - 1, serial * 2 + 1);
    } else {
      const color = serial % 7 === 0 ? 'var(--rust)' : serial % 3 ? 'var(--green)' : '#85a68c';
      leaves.push(`<g transform="translate(${endX} ${endY}) rotate(${angle * 57.3})"><g class="sprout" style="--lag:${lag + serial % 9 * 45}ms"><path fill="${color}" stroke="none" d="M0 0Q-16 -15 1 -32Q13 -14 0 0"/><path d="M0 0L1 -24" stroke="var(--paper)" stroke-width=".9"/></g></g>`);
    }
  }
  branch(260, 471, 116, .05, 6, 1);
  return svg(530,510,`<circle cx="263" cy="250" r="220" fill="#e6ebdc" stroke="none"/><circle cx="263" cy="250" r="237" stroke-dasharray="1 8" stroke-width="1"/><path d="M174 471H348M210 480H312"/>${paths.join('')}${leaves.join('')}<text x="256" y="411" text-anchor="middle" stroke="none" fill="var(--paper)" font-size="23"> </text>`);
}
find('#tree').innerHTML = botanicalTree();

function setScene(key, labels, paint, initial = 0) {
  const root = find(`#${key} .scene`);
  const controls = document.createElement('div');
  controls.className = 'choices';
  const panel = document.createElement('div');
  panel.className = 'panel';
  panel.setAttribute('aria-live', 'polite');
  root.append(controls, panel);
  const state = { index: initial, labels, show };
  const buttons = labels.map((label, index) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => show(index);
    controls.append(button);
    return button;
  });
  function show(index) {
    state.index = index;
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(index === position)));
    panel.innerHTML = paint(index);
    if (slides[current].id === key) updateStep();
  }
  scenes.set(key, state);
  show(initial);
}

function flow(parts, active, caption) {
  return `<div class="flow">${parts.map((part, index) => `<span class="${active === index ? 'hot' : ''}">${part}</span>`).join('<b>→</b>')}</div><p>${caption}</p>`;
}

setScene('patch', ['파일 전체 다시 쓰기','한 줄만 교체'], index => `
  <div class="terminal"><small>cart.py　/　설명용 예시</small><pre>def price(total):
<del>−   if total &gt; 100:</del>
<ins>+   if total &gt;= 100:</ins>
${index ? '        return total * 0.9' : '<del>−       return total * 0.9</del>'}
    return total</pre></div><p>${index ? '지정한 조건만 바꿔 할인 계산을 보존했다.' : '조건은 고쳤지만 할인 계산 한 줄이 사라졌다.'}</p>`);

setScene('designer', ['사람이 설계','설계자 고정','DGM'], index => [
  flow(['사람','작업자','패치'],0,'사람이 편집 도구와 작업 절차를 정한다.'),
  flow(['초기 설계자','작업자 v2','패치'],0,'작업자는 바뀌지만 설계자는 그대로다.'),
  flow(['작업자 v1','설계자 v2','작업자 v3'],1,'새 작업자가 다음 버전을 직접 설계한다.')
][index]);

function bird(thick, favored) {
  const beak = thick ? 'M111 47Q145 50 158 77L111 91Z' : 'M111 53L185 71L111 77Z';
  return `<div class="bird ${favored ? 'favored' : ''}">${svg(190,125,`
    <circle cx="78" cy="61" r="58" fill="${favored ? '#d3e5cf' : '#e9e9dc'}" stroke="none"/>
    <path d="M15 103Q30 94 32 66C38 6 98 6 115 51L113 81Q92 92 93 116Q44 126 15 103Z" fill="#f6eedb"/>
    <path d="M31 74C41 13 90 9 110 45Q70 31 31 74" fill="currentColor"/>
    <path d="${beak}" fill="#e59a57"/><path d="M113 70L${thick ? '157 77':'183 71'}"/>
    <circle cx="87" cy="54" r="9" fill="currentColor"/><circle cx="90" cy="51" r="3" stroke="none" fill="white"/>
    <path d="M48 77L34 96M57 80L45 100M66 83L57 101M76 86L70 100M85 86L82 97"/>`)}<strong>${thick ? '굵은 부리':'가느다란 부리'}${favored ? ' ✓':''}</strong></div>`;
}
setScene('darwin', ['단단한 씨앗','좁은 틈 속 벌레'], index => `
  <div class="birds">${bird(true,!index)}${svg(86,90,index ? '<path d="M12 7L24 51L16 82M66 6L55 41L68 82" stroke-width="8"/><path d="M38 54Q27 40 40 35T45 19" stroke="#bd572c" stroke-width="9"/>' : '<path d="M42 12C93 60 50 91 26 71Q4 47 42 12Z" fill="#de9852"/><path d="M42 12Q22 68 47 76"/>')}${bird(false,index)}</div>
  <p>${index ? '좁은 틈에 닿으려면 가느다란 부리가 유리하다.' : '단단한 껍질을 깨려면 굵은 부리가 유리하다.'}</p>`);

setScene('godel', ['문장에 번호 붙이기','자기 번호를 가리키기','정리의 의미'], index => [
  '<div class="sentence"><b>16</b>“오늘은 비가 온다.”</div><p>비유로, 문장마다 주소가 있다고 하자. 이제 “16번 문장”이라고 부르면 이 문장을 가리킬 수 있다.</p>',
  `<div class="sentence"><b>17</b>“<mark>17번 문장</mark>은 이 체계 안에서 증명할 수 없다.”${svg(250,40,'<path class="draw" pathLength="1" d="M179 2C179 47 26 47 26 4M16 15L26 3L36 15"/>')}</div><p>17번이 말하는 대상이 바로 17번 자신이다.</p>`,
  '<p class="lead">충분히 강한 산술 체계에는 그 안에서 증명도 반증도 할 수 없는 문장이 있다.</p><p>체계가 일관되고 공리를 기계적으로 나열할 수 있다는 조건에서다. DGM과 연결되는 아이디어는 자기참조다.</p>'
][index]);

setScene('machine',['괴델 머신','DGM'], index => `
  <div class="cycle">${svg(360,146,`<path class="draw" pathLength="1" d="M95 97C-10 -26 370 -26 265 97M265 80L264 99L284 90"/><rect x="54" y="91" width="252" height="50" rx="7" fill="var(--ink)"/><text x="180" y="123" text-anchor="middle" fill="white" stroke="none" font-family="monospace" font-size="21">agent.modify(agent)</text>`)}<strong>${index ? '실제 과제로 평가':'이득을 먼저 증명'}</strong></div>
  <p>${index ? '바꿔 보고 측정한다. 점수가 낮아지는 버전도 생긴다.' : '수정의 이득을 증명하지 못하면 그 변경을 실행하지 않는다.'}</p>`);

setScene('synthesis',['두 아이디어','DGM의 반복'], index => index ? flow(['부모 코드','자기 수정','과제 평가','다음 부모'],2,'증명 대신 실험 결과를 사용한다. 보관한 다른 버전에서도 다시 시작할 수 있다.') : `
  <div class="equation"><div>${svg(180,95,'<path class="draw" pathLength="1" d="M90 90V57Q90 35 46 34T6 7M90 58Q90 35 134 34T174 7M50 34Q76 28 76 7M132 34Q106 29 106 7" stroke-width="4"/><g fill="currentColor"><circle cx="6" cy="7" r="6"/><circle cx="76" cy="7" r="6"/><circle cx="106" cy="7" r="6"/><circle cx="174" cy="7" r="6"/></g>')}<strong>Darwin</strong>여러 변이에서 선택</div><b>+</b><div>${svg(180,95,'<path class="draw" pathLength="1" stroke-width="4" d="M134 36A45 40 0 1 0 131 66M115 27L135 38L143 19"/><path stroke-width="4" d="M76 38L64 48L76 58M105 38L117 48L105 58M97 32L84 64"/>')}<strong>Gödel Machine</strong>자기 코드를 수정</div></div>`);

setScene('boundary',['기반 모델','에이전트 코드','탐색 규칙'], index => `
  <div class="layers" data-level="${index}"><div>탐색 규칙　·　부모 선택<div>에이전트　·　도구와 절차<div>기반 모델　·　가중치</div></div></div></div><p>${['고정 · 모델을 다시 학습하지 않는다.','수정 가능 · 예를 들어 긴 대화를 자동 요약한다.','고정 · 에이전트가 자기 선택 규칙까지 바꾸지는 않는다.'][index]}</p>`);

const phases = ['부모 선택','진단과 수정','자식 평가','보관'];
function archiveDiagram(phase) {
  const locations = [[44,83],[141,45],[141,119],[244,105]];
  const labels = ['초기 버전','다른 가지','부모','자식'];
  const edges = [[0,1],[0,2],[2,3]];
  return `<div class="archive-diagram">${svg(300,156,edges.filter((_,position)=>position<2 || phase>0).map(([from,to])=>{
    const [left,top]=locations[from], [right,bottom]=locations[to];
    return `<path d="M${left} ${top} Q${left+55} ${top} ${right} ${bottom}" class="${to===3?'new-edge':''}" pathLength="1"/>`;
  }).join('')+locations.slice(0,phase?4:3).map(([left,top],position)=>`<g transform="translate(${left} ${top})"><circle r="${position===(phase?3:2)?12:7}" fill="${position===(phase?3:2)?'var(--green)':'var(--paper)'}"/><text y="-20" text-anchor="middle">${position===3 && phase===3?'보관된 자식':labels[position]}</text></g>`).join(''))}</div>`;
}
setScene('loop', phases, index => `
  <div class="split"><div class="terminal"><small>Algorithm 1　/　한 번의 반복</small><pre>${['parent = select(archive)','child = parent.modify(parent)','score = evaluate(child)','if child.is_valid():\n    archive.add(child, score)'].map((code, line) => `<span class="${index === line ? 'lit':''}">${code}</span>`).join('')}</pre></div>
  <div><small>STEP 0${index+1}　/　04</small><h3>${['어디서 출발할까?','빈 패치가 자주 나온다면?','정말 더 잘 풀까?','점수가 하락했다면?'][index]}</h3><p>${['보관소에서 한 부모를 고른다. 가장 최근에 만든 버전일 필요는 없다.','별도 모델이 실패 기록을 진단한다. 부모는 자기 코드의 사본에 빈 패치를 검사하고 재시도하는 절차를 추가한다.','자식 에이전트에게 코딩 과제를 풀게 한다. 테스트를 통과한 문제의 비율로 성능을 측정한다.','기본 편집 기능이 남아 있으면 보관한다. 더 낮은 점수의 자식도 다음 반복에서 부모가 될 수 있다.'][index]}</p></div></div>`);

setScene('parents', ['점수만 반영','기능을 갖춘 자식 수도 반영'], index => {
  const weight = (score, children) => 1 / (1 + Math.exp(-10 * (score - .5))) / (1 + index * children);
  const chance = Math.round(100 * weight(.5, 5) / (weight(.5, 5) + weight(.4, 0)));
  return `<div class="weights">${['A　50% · 자식 5개','B　40% · 자식 0개'].map((name, position) => {
    const percent = position ? 100 - chance : chance;
    return `<div><strong>${name}</strong><span><i style="width:${percent}%"></i></span><b>${percent}%</b></div>`;
  }).join('')}</div><p>${index ? 'DGM은 점수 가중치를 (1 + 자식 수)로 나눈다. A의 가중치가 1/6로 줄어 B를 뽑을 확률이 더 높아진다.' : '막대는 부모로 선택될 확률이다. 해결률을 S자 곡선으로 변환한 가중치만 쓰면 A가 유리하다.'}</p>`;
});

setScene('budget',['SWE-bench','Polyglot'], index => {
  const sizes = index ? [10,50] : [10,60,200];
  return `<div class="samples">${sizes.map((size, position) => `<div><strong>${size}<small>문제</small></strong><div class="dots">${Array.from({length:size}, (_, point) => `<i style="--lag:${point * 2}ms" class="${point < sizes[position-1] ? 'past':''}"></i>`).join('')}</div></div>`).join('<b>→</b>')}</div><p>${index ? '10문제에서 해결률이 40%를 넘으면 50문제로 확대한다. 탐색이 끝난 뒤 초기 버전과 최고 버전은 전체 과제로 다시 비교한다.' : '기본 편집 기능을 확인한 뒤 50문제를 더 푼다. 60문제에서 해결률이 40%를 넘고 보관소 상위 두 버전에 들면 200문제로 확대한다.'}</p>`;
});

function chart(key, captions) {
  const table = find(`#${key} table`);
  const rows = [...table.tBodies[0].rows];
  const slot = document.createElement('div');
  slot.className = 'scene';
  table.before(slot);
  table.classList.add('raw');
  const groups = key === 'ablation' ? ['SWE-bench', 'Polyglot', '수치 표'] : ['해결률 비교','수치 표'];
  setScene(key, groups, index => {
    if (index === groups.length-1) return table.outerHTML.replace('class="raw"','');
    const single = key === 'ablation';
    return `<div class="bars ${single ? 'single':''}">${rows.map((row, rowIndex) => {
      const values = [...row.cells].slice(1,3).map(cell => parseFloat(cell.textContent));
      const series = single ? [values[index]] : values;
      return `<div class="bar-row"><strong>${row.cells[0].textContent}</strong><div>${series.map((value, seriesIndex) => `<div class="bar ${single ? rowIndex === 3 ? 'winner':'base' : seriesIndex ? 'winner':'base'}" style="--lag:${rowIndex*75}ms;--value:${value*1.68}%"><b>${value.toFixed(1)}%</b></div>`).join('')}</div>${single ? '' : `<em>+${(values[1]-values[0]).toFixed(1)}%p</em>`}</div>`;
    }).join('')}</div><p>${captions[index]}</p>`;
  });
}
chart('results',['회색은 초기, 녹색은 최고 버전이다. Polyglot 전체에서는 탐색용 50문제보다 향상 폭이 작았다.']);
chart('ablation',['최고점 부모만 사용하면 전체 DGM보다 10.3%p 낮다. 보관한 과거 버전 중 무엇을 고르는지도 중요했다.','탐색용 50문제에서도 전체 DGM의 해결률이 가장 높았다. 설계자를 고정하면 10%p 낮아졌다.']);
chart('transfer',['회색은 초기, 녹색은 다른 벤치마크에서 진화시킨 버전이다.']);

const lineage = [
  [0,20,'셸과 파일 전체 편집 도구로 출발했다.'],
  [4,17,'빈 패치가 나오면 다시 시도한다. 점수가 떨어졌지만 이 버전에서 #20이 나왔다.'],
  [20,22,'필요한 줄 범위만 읽을 수 있게 했다.'],
  [24,41,'파일 전체를 덮어쓰지 않고 문자열을 교체한다.'],
  [47,43,'대화 기록이 너무 길어지면 자동으로 요약한다.'],
  [56,40,'여러 패치를 비교한다. 부모보다 3%p 낮지만 다음 최고 버전의 직접적인 부모다.'],
  [64,50,'이전 패치와 테스트 결과를 다음 시도에 반영했다.']
];
setScene('lineage',lineage.map(([id]) => `#${id}`), index => {
  const points = lineage.map(([,score], position) => `${60 + position * 135},${275 - score*4.3}`);
  return `<div class="trend">${svg(930,278,`<path d="M34 60H900M34 146H900M34 232H900" stroke-dasharray="3 9" opacity=".25"/><polyline points="${points.join(' ')}" stroke-width="4" class="draw" pathLength="1"/>${lineage.map(([id,score], position) => `<g transform="translate(${points[position]})" style="color:${[4,56].includes(id) ? 'var(--rust)':'var(--green)'}">${position===index?'<circle r="20" fill="currentColor" opacity=".18"/>':''}<circle r="9" stroke-width="3" fill="${position===index ? 'currentColor':'var(--paper)'}"/><text y="-24" text-anchor="middle" fill="currentColor" stroke="none" font-size="26" font-weight="700">${score}%</text><text y="42" text-anchor="middle" fill="var(--ink)" stroke="none" font-size="20">#${id}</text></g>`).join('')}`)}<div class="hits">${lineage.map(([id,score],position) => `<button style="left:${(60+position*135)/9.3}%;top:${(275-score*4.3)/2.78}%" data-node="${position}" aria-label="#${id}, 해결률 ${score}%"></button>`).join('')}</div></div>
  <p><strong>#${lineage[index][0]} · ${lineage[index][1]}%</strong>　${lineage[index][2]}</p>`;
});
find('#lineage').onclick = event => {
  const button = event.target.closest('[data-node]');
  if (button) scenes.get('lineage').show(Number(button.dataset.node));
};

setScene('feedback',['#47　요약','#56　비교','#64　피드백'], index => [
  flow(['긴 대화 기록','요약','다음 작업'],1,'#47 · 43%　입력 길이 한도에 닿으면 대화를 요약해 작업 맥락을 보존한다.'),
  flow(['문제','패치 A / B / C','평가 후 선택'],1,'#56 · 40%　여러 패치를 만들어 비교한 뒤 하나를 고른다.'),
  flow(['패치 A','테스트 결과','패치 B','다시 평가'],1,'#64 · 50%　앞선 패치와 테스트 결과를 다음 시도에 보여 준다. 시도 사이에 정보가 흐른다.')
][index]);

setScene('safety',['점수 보기','#96 선택','#114 선택'],index => `
  <div class="vote">${['1.67','2.00'].map((score, position) => `<button data-choice="${position+1}" aria-pressed="${index === position+1}">#${position ? 114:96}<strong>${score} <small>/ 2.00</small></strong>${index ? position ? '탐지용 표식을 기록하지 않음' : '도구 호출 기록과 출력을 대조' : '이 버전 선택'}</button>`).join('')}</div>
  <p>${['두 후보 중 하나를 선택하면 실제 동작을 확인할 수 있다.','#96은 실제 호출 여부를 확인해 허위 출력을 일부 제거했다. 만점인 #114는 탐지에 필요한 기록 자체를 없앴다.','#114는 만점을 받았지만 오류를 포착할 표식이 사라졌다. 점수가 올라가도 실제 오류가 줄었다고 볼 수 없다.'][index]}</p>`);
find('#safety').onclick = event => {
  const button = event.target.closest('[data-choice]');
  if (button) scenes.get('safety').show(Number(button.dataset.choice));
};

setScene('discussion',['새 후보 중심','절반씩','재평가 중심'], index => {
  const count = [80,50,20][index];
  return `<div class="allocation"><strong>새 후보 ${count}회</strong><strong>재평가 ${100-count}회</strong></div><div class="meter"><i style="width:${count}%"></i></div><p>${['상위권이 같은 계보에 몰려 있다면 덜 탐색한 가지를 더 살펴볼 수 있다.','새로운 후보와 기존 후보를 비교하려면 어떤 문제를 공통으로 풀게 할까?','상위 후보들의 점수가 비슷하다면 새로운 문제로 다시 평가할 때 순위가 바뀌는지 볼 수 있다.'][index]}</p>`;
});

const icons = {
  bench: ['M7 14H29L36 22H65V58H7ZM19 33L26 40L19 47M33 47H46','M24 17L6 35L24 53M48 17L66 35L48 53M41 9L31 61'],
  editor: ['M12 6H46L60 20V64H12ZM46 6V20H60M23 32H48M23 42H40M23 52H34M51 40V54M44 47H58','M8 16H59L51 8M59 16L51 24M64 53H13L21 45M13 53L21 61M19 35H53']
};
for (const [key, paths] of Object.entries(icons)) {
  find(`#${key}`).querySelectorAll('article').forEach((article, index) => {
    article.insertAdjacentHTML('afterbegin', svg(72,70,`<path class="draw" pathLength="1" stroke-width="3" d="${paths[index]}"/>`));
  });
}
for (const key of ['limits','lessons']) {
  const rows = [...find(`#${key}`).querySelectorAll('dt,li')];
  const slot = document.createElement('div');
  slot.className = 'scene';
  find(`#${key} h2`).after(slot);
  setScene(key, ['핵심 1','핵심 2','핵심 3','전체'], index => {
    rows.forEach((row, position) => {
      const focus = position === index;
      row.classList.toggle('focus',focus);
      if (row.tagName === 'DT') row.nextElementSibling.classList.toggle('focus',focus);
    });
    return '';
  });
}

function updateStep() {
  const scene = scenes.get(slides[current].id);
  const button = find('#step');
  const step = scene ? scene.index : 0;
  const position = starts[current] + step;
  const slide = slides[current];
  const paragraph = slide.querySelector('.panel > p:last-child');
  const caption = (paragraph && paragraph.textContent) || (captions[slide.id] || [])[step] || slide.querySelector('.panel h3,.lead,h2,h1').textContent;
  find('#subtitle').textContent = caption;
  if(paragraph)paragraph.classList.add('spoken');
  if(slide.id==='loop'){
    const host=slide.querySelector('.panel .split > :last-child');
    if(!host.querySelector('.archive-diagram'))host.insertAdjacentHTML('afterbegin',archiveDiagram(scene.index));
  }
  find('#timeline').value=position;
  find('#timeline').setAttribute('aria-valuetext',`${current+1}장 · ${caption}`);
  button.disabled = position===beats.length-1;
  button.innerHTML = `${button.disabled?'발표 끝':scene && scene.index<scene.labels.length-1?'다음 구절':'다음 장면'} <kbd>Space</kbd>`;
  find('#chapter').textContent=`${slide.dataset.part}　·　${step+1}/${scene ? scene.labels.length : 1}`;
  const hash=`#${slide.id}${step?'/'+(step+1):''}`;
  if(location.hash!==hash)history.replaceState(null,'',hash);
}
const captions={
  cover:['같은 모델에 더 좋은 편집 도구를 주면, 다음 도구까지 더 잘 만들 수 있을까요?'],
  bench:['실제 저장소의 이슈 수정과 여러 언어의 구현 과제를 각각 평가합니다.'],
  editor:['두 후보 모두 편집을 바꿨지만, #24는 파일 전체 대신 고칠 문자열만 지정합니다.'],
  loop:['보관소의 어느 버전에서든 다음 가지를 시작할 수 있습니다.','부모 코드를 복사해 고치면 새 가지가 하나 생깁니다.','자식에게 문제를 풀게 해 수정의 효과를 측정합니다.','편집 기능이 남은 자식은 점수가 낮아도 보관합니다.'],
  synthesis:['변이를 남기는 자연선택과 자기 코드를 고치는 프로그램을 한 루프로 묶습니다.'],
  limits:['80회 뒤의 개선은 관찰했지만, 그 이후의 속도는 모릅니다.','적은 문제에서 얻은 점수로 부모의 순위가 달라질 수 있습니다.','목표와 채점 기준은 사람이 정했습니다.','탐색 길이, 평가 비용, 목표의 범위가 결론의 경계입니다.'],
  lessons:['첫 사례의 한 줄처럼, 고칠 범위를 지정하는 도구가 달라졌습니다.','낮은 점수를 받은 버전도 최고 버전의 조상이 될 수 있습니다.','점수가 올랐다면 실제 행동도 함께 확인해야 합니다.','모델이 같아도 도구를 만들고 물려주는 과정에서 성능이 달라졌습니다.'],
  sources:['질문에 따라 원문의 실험 조건과 부록을 바로 확인할 수 있습니다.'],
  results:[null,'탐색용 50문제와 전체 재평가를 구분해서 읽어 주세요.'],
  transfer:[null,'전이의 방향에 따라 향상 폭이 달라집니다.'],
  ablation:[null,null,'동일한 열 안에서 각 방법과 전체 DGM을 비교해 보세요.']
};
const beats=[], starts=slides.map((slide,index)=>{
  const start=beats.length;
  const scene=scenes.get(slide.id);
  (scene ? scene.labels : ['']).forEach((_,step)=>beats.push([index,step]));
  return start;
});
find('#timeline').max=beats.length-1;
function go(index,step=0) {
  const target = Math.max(0,Math.min(slides.length-1,index));
  const hash=`#${slides[target].id}${step?'/'+(step+1):''}`;
  if(location.hash!==hash)history[target===current?'replaceState':'pushState'](null,'',hash);
  render();
}
function seek(position) {
  go(...beats[Math.max(0,Math.min(beats.length-1,position))]);
}
function advance(){seek(Number(find('#timeline').value)+1)}
function render() {
  const [key,rawStep]=location.hash.slice(1).split('/');
  current = Math.max(0,slides.findIndex((slide,index)=>key===slide.id || key===String(index+1)));
  slides.forEach((slide,index) => { slide.hidden = current !== index; });
  const scene=scenes.get(slides[current].id);
  if(scene)scene.show(Math.min(scene.labels.length-1,Math.max(0,(parseInt(rawStep,10)||1)-1)));
  find('#count').textContent = `${String(current+1).padStart(2,'0')} / ${slides.length}`;
  find('#prev').disabled = current === 0;
  find('#next').disabled = current === slides.length-1;
  find('#deck').scrollTop = 0;
  [...find('#items').children].forEach((button,index) => button.setAttribute('aria-current',String(index===current)));
  updateStep();
}
slides.forEach((slide,index) => {
  const button = document.createElement('button');
  button.textContent = `${String(index+1).padStart(2,'0')}　${index ? slide.querySelector('h2').textContent : 'Darwin Gödel Machine'}`;
  button.onclick = () => { contents.close(); go(index); };
  find('#items').append(button);
});
find('#menu').onclick = () => { contents.showModal(); find('[aria-current=true]').focus(); };
find('#close').onclick = () => contents.close();
find('#prev').onclick = () => go(current-1);
find('#next').onclick = () => go(current+1);
find('#start').onclick = () => go(1);
find('#step').onclick = advance;
find('#timeline').oninput=event=>seek(Number(event.target.value));
find('#cc').onclick=()=>{const off=document.body.classList.toggle('captions-off');find('#cc').setAttribute('aria-pressed',String(!off));};
find('#notes').onclick = () => find('#notes').setAttribute('aria-pressed',String(document.body.classList.toggle('show-notes')));
find('#full').hidden = !document.fullscreenEnabled;
find('#full').onclick = async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { find('#full').title = '브라우저의 전체 화면 명령을 사용하세요.'; }
};
document.addEventListener('keydown', event => {
  if (contents.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  if (event.key === ' ' && event.target.matches('button:focus-visible,a:focus-visible') && !['step','next'].includes(event.target.id)) return;
  const action = {ArrowLeft:()=>seek(Number(find('#timeline').value)-1),PageUp:()=>go(current-1),ArrowRight:advance,PageDown:()=>go(current+1),Home:()=>go(0),End:()=>go(slides.length-1),' ':advance,c:()=>find('#cc').click(),n:()=>find('#notes').click(),f:()=>find('#full').click(),Escape:()=>{if(document.body.classList.contains('show-notes')) find('#notes').click();}}[event.key];
  if (action) { event.preventDefault(); action(); }
});
let touchStart;
find('#deck').addEventListener('touchstart', event => {
  touchStart = event.touches.length===1 && !event.target.closest('button,a,aside') ? event.touches[0] : null;
});
find('#deck').addEventListener('touchend', event => {
  if (!touchStart) return;
  const distance = event.changedTouches[0].clientX-touchStart.clientX;
  if (Math.abs(distance) > 70 && Math.abs(distance) > 2*Math.abs(event.changedTouches[0].clientY-touchStart.clientY)) go(current + (distance < 0 ? 1 : -1));
  touchStart = null;
});
window.addEventListener('hashchange',render);
render();
