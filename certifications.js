(() => {
  const section = document.getElementById('certifications');
  const find = selector => section.querySelector(selector);
  const gallery = find('.gallery');
  const stage = find('.vault');
  const dial = find('.dial');
  const tracks = find('.tracks');
  const evidence = find('.evidence');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const wallet = 'https://www.credly.com/users/mohammad-elshaer.1df26a2e/badges/credly';
  const icon = '<svg aria-hidden="true"><use href="#ne"/></svg>';
  // Context describes the issuer's exam audience. Examples are separate
  // from that guidance and refer to work already documented in the portfolio.
  const meta = {
    sap: {
      date:'Oct 2026', tone:'#328cca', role:['Concept Plus','#cost'],
      exam:['solutions-architect-professional',75,180],
      context:'AWS recommends 2+ years designing and building cloud systems before taking this exam.',
      value:'$30,000 in potential annual savings',
      example:'I found this opportunity while reviewing the cost of running applications on AWS at Concept Plus.',
      metric:'$30,000'
    },
    ans: {
      date:'May 2026', tone:'#8954eb', role:['Ansuzs','#ansuzs'],
      exam:['advanced-networking-specialty',65,170],
      context:'AWS recommends 5+ years in networking for this exam, including 2+ in cloud and hybrid networks.',
      url:'https://www.credly.com/badges/08e04b41-a86c-4bed-82a5-2accd152578c/public_url',
      value:'How does an app reach its data?',
      example:'At Ansuzs, I designed the network that connected an application’s servers, storage and monitoring tools.'
    },
    scs: {
      date:'Jan 2025', tone:'#8454e0', project:'Aegis',
      exam:['security-specialty',65,170],
      context:'AWS designed this exam for people with 5 years in IT security and 2+ years protecting systems on AWS.',
      value:'How much access does an AI agent need?',
      example:'I built Aegis so its AI agent uses temporary access to read AWS logs, and its actions are recorded for review.'
    },
    saa: {
      date:'Dec 2024', tone:'#4088ed', project:'Aegis',
      exam:['solutions-architect-associate',65,130],
      context:'AWS recommends at least a year of hands-on experience designing cloud systems for this exam.',
      value:'From a symptom to the right logs',
      example:'In Aegis, I connected an AI assistant to cloud logs so engineers can start an investigation by describing a symptom.'
    },
    clf: {
      date:'Nov 2024', tone:'#6a7690', role:['Concept Plus','#cost'],
      exam:['cloud-practitioner',65,90],
      context:'This introductory exam covers core AWS services, pricing and security responsibilities.',
      value:'Why did the cloud bill jump?',
      example:'When a bill jumps, the first step is to separate the cost of running servers from storing files and moving data.'
    },
    aif: {
      date:'Mar 2026', tone:'#8092ac', project:'Aegis',
      exam:['ai-practitioner',65,90],
      context:'This introductory exam covers practical uses of AI, its limits and how to use it responsibly.',
      value:'Can an engineer check the AI’s work?',
      example:'Aegis records what the AI did and how much each investigation cost so an engineer can review its work.'
    },
    azure: {
      date:'Jun 2026', tone:'#449adc', topic:'AZ-900',
      url:'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
      context:'Microsoft’s introductory cloud exam covers Azure services, costs and access controls.',
      value:'What would it take to move to Azure?',
      example:'For a shared file library, that means choosing where files live, who can open them and how to monitor storage costs.'
    },
    plus: {
      tone:'#ba363c', topic:'Cybersecurity',
      project:'DevSecOps Pipeline',
      url:'https://www.credly.com/org/comptia/badge/comptia-security-ce-certification',
      context:'CompTIA tests core security skills that apply across cloud providers, devices and networks.',
      value:'Stop risky code before release',
      example:'I built automated checks that block a release when they find a high or critical security issue in the code or its dependencies.'
    }
  };
  const order = ['sap','ans','saa','azure','plus','clf','aif','scs'];
  const items = order.map(key => {
    const row = find('[data-badge="'+key+'"]');
    const title = row.firstChild.textContent.trim();
    const level = row.querySelector('span').textContent;
    const aws = row.parentElement.dataset.issuer === 'AWS';
    const label = aws ? 'AWS '+title+' '+level : level+' '+title;
    return { ...meta[key], key, title, label, aws,
      issuer: aws ? 'Amazon Web Services · '+level : level,
      image:'assets/badges/'+key+(key==='azure'?'.svg':'.png')
    };
  });
  const total = items.length;
  const wrap = i => ((i%total)+total)%total;
  const delta = d => wrap(d+total/2)-total/2;
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = t => 1-Math.pow(1-clamp(t),3);
  const counters = [...section.querySelectorAll('dd')];
  const count = level => items.filter(item=>item.label.endsWith(' '+level)).length;
  const totals = [total, items.filter(item=>item.aws).length, count('Professional'), count('Specialty')];
  const all = find('.cert-list');
  const panels = items.map((item,i)=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'medal';
    button.setAttribute('aria-label',item.label);
    button.innerHTML = '<img draggable="false" alt="">';
    button.onclick = () => {
      if (i===wrap(target) && position===target) {
        if (evidence.getBoundingClientRect().bottom>innerHeight) {
          evidence.scrollIntoView({block:'nearest'});
        }
        return;
      }
      select(Math.round(position+delta(i-position)));
    };
    find('.badges').append(button);
    const dot = document.createElement('i');
    find('.position').append(dot);
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.innerHTML = button.innerHTML+item.label+(item.date ? '<span>'+item.date+'</span>' : '');
    entry.onclick = () => {
      all.open = false;
      select(Math.round(position+delta(i-position)));
      focusSelection();
      section.scrollIntoView({block:'start'});
    };
    const light = document.createElement('i');
    find('.underlights').append(light);
    // Browsers block image masks over file://. Clip only the lighting layers
    // in offline previews, leaving the badge artwork itself untouched.
    if (location.protocol === 'file:') {
      const outline = item.aws ? 'polygon(50% 1.5%,92% 26%,92% 74%,50% 98.5%,8% 74%,8% 26%)'
        : item.key === 'plus' ? 'circle(41% at 50% 51%)'
        : 'polygon(50% 4%,82% 14%,82% 38%,94% 40%,92% 60%,82% 60%,82% 75%,50% 95%,18% 75%,18% 60%,8% 60%,6% 40%,18% 38%,18% 14%)';
      button.style.setProperty('--outline',outline);
    }
    return {button, dot, entry, light, tiltX:0, tiltY:0, lift:0};
  });
  for (const row of section.querySelectorAll('.issuers li')) {
    find('.cert-list>div').append(panels[order.indexOf(row.dataset.badge)].entry);
  }

  // Load both the artwork and its CSS mask shortly before the carousel enters.
  const artwork = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    artwork.disconnect();
    panels.forEach(({button,entry},i)=>{
      const src = items[i].image;
      button.querySelector('img').src = src;
      entry.querySelector('img').src = src;
      if (location.protocol !== 'file:') button.style.setProperty('--shape','url("'+src+'")');
    });
  },{rootMargin:'900px 0px'});
  artwork.observe(section);

  // Stack the proofs so the longest one reserves space at every viewport.
  const template = find('.proof');
  const proofs = items.map(item => {
    const proof = template.cloneNode(true);
    const within = selector => proof.querySelector(selector);
    const project = window.projects.findIndex(project => project.title === item.project);
    const study = within('.cert-actions button');
    const role = within('.role-link');
    const verify = within('.issuer-link');
    const facts = within('.cert-facts');
    within('.cert-level').textContent = item.issuer;
    within('h3').textContent = item.title;
    facts.textContent = [item.date,item.topic].filter(Boolean).join(' · ');
    if (item.exam) {
      const [slug, questions, minutes] = item.exam;
      const guide = document.createElement('a');
      guide.href = 'https://aws.amazon.com/certification/certified-'+slug+'/';
      guide.target = '_blank';
      guide.rel = 'noopener';
      guide.textContent = questions+' questions · '+minutes+' min';
      guide.setAttribute('aria-label',guide.textContent+'. View the AWS exam guide for '+item.label);
      facts.append(' · ',guide);
    }
    within('.cert-context').textContent = item.context;
    const headline=within('.cert-value');
    if (item.metric) {
      const amount=document.createElement('strong');
      amount.textContent=item.metric;
      headline.classList.add('result');
      headline.append(amount,document.createTextNode(item.value.slice(item.metric.length)));
    } else headline.textContent=item.value;
    within('p').textContent=item.example;
    study.hidden = project < 0;
    if (project>=0) study.innerHTML = (item.project==='DevSecOps Pipeline'?'View pipeline':'View '+item.project)+icon;
    study.onclick = () => showStudy(window.projects[project],project);
    role.hidden = !item.role;
    if (item.role) {
      role.href = item.role[1];
      role.innerHTML = (item.metric ? 'See my role' : item.role[0]+' role')+' <svg aria-hidden="true"><use href="#down"/></svg>';
    }
    verify.href = item.url || wallet;
    verify.innerHTML = (item.aws ? 'View on Credly' : 'Issuer details')+icon;
    return proof;
  });
  evidence.replaceChildren(...proofs);

  function show(i, announce=true) {
    const item = items[i];
    proofs.forEach((proof,index)=>{
      proof.inert=index!==i;
      if(index!==i) proof.querySelector('details').open=false;
    });
    if (announce) find('.cert-announcement').textContent = item.label + ', ' + (i+1) + ' of ' + total + '. ' + item.value;
    gallery.style.setProperty('--tone',item.tone);
    panels.forEach(({button,entry},index)=>{
      for (const control of [button,entry]) {
        if (i===index) control.setAttribute('aria-current','true');
        else control.removeAttribute('aria-current');
      }
      button.tabIndex = i===index ? 0 : -1;
    });
  }

  let position=0, target=0, speed=0, shown=0, width=0;
  let frame=0, last=0, start=null, change=null, drag=null;
  let hover=null, tiltX=0, tiltY=0, flash=0, countStart=null;
  const small = matchMedia('(max-width: 760px)');
  const spacing = () => small.matches && width<630 ? .347 : .246;
  const pitch = () => width*spacing();

  // An offscreen button can't receive focus. Keep keys on the carousel
  // during a long jump, and transfer focus only if the visitor stayed.
  gallery.tabIndex=-1;
  function focusSelection() {
    const button=panels[wrap(target)].button;
    const ready=shown===wrap(target) && button.style.visibility==='visible';
    (ready ? button : gallery).focus({preventScroll:true});
  }
  function point(event) {
    if (event.pointerType!=='mouse' || drag || motion.matches) return;
    const button = event.target.closest('.medal');
    hover=button;
    if (button) {
      const rect=button.getBoundingClientRect();
      tiltX=clamp((event.clientX-rect.left)/rect.width)-.5;
      tiltY=clamp((event.clientY-rect.top)/rect.height)-.5;
    }
    request();
  }
  stage.addEventListener('pointermove',point);
  stage.addEventListener('pointerleave',()=>{hover=null;request()});

  function request() {
    if (!frame) {
      last=performance.now();
      frame=requestAnimationFrame(draw);
    }
  }
  function select(next) {
    if (!drag && next===target && position===target) return;
    target = next;
    hover=null;
    flash=performance.now();
    // Preserve the current fade if the next selection interrupts this one.
    const opacity=Number(evidence.style.opacity || 1);
    change=flash-(1-opacity)*115;
    request();
  }
  function draw(now) {
    frame = 0;
    const dt = Math.min(.064,Math.max(0,(now-last)/1000));
    last = now;
    const reduce = motion.matches;
    const elapsed = reduce ? 2000 : start===null ? 0 : Math.max(0,now-start);
    let moving = false;
    // Entry and badge changes each send a single highlight around the dial.
    const phase = clamp(flash ? (now-flash)/820 : (elapsed-300)/980);
    const glint = reduce ? 0 : Math.sin(phase*Math.PI);
    dial.style.setProperty('--light',glint);
    dial.style.setProperty('--sweep',(phase*300-90)+'deg');
    const reveal = ease((elapsed-60)/850);
    dial.style.transform = 'scale('+(.78+.22*reveal)+') rotate('+((1-reveal)*-28+position*15)+'deg)';
    dial.style.opacity = reveal;
    tracks.style.transform = 'scaleX('+(.5+.5*reveal)+')';
    tracks.style.opacity = .24*reveal;
    const age = reduce || countStart===null ? 1000 : now-countStart;
    counters.forEach((dd,i)=>{
      const value = String(Math.round(totals[i]*ease((age-i*45)/800)));
      if (dd.textContent!==value) dd.textContent=value;
    });
    // Analytic damped spring preserves velocity across interrupted moves.
    if (!drag) {
      const w=13, decay=Math.exp(-w*dt);
      const gap=position-target, v=speed+w*gap;
      position=target+(gap+v*dt)*decay;
      speed=(speed-w*v*dt)*decay;
      if (reduce || (Math.abs(position-target)<.0006 && Math.abs(speed)<.01)) {
        position=target;
        speed=0;
      }
    }
    // Fade the outgoing proof at the halfway point of a drag. Announce only
    // the destination, so a fast swipe doesn't queue intermediate readings.
    if (drag?.active) {
      const closest = Math.round(position);
      const separation = position-closest;
      if (shown!==wrap(closest)) {
        shown=wrap(closest);
        show(shown,false);
      }
      evidence.style.opacity=reduce ? 1 : clamp(1.5-Math.abs(separation)*3);
      evidence.style.transform=reduce ? 'none' : 'translateY('+(-14*separation)+'px)';
    } else if (change!==null) {
      const t = reduce ? 480 : Math.max(0,now-change);
      if (t>=115 && shown!==wrap(target)) {
        shown=wrap(target);
        show(shown);
      }
      const fade = t<115 ? clamp(1-t/115) : ease((t-115)/350);
      evidence.style.opacity=fade;
      evidence.style.transform='translateY('+((1-fade)*(t<115?-6:10))+'px)';
      if (t>=465) change=null;
    }
    panels.forEach((panel,i)=>{
      const {button,dot,light}=panel;
      const offset=delta(i-position), d=Math.abs(offset);
      const active=1-clamp(d);
      dot.style.width=10+active*20+'px';
      dot.style.opacity=.25+.75*active;
      const progress = ease((elapsed-d*105)/820);
      const narrow=spacing()>.3;
      const shade = 1-clamp(d/(narrow?2.45:3.6))*.82;
      const opacity = (1-clamp((d-(narrow?1:2))/.82))*clamp(progress*2);
      button.style.visibility=opacity>.002?'visible':'hidden';
      light.style.opacity=opacity*shade*.64*reveal;
      const hot = hover===button && !reduce && !drag;
      for (const [prop,goal] of [['lift',hot?1:0],['tiltX',hot?tiltX:0],['tiltY',hot?tiltY:0]]) {
        panel[prop]+=(goal-panel[prop])*(1-Math.exp(-dt*14));
        if (reduce || Math.abs(goal-panel[prop])<.001) panel[prop]=goal;
        else moving=true;
      }
      if (opacity<=.002) return;
      const {lift}=panel;
      const x=pitch()*Math.sin(offset*.49)/.49*(.28+.72*progress);
      const y=-width*(narrow ? .014 : .0105)*d*d+44*(1-progress)-lift*9;
      const scale=(1-(narrow ? .321 : .245)*Math.min(d,1)-.13*Math.max(0,d-1))*(.64+.36*progress)*(1+.05*lift);
      const yaw=-Math.sign(offset)*(24*Math.min(d,1)+12*Math.max(0,d-1))*(1-.36*lift)+panel.tiltX*22;
      const lean=-21*(1-progress)-panel.tiltY*19;
      button.style.zIndex=String(Math.round(300-90*d));
      button.style.opacity=opacity;
      button.style.setProperty('--shade',shade+lift*(1-shade)*.91);
      button.style.transform='translate3d('+x+'px,'+y+'px,0) perspective(820px) rotateY('+yaw+'deg) rotateX('+lean+'deg) scale('+scale+')';
      const sheen = lift ? .48-panel.tiltX*.55 : 1-phase;
      button.style.setProperty('--shine',sheen*100+'%');
      button.style.setProperty('--gloss',Math.max(lift*.49,glint*active*.57));
      light.style.transform='translate3d('+x+'px,'+((.35-.033*d*d)*stageHeight)+'px,0) scale('+(1-d*.25)+',1)';
    });
    if (document.activeElement===gallery) focusSelection();
    if (moving || age<940 || (start!==null && !reduce && (phase<1 || elapsed<1120)) || change!==null || (!drag && position!==target)) {
      frame=requestAnimationFrame(draw);
    }
  }
  find('.cert-controls button:first-child').onclick = () => select(target-1);
  find('.cert-controls button:last-child').onclick = () => select(target+1);
  gallery.addEventListener('keydown',e=>{
    if (e.target!==gallery && !e.target.closest('.medal,.cert-controls')) return;
    const next = {ArrowLeft:target-1,ArrowRight:target+1,Home:target-wrap(target),End:target-wrap(target)+total-1}[e.key];
    if (next===undefined) return;
    e.preventDefault();
    select(next);
    if (!e.target.closest('.cert-controls')) focusSelection();
  });
  stage.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    hover=null;
    // A click on a moving badge can travel a few pixels before release.
    const threshold=e.pointerType==='mouse' ? 14 : 9;
    drag={id:e.pointerId,x:e.clientX,origin:position,time:e.timeStamp,active:false,threshold};
  });
  stage.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x;
    if (!drag.active && Math.abs(dx)<drag.threshold) return;
    if (!drag.active) stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
    drag.active=true;
    const travel=dx-Math.sign(dx)*Math.min(Math.abs(dx),drag.threshold);
    const next=drag.origin-travel/pitch();
    speed=(next-position)*1000/Math.max(8,e.timeStamp-drag.time);
    drag.time=e.timeStamp;
    position=next;
    request();
  });
  function release(e) {
    if (drag?.id!==e.pointerId) return;
    if (drag.active) {
      if (e.timeStamp-drag.time>85 || e.type==='pointercancel' || motion.matches) speed=0;
      speed=Math.min(9,Math.max(-9,speed));
      const snap=Math.round(position+speed*.13);
      if (shown===wrap(snap) && (Math.abs(position-snap)<.17 || motion.matches)) {
        target=snap;
        flash=performance.now();
        change=null;
        show(shown);
        evidence.style.opacity=1;
        evidence.style.transform='none';
      } else {
        select(snap);
        if (shown===wrap(snap)) show(shown);
      }
    }
    drag=null;
    stage.classList.remove('dragging');
    request();
  }
  // A touch starts with implicit capture on the badge. Ignore its bubbling
  // loss event when capture transfers to the stage for a swipe.
  stage.addEventListener('lostpointercapture',e=>{
    if (e.target===stage) release(e);
  });
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  gallery.hidden=false;
  show(0);
  width=stage.clientWidth;
  let stageHeight=stage.clientHeight;
  new ResizeObserver(()=>{
    width=stage.clientWidth;
    stageHeight=stage.clientHeight;
    request();
  }).observe(stage);
  motion.addEventListener('change',request);
  const tally = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    tally.disconnect();
    countStart=performance.now();
    request();
  });
  tally.observe(find('.cert-heading'));
  const observer = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    observer.disconnect();
    start=performance.now();
    request();
  },{threshold:.12});
  observer.observe(stage);
})();
