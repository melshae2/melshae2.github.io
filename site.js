const $ = selector => document.querySelector(selector);
const header = $('header');
const links = [...document.querySelectorAll('nav a')];
function syncHeader(){
  header.classList.toggle('solid',scrollY>30);
  const atEnd = innerHeight+scrollY >= document.documentElement.scrollHeight-2;
  const active = atEnd ? links[links.length-1] :
    links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.34).pop();
  const previous = header.querySelector('[aria-current]');
  if (previous === (active || null)) return;
  previous?.removeAttribute('aria-current');
  active?.setAttribute('aria-current','location');
}
addEventListener('hashchange',syncHeader);
let headerFrame;
addEventListener('scroll',()=>{
  if (!headerFrame) headerFrame=requestAnimationFrame(()=>{
    headerFrame=null;
    syncHeader();
  });
},{passive:true});
addEventListener('resize',syncHeader);
syncHeader();
const localClock = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'});
function tick() { $('time').textContent=localClock.format(new Date()); }
tick();
setInterval(tick,10000);
const dialog = $('dialog');
const highlights = $('#highlights');
const study = $('#study');
const back = $('#back-skill');
let selectedProject, listScroll;
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  }
};
function showPanel(section) {
  const browsing = section === highlights;
  highlights.hidden = !browsing;
  study.hidden = browsing;
  back.hidden = browsing || !selectedProject;
  dialog.setAttribute('aria-labelledby', browsing ? 'skill-title' : 'title');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
back.onclick = () => {
  showPanel(highlights);
  dialog.scrollTop = listScroll;
  selectedProject.focus({preventScroll:true});
};
dialog.addEventListener('cancel', event => {
  if (!back.hidden) {
    event.preventDefault();
    back.click();
  }
});
// Local illustrations of the decisions described in the case studies.
const examples = {
  aegis: {
    heading: 'Diagnose a failed job',
    prompt: 'Choose what the sample logs show.',
    options: [
      ['Timeout', 'Task timed out after 3 seconds', 'Check the duration of the last downstream call before changing the timeout.'],
      ['Access denied', 'AccessDenied · s3:GetObject', 'Compare the execution role and bucket policy for the requested object.'],
      ['No records', 'Undetermined', 'The records are missing, so Aegis won’t call the job healthy.']
    ]
  },
  pipeline: {
    heading: 'Would this release ship?',
    prompt: 'Choose the most severe finding from the source and dependency scans.',
    options: [
      ['Medium', 'Continue to review', 'Keep the finding in the report so the team can follow up.'],
      ['High', 'Release blocked', 'Fix the high-severity issue and rerun the pipeline.'],
      ['Critical', 'Release blocked', 'Resolve the critical finding before the release can proceed.']
    ]
  }
};
const shot=(file,alt,caption)=>'<figure><img loading="lazy" width="1440" height="810" src="assets/projects/'+file+'.webp" alt="'+alt+'"><figcaption>'+caption+'</figcaption></figure>';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
// Real phone views with synthetic records. No connection to the dispatcher.
const phoneViews = [
  {
    title:'Blocked job', image:'queue', width:820, height:1730,
    readings:[['Verify rollback','Blocked'],['Test results','Running'],['Release notes','Running']],
    alt:'Agent tasks with one blocked rollback check and three running jobs.',
    heading:'Eight jobs. One needs attention.',
    detail:'I can filter to “Needs you” to find the blocked rollback check while three other jobs keep running.'
  },
  {
    title:'Usage limits', image:'limits', width:820, height:1730,
    readings:[['Claude','12% left · 5 hours'],['Codex','64% left · 5 hours'],['Gemini','78% left · week']],
    alt:'Claude has 12% left in its five-hour window and 53% for the week. Codex has 64% left in five hours and Gemini has 78% left this week.',
    heading:'Which limit matters first?',
    detail:'Claude has 53% left for the week and 12% in the five-hour window. I can hold a lower-priority job until that window resets.'
  }
];
function phoneDemo(){
  return '<div class="phoneDemo"><div><div class="choices" role="group" aria-label="Sample scenario">'+
    phoneViews.map(view=>'<button type="button" aria-pressed="false">'+view.title+'</button>').join('')+
    '</div><section aria-live="polite"><h3 class="question"></h3><p></p><dl></dl></section><p class="sample">Baseera mobile · Sample data</p></div><img loading="lazy" alt=""></div>';
}
function setupPhoneDemo(){
  const panel=study.querySelector('.phoneDemo');
  const buttons=panel.querySelectorAll('button');
  const screen=panel.querySelector('img');
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      const view=phoneViews[i];
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      panel.querySelector('h3').textContent=view.heading;
      panel.querySelector('section p').textContent=view.detail;
      panel.querySelector('dl').replaceChildren(...view.readings.flatMap(([item,status])=>{
        const name=document.createElement('dt'), value=document.createElement('dd');
        name.textContent=item;
        value.textContent=status;
        return [name,value];
      }));
      screen.alt=view.alt;
      screen.width=view.width;
      screen.height=view.height;
      screen.src='assets/projects/jarvis-'+view.image+'.webp';
    };
  });
  buttons[0].click();
}
function exampleView(key) {
  if(key==='missioncontrol') return phoneDemo();
  const demo=examples[key];
  if (key==='loopprep') return '<div class="screens">'+shot('loopprep-coach','LoopPrep’s speaking timer, STAR practice prompt and optional transcript','Rehearse one part of a STAR answer.')+'</div>';
  if (key==='careerstudio') return '<div class="screens">'+shot('careerstudio-emerald','Career Studio’s ranked list of made-up jobs beside the application form','1. Pick from a ranked list of roles.')+shot('careerstudio-edits','Career Studio’s résumé step, with editable bullets and the terms the résumé supports','2. Review each suggested change before you download it.')+'<p>Shown with a fictional résumé and made-up jobs.</p></div>';
  if (key==='certbuddy') return '<div class="screens"><figure><img loading="lazy" width="960" height="900" src="assets/projects/certbuddy-capture.webp" alt="A practice question marked incorrect, with Cert Buddy’s “captured” label in the corner"><figcaption>1. Miss a question and Cert Buddy saves it.</figcaption></figure><figure><img loading="lazy" width="567" height="792" src="assets/projects/certbuddy-panel.webp" alt="Cert Buddy’s panel, with topics and a box for why it was missed"><figcaption>2. Open the panel to note why you missed it.</figcaption></figure><figure><img loading="lazy" width="800" height="1260" src="assets/projects/certbuddy-popup.webp" alt="Cert Buddy popup with five misses grouped into four topics, and study notes underneath"><figcaption>3. The popup groups your misses by topic.</figcaption></figure><p>Shown on a demo page with made-up questions.</p></div>';
  if (!demo) return '<figure class="player"><img src="assets/projects/player.webp" alt="Hifz web player with surah and ayah menus, the verse, playback buttons and repeat settings"><figcaption>Hifz web player<br>Quran text: <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Project</a></figcaption></figure>';
  return '<div class="example"><h3>'+demo.heading+'</h3><p>'+demo.prompt+'</p><div>'+
    demo.options.map(([label])=>'<button aria-pressed="false">'+label+'</button>').join('')+
    '</div><section aria-live="polite"><strong></strong><p></p></section><small>Simulation with sample data</small></div>';
}
function setupExample(key) {
  if(key==='missioncontrol') return setupPhoneDemo();
  const demo=examples[key];
  if (!demo) return;
  const buttons=study.querySelectorAll('.example button');
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      const [,result,reason]=demo.options[i];
      study.querySelector('.example strong').textContent=result;
      study.querySelector('.example section p').textContent=reason;
    };
  });
  buttons[0].click();
}
const diagrams={
  aegis:'Aegis architecture: CloudWatch logs are pulled by fixed Logs Insights queries, retried if not indexed, and saved as evidence. Rules make the diagnosis, Claude Sonnet on Bedrock explains it and cites the records, and missing evidence gives “undetermined”.',
  pipeline:'Pipeline architecture: GitLab CI runs Semgrep, and Syft sends a parts list to Dependency-Track. High and critical findings are blocked, lower ones are reported, and the pipeline stops if a check breaks.'
};
function diagram(key) {
  if (!diagrams[key]) return '';
  return '<img class="diagram" src="assets/projects/'+key+'-diagram.svg" alt="'+diagrams[key]+'">';
}
function studyPath(items) {
  return '<ol class="studyPath">'+items.map(([name,text])=>'<li><h3>'+name+'</h3><p>'+text+'</p></li>').join('')+'</ol>';
}
function workPreview(key) {
  if(key==='missioncontrol') return '<video muted loop playsinline preload="none" poster="assets/projects/orchestration-wide.webp" src="assets/projects/orchestration-wide.mp4" aria-hidden="true" tabindex="-1"></video>';
  if(key==='loopprep') return '<span class="window"><img loading="lazy" src="assets/projects/loopprep-coach.webp" alt=""></span>';
  if(key==='careerstudio') return '<span class="window light"><img loading="lazy" src="assets/projects/careerstudio-emerald.webp" alt=""></span>';
  if(key==='certbuddy') return '<span class="practice certbuddy"><span><img class="dog" loading="lazy" src="assets/projects/certbuddy-dog.webp" alt="">Cert Buddy<small>Chrome extension</small></span><img loading="lazy" src="assets/projects/certbuddy-popup.webp" alt=""></span>';
  if(key==='hifz') return '<span class="practice"><span>Hifz<small>Web player</small></span><img loading="lazy" src="assets/projects/player.webp" alt=""></span>';
  const [title,subtitle]={
    aegis:['Aegis','AWS job diagnosis'],
    pipeline:['Pipeline','DevSecOps']
  }[key];
  return '<span class="illustration"><img loading="lazy" src="assets/projects/'+key+'.svg" alt=""><span>'+title+'<small>'+subtitle+'</small></span></span>';
}
function showStudy(project, index, source) {
  selectedProject = source;
  listScroll = dialog.scrollTop;
  const sections = [
    ['Overview', '<h3 class="question">'+project.question+'</h3><p>'+project.problem+'</p><p>'+project.approach+'</p><p class="outcome">'+project.outcome+'</p>'+
      (project.artwork==='hifz'?'<p>Quran text: <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Project</a>.</p>':'')+
      (project.repo?'<p><a href="'+project.repo+'" target="_blank" rel="noopener">'+project.title+' on GitHub</a></p>':'')],
    ['How it works', diagram(project.artwork)+studyPath(project.steps)+(project.decisions?'<h3 class="decisions">Engineering decisions</h3>'+studyPath(project.decisions):'')],
    [{hifz:'Player',certbuddy:'Screens',loopprep:'Screens',careerstudio:'Screens'}[project.artwork]||'Try it',exampleView(project.artwork)]
  ];
  if (project.artwork==='missioncontrol') {
    sections[0][1]+='<p class="missionLinks"><a href="index.html#orchestration">Watch animated demo</a><a href="mailto:mmelshaer@icloud.com?subject=Mission%20Control">Discuss a workflow</a></p>';
  }
  const tablist=sections.map(([name],i)=>'<button role="tab" id="studyTab'+i+'" aria-selected="'+(!i)+'" aria-controls="studyPanel'+i+'" tabindex="'+(i?-1:0)+'">'+name+'</button>').join('');
  const panels=sections.map(([,content],i)=>'<section id="studyPanel'+i+'" role="tabpanel" aria-labelledby="studyTab'+i+'" tabindex="0"'+(i?' hidden':'')+'>'+content+'</section>').join('');
  study.style.setProperty('--project-accent', project.accent);
  const demo={
    missioncontrol:{width:1600,height:900,file:'orchestration-wide',poster:'orchestration-wide.webp',label:'Baseera desktop, dashboard and phone walkthrough',note:'18-second walkthrough · Original JARVIS interface · Sample data'},
    certbuddy:{width:1280,height:720,file:'certbuddy-demo',poster:'certbuddy-demo-poster.jpg',label:'An 18-second demo of Cert Buddy with no sound',note:'18-second demo, no sound. Made-up data.'}
  }[project.artwork];
  if(project.artwork==='missioncontrol' && matchMedia('(max-width:800px)').matches)
    Object.assign(demo,{file:'orchestration-mobile',poster:'orchestration-mobile.webp',width:1080,height:1080});
  const film=demo?'<figure class="film"><video controls muted playsinline preload="none" width="'+demo.width+'" height="'+demo.height+'" poster="assets/projects/'+demo.poster+'" src="assets/projects/'+demo.file+'.mp4" aria-label="'+demo.label+'"></video></figure>':'';
  study.classList.toggle('filmed',Boolean(film));
  study.innerHTML='<div class="cover">'+(film||projectArt(index))+'<div class="caption"><span>'+project.category+'</span><h2 id="title">'+project.title+'</h2>'+projectTags(project)+(demo?'<small>'+demo.note+'</small>':'')+'</div></div>'+
    '<div class="copy"><div class="studyTabs" role="tablist" aria-label="Case study view">'+tablist+'</div>'+panels+'</div>';
  setupExample(project.artwork);
  const tabs=[...study.querySelectorAll('[role=tab]')];
  const activate = active => {
    tabs.forEach(tab=>{
      const current=active===tab;
      tab.tabIndex=current?0:-1;
      tab.setAttribute('aria-selected',String(current));
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!current;
    });
    active.focus({preventScroll:true});
  };
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>activate(tab);
    tab.onkeydown=e=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      activate(tabs[next]);
    };
  });
  showPanel(study);
  if (!calm.matches) study.querySelector('.film video')?.play().catch(()=>{});
  if (source) back.focus({preventScroll:true});
}
function projectArt(index) {
  const file=window.projects[index].artwork;
  return '<img src="assets/projects/'+file+'.jpg" width="1672" height="941" alt="">';
}
function projectTags(project) {
  return '<span class="tags">'+project.tags.map(tag=>'<span>'+tag+'</span>').join('')+'</span>';
}
window.projects.forEach((project,index)=>{
  const card=document.createElement('button');
  card.className=project.wide?'project wide':'project';
  card.setAttribute('aria-label','Read case study for '+project.title);
  card.setAttribute('aria-haspopup','dialog');
  card.style.setProperty('--project-accent',project.accent);
  card.innerHTML='<span class="art">'+workPreview(project.artwork)+'</span>'+
    '<span class="project-category">'+project.category+'</span>'+
    '<span class="name">'+project.title+'<svg aria-hidden="true"><use href="#ne"/></svg></span>'+
    '<span class="description">'+project.summary+'</span>';
  $('.grid').append(card);
  card.onclick=()=>showStudy(project,index);
});

// Play the card video only while it is on screen, and never with reduced motion.
const cardVideo=$('.grid video');
let cardSeen=false;
const playCard=()=>cardSeen&&!calm.matches&&!dialog.open?cardVideo.play().catch(()=>{}):cardVideo.pause();
new IntersectionObserver(([entry])=>{cardSeen=entry.isIntersecting;playCard()},{threshold:.25}).observe(cardVideo);
calm.addEventListener('change',playCard);
dialog.addEventListener('close',()=>{study.querySelector('.film video')?.pause();playCard()});

const filters = document.querySelectorAll('[data-filter]');
filters.forEach(filter=>filter.onclick=()=>{
  filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===filter)));
  const category=filter.dataset.filter;
  let count=0;
  document.querySelectorAll('.grid .project').forEach((card,i)=>{
    card.hidden=category!=='all' && !window.projects[i].skills?.[category];
    if (!card.hidden) count++;
  });
  $('#project-total').textContent=count+(count===1?' project':' projects');
  $('.art-credit').hidden=category!=='all' && category!=='mobile';
  syncHeader();
});

// Links from the home page open a case study directly.
const openFromLink=()=>{
  const mobileDemo=location.hash==='#missioncontrol-demo';
  const target=mobileDemo?'#project-missioncontrol':location.hash;
  const index=window.projects.findIndex(p=>target==='#project-'+p.artwork);
  if(index<0)return;
  $('#work').scrollIntoView({behavior:'instant'});
  showStudy(window.projects[index],index);
  if(mobileDemo){
    study.querySelector('video')?.pause();
    const tab=$('#studyTab2');
    tab.click();
    const top=study.querySelector('.caption').getBoundingClientRect().top;
    dialog.scrollTop+=top-dialog.getBoundingClientRect().top-1;
  }
};
addEventListener('hashchange',openFromLink);
openFromLink();
// Opened from the home page: closing the case study returns there, at the same spot.
const root=document.documentElement;
if(!dialog.open) root.classList.remove('from-home');
if(root.classList.contains('from-home')){
  const home=new URL('./',location.href).href;
  dialog.addEventListener('close',()=>{
    if([home,home+'index.html'].includes(document.referrer.split(/[?#]/)[0])&&history.length>1) history.back();
    else location.replace(location.protocol==='file:'?'./index.html#work':'./#work');
  });
  addEventListener('pageshow',e=>{if(e.persisted&&!dialog.open)openFromLink()});
}

const awsCount = document.querySelectorAll('.issuers [data-issuer="AWS"] li').length;
$('.credential-link').firstChild.textContent=awsCount+'× AWS Certified ';
$('#project-total').textContent=window.projects.length+' projects';

// Use the same project records and credentials as the two full sections.
const skillTriggers = [...document.querySelectorAll('.layer-trigger')];
skillTriggers.forEach(trigger=>{
  const other=document.createElement('button');
  other.dataset.skill=trigger.dataset.skill;
  other.className=trigger.dataset.skill;
  other.innerHTML=trigger.querySelector('.layer-label').innerHTML;
  $('#more-skills').append(other);
  trigger.onclick=other.onclick=()=>{
    const skill = trigger.dataset.skill;
    const title = trigger.textContent.trim();
    selectedProject = null;
    highlights.className = skill;
    $('#skill-title').textContent = title;
    $('#back-skill span').textContent = title;
    const projects = $('.skill-projects');
    projects.replaceChildren();
    window.projects.forEach((project,index)=>{
      if (!project.skills?.[skill]) return;
      const row = document.createElement('button');
      row.innerHTML = projectArt(index)+'<span><strong>'+project.title+'</strong>'+project.skills[skill]+'</span><svg aria-hidden="true"><use href="#ne"/></svg>';
      row.onclick = ()=>showStudy(project,index,row);
      if (project.featuredIn===skill) projects.prepend(row);
      else projects.append(row);
    });
    const certs = $('.skill-certs');
    certs.replaceChildren();
    document.querySelectorAll('.issuers [data-skills~="'+skill+'"]').forEach(item=>{
      const row = item.cloneNode(true);
      const issuer = item.parentElement.dataset.issuer;
      if (issuer) row.prepend(issuer+' ');
      certs.append(row);
    });
    const [workTitle,certTitle] = highlights.querySelectorAll('h3');
    workTitle.textContent=projects.children.length+(projects.children.length===1?' project':' projects');
    certTitle.textContent=certs.children.length+(certs.children.length===1?' certification':' certifications');
    for (const link of $('#more-skills').children) link.hidden = link.dataset.skill===skill;
    const switching=dialog.open;
    showPanel(highlights);
    if (switching) $('.close').focus({preventScroll:true});
    highlights.dispatchEvent(new CustomEvent('skillchange',{detail:skill}));
  };
});
const copy=$('#copy');
copy.setAttribute('aria-live','polite');
let reset;
copy.onclick=async()=>{
  clearTimeout(reset);
  const email=$('footer .address a');
  try{
    await navigator.clipboard.writeText(email.textContent.trim());
    copy.textContent='Copied';
  } catch {
    const r=document.createRange();
    r.selectNodeContents(email);
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    copy.textContent='Email selected. Use Copy to finish.';
    return;
  }
  reset=setTimeout(()=>copy.textContent='Copy email',2400);
};
