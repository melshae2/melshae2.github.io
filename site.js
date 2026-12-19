const $ = selector => document.querySelector(selector);
const header = $('header');
const toggle = $('.toggle');
const links = [...document.querySelectorAll('nav a')];
function menu(open) {
  header.classList.toggle('open',open);
  if (open) links[0].focus({preventScroll:true});
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
}
header.addEventListener('focusout',e=>{
  if (header.classList.contains('open') && e.target.closest('nav') &&
      !e.relatedTarget?.closest('nav') && e.relatedTarget!==toggle) menu(false);
});
toggle.onclick = () => menu(!header.classList.contains('open'));
document.addEventListener('click', e=>{
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
function syncHeader(){
  header.classList.toggle('solid',scrollY>30);
  const atEnd = innerHeight+scrollY >= document.documentElement.scrollHeight-2;
  const active = atEnd ? (location.hash==='#contact' ? null : links.at(-1)) :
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
matchMedia('(max-width: 940px)').addEventListener('change',()=>menu(false));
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
function showStudy(project, index, source) {
  selectedProject = source;
  listScroll = dialog.scrollTop;
  const sections = [
    ['Temporary access','The reviewer selects a log source and an issue type. AWS STS provides temporary credentials for the investigation.'],
    ['Investigation','The Amazon Bedrock agent examines CloudWatch logs and suggests a next step. The reviewer can start with a symptom.'],
    ['Audit trail','Aegis records the actions behind each finding. The reviewer can inspect cost and latency for that investigation.']
  ];
  const overview='<p class="outcome">'+project.outcome+'</p><h3>The problem</h3><p>'+project.problem+'</p>';
  const views='<div class="studyTabs" role="tablist" aria-label="Case study view">'+
    ['Overview','Technical detail'].map((name,i)=>'<button role="tab" id="studyTab'+i+'" aria-selected="'+(!i)+'" aria-controls="studyPanel'+i+'" tabindex="'+(i?-1:0)+'">'+name+'</button>').join('')+
    '</div><section id="studyPanel0" role="tabpanel" aria-labelledby="studyTab0" tabindex="0">'+overview+'</section>'+
    '<section id="studyPanel1" role="tabpanel" aria-labelledby="studyTab1" tabindex="0" hidden><ol class="studyPath">'+
    sections.map(([name,text])=>'<li><h3>'+name+'</h3><p>'+text+'</p></li>').join('')+'</ol></section>';
  study.innerHTML = projectArt(index)+'<div class="copy"><div class="eyebrow">'+project.category+'</div><h2 id="title">'+project.title+'</h2>'+projectTags(project)+
    (project.title==='Aegis'?views:overview+'<h3>What I built</h3><p>'+project.approach+'</p>')+'</div>';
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
      const next={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      activate(tabs[next]);
    };
  });
  showPanel(study);
  if (source) back.focus({preventScroll:true});
}
function projectArt(index, deferred=false) {
  return '<img '+(deferred?'loading="lazy" decoding="async" ':'')+'src="assets/'+index+'.svg" alt="">';
}
function projectTags(project) {
  return '<span class="tags">'+project.tags.map(tag=>'<span>'+tag+'</span>').join('')+'</span>';
}
window.projects.forEach((project,index)=>{
  const card=document.createElement('button');
  card.className='project';
  card.setAttribute('aria-label','Read case study for '+project.title);
  card.setAttribute('aria-haspopup','dialog');
  card.innerHTML='<span class="art">'+projectArt(index,true)+'</span><span class="name">'+project.title+'<svg><use href="#ne"/></svg></span><span class="description">'+project.summary+'</span>'+projectTags(project);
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
  syncHeader();
});

const credentials = document.querySelectorAll('.issuers li');
$('.credential-link').firstChild.textContent=credentials.length+' certifications ';
$('.seal strong').textContent=credentials.length;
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
  const email=$('footer .button');
  try{
    await navigator.clipboard.writeText(email.textContent.trim());
    copy.textContent='Copied!';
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
