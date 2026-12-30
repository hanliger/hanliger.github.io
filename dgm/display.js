
function presenterDisplay(onKey) {
  const button=$('present');
  const status=$('displayStatus');
  const move=$('moveDisplay');
  let audience=null, ready=false, closeCheck, timeout, restoreNotes=false;
  let frame;
  const active=()=>!!audience && !audience.closed;

  function sync(index,cc,settings) {
    frame={type:'dgm-frame',index,cc,settings,epoch:performance.timeOrigin};
    if(ready && active()) audience.postMessage(frame,displayOrigin);
  }
  function show(state,label,hint) {
    status.hidden=false;
    status.dataset.state=state;
    $('displayLabel').textContent=label;
    $('displayHint').textContent=hint;
    $('focusDisplay').hidden=!active();
    $('dismissDisplay').hidden=active();
    move.hidden=state!=='connected' || !screen.isExtended || !window.getScreenDetails;
  }
  function present(state) {
    document.body.classList.toggle('presenting',state);
    const label=state?'발표 종료':'발표자 모드';
    button.querySelector('span').textContent=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',String(state));
    button.title=state?'관객 창 닫기':'관객 창 열기 (P)';
    if(state) {
      restoreNotes=!$('notes').hidden;
      clean(false);
    }
    toggleNotes(state||restoreNotes);
  }
  function end() {
    clearInterval(closeCheck);
    clearTimeout(timeout);
    ready=false;
    if(active()) audience.close();
    audience=null;
    status.hidden=true;
    present(false);
  }
  function open() {
    if(active()) {
      toggleNotes(true);
      audience.focus();
      return;
    }
    if(audience) end();

    const url=new URL(location.href);url.search='?audience=1';
    url.hash=address(cuts[current]);
    try {
      audience=window.open(url,'_blank','popup,width=1120,height=630,resizable=yes');
    } catch { audience=null; }
    if(!active()) {
      audience=null;
      clean(false);
      show('error','Window blocked','Allow pop-ups for this site, then try 발표자 모드 again.');
      return;
    }
    present(true);
    show('waiting','Connecting','Opening the audience window…');
    closeCheck=setInterval(()=>{ if(!active()) end(); },500);
    timeout=setTimeout(()=>{
      if(!ready && active()) show('error','Waiting for window','Check the new window, or end the show and try again.');
    },8000);
  }

  window.addEventListener('message',event=>{
    if(!fromDisplay(event,audience) || !event.data) return;
    const {type,key,full}=event.data;
    if(type==='dgm-key' && ready) onKey(key);
    if(type==='dgm-ready') {
      clearTimeout(timeout);
      ready=true;
      audience.postMessage(frame,displayOrigin);
      if(full) show('fullscreen','관객 창 전체 화면','어느 창에서든 다음 구절로 이동할 수 있습니다.');
      else show('connected','관객 창 연결됨','관객 창을 다른 화면으로 옮기고 F를 누르세요.');
    }
    if(type==='dgm-fullscreen-error') {
      show('error','Full screen unavailable','Use the browser’s full-screen command in the audience window.');
    }
  });

  move.onclick=async()=>{
    const target=audience;
    try {
      const {screens,currentScreen}=await window.getScreenDetails();
      if(target!==audience || !active()) return;
      const others=screens.filter(s=>s!==currentScreen);
      if(others.length!==1) {
        $('displayHint').textContent='Drag the audience window to the display you want, then press F in it.';
        return;
      }
      const other=others[0];
      target.moveTo(other.availLeft+20,other.availTop+20);
      target.focus();
      $('displayHint').textContent='Check the audience window on the other display. Click it or press F for full screen.';
    } catch {
      $('displayHint').textContent='Drag the audience window to the other display, then press F in it.';
    }
  };
  button.onclick=()=>active()?end():open();
  $('focusDisplay').onclick=()=>{ if(active()) audience.focus(); };
  $('dismissDisplay').onclick=()=>{ status.hidden=true; };
  window.addEventListener('pagehide',()=>{ if(audience) end(); });
  return {active,open,sync};
}


const localFile=location.protocol==='file:';
const displayOrigin=localFile?'*':location.origin;
function fromDisplay(event,peer) {
  return peer && event.source===peer && (localFile
    ? event.origin==='null'||event.origin==='file://'
    : event.origin===displayOrigin);
}
