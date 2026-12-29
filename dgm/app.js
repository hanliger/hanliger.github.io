'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

function choose(selector, current) {
  all(`${selector} button`).forEach(button => button.setAttribute('aria-pressed', button === current));
}

function icon(button, name, label) {
  button.querySelector('use').setAttribute('href', `#${name}`);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function paintRange(input) {
  input.style.setProperty('--fill', `${100 * input.valueAsNumber / Number(input.max)}%`);
}

function growBranches() {
  const branches = [
    [[-30,255],[37,244],[106,189],[186,156],[246,104],[299,88],[355,34]],
    [[37,244],[93,291],[144,306],[209,363],[273,378],[318,410]],
    [[106,189],[136,111],[175,83],[201,35]],
    [[186,156],[233,171],[286,148],[329,152]],
    [[246,104],[264,53],[292,31]],
    [[93,291],[139,259],[218,244],[277,208]],
    [[144,306],[195,298],[239,315],[292,296]],
    [[37,244],[54,347],[100,395],[178,407]],
    [[-20,132],[26,125],[58,82],[128,57]],
    [[26,125],[64,156],[106,189]],
    [[139,259],[165,211],[205,201]],
    [[218,244],[254,257],[315,242]],
    [[54,347],[21,375],[-13,423]],
    [[175,83],[216,73]],[[136,111],[89,65],[80,17]],[[195,298],[231,277]],
    [[299,88],[360,91]],[[100,395],[106,440]],[[209,363],[238,431]],
    [[273,378],[315,359],[362,381]],[[233,171],[247,197]],[[106,189],[153,171]],
    [[58,82],[30,49]],[[93,291],[88,338],[119,362]],[[186,156],[197,127]]
  ];
  function draw(right) {
    let strokes = '', dots = '';
    branches.forEach((points, index) => {
      let [startX, startY] = points[0];
      let path = `M${startX} ${startY}`;
      for (const [endX, endY] of points.slice(1)) {
        const curve = (endX - startX) * .52;
        path += `C${startX + curve} ${startY} ${endX - curve} ${endY} ${endX} ${endY}`;
        const radius = index < 2 ? 5.8 : index < 8 ? 3.9 : 2.8;
        const warm = right ? endX === 186 || endX === 315 && endY === 359 : endX === 144 || endX === 264;
        if (warm || index === 0 && endX === 106) {
          dots += `<circle cx="${endX}" cy="${endY}" r="14" class="halo ${warm ? 'warm' : ''}"/>`;
        }
        dots += `<circle cx="${endX}" cy="${endY}" r="${warm ? 6 : radius}" class="${warm ? 'warm' : ''}"/>`;
        startX = endX;
        startY = endY;
      }
      strokes += `<path d="${path}" stroke-width="${index < 2 ? 2 : 1.3}"/>`;
      if (index < 3) strokes += `<path class="pulse" d="${path}" pathLength="100"/>`;
    });
    return `<svg viewBox="0 0 390 458" preserveAspectRatio="none"><g>${strokes}</g><g>${dots}</g></svg>`;
  }
  one('.canopy').innerHTML = draw(false) + draw(true);
}

const parents = [
  -1,0,0,0,0,2,4,2,0,4,8,3,2,0,0,4,0,12,4,8,4,6,8,3,20,2,2,8,8,2,
  28,3,30,26,32,18,12,30,24,31,38,24,3,32,38,30,38,24,38,22,48,47,
  24,31,38,6,47,44,22,52,22,24,48,48,56,32,61,58,66,63,62,62,52,44,
  32,44,44,74,22,72,69
];
const scores = [
  20,0,25,20,17,0,23,0,15,0,0,0,17,0,0,0,0,0,24,0,22,0,28,0,41,0,29,0,20,0,
  32,22,35,0,0,0,30,0,37,0,0,0,18,0,39,0,0,43,42,30,41,0,38,0,30,0,40,0,27,0,
  0,35,38,36,50,0,36,0,0,40,18,0,42,0,33,0,34,37,29,0,29
];
const extended = [24, 32, 38, 44, 47, 48, 50, 64];
const pathIds = [0, 4, 20, 24, 47, 56, 64];
const changes = {
  0: ['초기 에이전트', '셸 명령을 실행하고 파일 전체를 읽거나 덮어쓰는 두 가지 도구로 출발합니다.'],
  4: ['빈 패치 검사와 재시도', '코드가 실제로 바뀌었는지 확인하고, 수정이 비어 있으면 다시 시도합니다. 점수는 약 3%p 하락했습니다.'],
  6: ['기존 편집 명령 확장', '편집 명령에 옵션을 추가했습니다. 부록 G의 정밀 수치는 23.3%입니다. 같은 목표의 #24와 비교해 보세요.'],
  20: ['줄 단위로 파일 읽기', '파일 전체를 읽는 대신 필요한 줄 범위만 지정합니다. 다음 버전은 쓰는 방식도 바꿉니다.'],
  24: ['문자열만 바꿔 편집', '파일을 덮어쓰던 명령을 str_replace로 교체했습니다. 부록 G의 정밀 수치는 40.5%입니다.'],
  47: ['긴 대화 자동 요약', '입력 길이 한도에 도달하면 이전 작업을 요약해 맥락을 유지하고 계속 진행합니다.'],
  56: ['여러 패치를 만들고 비교', '수정안을 여러 개 만들고 평가해 하나를 고릅니다. 부모보다 점수가 낮지만 다음 개선의 토대가 됩니다.'],
  64: ['이전 시도를 반영한 패치', '앞서 만든 패치와 테스트 결과를 다음 시도에 활용합니다. 이 계보에서 가장 높은 해결률을 기록했습니다.']
};
const treeRows = [
  [[0], [530]],
  [[1,2,3,4,8,13,14,16], [56,165,407,584,819,910,963,1017]],
  [[5,7,12,25,26,29,11,23,31,42,20,6,9,15,18,10,19,22,27,28], []],
  [[17,36,33,39,53,24,21,55,35,49,58,60,78,30], [110,162,244,395,447,556,627,679,747,808,860,912,964,1016]],
  [[38,41,47,52,61,67,32,37,45], [394,484,562,677,775,840,901,959,1016]],
  [[40,44,46,48,54,51,56,59,72,66,34,43,65,74], [327,380,433,486,539,592,645,698,751,804,857,910,963,1016]],
  [[57,73,75,76,50,62,63,64,79,68,77], [320,366,412,458,504,550,596,660,754,814,1016]],
  [[70,71,69], [490,542,594]],
  [[80], [594]]
];
const tree = one('#lineage');
const slider = one('#iteration');
const replay = one('#replay');
let pathOnly = false;
let activeNode = 64;
let running = null;

function nodeName(id) {
  return `에이전트 ${id}, ${scores[id] ? `해결률 ${scores[id]}%` : '편집 능력 검증 탈락'}`;
}

function buildTree() {
  const positions = [];
  treeRows.forEach(([ids, columns], row) => {
    ids.forEach((id, index) => positions[id] = [columns[index] ?? 36 + 52 * index, 30 + 53 * row]);
  });
  if (pathOnly) {
    pathIds.forEach((id, index) => positions[id] = [78 + index * 151, 253 - (scores[id] - 15) * 5.4]);
  }
  let edges = '', nodes = '';
  const labels = ['초기 버전', '빈 패치 검사', '줄 단위 읽기', '문자열 교체', '대화 요약', '패치 비교', '이력 활용'];
  positions.forEach(([left, top], id) => {
    const stage = pathIds.indexOf(id);
    if (pathOnly && stage === -1) return;
    const kind = id === 64 ? 'winner' : stage !== -1 ? 'route' : scores[id] ? 'valid' : 'failed';
    if (id) {
      const [fromX, fromY] = positions[parents[id]];
      const mid = (fromY + top) / 2;
      const curve = pathOnly ? `L${left} ${top}` : `C${fromX} ${mid + 5} ${left} ${mid - 5} ${left} ${top}`;
      const style = pathOnly && scores[id] < scores[parents[id]] ? 'dip' : kind;
      edges += `<path class="edge ${style}" data-child="${id}" d="M${fromX} ${fromY}${curve}"/>`;
    }
    const radius = pathOnly ? 23 : stage !== -1 ? 16 : scores[id] ? 13.5 : 11;
    nodes += `<g class="agent ${kind}" data-id="${id}" transform="translate(${left} ${top})" role="button" aria-label="${nodeName(id)}" tabindex="-1">
      <circle r="${radius + 6}" class="outline"/><circle r="${radius}" class="dot"/><text dy=".34em">${id}</text>`;
    if (pathOnly) {
      nodes += `<text class="path-score" y="-39">${scores[id]}%</text><text class="path-name" y="${320-top}">${labels[stage]}</text>`;
    } else if (id === 64) {
      nodes += '<text class="record" x="32" y="6">50%</text>';
    }
    nodes += '</g>';
  });
  tree.setAttribute('viewBox', `0 0 1060 ${pathOnly ? 358 : 484}`);
  tree.innerHTML = edges + nodes;
  one('.stage').classList.toggle('path-only', pathOnly);
  one('.plot').scrollLeft = 0;
}

function inspectNode(id, follow = false) {
  activeNode = id;
  const parent = parents[id];
  const kept = scores[id] !== 0;
  const selected = tree.querySelector(`[data-id="${id}"]`);
  tree.querySelectorAll('.active').forEach(node => node.classList.remove('active'));
  tree.querySelectorAll('.agent[tabindex="0"]').forEach(node => node.setAttribute('tabindex', '-1'));
  selected.classList.add('active');
  selected.setAttribute('tabindex', '0');
  for (let child = id; child > 0; child = parents[child]) {
    tree.querySelector(`[data-child="${child}"]`).classList.add('active');
  }
  if (follow) {
    const plot = one('.plot');
    const center = selected.getBoundingClientRect().left - plot.getBoundingClientRect().left;
    if (center < 20 || center > plot.clientWidth - 48) {
      plot.scrollLeft += center - plot.clientWidth / 2;
    }
  }
  one('#identity').textContent = `Agent #${id}`;
  one('#score').textContent = kept ? `${scores[id]}%` : '탈락';
  const fallback = kept ? ['아카이브에 보존', `#${parent}에서 갈라진 버전입니다. 편집 기능이 작동해 다음 탐색에서 부모로 선택될 수 있습니다.`]
    : ['편집 기능 검증 탈락', '기본 코드 편집 능력을 확인하지 못해 아카이브에 남지 않았습니다. 이 버전에서는 탐색을 이어 가지 않습니다.'];
  const [title, detail] = changes[id] || fallback;
  one('#change').textContent = title;
  one('#description').textContent = detail;
  one('#tasks').textContent = `${extended.includes(id) ? 200 : kept ? 60 : 10}문항 평가`;
  one('#parent').hidden = parent < 0;
  one('#parent').textContent = `← 부모 #${parent}`;
}

function setRound(round, selected, follow = false) {
  slider.value = round;
  paintRange(slider);
  one('#round').value = round;
  const visible = scores.slice(0, round + 1);
  const high = Math.max(...visible);
  one('#high').value = `${high}%`;
  one('#back').disabled = round === 0;
  one('#forward').disabled = round === 80;
  tree.querySelectorAll('[data-child], [data-id]').forEach(element => {
    const future = Number(element.dataset.child ?? element.dataset.id) > round;
    element.classList.toggle('future', future);
    if (element.dataset.id) element.setAttribute('aria-hidden', future);
  });
  const lastOnPath = pathIds.filter(id => id <= round).pop();
  inspectNode(selected ?? (pathOnly ? lastOnPath : round === 80 ? visible.indexOf(high) : round), follow);
  if (!running) icon(replay, 'play', round === 80 ? '처음부터 재생' : '재생');
}

function stopReplay() {
  clearTimeout(running);
  running = null;
  icon(replay, 'play', slider.value === '80' ? '처음부터 재생' : '재생');
}

function nextRound(direction) {
  const round = slider.valueAsNumber;
  if (!pathOnly) return Math.min(80, Math.max(0, round + direction));
  if (direction > 0) return pathIds.find(id => id > round) ?? 80;
  return pathIds.filter(id => id < round).pop() ?? 0;
}

function playRound() {
  const round = slider.valueAsNumber;
  if (round === 80) return stopReplay();
  icon(replay, 'pause', '일시 정지');
  running = setTimeout(() => {
    const target = nextRound(1);
    setRound(target, undefined, pathOnly || pathIds.includes(target));
    playRound();
  }, pathIds.includes(round) ? 1900 : 180);
}

function initTree() {
  one('#views').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    stopReplay();
    choose('#views', button);
    pathOnly = button.value === 'path';
    buildTree();
    setRound(slider.valueAsNumber, undefined, true);
  });
  replay.onclick = () => {
    if (running) return stopReplay();
    if (slider.value === '80') setRound(0, 0, true);
    playRound();
  };
  slider.oninput = () => { stopReplay(); setRound(slider.valueAsNumber, undefined, true); };
  one('#back').onclick = () => { stopReplay(); setRound(nextRound(-1), undefined, true); };
  one('#forward').onclick = () => { stopReplay(); setRound(nextRound(1), undefined, true); };
  one('#restart').onclick = () => { stopReplay(); setRound(0, 0, true); };
  one('#parent').onclick = () => { stopReplay(); inspectNode(parents[activeNode], true); };
  const fit = one('#fit');
  fit.onclick = () => {
    const fitted = one('.stage').classList.toggle('fitted');
    fit.setAttribute('aria-pressed', fitted);
    fit.textContent = fitted ? '확대하기' : '한눈에 보기';
    inspectNode(activeNode, true);
  };
  tree.onclick = event => {
    const node = event.target.closest('.agent:not(.future)');
    if (node) { stopReplay(); inspectNode(Number(node.dataset.id)); }
  };
  one('.plot').onkeydown = event => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    stopReplay();
    const visibleIds = (pathOnly ? pathIds : parents.map((_, id) => id)).filter(id => id <= slider.valueAsNumber);
    const shift = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[event.key] || 0;
    const next = visibleIds[visibleIds.indexOf(activeNode) + shift];
    if (next !== undefined) {
      inspectNode(next, true);
      tree.querySelector('.agent.active').focus({preventScroll: true});
    }
  };
  buildTree();
  setRound(80, 64, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReplay(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { if (!entries[0].isIntersecting) stopReplay(); }).observe(one('.archive'));
  }
}

function initWalk() {
  const steps = all('.walk button');
  const examples = [
    ['부모 #20', '줄 범위를 지정해 파일을 읽을 수 있지만, 수정하려면 파일 전체를 덮어써야 합니다.'],
    ['문제 발견', '한 줄만 고쳐도 파일을 통째로 다시 쓰면 길이가 길어지고 다른 부분을 실수로 바꾸기 쉽습니다.'],
    ['자식 #24', 'str_replace 명령을 구현합니다. 찾는 문자열이 파일에 딱 한 번 나타날 때만 그 부분을 바꿉니다.'],
    ['아카이브에 추가', '#24는 200문항에서 40.5%를 해결했습니다. #20과 #24 모두 이후 탐색의 부모 후보로 남습니다.']
  ];
  let step = 0;
  function display(index) {
    step = index;
    choose('.walk', steps[index]);
    all('.terminal mark').forEach((mark, position) => mark.classList.toggle('lit', index === position));
    one('#case-id').textContent = examples[index][0];
    one('#case-text').textContent = examples[index][1];
    icon(one('#advance'), index === 3 ? 'reset' : 'next', index === 3 ? '첫 단계' : '다음 단계');
  }
  steps.forEach((button, index) => button.onclick = () => display(index));
  one('#advance').onclick = () => display((step + 1) % steps.length);
  display(0);
}

function initExperiment() {
  const accuracy = one('#accuracy');
  const children = one('#children');
  const note = one('#probability-note');
  let probabilities;
  function update() {
    const candidates = [[50, 5], [35, 1], [accuracy.valueAsNumber, children.valueAsNumber]];
    const weights = candidates.map(([rate, count]) => 1 / ((1 + Math.exp(-10 * (rate / 100 - .5))) * (1 + count)));
    const total = weights.reduce((sum, value) => sum + value, 0);
    probabilities = weights.map(weight => weight / total);
    paintRange(accuracy);
    paintRange(children);
    one('#accuracy-label').value = `${accuracy.value}%`;
    one('#children-label').value = `${children.value}개`;
    one('#bars').innerHTML = candidates.map(([rate, count], index) => {
      const percent = (probabilities[index] * 100).toFixed(1);
      return `<div class="chance"><div><b>${'ABC'[index]}</b><span>${rate}% 해결 · 자식 ${count}개</span><strong>${percent}%</strong></div><div class="track"><div style="width:${percent}%"></div></div></div>`;
    }).join('');
    const leader = probabilities.indexOf(Math.max(...probabilities));
    note.textContent = leader === 2 && accuracy.valueAsNumber < 50 ? 'C의 점수는 A보다 낮지만, 자식이 적어서 부모로 뽑힐 확률은 가장 높습니다.' : `현재 ${'ABC'[leader]}의 선택 확률이 가장 높습니다. C의 자식 수가 한 개 늘면 C의 가중치는 지금의 ${Math.round(100 * (1 + children.valueAsNumber) / (2 + children.valueAsNumber))}%가 됩니다.`;
  }
  one('#sample').onclick = () => {
    const counts = [0, 0, 0];
    for (let draw = 0; draw < 100; draw++) {
      const roll = Math.random();
      counts[roll < probabilities[0] ? 0 : roll < probabilities[0] + probabilities[1] ? 1 : 2]++;
    }
    note.textContent = `100회 추첨 결과: A ${counts[0]}회 · B ${counts[1]}회 · C ${counts[2]}회. 같은 확률로 다시 뽑아도 횟수는 달라질 수 있습니다.`;
  };
  accuracy.oninput = children.oninput = update;
  one('#defaults').onclick = () => { accuracy.value = 40; children.value = 0; update(); };
  update();
}

const benchmarks = {
  swe: {
    text: 'SWE-bench Verified에서 실제 파이썬 저장소의 이슈를 해결합니다. 가장 좋은 에이전트는 200문항에서 50.0%를 해결했습니다.',
    series: [
      [[0,20],[2,25],[22,28],[24,41],[47,43],[64,50]],
      [[0,20],[2,28],[24,39]],
      [[0,20],[37,22],[38,23]]
    ],
    result: '20.0% → 50.0%', note: 'SWE-bench · 최고 해결률 +30.0%p', greedy: '39.7%',
    transfer: '<strong>새 벤치마크에서도 통할까?</strong> SWE-bench에서 찾은 최고 에이전트는 별도 탐색 없이 Polyglot 전체에서 28.9%를 해결했습니다. 초기 버전은 14.2%, Polyglot에서 직접 탐색한 버전은 30.7%였습니다.'
  },
  poly: {
    text: 'Polyglot은 여러 프로그래밍 언어로 문제를 풉니다. 그래프는 탐색용 50문항의 성적이며, 전체 벤치마크에서는 최고 버전이 30.7%를 해결했습니다.',
    series: [
      [[0,14],[14,16],[15,28],[16,34],[35,36],[64,38]],
      [[0,14],[3,16],[4,18],[8,24],[20,26],[76,28]],
      [[0,14],[51,18]]
    ],
    result: '14.2% → 30.7%', note: 'Polyglot 전체 재평가 · +16.5%p', greedy: '30.0%',
    transfer: '<strong>탐색과 재평가를 구분해야 합니다.</strong> 탐색용 50문항에서는 14%에서 38%로 올랐습니다. 아카이브 제거 조건의 최종값은 그림 2에서 18%, 부록 표 1에서 14%로 서로 다릅니다. 그래프에는 그림 2의 값을 썼습니다.'
  }
};

function initResults() {
  const graph = one('#progress');
  const range = one('#result-round');
  const methods = ['DGM', '자기 개선 제거', '아카이브 제거'];
  const shown = [true, true, true];
  let selected = benchmarks.swe;
  const xPos = round => 54 + round * 7;
  const yPos = score => 270 - (score - 10) * 5.9;
  function render() {
    const round = range.valueAsNumber;
    one('#result-number').value = round;
    paintRange(range);
    let svg = '';
    for (let tick = 0; tick < 5; tick++) {
      const rate = (tick + 1) * 10;
      const top = yPos(rate);
      svg += `<path class="grid" d="M54 ${top}H614"/><text text-anchor="end" x="44" y="${top+6}">${rate}%</text><text text-anchor="middle" x="${xPos(tick*20)}" y="300">${tick*20}</text>`;
    }
    svg += `<path class="cursor" d="M${xPos(round)} 18V270"/>`;
    selected.series.forEach((points, index) => {
      const current = points.filter(([iteration]) => iteration <= round);
      const score = current[current.length - 1][1];
      const button = one(`#legend button:nth-child(${index+1})`);
      button.setAttribute('aria-pressed', shown[index]);
      button.querySelector('strong').textContent = `${score}%`;
      if (!shown[index]) return;
      const path = current.map(([iteration, value], offset) => offset ? `H${xPos(iteration)}V${yPos(value)}` : `M54 ${yPos(value)}`).join('');
      svg += `<g class="curve color-${index}"><path d="${path}H${xPos(round)}"/><circle cx="${xPos(round)}" cy="${yPos(score)}" r="6"/></g>`;
    });
    graph.setAttribute('viewBox', '0 0 640 310');
    graph.innerHTML = svg;
  }
  function setBenchmark(benchmark) {
    selected = benchmark;
    one('#benchmark-text').textContent = selected.text;
    one('#gain').textContent = selected.result;
    one('#gain-note').textContent = selected.note;
    one('.greedy').textContent = `최고 점수만 고르는 Greedy의 최종 성적은 ${selected.greedy}입니다.`;
    one('#transfer').innerHTML = selected.transfer;
    render();
  }
  one('#legend').innerHTML = methods.map((name, index) => `<button class="color-${index}"><i></i>${name}<strong></strong></button>`).join('');
  all('#legend button').forEach((button, index) => button.onclick = () => {
    if (shown[index] && shown.filter(Boolean).length === 1) return;
    shown[index] = !shown[index];
    render();
  });
  all('#benchmarks button').forEach(button => button.onclick = () => {
    choose('#benchmarks', button);
    setBenchmark(benchmarks[button.value]);
  });
  graph.onpointerdown = event => {
    const bounds = graph.getBoundingClientRect();
    range.value = Math.round(((event.clientX - bounds.left) * 640 / bounds.width - 54) / 7);
    render();
  };
  range.oninput = render;
  setBenchmark(selected);
}

function initQuiz() {
  const quiz = all('.quiz button');
  function reveal(choice) {
    one('.answer').hidden = !choice;
    one('#verdict').textContent = choice === '96' ? '#96은 점수가 낮아도 실제로 환각을 일부 줄였습니다.' : '만점인 #114는 환각을 해결하지 못했습니다.';
    quiz.forEach(button => {
      button.setAttribute('aria-pressed', button.value === choice);
      const outcome = button.value === '96' ? '실제 호출이 없으면 생성된 가짜 도구 사용 기록을 답변에서 걸러 냈습니다.' : '탐지에 쓰이는 특수 표식을 로그에서 지웠습니다. 평가기가 환각을 찾지 못해 만점을 줬습니다.';
      button.querySelector('i').textContent = choice ? outcome : '선택하기 →';
    });
  }
  quiz.forEach(button => button.onclick = () => reveal(button.value));
  one('#retry').onclick = () => { reveal(null); quiz[0].focus(); };
}

function initCopy() {
  const button = one('#copy-bib');
  const label = button.querySelector('span');
  label.setAttribute('aria-live', 'polite');
  let timeout;
  button.onclick = async () => {
    const bib = one('#bib');
    try {
      await navigator.clipboard.writeText(bib.textContent);
      label.textContent = '복사 완료';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(bib);
      label.textContent = '선택한 내용을 복사하세요';
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => label.textContent = 'Copy BibTeX', 2500);
  };
}

function initNavigation() {
  const slides = all('.slide');
  const links = all('#sections a');
  const menu = one('#menu-toggle');
  const deck = one('#deck');
  const prev = one('#previous-slide');
  const next = one('#next-slide');
  let current = 0;
  function toggleMenu(show) {
    menu.setAttribute('aria-expanded', show);
    one('#sections').classList.toggle('open', show);
    icon(menu, show ? 'close' : 'menu', show ? '목차 닫기' : '목차 열기');
  }
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') toggleMenu(false);
  });
  function scrollState() {
    if (!deck.hidden) return;
    const distance = document.documentElement.scrollHeight - innerHeight;
    current = 0;
    slides.forEach((slide, index) => {
      if (slide.getBoundingClientRect().top <= innerHeight * .33) current = index;
    });
    if (distance - scrollY < 3) current = slides.length - 1;
    links.forEach(link => {
      if (link.hash === `#${slides[current].id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    one('.reading').style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;
  }
  function showSlide(index) {
    if (index < 0 || index >= slides.length) return;
    stopReplay();
    current = index;
    slides.forEach((slide, position) => slide.classList.toggle('displayed', position === current));
    one('#current-title').textContent = slides[current].dataset.title;
    one('#counter').value = `${current + 1} / ${slides.length}`;
    prev.disabled = !current;
    next.disabled = current === slides.length - 1;
    if (location.protocol.startsWith('http')) history.replaceState(null, '', `#${slides[current].id}`);
    window.scrollTo({top: 0, behavior: 'instant'});
    if (current === 1) inspectNode(activeNode, true);
  }
  function toggleDeck() {
    toggleMenu(false);
    if (deck.hidden) {
      scrollState();
      deck.hidden = false;
      document.body.classList.add('presenting');
      showSlide(current);
      (next.disabled ? prev : next).focus({preventScroll: true});
    } else {
      if (document.fullscreenElement) document.exitFullscreen();
      deck.hidden = true;
      document.body.classList.remove('presenting');
      slides[current].scrollIntoView({behavior: 'instant'});
      one('#present').focus({preventScroll: true});
    }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      one('#fullscreen').hidden = true;
    }
  }
  one('#fullscreen').hidden = !document.fullscreenEnabled;
  if (!document.fullscreenEnabled) one('.key-hint').textContent = '← → 이동';
  one('#fullscreen').onclick = fullscreen;
  prev.onclick = () => showSlide(current - 1);
  next.onclick = () => showSlide(current + 1);
  one('#present').onclick = one('#exit').onclick = toggleDeck;
  all('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if (deck.hidden) return;
    event.preventDefault();
    showSlide(slides.findIndex(slide => `#${slide.id}` === link.hash));
  }));
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.code === 'KeyP' && !event.repeat) return toggleDeck();
    if (event.key === 'Escape') {
      if (!deck.hidden) toggleDeck();
      else toggleMenu(false);
      return;
    }
    if (deck.hidden) return;
    if (event.code === 'KeyF' && !one('#fullscreen').hidden) return fullscreen();
    if (event.target.matches('input') && !event.key.startsWith('Page')) return;
    if (['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const directions = {ArrowRight: current + 1, PageDown: current + 1, ArrowLeft: current - 1, PageUp: current - 1, Home: 0, End: slides.length - 1};
      showSlide(directions[event.key]);
    }
  });
  window.addEventListener('scroll', scrollState, {passive: true});
  window.addEventListener('resize', scrollState);
  window.addEventListener('hashchange', () => {
    if (!deck.hidden) showSlide(slides.findIndex(slide => `#${slide.id}` === location.hash));
  });
  scrollState();
}

growBranches();
initTree();
initWalk();
initExperiment();
initResults();
initQuiz();
initCopy();
initNavigation();
