(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=2*Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const random=i=>{const v=Math.sin(i*146.71+12.31)*34107.5;return v-Math.floor(v)};
  const all=s=>[...document.querySelectorAll(s)];
  const one=s=>document.querySelector(s);
  const picks=all('.testing input');
  const draft=one('#request-beta'), copy=one('#copy-request');
  const status=one('.draft-note'), fallback=one('#beta-fallback');
  const address=one('#contact .address a').textContent.trim();
  let request='';
  function compose() {
    const titles=picks.filter(el=>el.checked).map(el=>el.value);
    const available=titles.length>0;
    const subject='Beta interest — '+titles.join(', ');
    const body='Hi Mohammad,\r\n\r\nI’d love to test '+titles.join(', ').replace(/, ([^,]+)$/,' and $1')+
      '. Could you email me when there’s a build I can try?\r\n\r\nThanks!';
    draft.setAttribute('aria-disabled',String(!available));
    copy.disabled=!available;
    if (available) draft.href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    else draft.removeAttribute('href');
    request=available ? body : '';
    status.textContent=available ? 'Opens your email app. Send the draft to '+address+'.' :
      'Select one or more projects to prepare an email.';
    fallback.hidden=true;
    fallback.value=request;

  }
  picks.forEach(el=>el.addEventListener('change',compose));
  draft.addEventListener('click',e=>{
    if(!request) {e.preventDefault();picks[0].focus();return}
    status.textContent='No email app? Copy your request and send it to '+address+'.';
  });
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(request);
      status.textContent='Request copied. Send it to '+address+'.';
    } catch {
      fallback.hidden=false;
      fallback.select();
      status.textContent='Copy the selected text and email it to '+address+'.';
    }
  });

  // Soft contours carry the geometry of the dunes into the work section.
  const light=one('.afterglow canvas');
  function horizonLines() {
    const c=light.getContext('2d');
    const w=light.width=Math.min(3000,light.clientWidth*2);
    const h=light.height=light.clientHeight*2;
    const ink=c.createLinearGradient(0,0,w,0);
    for (const [stop,color] of [[0,'#edbc7100'],[.36,'#ffba5300'],[.65,'#a2774a'],[.84,'#ffd197'],[1,'#d37336']]) ink.addColorStop(stop,color);
    c.strokeStyle=ink;
    for(let j=0;j<30;j++){
      const k=j/30;
      c.globalAlpha=(1-k)*.29;
      c.lineWidth=j%7===0?2:1;
      c.beginPath();
      c.moveTo(0,h*.42);
      c.bezierCurveTo(w*.39,h*(.22+k*.47),w*.73,h*(.87-k*.38),w,h*(.24+k*.56));
      c.stroke();
    }
    for(let j=0;j<300;j++){
      c.globalAlpha=random(j+100)*.62;
      c.fillStyle='#ffd694';
      const x=random(j*8),y=.38+.45*random(33+j*4);
      const r=.45+random(j*6)*2;
      c.fillRect(w*(.5+x*.5),h*y,r,r);
    }
  }
  new ResizeObserver(horizonLines).observe(light);
  // Rows and covers only animate on their first entry.
  const entering=new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if(!entry.isIntersecting)continue;
      const element=entry.target;
      if(!reduced.matches) {
        if (element.matches('.timeline li')) element.classList.add('reached');
        else {
          element.classList.add('revealing');
          element.addEventListener('animationend',()=>element.classList.remove('revealing'),{once:true});
        }
      }
      entering.unobserve(element);
    }
  },{threshold:.12});
  all('.project,.timeline li,.testing,.contact-heading').forEach((el,i)=>{
    if (el.matches('.project')) el.style.setProperty('--delay',i%2*.09+'s');
    entering.observe(el);
  });

  function bloom(c,x,y,rx,ry,color) {
    c.save();
    c.translate(x,y);c.scale(rx,ry);
    const shade=c.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,color);
    shade.addColorStop(1,'transparent');
    c.fillStyle=shade;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  function ellipse(c,x,y,rx,ry,col,width=1) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  // Keep the workshop off the initial loading path. The beta form also works on its own.
  const workshop = one('#building');
  const machine=one('.machine');
  // Reserve the full scene before navigation calculates its scroll targets.
  picks.forEach((input,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.disabled=true;
    button.setAttribute('aria-pressed',String(!i));
    button.innerHTML=input.nextElementSibling.innerHTML;
    one('.models').append(button);
  });
  one('.testing').open=false;
  machine.hidden=false;
  const approach = new IntersectionObserver(entries=>{
    if (!entries.some(e=>e.isIntersecting)) return;
    approach.disconnect();
    const script=document.createElement('script');
    script.src='forge.js';
    script.onerror=()=>{machine.hidden=true;one('.testing').open=true};
    document.head.append(script);
  },{rootMargin:'850px 0px'});
  approach.observe(workshop);
  compose();

  // A second, much wider horizon closes the page. It is drawn only on resize.
  const sky=one('#horizon');
  function drawPlanet(){
    const w=sky.width=Math.min(2400,Math.round(sky.clientWidth*1.5)),h=sky.height=Math.round(sky.clientHeight*1.5);
    if (!w||!h) return;
    const c=sky.getContext('2d');
    const cy=h*.287,rad=w*1.07, center=w*.54;
    const edge=x=>cy+rad-Math.sqrt(rad**2-(x-center)**2);
    const sunrise=w*.705;
    const y=edge(sunrise);
    const daylight=c.createLinearGradient(0,0,0,h);
    for(const [v,color] of [[0,'#080c13'],[.28,'#182338'],[.48,'#192944'],[1,'#080c13']]) daylight.addColorStop(v,color);
    c.fillStyle=daylight;c.fillRect(0,0,w,h);
    for(let j=0;j<1000;j++){
      const k=1.2*random(j+250)**6+.48;
      const x=random(j+300)*w, sy=random(j)*h*.65;
      c.globalAlpha=clamp(sy/(.19*h))*random(j+220);
      c.fillStyle='#def1ff';c.fillRect(x,sy,k,k);
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='lighter';
    bloom(c,sunrise,y,w*.44,h*.34,'#d9441655');
    bloom(c,sunrise,y,w*.19,h*.195,'#ff762abc');
    bloom(c,sunrise,y,w*.128,h*.085,'#ffbb66');
    bloom(c,sunrise,y,w*.35,h*.012,'#ffcb87cd');
    c.globalCompositeOperation='source-over';
    c.save();
    c.beginPath();c.arc(center,cy+rad,rad,0,tau);
    const night=c.createLinearGradient(0,cy,0,h);
    night.addColorStop(0,'#101a35');night.addColorStop(.3,'#0a1022');night.addColorStop(1,'#050912');
    c.fillStyle=night;c.fill();c.clip();
    for(let i=0;i<155;i++){
      const longitude=random(i+811)*w;
      const latitude=random(i+39)**2*h*.29;
      const power=random(i*7+51);
      for(let j=0;j<36;j++){
        const x=longitude+(random(i*97+j*31)-.5)*w*.07;
        const height=edge(x)+latitude*(.85+random(i*j+12)*.34)+3+12*random(j+i);
        const opacity=(.18+power*.5)*random(i*147+j)*(1-latitude/(h*.34));
        c.fillStyle='rgba(255,182,94,'+opacity+')';
        c.fillRect(x,height,1+random(i+j)*2.6,1.35);
      }
    }
    bloom(c,sunrise,y,w*.29,h*.19,'#e55c2b47');
    c.restore();
    c.globalCompositeOperation='lighter';
    for(const [width,stroke] of [[68,'#4f98ff0a'],[27,'#4b8cff19'],[11,'#7dc2ff35'],[5,'#7ab3e456'],[1.7,'#cceaffd1']]){
      ellipse(c,center,cy+rad,rad,rad,stroke,width);
    }
    bloom(c,sunrise,y,w*.11,h*.032,'#ffba56');
    bloom(c,sunrise,y,w*.075,h*.011,'#ffe1a2');
    bloom(c,sunrise,y,11,11,'#fff');
    c.globalCompositeOperation='source-over';
  }
  const nearFooter=new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    nearFooter.disconnect();
    new ResizeObserver(drawPlanet).observe(sky);
  },{rootMargin:'900px 0px'});
  nearFooter.observe(sky);
})();
