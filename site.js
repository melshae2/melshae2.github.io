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
    heading: 'Investigate an AWS error',
    prompt: 'Choose a symptom from the sample logs.',
    options: [
      ['Timeout', 'Task timed out after 3 seconds', 'Check the duration of the last downstream call before changing the timeout.'],
      ['Access denied', 'AccessDenied · s3:GetObject', 'Compare the execution role and bucket policy for the requested object.']
    ]
  },
  warden: {
    heading: 'Test the agent’s permissions',
    prompt: 'The MCP server exposes one read-only check. Choose a request.',
    options: [
      ['Inspect build', 'Allowed', 'The agent can read the security report through the approved check.'],
      ['Change build', 'Unavailable', 'Warden exposes no operation to change a build. A prompt cannot grant that permission.']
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
function exampleView(key) {
  const demo=examples[key];
  if (key==='certbuddy') return '<div class="screens"><figure><img loading="lazy" width="960" height="900" src="assets/projects/certbuddy-capture.webp" alt="A practice question marked incorrect, with Cert Buddy’s “captured” label in the corner"><figcaption>1. Miss a question and Cert Buddy saves it.</figcaption></figure><figure><img loading="lazy" width="567" height="792" src="assets/projects/certbuddy-panel.webp" alt="Cert Buddy’s panel, with topics and a box for why it was missed"><figcaption>2. Open the panel to note why you missed it.</figcaption></figure><figure><img loading="lazy" width="800" height="1260" src="assets/projects/certbuddy-popup.webp" alt="Cert Buddy popup with five misses grouped into four topics, and study notes underneath"><figcaption>3. The popup groups your misses by topic.</figcaption></figure><p>Shown on a demo page with made-up questions.</p></div>';
  if (!demo) return '<figure class="player"><img src="assets/projects/player.webp" alt="Hifz web player with surah and ayah menus, the verse, playback buttons and repeat settings"><figcaption>Hifz web player<br>Quran text: <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Project</a></figcaption></figure>';
  return '<div class="example"><h3>'+demo.heading+'</h3><p>'+demo.prompt+'</p><div>'+
    demo.options.map(([label])=>'<button aria-pressed="false">'+label+'</button>').join('')+
    '</div><section aria-live="polite"><strong></strong><p></p></section><small>Simulation with sample data</small></div>';
}
function setupExample(key) {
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
function studyPath(items) {
  return '<ol class="studyPath">'+items.map(([name,text])=>'<li><h3>'+name+'</h3><p>'+text+'</p></li>').join('')+'</ol>';
}
function workPreview(key) {
  if(key==='certbuddy') return '<span class="practice certbuddy"><span><img class="dog" loading="lazy" src="assets/projects/certbuddy-dog.webp" alt="">Cert Buddy<small>Chrome extension</small></span><img loading="lazy" src="assets/projects/certbuddy-popup.webp" alt=""></span>';
  if(key==='hifz') return '<span class="practice"><span>Hifz<small>Web player</small></span><img loading="lazy" src="assets/projects/player.webp" alt=""></span>';
  const [title,subtitle]={
    aegis:['Aegis','AWS investigations'],
    warden:['Warden','Agent permissions'],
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
    ['How it works', studyPath(project.steps)+(project.decisions?'<h3 class="decisions">Engineering decisions</h3>'+studyPath(project.decisions):'')],
    [{hifz:'Player',certbuddy:'Screens'}[project.artwork]||'Try it',exampleView(project.artwork)]
  ];
  const tablist=sections.map(([name],i)=>'<button role="tab" id="studyTab'+i+'" aria-selected="'+(!i)+'" aria-controls="studyPanel'+i+'" tabindex="'+(i?-1:0)+'">'+name+'</button>').join('');
  const panels=sections.map(([,content],i)=>'<section id="studyPanel'+i+'" role="tabpanel" aria-labelledby="studyTab'+i+'" tabindex="0"'+(i?' hidden':'')+'>'+content+'</section>').join('');
  study.style.setProperty('--project-accent', project.accent);
  study.innerHTML='<div class="cover">'+projectArt(index)+'<div class="caption"><span>'+project.category+'</span><h2 id="title">'+project.title+'</h2>'+projectTags(project)+'</div></div>'+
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
  card.className='project';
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
