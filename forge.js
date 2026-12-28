// The workbench is a locked camera. All device coordinates use the 1672 × 941 plates.
(() => {
  const root=document.querySelector('.machine');
  const canvas=root.querySelector('canvas'), c=canvas.getContext('2d');
  const choices=[...root.querySelectorAll('.models button')];
  const pause=root.querySelector('.freeze'),status=root.querySelector('.forge-status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,exp,abs,PI}=Math;
  const names=['terrain','terrain','interview','phone'];
  const descriptions=[
    'A tabletop projector draws a contour model of the dunes outside the workshop.',
    'Jarvis hologram. Drag or use arrow keys to rotate. Tap or press Enter to change shape.',
    'LoopPrep displays a sample AWS interview question on the laptop.',
    'The docked iPhone lights up with a preview of the Hifz web player.'
  ];
  const cache=new Map();
  function image(src){
    if(!cache.has(src)){
      const img=new Image();
      img.src=src;
      cache.set(src,img.decode().then(()=>img).catch(e=>{cache.delete(src);throw e}));
    }
    return cache.get(src);
  }
  const plate=i=>image('assets/workshop/'+names[i]+'.webp');
  const ease=(t,start,end)=>{
    const a=Math.max(0,Math.min(1,(t-start)/(end-start)));
    return a*a*(3-2*a);
  };
  function light(x,y,w,h,rgb,alpha){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function label(text,x,y,size,color){
    c.font='500 '+size+'px "DM Sans",sans-serif';c.fillStyle=color;c.fillText(text,x,y);
  }
  // Fixed height field. Rotate the 3D samples, then perspective-project the scan lines.
  const terrain=Array.from({length:65},(_,j)=>{
    const v=j/32-1;
    return Array.from({length:89},(_,i)=>{
      const u=i/44-1;
      const ridge=v+.36*sin(u*4+.3)+.16*sin(u*7);
      const h=exp(-ridge*ridge*5)*(.56+.42*cos(4*u-.7))+
        .54*exp(-11*(v+.56)**2-14*(u+.48)**2)+.3*exp(-8*(v-.39)**2-8*(u+.55)**2);
      return [u*320,v*189,91*h+4*sin(10*u+5*v)];
    });
  });
  let aim=0,turn=0;
  function dunes(t){
    const intensity=ease(t,0,.8),rise=ease(t,.1,1.6);
    const a=.22+.09*sin(t*.54)+turn;
    const sa=sin(a),ca=cos(a);
    c.save();c.globalCompositeOperation='lighter';
    light(997,621,81,22,'78,199,255',intensity*.82);
    light(987,542,349,103,'38,170,255',intensity*.17);
    const beam=c.createLinearGradient(0,522,0,626);
    beam.addColorStop(0,'#65ccff00');beam.addColorStop(1,'#66d4ff30');
    c.globalAlpha=intensity;
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(945+i*43,622);c.lineTo(659+i*52,518);
      c.lineTo(1210+i*65,518);c.closePath();c.fillStyle=beam;c.fill();
    }
    const front=70*ease(t,.05,1.8);
    for(let j=0;j<terrain.length;j++){
      if(j>front)break;
      const scan=exp(-.11*(j-front)**2);
      const hot=exp(-.06*(j-((t*13)%95-15))**2);
      const strength=ease(front-j,0,3);
      c.globalAlpha=intensity*(.42+.52*scan+.18*hot);
      c.lineWidth=j%8===0?1.9:1.05;
      c.strokeStyle=j%8===0?'#99ebff':'#49bfea';
      c.beginPath();
      for(let i=0;i<terrain[j].length;i++){
        const [x,z,h]=terrain[j][i],d=x*sa+z*ca,s=1390/(1390-d);
        const X=991+(x*ca-z*sa)*s,Y=606-rise*74+(d*.24-h*rise*strength)*s;
        c.lineTo(X,Y);
        if((j*13+i*7)%79===0){
          c.fillStyle='#d5faff';c.fillRect(X-1.8,Y-1.8,3.6,3.6);
        }
      }
      c.stroke();
    }
    c.restore();
  }
  // A projected shell of latitude samples that can unfold into a torus or wave.
  const modes=['Sphere','Ring','Wave'];
  let shape=0, yaw=.2, pitch=-.26, velocity=0, drag=null, pulse=-10;
  let recognition=null, speaking=null, topic=null;
  function voice(t){
    const arrive=ease(t,.03,1.15);
    const active=recognition||speaking;
    const response=active ? .62+.36*sin(11*t) : exp(-Math.max(0,t-pulse)*1.6);
    const scale=arrive*(1+.058*response*sin(10*t));
    const a=yaw+t*.23,b=pitch+.09*sin(t*.57);
    const sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b);
    const color=recognition?'108,227,255':'255,166,61';
    c.save();c.globalCompositeOperation='lighter';
    light(998,620,110,27,color,.84*arrive);
    light(996,709,289,26,color,.15*arrive);
    c.globalAlpha=arrive;
    const beam=c.createLinearGradient(0,378,0,621);
    beam.addColorStop(0,'rgba('+color+',0)');beam.addColorStop(1,'rgba('+color+',.23)');
    c.fillStyle=beam;
    for(let i=1;i<=16;i++){
      c.globalAlpha=arrive*.09;
      c.beginPath();c.moveTo(967-i*1.4,621);c.lineTo(992-i*13,375);
      c.lineTo(992+i*13,375);c.lineTo(1022+i*1.4,621);c.fill();
    }
    c.globalAlpha=arrive;
    c.translate(992,602-256*arrive);
    c.scale(scale,scale);
    light(0,0,277,277,color,.13+.13*response);
    light(0,0,68,68,color,.54);
    light(0,0,14,14,'255,237,177',.95);
    // Perspective and depth shading keep the rear strands visible through the front.
    for(let row=0;row<=40;row++){
      const v=row/40,lat=(v-.5)*PI;
      const scan=.5+.5*cos(9*v-t*3);
      const points=[];
      for(let j=0;j<=96;j++){
        const u=j/96*PI*2;
        const wave=sin(5*u+lat*4+t*1.9)*cos(3*lat-t);
        const r=162+(9+response*29)*wave+6*sin(3*u+lat*7-t*1.7);
        let x=r*cos(lat)*cos(u),y=r*sin(lat),z=r*cos(lat)*sin(u);
        if(shape===1){
          const ring=138+54*cos(2*lat)+12*wave;
          x=ring*cos(u);z=ring*sin(u);y=54*sin(2*lat)+33*sin(3*u+t);
        }else if(shape===2){
          x=(j/96-.5)*464;z=lat*91;
          y=85*sin(2*u+t*2+lat)*exp(-x*x/19200)+lat*29+wave*15;
        }
        const d=z*ca+x*sa,depth=d*cb+y*sb,k=810/(810-depth);
        points.push([(x*ca-z*sa)*k,(y*cb-d*sb)*k,depth]);
      }
      for(let part=0;part<8;part++){
        const start=part*12,depth=points[start+6][2];
        const front=Math.min(1,Math.max(.16,(depth+205)/364));
        c.globalAlpha=front*(.32+.5*scan);
        c.strokeStyle=row%5?'rgb('+color+')':'#ffefca';
        c.lineWidth=row%5?1.25:2;
        c.beginPath();
        for(let j=start;j<=start+12;j++)c.lineTo(points[j][0],points[j][1]);
        c.stroke();
        c.globalAlpha=front*.97;
        c.fillStyle='#fff0c7';
        for(let j=start;j<start+12;j+=3){
          const [x,y]=points[j],size=j%12?1.8:3.3;
          c.fillRect(x-size/2,y-size/2,size,size);
        }
      }
    }
    c.globalAlpha=1;
    for(let i=0;i<3;i++){
      c.save();c.rotate(.36+i*.93+.12*sin(t+i));
      c.scale(1,.34+.18*sin(t*.5+i));
      const r=215+i*13,phase=t*(i===1?-.58:.52)+i*2;
      c.strokeStyle='rgba('+color+',.65)';c.lineWidth=2;
      c.beginPath();c.arc(0,0,r,phase,phase+4.9);c.stroke();
      light(r*cos(phase),r*sin(phase),15,24,'255,213,124',.95);
      c.restore();
    }
    c.restore();
  }

  const panel=document.createElement('div');
  panel.className='jarvis';panel.hidden=true;
  panel.innerHTML=`
    <form class="ask">
      <input aria-label="Ask Jarvis about the portfolio" maxlength="180" placeholder="Ask Jarvis…" autocomplete="off">
      <button type="button" class="listen" aria-label="Voice input" title="Voice input"><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg></button>
      <button type="submit" aria-label="Send question" title="Send question"><svg viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
    </form>
    <div class="answer"><span role="status"></span><button type="button" class="read" hidden>Read aloud</button></div>
    <div class="mic-choice" hidden>Voice input may send audio to your browser’s speech service. <button type="button">Start listening</button> <button type="button">Cancel</button></div>`;
  root.querySelector('.chamber').after(panel);
  const form=panel.querySelector('form'),input=form.querySelector('input');
  const reply=panel.querySelector('[role=status]'),mic=panel.querySelector('.listen');
  const read=panel.querySelector('.read'),consent=panel.querySelector('.mic-choice');
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const shapes=()=>{status.textContent='Jarvis  /  '+modes[shape]};
  function stopSpeech(){
    if(speaking){speaking=null;window.speechSynthesis.cancel()}
    read.textContent='Read aloud';
    const pending=recognition;recognition=null;
    if(pending){pending.abort();mic.setAttribute('aria-pressed','false')}
    consent.hidden=true;
  }
  function say(){
    if(speaking){stopSpeech();return}
    stopSpeech();
    const speech=speaking=new SpeechSynthesisUtterance(reply.textContent);
    speech.lang='en-US';speech.rate=1.02;read.textContent='Stop';
    speech.onend=speech.onerror=()=>{if(speaking===speech){speaking=null;read.textContent='Read aloud'}};
    window.speechSynthesis.speak(speech);
  }
  read.onclick=say;
  function respond(message,aloud=false){
    stopSpeech();reply.textContent=message;
    read.hidden=!window.speechSynthesis||!window.SpeechSynthesisUtterance;
    pulse=elapsed;
    if(aloud&&!read.hidden)say();
  }
  function changeShape(i){
    shape=i;yaw=.2;pitch=i===1?-.56:-.26;velocity=0;
    pulse=elapsed;shapes();paint();
  }
  // Only answer from this site's records. Keep context in memory for follow-ups.
  function answer(question){
    const q=question.toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().replace(/^(hey )?jarvis +/,'');
    if(/what time|current time|local time/.test(q))return 'In Northern Virginia it’s '+document.querySelector('#home time').textContent+'.';
    if(/^(reset|clear|forget)( context| conversation)?$/.test(q)){
      topic=null;changeShape(0);return 'Context cleared. Which project shall we explore?';
    }
    const mode=modes.findIndex(name=>q.split(' ').includes(name.toLowerCase()));
    if(mode>=0||/change shape|next shape/.test(q)){
      changeShape(mode<0?(shape+1)%3:mode);
      return modes[shape]+' selected. Drag to rotate or tap to switch shapes.';
    }
    if(/^(pause|freeze|resume|play|rotate)( animation| hologram)?$/.test(q)){
      paused=/pause|freeze/.test(q);sync();return paused?'Projection paused.':'Projection running.';
    }
    if(/contact|email|reach him/.test(q))return 'You can reach Mohammad at '+document.querySelector('#contact .address a').textContent.trim()+'.';
    if(/certif|credentials|badges/.test(q))return 'Mohammad has '+document.querySelectorAll('.issuers li').length+' certifications, including '+document.querySelectorAll('.issuers [data-issuer="AWS"] li').length+' from AWS.';
    if(/experience|where does|employer|job|who is mohammad/.test(q)){
      const role=document.querySelector('.timeline article');
      return 'Mohammad is an '+role.querySelector('strong').textContent+' at '+role.querySelector('h3').textContent+'. '+role.querySelector('p').textContent.replace(/^I build /,'He builds ').replace('our teams','his teams');
    }
    const project=window.projects.find(p=>q.includes(p.title.toLowerCase())||(p.artwork==='pipeline'&&/pipeline|devsecops/.test(q))||(p.artwork==='hifz'&&/hifs|hifz|quran/.test(q)));
    if(project)topic=project;
    if(topic&&/^(open|launch|show me|take me to)\b/.test(q)&&
       (project||/case study|demo|^open it$/.test(q))){
      const index=window.projects.indexOf(topic);
      document.querySelectorAll('.grid .project')[index].click();
      if(/demo|try it/.test(q))document.querySelector('#studyTab2')?.click();
      return 'Opened '+topic.title+'.';
    }
    if(/loop prep|loopprep/.test(q))return choices[2].querySelector('span').textContent;
    if(/holographic workspace/.test(q))return choices[0].querySelector('span').textContent;
    if(/projects|portfolio|what has|what did he build/.test(q)&&!project)return 'Explore '+window.projects.map(p=>p.title).join(', ')+'. Ask about one, then ask “What tools did it use?”';
    if(topic){
      if(/tech|stack|tool|built with|use[ds]?\b|framework/.test(q))return topic.title+' uses '+topic.tags.join(', ')+'.';
      if(/result|outcome|impact|demo/.test(q))return 'From Mohammad’s notes on '+topic.title+' — '+topic.outcome;
      if(/how|more|approach|work[s]?\b/.test(q))return 'From Mohammad’s notes on '+topic.title+' — '+topic.approach;
      if(project)return topic.title+' — '+topic.summary;
    }
    return 'I’m Jarvis, a guide to Mohammad’s portfolio. Try “Open Mission Control”, “certifications”, or “switch to ring”.';
  }
  form.onsubmit=e=>{
    e.preventDefault();if(!input.value.trim())return;
    respond(answer(input.value));input.value='';
  };
  mic.onclick=()=>{
    if(recognition){stopSpeech();reply.textContent='Listening stopped.';return}
    if(!Recognition){respond('Voice input is unavailable in this browser. Type your question instead.');return}
    stopSpeech();consent.hidden=false;consent.querySelector('button').focus({preventScroll:true});
  };
  consent.lastElementChild.onclick=()=>{consent.hidden=true;mic.focus({preventScroll:true})};
  consent.querySelector('button').onclick=()=>{
    consent.hidden=true;mic.focus({preventScroll:true});
    try{
      const rec=recognition=new Recognition();
      rec.lang='en-US';rec.continuous=false;rec.interimResults=false;
      rec.onstart=()=>{if(recognition===rec)reply.textContent='Listening… Tap the microphone to stop.'};
      rec.onresult=e=>{
        if(recognition!==rec)return;
        const command=e.results[0][0].transcript;
        respond(answer(command),true);
      };
      rec.onerror=()=>{if(recognition===rec)respond('I couldn’t hear a command. Check microphone access or type your question.')};
      rec.onend=()=>{if(recognition===rec){recognition=null;mic.setAttribute('aria-pressed','false');reply.textContent='Listening stopped.'}};
      mic.setAttribute('aria-pressed','true');read.hidden=true;rec.start();
    }catch{respond('Voice input is unavailable here. Type a question instead.')}
  };
  function setupJarvis(enabled){
    stopSpeech();
    drag=null;velocity=0;
    panel.hidden=!enabled;
    canvas.classList.toggle('interactive',enabled);
    canvas.setAttribute('role',enabled?'button':'img');
    if(enabled){
      canvas.tabIndex=0;shapes();
      if(!reply.textContent)reply.textContent='Drag to rotate. Tap to change shape. Ask me about LoopPrep, Mission Control or Hifz.';
    }else canvas.removeAttribute('tabindex');
  }
  document.addEventListener('keydown',e=>{
    if(model===1&&e.key==='Escape'){stopSpeech();reply.textContent='Ready for a question.'}
  });
  window.addEventListener('pagehide',stopSpeech);
  canvas.addEventListener('click',e=>{
    if(model===1&&e.detail===0)changeShape((shape+1)%3);
  });
  canvas.addEventListener('pointerdown',e=>{
    if(model!==1||!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};velocity=0;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
    yaw+=dx*.012;pitch+=dy*.012;velocity=Math.max(-5,Math.min(5,dx*.38));
    drag.x=e.clientX;drag.y=e.clientY;if(paused)paint();
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||!e.isPrimary)return;
    if(!drag.moved)changeShape((shape+1)%3);
    drag=null;
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null});
  canvas.addEventListener('keydown',e=>{
    if(model!==1)return;
    if(e.key==='Enter'||e.key===' ')changeShape((shape+1)%3);
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.3:.3;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch+=e.key==='ArrowUp'?-.3:.3;
    else return;
    e.preventDefault();if(paused)paint();
  });
  function interview(t){
    c.save();c.globalAlpha=ease(t,.05,.62);
    c.fillStyle='#121e2a';c.fillRect(764,378,452,250);
    label('LoopPrep',787,417,22,'#ffd393');
    label('AWS  /  01',1094,417,18,'#b8c5d2');
    const lines=['How would you scale','an API on AWS?'];
    let length=Math.floor(38*ease(t,.47,2.34));
    lines.forEach((line,i)=>{
      label(line.slice(0,Math.max(0,length)),787,482+i*41,34,'#f3f7fc');
      length-=line.length;
    });
    c.fillStyle='#48576b';c.fillRect(788,585,395,3);
    c.fillStyle='#ffca81';c.fillRect(788,585,395*ease(t,.47,3),3);
    c.restore();
    light(991,658,230,48,'104,168,232',.13*ease(t,0,1));
  }
  let player;
  function phone(t){
    const on=ease(t,.13,1.02);
    light(1004,682,171,46,'83,224,185',on*.19);
    c.save();c.globalAlpha=on;c.beginPath();c.roundRect(941,399,127,268,16);c.clip();
    c.fillStyle='#f7f4eb';c.fillRect(941,399,127,268);
    c.drawImage(player,941,416,127,275);
    c.fillStyle='#050608';c.beginPath();c.roundRect(984,403,41,12,7);c.fill();
    c.restore();
    light(244,576,117,56,'51,173,136',on*.15);
  }
  const draws=[dunes,voice,interview,phone];
  let model=0,background,previous,serial=0,visible=false,paused=reduced.matches;
  let elapsed=0,frame,last;
  function paint(){
    if(!background)return;
    c.save();
    const scale=Math.max(canvas.width/1672,canvas.height/941);
    c.setTransform(scale,0,0,scale,(canvas.width-scale*1672)*.66,0);
    c.drawImage(background,0,0);
    draws[model](elapsed);
    c.restore();
    if(previous){
      c.globalAlpha=1-ease(elapsed,0,.48);
      c.drawImage(previous,0,0,canvas.width,canvas.height);c.globalAlpha=1;
      if(elapsed>=.48)previous=null;
    }
  }
  function tick(now){
    if(last===undefined||now-last>=32){
      const dt=last===undefined?0:Math.min(.12,(now-last)/1000);
      elapsed+=dt;last=now;
      if(model===1&&!drag){
        yaw+=velocity*dt;velocity*=exp(-dt*4);
      }
      turn+=(aim-turn)*(1-exp(-dt*5));paint();
    }
    if(model>=2&&elapsed>=3.1){paused=true;sync();return}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=undefined;
    const action=paused?'Play preview':'Pause preview';
    pause.title=action;pause.setAttribute('aria-label',action);
    pause.querySelector('path').setAttribute('d',paused?'M6 4L19 12 6 20Z':'M8 5v14M16 5v14');
    if(!visible||document.hidden){stopSpeech();return}
    if(!background)return;
    if(paused)paint();else frame=requestAnimationFrame(tick);
  }
  async function select(i,play=!reduced.matches){
    const token=++serial;
    if(model===1)stopSpeech();
    try{
      const [next,screen]=await Promise.all([plate(i),i===3?image('assets/projects/player.webp'):null]);
      if(token!==serial)return;
      previous=null;
      if(background&&i!==model&&play){
        previous=document.createElement('canvas');previous.width=canvas.width;previous.height=canvas.height;
        previous.getContext('2d').drawImage(canvas,0,0);
      }
      model=i;background=next;player=screen;paused=!play;elapsed=paused?4:0;turn=aim=0;
      canvas.setAttribute('aria-label',descriptions[i]);
      choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
      status.textContent=choices[i].querySelector('b').textContent;
      setupJarvis(i===1);sync();
    }catch{
      if(token===serial)status.textContent='Preview unavailable';
    }
  }
  choices.forEach((button,i)=>{
    button.disabled=false;button.onclick=()=>select(i);
    button.onpointerenter=button.onfocus=()=>plate(i).catch(()=>{});
  });
  canvas.addEventListener('pointermove',event=>{
    if(model===0&&!paused)aim=(event.offsetX/canvas.clientWidth-.5)*.72;
  });
  canvas.addEventListener('pointerleave',()=>{aim=0});
  pause.onclick=()=>{
    if(paused&&model>=2&&elapsed>=3.1)elapsed=0;
    paused=!paused;sync();
  };
  root.querySelector('.rebuild').onclick=()=>select(model,true);
  reduced.addEventListener('change',()=>select(model));
  document.addEventListener('visibilitychange',sync);
  new ResizeObserver(()=>{
    const ratio=Math.min(2,Math.max(1.35,devicePixelRatio));
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  }).observe(canvas);
  select(0);
})();
