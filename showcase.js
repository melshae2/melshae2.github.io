(() => {
  const section = document.querySelector('#orchestration');
  const video = section.querySelector('video');
  const buttons = [...section.querySelectorAll('[data-time]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = [...document.querySelectorAll('#work video')];
  const visible = new Set();
  const scripted = new WeakSet();
  let held = false;
  function pause(clip){
    if(clip.paused) return;
    scripted.add(clip);
    clip.pause();
  }
  function start(clip){
    clips.forEach(other => { if(other !== clip) pause(other); });
    if(clip && clip.paused) clip.play().catch(update);
  }
  function auto(){
    if(document.hidden) return start(null);
    if(visible.has(video) && !video.paused) return;
    if(reduced.matches) return;
    start(clips.find(c => visible.has(c) && (c !== video || (!held && c.muted))));
  }
  const observer = new IntersectionObserver(entries => {
    for(const e of entries){
      if(e.intersectionRatio >= .45) visible.add(e.target);
      else {
        visible.delete(e.target);
        if(!document.fullscreenElement) pause(e.target);
      }
    }
    if(!document.fullscreenElement) auto();
  },{threshold:[0,.45]});
  for(const clip of clips){
    observer.observe(clip);
    clip.onended = () => {
      if(!reduced.matches && visible.has(clip) && clip.muted) auto();
    };
  }
  document.addEventListener('visibilitychange',auto);
  reduced.addEventListener('change',()=>reduced.matches ? start(null) : auto());
  section.querySelector('.chapters').hidden=false;
  function update(){
    const active = buttons.filter(b => Number(b.dataset.time) <= video.currentTime).pop();
    for(const b of buttons){
      if(b === active) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    }
  }
  for(const b of buttons) b.onclick = () => {
    held = false;
    const seek = () => { video.currentTime = Number(b.dataset.time); };
    if(video.readyState) seek();
    else video.addEventListener('loadedmetadata',seek,{once:true});
    start(video);
  };
  video.addEventListener('timeupdate',update);
  video.addEventListener('pause',()=>{if(!scripted.delete(video) && !video.ended) held=true;});
  video.addEventListener('play',()=>{held=false; clips.forEach(c=>{if(c!==video) pause(c);});});
  video.addEventListener('error',()=>{section.querySelector('.film-error').hidden=false;});
  update();
})();
