(() => {
  const section = document.querySelector('#orchestration');
  const video = section.querySelector('video');
  const buttons = [...section.querySelectorAll('[data-time]')];
  const play = section.querySelector('.toggle');
  const expand = section.querySelector('.enlarge');
  const seek = section.querySelector('input');
  const phone = matchMedia('(max-width: 800px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = [...document.querySelectorAll('#work video')];
  const visible = new Set();
  let held = false;
  let current;
  const poster = () => {
    video.poster = 'assets/projects/orchestration-' + (phone.matches ? 'mobile' : 'wide') + '.webp';
  };
  poster();
  const start = clip => {
    clips.forEach(v => { if(v !== clip) v.pause(); });
    current = clip;
    if(clip) clip.play().catch(() => { if(clip===video) update(); });
  };
  const auto = () => {
    if(document.hidden || reduced.matches || held) return start(null);
    if(visible.has(video)) return start(video);
    if(!visible.has(current)) start(clips.find(v => visible.has(v)));
  };
  const observer = new IntersectionObserver(entries => {
    for(const e of entries){
      if(e.intersectionRatio >= .45) visible.add(e.target);
      else visible.delete(e.target);
    }
    if(current === video && visible.has(video) && !video.paused) return;
    auto();
  },{threshold:[0,.45]});
  clips.forEach((clip,i) => {
    observer.observe(clip);
    clip.onended = () => {
      if(reduced.matches || held || !visible.has(clip)) return;
      const next = clips[(i+1)%clips.length];
      start(clip===video || !visible.has(next) ? clip : next);
    };
  });
  document.addEventListener('visibilitychange',auto);
  reduced.addEventListener('change',auto);
  function update(){
    const time = video.currentTime;
    play.setAttribute('aria-label',video.paused?'Play video':'Pause video');
    play.querySelector('path').setAttribute('d',video.paused?'M6 3L21 12L6 21Z':'M5 3H10V21H5ZM14 3H19V21H14Z');
    seek.value=time;
    const seconds=Math.floor(time);
    section.querySelector('time').textContent='0:'+String(seconds).padStart(2,'0')+' / 0:18';
    const active=time<6.2?0:time<11.5?1:2;
    buttons.forEach((b,i) => {
      if(i===active) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    });
  }
  const toggle = () => {
    held = !video.paused;
    if(held) video.pause();
    else start(video);
  };
  buttons.forEach(button => button.onclick = () => {
    video.currentTime=+button.dataset.time;
    held=false;
    start(video);
  });
  for(const event of ['seeked','timeupdate','play','pause','ended']) video.addEventListener(event,update);
  seek.oninput = () => { video.currentTime=+seek.value; };
  play.onclick = toggle;
  video.onclick = () => { if(!video.controls) toggle(); };
  if(!video.requestFullscreen && !video.webkitEnterFullscreen) expand.hidden=true;
  expand.onclick = async () => {
    try{
      if(video.readyState===0) await video.play();
      if(video.requestFullscreen) await video.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch { video.controls=true; }
  };
  document.addEventListener('fullscreenchange',()=>{video.controls=document.fullscreenElement===video;});
  video.addEventListener('error',()=>{section.querySelector('.film-error').hidden=false;});
  phone.addEventListener('change',()=>{
    const time=video.currentTime, resume=!video.paused;
    poster();
    video.load();
    video.currentTime=time;
    if(resume) start(video);
  });
  video.controls=false;
  section.querySelector('.chapters').hidden=false;
  section.querySelector('.transport').hidden=false;
  update();
})();
