"use strict";
function calculate(now,start,target) {
  if (![now,start,target].every(Number.isFinite) || target <= start) throw new RangeError("Invalid countdown timestamps");
  const remaining = Math.max(0, target-now);
  const seconds = Math.ceil(remaining/1000);
  const progress = Math.min(100,Math.max(0,100*(now-start)/(target-start)));
  return {days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60,progress,finished:remaining===0};
}
function mount(doc,win,config,clock=Date.now) {
  const start=Date.parse(config.start),target=Date.parse(config.target);
  const byId=id=>doc.getElementById(id);
  const ids=["days","hours","minutes","seconds"];
  const progress=byId("progress"), percent=byId("percent"), message=byId("message"), full=byId("fullscreen"), notice=byId("notice");
  let timeout;
  function render() {
    win.clearTimeout(timeout);
    const now=clock();
    const state=calculate(now,start,target);
    for(const id of ids) byId(id).textContent=String(state[id]).padStart(2,"0");
    progress.value=state.progress;
    percent.textContent=(state.finished?100:Math.min(99.99,Math.floor(state.progress*100)/100)).toFixed(2)+"%";
    if(state.finished && message.textContent!==config.message) message.textContent=config.message;
    if(!state.finished && message.textContent) message.textContent="";
    // Recompute from the clock on every tick, rather than decrementing a counter.
    // Continue after completion so a corrected system clock is reflected.
    timeout=win.setTimeout(render,1000-((now%1000+1000)%1000));
  }
  function syncFullscreen() {
    full.textContent=doc.fullscreenElement?"全画面表示を終了":"全画面表示";
    full.setAttribute("aria-pressed",String(Boolean(doc.fullscreenElement)));
  }
  if(!doc.fullscreenEnabled || !doc.documentElement.requestFullscreen || !doc.exitFullscreen) {
    full.disabled=true;
    notice.textContent="このブラウザは全画面表示に対応していません。";
  }
  full.addEventListener("click",async()=>{
    try {
      if(doc.fullscreenElement) await doc.exitFullscreen();
      else await doc.documentElement.requestFullscreen();
      notice.textContent="";
    } catch {
      notice.textContent="全画面表示を切り替えられませんでした。";
    }
    syncFullscreen();
  });
  doc.addEventListener("fullscreenchange",syncFullscreen);
  doc.addEventListener("visibilitychange",render);
  win.addEventListener("pageshow",render);
  win.addEventListener("focus",render);
  syncFullscreen();
  render();
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculate,mount};
else mount(document,window,COUNTDOWN_CONFIG);
