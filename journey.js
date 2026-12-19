// A scroll-driven flight path. Six waypoints stay evenly spaced on the
// screen, but the travel between them follows each section's actual height.
(() => {
  const rail=document.querySelector('.journey');
  const links=[...rail.querySelectorAll('a')];
  const sections=links.map(a=>document.querySelector(a.hash));
  const canvas=rail.querySelector('canvas');
  const c=canvas.getContext('2d');
  if (!c || sections.length<2) return;

  const tau=2*Math.PI, end=sections.length-1;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=v=>Math.min(1,Math.max(0,v));
  const gold='#efcc92';
  const star=new Path2D('M0 -10 C1 -3 2 -1 8 0 C2 1 1 3 0 10 C-1 3 -2 1 -8 0 C-2 -1 -1 -3 0 -10Z');
  let width, height, step, amplitude, compact;
  let offsets=[], frame=0, previous=0, wake=0, last=0, hover=-1;
  let resize=true;
  const xAt=u=>(u+.5)*step;
  const yAt=u=>height/2+amplitude*Math.sin(u*Math.PI);

  links.forEach((link,i)=>{
    for (const type of ['pointerenter','focus']) {
      link.addEventListener(type,()=>{hover=i; request()});
    }
    for (const type of ['pointerleave','blur']) {
      link.addEventListener(type,()=>{hover=-1; request()});
    }
  });

  function measure() {
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    compact=height<36;
    const ratio=Math.min(devicePixelRatio||1,3);
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.lineCap='round';
    step=width/links.length;
    amplitude=Math.min(height*.14,step*.075);
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
    // The footer is often shorter than the screen. Reserve room for each
    // final stop even when two headings can be visible at the same time.
    const reserve=Math.min(100,max/(end*2));
    offsets=sections.map(el=>Math.max(0,Math.round(el.getBoundingClientRect().top+scrollY-padding)));
    offsets[end]=max;
    for(let i=end-1;i>0;i--) offsets[i]=Math.min(offsets[i],offsets[i+1]-reserve);
    resize=false;
  }
  function trace(a,b,color,thickness) {
    const count=Math.max(2,Math.ceil(Math.abs(b-a)*step/2));
    c.beginPath();
    for(let i=0;i<=count;i++){
      const u=a+(b-a)*i/count;
      c.lineTo(xAt(u),yAt(u));
    }
    c.strokeStyle=color;
    c.lineWidth=thickness;
    c.stroke();
  }
  function marker(x,y,size,ink) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    c.fillStyle=ink;
    c.fill(star);
    c.restore();
  }
  function paint(now) {
    frame=0;
    const changed=resize;
    if (resize) measure();
    if (width===0 || height===0 || step<=0) return;
    let i=0;
    while(i<end-1 && scrollY>=offsets[i+1]) i++;
    const position=i+clamp((scrollY-offsets[i])/Math.max(1,offsets[i+1]-offsets[i]));
    const dt=Math.min(.08,(now-last)/1000);
    last=now;
    // Only the tail has inertia. The leading star never lags behind a scroll.
    wake=changed || reduced.matches ? 0 : Math.max(-.7,Math.min(.7,
      wake*Math.exp(-dt*7)+(position-previous)*2.3));
    previous=position;
    c.clearRect(0,0,width,height);
    const track=c.createLinearGradient(0,0,width,0);
    track.addColorStop(0,'#b5c3d500');
    track.addColorStop(.09,'#c8cbd99e');
    track.addColorStop(.91,'#c8cbd99e');
    track.addColorStop(1,'#b5c3d500');
    trace(-.5,end+.5,track,compact?1.15:1.4);
    trace(0,position,'#f9ce88',compact?1.45:1.8);
    const headX=xAt(position), headY=yAt(position);
    for (let j=0;j<=end;j++) {
      const reached=j<=position+.002;
      const near=clamp(1-Math.abs(j-position)*2.6);
      const x=xAt(j), y=yAt(j);
      c.save();
      c.translate(x,y);
      const bright=j===hover ? 1 : near;
      const size=compact ? .56:.79;
      c.scale(size,size);
      if (step>40) {
        // Each link is the center of a small tilted orbit.
        c.rotate((j%2 ? 1 : -1)*.4);
        c.strokeStyle=j===hover ? gold : reached ? '#f7cf8ad9' : '#efcc92ab';
        c.lineWidth=1.7;
        c.beginPath();
        c.ellipse(0,0,13+bright*8,5+bright*3.5,0,0,tau);
        c.stroke();
        if (reached || j===hover) {
          c.fillStyle=gold;
          c.beginPath();
          c.arc((j%2 ? -1:1)*(13+bright*8),0,1.45,0,tau);
          c.fill();
        }
      }
      c.restore();
      marker(x,y,compact ? .42:.56,reached || j===hover ? gold:'#e2cba9');
    }
    if (Math.abs(wake)>.004) {
      const tail=Math.min(end,Math.max(0,position-wake));
      const fade=c.createLinearGradient(xAt(tail),yAt(tail),headX,headY);
      fade.addColorStop(0,'#ffca7900');
      fade.addColorStop(.85,'#ffd392dc');
      fade.addColorStop(1,'#fff7d4');
      trace(tail,position,fade,compact?2:2.6);
      for (let n=0;n<26;n++){
        const f=n/26;
        const u=position+(tail-position)*f;
        const spread=Math.min(1,Math.abs(wake)*3)*(compact ? 4 : 15);
        c.globalAlpha=(1-f)*.9;
        marker(xAt(u),yAt(u)+Math.sin(n*451.2)*f*spread,compact ? .12:.2,gold);
      }
      c.globalAlpha=1;
      request();
    }
    if (!compact) {
      const rays=c.createRadialGradient(headX,headY,0,headX,headY,24);
      rays.addColorStop(0,'#ffb54d59');
      rays.addColorStop(1,'#ffb54d00');
      c.fillStyle=rays;
      c.fillRect(headX-24,headY-24,48,48);
    }
    marker(headX,headY,compact ? .97:1.28,'#fff0c8');
  }
  function request() {
    if (!frame) frame=requestAnimationFrame(paint);
  }
  function reflow(){ resize=true; request() }
  const observer=new ResizeObserver(reflow);
  for (const target of [...sections,canvas]) observer.observe(target);
  addEventListener('resize',reflow);
  addEventListener('scroll',request,{passive:true});
  reduced.addEventListener('change',reflow);
  request();
})();
