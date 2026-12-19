// Bake the three skill symbols once for the orbit and skill dialogs.
(() => {
  const stage = document.querySelector('.convergence');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !ctx.roundRect) {
    stage.classList.add('static-skills');
    stage.hidden=false;
    return;
  }

  const TAU = Math.PI * 2;
  const mid = 265;
  const layers = [
    { base: '#17557f', tint: '#73cfff', ink: '#deedfc', symbol: 'cloud' },
    { base: '#543c88', tint: '#bba0ff', ink: '#efedf8', symbol: 'ai' },
    { base: '#7c4428', tint: '#ffb672', ink: '#fae7c7', symbol: 'shield' }
  ];
  function texture(size, paint) {
    const surface = document.createElement('canvas');
    surface.width = surface.height = size * 2;
    const c = surface.getContext('2d');
    c.setTransform(2, 0, 0, 2, size, size);
    c.lineJoin = c.lineCap = 'round';
    paint(c);
    return surface;
  }
  function gradient(c, x, y, w, h, stops) {
    const g = c.createLinearGradient(x, y, w, h);
    for (const [p, color] of stops) g.addColorStop(p, color);
    return g;
  }
  function glow(c, x, y, rx, ry, color) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const light = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = light;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function line(c, color, width, path) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  const outline = new Path2D();
  outline.roundRect(-144,-144,288,288,46);
  function emblem(c, {ink, tint, symbol}) {
    const mark = new Path2D();
    if (symbol === 'cloud') {
      mark.addPath(new Path2D('M-31 25 C-60 25 -60 -14 -34 -15 C-28 -48 22 -49 30 -15 C60 -14 60 25 31 25 Z'));
    } else if (symbol === 'ai') {
      mark.roundRect(-35, -32, 70, 64, 10);
      for (let v = -20; v <= 20; v += 13.33) {
        for (const side of [-1, 1]) {
          mark.moveTo(v, side*33); mark.lineTo(v, side*41);
          mark.moveTo(side*36, v); mark.lineTo(side*45, v);
        }
      }
    } else {
      mark.addPath(new Path2D('M0 -39 Q16 -28 36 -25 C37 5 32 23 0 39 C-32 23 -37 5 -36 -25 Q-16 -28 0 -39 Z M-15 -1 L-4 10 L16 -11'));
    }
    c.fillStyle=gradient(c,-36,-36,28,30,[[0,tint+'94'],[1,tint+'08']]);
    c.fill(mark);
    line(c,gradient(c,0,-36,0,36,[[0,'#ffffff'],[1,tint]]),symbol === 'ai' ? 4 : 5,mark);
    if (symbol === 'ai') {
      const nodes = [[-16, -11], [-16, 11], [0, 0], [16, -11], [16, 11]];
      const connections = new Path2D('M-16 -11L16 11M-16 11L16 -11');
      line(c, ink, 2.6, connections);
      nodes.forEach(([x, y]) => dot(c, x, y, x === 0 ? 6 : 4.6, ink));
    }
  }

  const mark = stage.querySelector('.orbit-mark');
  const triggers = stage.querySelectorAll('.layer-trigger');
  for (const layer of layers) {
    layer.icon = texture(180, c => emblem(c, layer));
    layer.lift = layer.dx = layer.dy = 0;
  }
  const faceWidth = layer => layer.symbol === "shield" && stage.clientWidth < 400 ? 1.18 : 1;
  function plate(ctx, layer, {x, y, angle, pitch, scale, lift, bank=0}, flash, label=0) {
    const {tint, ink, icon} = layer;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(scale, scale);
    const surface = new Path2D();
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const width = faceWidth(layer);
    surface.addPath(outline, {a:cos*width, b:sin*pitch, c:-sin*width, d:cos*pitch});
    ctx.save();
    ctx.translate(0,5);
    ctx.fillStyle=layer.base;
    ctx.fill(surface);
    line(ctx,tint+'80',2,surface);
    ctx.restore();
    ctx.fillStyle=gradient(ctx,-78,-129,32,116,[
      [0,layer.base], [.52,'#142033'], [1,'#080e1c']
    ]);
    ctx.fill(surface);
    ctx.save();
    ctx.clip(surface);
    glow(ctx,78,-32,164,130,tint+'37');
    // A curved reflection follows the glass as each card turns.
    ctx.rotate(angle);
    ctx.fillStyle=gradient(ctx,-130,-100,67,16,[[0,'#ffffff32'],[1,ink+'04']]);
    ctx.fill(new Path2D('M-200 -180H200V-110Q100 -20 -200 30Z'));
    ctx.restore();
    const rim=gradient(ctx,-120,-114,97,129,[
      [0,ink+'da'],[.45,tint+'65'],[1,tint+'a8']
    ]);
    line(ctx,rim,2.2+lift*2,surface);
    ctx.translate(0,-30*label);
    const magnify = 1 + (1-scale)*.72 + lift*.06;
    ctx.scale((.97+.12*label)*magnify, (.51 + pitch * .65)*magnify);
    ctx.drawImage(icon, -90, -90, 180, 180);
    if (flash) {
      ctx.globalAlpha = flash*.18;
      glow(ctx, 0, 0, 220, 140, ink);
    }
    ctx.restore();
  }

  const clamp = x => Math.max(0, Math.min(1, x));
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const impact = 2.95, diskScale = .70;
  const progress = t => clamp(t/impact);
  const settled = impact + 1.62;
  const radiusX = 230, radiusY = 169;
  const pointer = { x: 0, y: 0, active: false };
  const pull = { x: 0, y: 0 };
  let phase = -.16;

  // The pointer bends the orbit slightly. The nearest plate has its own
  // attraction, measured from the undisturbed orbit so the pull stays stable.
  function updateOrbit(dt, drift) {
    const follow = 1 - Math.exp(-7 * dt);
    pull.x += ((pointer.active ? pointer.x / 360 : 0) - pull.x) * follow;
    pull.y += ((pointer.active ? pointer.y / 280 : 0) - pull.y) * follow;
    let nearest = 0;
    layers.forEach((layer, i) => {
      const a = phase - Math.PI/2 - i*TAU/3;
      const dx = pointer.x - radiusX*Math.cos(a);
      const dy = pointer.y - radiusY*Math.sin(a);
      const weight = pointer.active ? Math.exp(-((dx/146)**2 + (dy/102)**2)) : 0;
      layer.lift += (weight - layer.lift) * follow;
      layer.dx += (dx * weight - layer.dx) * follow;
      layer.dy += (dy * weight - layer.dy) * follow;
      nearest = Math.max(nearest, layer.lift);
    });
    phase += dt * drift * (TAU/82) * (1 - .85*nearest);
  }
  function smooth(t) {
    t=clamp(t);
    return t*t*(3-2*t);
  }
  // Begin moving on the first frame. Near impact, radius falls with the
  // two-thirds power of time remaining, as in radial free fall. Winding
  // by log(radius) keeps a smooth spiral as the inward speed increases.
  function fall(i,t) {
    const p=progress(t);
    const r=Math.max(0,1-.17*p-.83*p**2.6)**(2/3);
    const turn=.18-1.6*Math.log(Math.max(r,.035));
    const a=-Math.PI/2-i*TAU/3+turn;
    const depth=Math.sin(a);
    const bend=(1-r)**2;
    const bank=Math.sin(a+.6)*(.038+.42*bend);
    const intact=smooth((r-.07)/.45);
    return {
      x:360+Math.cos(a)*r*276,
      y:mid+(204*depth+13)*r,
      a, bank,
      angle:.095*Math.cos(a*1.65+i)+.8*bend,
      pitch:.805+.03*Math.sin(a*2+i)-.15*bend-.29*(1-intact),
      scale:(.60+.027*depth)*(.94+.06*r)*Math.pow(intact,.68),
      lift:0
    };
  }
  function pose(i, time, drift) {
    if (time < impact) return fall(i,time);
    // The outgoing tangent slows smoothly into the perpetual orbit.
    const a=phase-Math.PI/2-i*TAU/3-1.24*(1-drift);
    const depth=Math.sin(a);
    const wave=Math.sin(time*1.24+i*TAU/3);
    const {dx,dy,lift}=layers[i];
    return {
      x:360+drift*(radiusX*Math.cos(a)+pull.x*(17+depth*6)+dx*.28),
      y:mid+drift*(radiusY*depth+wave*5+pull.y*(14-depth*6)+dy*.30-lift*6),
      angle:.10*Math.cos(a+.33)+.045*pull.x+dx*.0018+(1-drift)*.7,
      bank:(1-drift)*.32*Math.cos(a)+.032*Math.cos(a+time*.44),
      pitch:.79+wave*.024+pull.y*.039+dy*.001+.055*lift,
      scale:drift*smooth((drift-.22)/.53)*(.565+.03*depth+lift*.042),
      lift:lift*drift,a
    };
  }
  // Integrate light paths just once. In Schwarzschild-radius units a null
  // ray obeys u'' = 1.5u² - u, where u = 1/r and phi is its turning angle.
  // The orbit table maps a screen ray to its first two disk crossings.
  function makeLens() {
    const rays=1872, steps=640, maxB=5.2, h=TAU/steps;
    const table=new Float32Array(rays*steps);
    for (let k=1; k<rays; k++) {
      const b=2.5980762*k*maxB/rays;
      let prior=0, u=h/b;
      let j=1;
      for (; j<steps && u>0 && u<1; j++) {
        table[k*steps+j]=u*7200;
        const next=2*u-prior+h*h*u*(1.5*u-1);
        prior=u;
        u=next;
      }
      if (u>=1) table.fill(7200,k*steps+j,(k+1)*steps);
    }

    // A periodic turbulence map. Simpler modes form hot filaments and fine
    // detail breaks them into eddies as adjacent disk radii shear past.
    let seed=7919;
    function random() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const texture=new Float32Array(512*256);
    for (let stride=64; stride>=1; stride/=2) {
      const w=512/stride,h=256/stride;
      const grid=new Float32Array(w*h);
      for (let i=0;i<grid.length;i++) grid[i]=random()-.5;
      const amplitude=Math.pow(stride/32,.29);
      for (let row=0; row<256;row++) {
        const j=Math.floor(row/stride)*w, next=(j+w)%grid.length;
        const fy=(row%stride)/stride;
        for (let col=0;col<512;col++) {
          const i=Math.floor(col/stride), k=(i+1)%w, fx=(col%stride)/stride;
          const top=grid[j+i]*(1-fx)+grid[j+k]*fx;
          const bottom=grid[next+i]*(1-fx)+grid[next+k]*fx;
          texture[row*512+col]+=(top+(bottom-top)*fy)*amplitude;
        }
      }
    }
    const map=document.createElement('canvas');
    // Match the disk texture to its projected size on the hero canvas.
    const density=Math.min(1.125,Math.ceil(canvas.width*diskScale/720*8)/8);
    const W=map.width=528*density, H=map.height=304*density;
    const c=map.getContext('2d');
    const pixels=c.createImageData(W,H);
    const packed=new Uint32Array(pixels.data.buffer);
    // For each screen point save its impact parameter and projected direction.
    // Inclination and disk intersections are recalculated every frame. Group
    // common directions to avoid doing trig and logarithms per pixel.
    const count=W*H, radius=54*density;
    const slots=new Uint32Array(count), ray=new Uint32Array(count);
    const direction=new Uint16Array(count), ring=new Float32Array(count);
    const axis=1024, perSide=axis*2+1, directions=perSide*2;
    let n=0;
    for (let j=0;j<H;j++) {
      for (let i=0;i<W;i++) {
        const x=(i-W/2+.5)/radius, y=(j-H/2+.5)/radius;
        const b=Math.sqrt(x*x+y*y), k=Math.round(b*rays/maxB);
        if (k>=rays || !k || Math.abs(y)>2.76) continue;
        slots[n]=j*W+i;
        ray[n]=k*steps;
        direction[n]=Math.round(axis*(1+y/b))+(x<0 ? perSide : 0);
        const edge=Math.abs(b-1);
        ring[n++]=.78*Math.exp(-edge*113)+.12*Math.exp(-edge*17);
      }
    }
    const ramp=new Uint8ClampedArray(1024*4);
    for(let i=0;i<1024;i++){
      const v=i/270;
      ramp[i*4]=Math.min(255,209+v*110);
      ramp[i*4+1]=Math.min(255,69+v*128);
      ramp[i*4+2]=Math.min(255,29+v*v*58);
      ramp[i*4+3]=255*(1-Math.exp(-2.9*v));
    }
    const colors=new Uint32Array(ramp.buffer);
    const hit=new Uint16Array(directions), fraction=new Float32Array(directions);
    const theta=new Float32Array(directions), beam=new Float32Array(directions);
    const inner=2.75, outer=12.7;
    const first=Math.ceil(7200/outer), final=Math.floor(7200/inner);
    const offset=new Float32Array(final+1), spin=new Float32Array(final+1);
    const heat=new Float32Array(final+1), row=new Uint32Array(final+1);
    const flow=new Float32Array(final+1), hot=new Float32Array(final+1);
    for (let q=first;q<=final;q++) {
      const r=7200/q;
      const band=Math.log(r/inner);
      offset[q]=band*224;
      row[q]=(Math.floor(band*202)&255)*512;
      spin[q]=Math.pow(3/r,1.32)*428;
      heat[q]=clamp((r-inner)*2.7)*Math.pow(clamp((outer-r)/9.65),2.2);
      hot[q]=Math.exp(-((r-4.6)**2)*1.4);
    }

    function gas(q,azimuth,brightness) {
      const u=flow[q]+azimuth, ix=Math.floor(u), f=u-ix, base=row[q];
      const grain=texture[base+(ix&511)]*(1-f)+texture[base+((ix+1)&511)]*f;
      const fine=(base*3)&130560;
      const ripple=texture[fine+((ix*2)&511)]*(1-f)+texture[fine+((ix*2+2)&511)]*f;
      const turbulence=Math.max(.12,.93+grain*.95+ripple*.3);
      const center=(ix&511)-256;
      const knot=hot[q]*4/(1+center*center*.002);
      return heat[q]*brightness*(.14+.76*turbulence*turbulence+knot);
    }

    return (seconds,charge,inclination)=>{
      const sin=Math.sin(inclination), cos=Math.cos(inclination);
      for(let k=0;k<directions;k++) {
        const dy=(k%perSide-axis)/axis;
        const dx=Math.sqrt(1-dy*dy)*(k<perSide ? 1:-1);
        const phi=Math.atan2(sin,cos*dy)/h;
        const azimuth=Math.atan2(dy,dx*sin);
        hit[k]=Math.floor(phi);
        fraction[k]=phi-hit[k];
        theta[k]=azimuth/TAU*512;
        beam[k]=1-.48*Math.cos(azimuth);
      }
      for(let q=first;q<=final;q++) flow[q]=offset[q]+4096-seconds*spin[q];
      for(let i=0;i<n;i++) {
        const d=direction[i], f=fraction[d], near=ray[i]+hit[d], far=near+steps/2;
        const a=Math.round(table[near]*(1-f)+table[near+1]*f);
        const b=Math.round(table[far]*(1-f)+table[far+1]*f);
        let v=ring[i];
        if (a>=first && a<=final) v+=gas(a,theta[d],beam[d]);
        if (b>=first && b<=final) v+=gas(b,theta[d]+256,2-beam[d])*.57;
        packed[slots[i]]=colors[Math.min(1023,Math.floor(v*(268+118*charge)))];
      }
      c.putImageData(pixels,0,0);
      return map;
    };
  }

  let renderDisk;
  function drawLens(t) {
    if (!renderDisk) renderDisk=makeLens();
    const p=progress(t), charge=p**5;
    const exposure=1-smooth((t-impact+.08)/.265);
    // The disk precesses around a stable shadow. As it tips toward the
    // viewer, the near band sweeps across the shadow and the far arc widens.
    const inclination=.235-.155*Math.cos(t*2.47+.35);
    const roll=-.37*Math.cos(t*1.94)+.13*charge;
    const seconds=t+.69*charge;
    const map=renderDisk(seconds,charge,inclination);
    ctx.save();
    ctx.translate(360-6*Math.sin(t*1.8)*(1-p),mid+4*Math.cos(t*1.8)*(1-p));
    ctx.scale(diskScale,diskScale);
    ctx.rotate(roll);
    ctx.globalAlpha=exposure;
    glow(ctx,-14,0,248,151,'#ff792342');
    glow(ctx,0,0,255,23+inclination*89,'#ffa12b5d');
    glow(ctx,0,0,109,109,'#ff933774');
    dot(ctx,0,0,54,'#010106');
    ctx.drawImage(map,-264,-152,528,304);
    ctx.globalCompositeOperation='lighter';
    const band=86*Math.sin(inclination);
    glow(ctx,-62,band,102,14,'#ffb45568');
    glow(ctx,-58,band,111,2,'#ffe3a644');
    // Bright gas clumps cross the foreground. Depth and apparent speed
    // change with the tilt and the clump's angular position.
    for (let j=0;j<11;j++) {
      const a=(j*2.38+seconds*(2.3+.16*(j%6)))%TAU;
      if (a>=Math.PI) continue;
      const rx=84+8*(j%7), x=rx*Math.cos(a), y=rx*Math.sin(inclination)*Math.sin(a);
      ctx.globalAlpha=exposure*Math.sin(a)**.65*(j%3===0 ? .99 : .54);
      glow(ctx,x,y,20,4,'#ffbd63');
      glow(ctx,x,y,9,2.1,'#fffbe8');
    }
    ctx.restore();
  }

  function infall(t) {
    const p=progress(t);
    ctx.save();
    ctx.translate(360,mid);
    ctx.globalCompositeOperation='lighter';
    // Dust follows differential rotation, with slow distant particles.
    for (let j=0;j<196;j++) {
      const q=(j*.754877666+.28*t+.43*p**4)%1;
      const a=j*2.4+Math.sin(j*133.13)*.81+.33*t+.75*q+1.65*q**4;
      const r=60*diskScale+(1-q)*268;
      const length=(.005+.013*q+.089*p**5)*(.52+.13*(j%6));
      ctx.globalAlpha=Math.sin(q*Math.PI)*(.26+j%5*.12)*smooth((impact-t)/.15);
      ctx.beginPath();
      ctx.ellipse(0,0,r,r*.795,-.15,a-length,a);
      ctx.lineWidth=.52+(j%7)*.12;
      ctx.strokeStyle=j%4===0 ? layers[j%3].ink : '#ffd6a5';
      ctx.stroke();
    }
    ctx.restore();
  }

  function wakes(t) {
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const p=progress(t), fade=smooth((p-.36)/.48)*(1-smooth((t-impact)/.31));
    if (!fade) {ctx.restore();return}
    const length=.36+.17*p;
    for (let i=0;i<3;i++) {
      const {ink,tint}=layers[i];
      const tip=fall(i,t);
      const width=2+4*p*p;
      const path=new Path2D();
      // Keep the tail on the curved path even when frames are skipped.
      const tail=fall(i,t-length);
      const color=gradient(ctx,tail.x,tail.y,tip.x,tip.y,[[0,tint+'00'],[.42,tint+'58'],[.9,tint],[1,ink]]);
      for(let k=0;k<=50;k++) {
        const past=t-length*(1-k/50);
        if (past<0 || past>impact) continue;
        const sample=fall(i,past);
        path.lineTo(sample.x,sample.y);
      }
      ctx.globalAlpha=fade;
      for(const [size,alpha] of [[7,.055],[3,.16],[1,.57],[.25,.98]]) {
        ctx.globalAlpha=alpha*fade;
        line(ctx,color,width*size,path);
      }
      for(let n=0;n<50;n++) {
        const q=(n*.618034+t*.7)%1;
        const past=t-length*q;
        if (past<0 || past>=impact) continue;
        const sample=fall(i,past);
        const d=(4+q*19)*Math.sin(n*32.1+i);
        const x=sample.x+d*Math.cos(sample.a);
        const y=sample.y+d*Math.sin(sample.a);
        ctx.globalAlpha=(1-q)*.86*fade;
        dot(ctx,x,y,.55+(n%5)*.22,n%3?tint:ink);
      }
      const energy=smooth((p-.80)/.17)*fade;
      if (energy>0) {
        ctx.globalAlpha=energy;
        glow(ctx,tip.x,tip.y,43,43,tint+'da');
        glow(ctx,tip.x,tip.y,17,17,ink);
        dot(ctx,tip.x,tip.y,3.6,ink);
      }
    }
    ctx.restore();
  }

  function place(el, x, y, opacity) {
    el.style.left = (x/720*100) + '%';
    el.style.top = (y/560*100) + '%';
    el.style.opacity = opacity;
  }
  function controls(poses, opacity) {
    poses.forEach(({x, y, scale, pitch}, i) => {
      const h = scale*(144*pitch + 6);
      const trigger = triggers[i];
      const disabled = opacity < .08 || scale <= .34;
      if (trigger.disabled !== disabled) trigger.disabled = disabled;
      place(trigger, x, y, opacity);
      trigger.style.width = (300*scale*faceWidth(layers[i])/720*100)+'%';
      trigger.style.height = (2*h/560*100)+'%';
    });
  }
  // A lit crescent on the same dark silhouette as the opening eclipse.
  const eclipse=texture(180,c=>{
    const face=c.createRadialGradient(-20,-22,5,0,0,70);
    for(const [v,col] of [[0,'#080e19'],[.68,'#080f1d'],[.94,'#121c2d'],[.99,'#2a3549'],[1,'#38455e']])face.addColorStop(v,col);
    dot(c,0,0,70,face);
    const limb=gradient(c,-60,-34,57,40,[[0,'#eef7ff'],[.2,'#8cb1d899'],[.5,'#64768f12'],[.86,'#f7a96655'],[1,'#ffd49f']]);
    const ring=new Path2D();
    ring.arc(0,0,70,0,TAU);
    line(c,limb,1.5,ring);
  });
  // Streams follow the actual centers of the floating chips. Fine, twisted
  // filaments run at different speeds along a common orbit.
  function stream(center,theta,layer,seconds) {
    const {ink,tint}=layer;
    const {x,y}=center;
    const px=x-360-radiusX*Math.cos(theta),py=y-mid-radiusY*Math.sin(theta);
    const path=new Path2D();
    const samples=[];
    for(let j=0;j<=60;j++){
      const q=j/60, a=theta-q*2.16;
      const cosine=Math.cos(a), sine=Math.sin(a);
      const wave=Math.sin(q*6+seconds*.82+theta);
      const r=1+.055*wave*q;
      const sx=radiusX*r*cosine+px*(1-q)**3, sy=radiusY*r*sine+py*(1-q)**3;
      samples.push({x:sx,y:sy,cosine,sine});
      path.lineTo(sx,sy);
    }
    const tail=samples[60], head=samples[0];
    const beam=gradient(ctx,tail.x,tail.y,head.x,head.y,[[0,tint+'00'],[.22,tint+'66'],[.68,tint],[1,ink]]);
    const alpha=ctx.globalAlpha;
    for (const [lineWidth,strength] of [[10,.055],[3,.12],[1.35,.78]]){
      ctx.globalAlpha=alpha*strength;
      line(ctx,beam,lineWidth,path);
    }
    for(let k=0;k<3;k++){
      const wisp=new Path2D();
      samples.forEach(({x,y,cosine,sine},j)=>{
        const d=(5+k*2)*Math.sin(j*.09+seconds*(.66+k*.08)+k*1.88);
        wisp.lineTo(x+d*cosine,y+d*sine);
      });
      ctx.globalAlpha=alpha*(.11+.055*(k%3));
      line(ctx,beam,k%3===0?1.15:.64,wisp);
    }
    for(let j=0;j<38;j++){
      const q=(j*.618034+seconds*(.11+(j%13)*.013))%1;
      const segment=(1-q)*59, index=Math.floor(segment), f=segment-index;
      const s=samples[index], b=samples[index+1];
      const scatter=Math.sin(j*12.31+theta)*Math.cos(j*.328)*(j%3===0?39:17);
      const x=s.x+(b.x-s.x)*f+s.cosine*scatter;
      const y=s.y+(b.y-s.y)*f+s.sine*scatter;
      ctx.globalAlpha=alpha*Math.sin(Math.PI*q)*(.29+.68*(j%4)/3);
      dot(ctx,x,y,j%19===0?1.4:.4+j%6*.12,j%3===0?ink:tint);
      if (j%19===0) glow(ctx,x,y,9,9,tint+'99');
    }
    ctx.globalAlpha=alpha;
  }
  function field(poses,time,drift) {
    const reveal=easeOut((time-impact-.12)/.39);
    const dx=pull.x*8*drift,dy=pull.y*7*drift;
    place(mark,360+dx,mid+dy,reveal);
    mark.style.transform='translate(-50%,-50%) scale('+(.3+.7*reveal)+')';
    if (!reveal) return;
    ctx.save();
    ctx.translate(360,mid);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=smooth(drift)*.79;
    for(let i=0;i<3;i++) stream(poses[i],poses[i].a,layers[i],time);
    ctx.translate(dx,dy);
    ctx.scale(reveal,reveal);
    ctx.globalAlpha=reveal;
    const slant=.38*Math.sin(time*.48);
    ctx.rotate(slant);
    glow(ctx,-50,-46,89,80,'#89c9fa43');
    glow(ctx,44,49,83,74,'#ffb88038');
    ctx.globalCompositeOperation='source-over';
    ctx.drawImage(eclipse,-90,-90,180,180);
    ctx.restore();
  }
  // The event horizon opens into a luminous shock front instead of shrinking.
  function burst(t) {
    if (t<-.12 || t>1.42) return;
    ctx.save();
    ctx.translate(360,mid);
    ctx.globalCompositeOperation='lighter';
    const energy=.78*smooth((t+.12)/.14)*(1-easeOut(t/.57));
    ctx.globalAlpha=energy;
    glow(ctx,0,0,310,13,'#fff2d4');
    glow(ctx,0,0,229,112,'#ffc06f');
    glow(ctx,0,0,92,90,'#fff4e3');
    if (t>0) {
      const progress=easeOut(t/1.06);
      const r=54+progress*260;
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(.64,'#ff9c4300');
      g.addColorStop(.945,'#ffc98932');
      g.addColorStop(.986,'#ffefbd99');
      g.addColorStop(1,'#ffcf8a00');
      ctx.save();
      ctx.scale(1,1-.26*progress);
      ctx.globalAlpha=(1-progress)**1.18;
      ctx.fillStyle=g;
      ctx.fillRect(-r,-r,2*r,2*r);
      ctx.restore();
      for (let i=0;i<116;i++) {
        const z=clamp(t/(.61+(i%13)*.065));
        if (z===1) continue;
        const a=i*2.4+.63*easeOut(z);
        const d=47+(109+154*Math.sin(i*31)**2)*(1-(1-z)**2);
        const head=a+.05*(1-z);
        const h=d+21*(1-z);
        ctx.globalAlpha=(1-z)**1.5;
        ctx.beginPath();
        ctx.moveTo(d*Math.cos(a),d*Math.sin(a)*.8);
        ctx.lineTo(h*Math.cos(head),h*Math.sin(head)*.8);
        ctx.strokeStyle=i%2 ? '#ffe1ab' : layers[i%3].tint;
        ctx.lineWidth=.7+i%4*.32;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function paint(time, dt) {
    ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 560, 0, 0);
    ctx.clearRect(0, 0, 720, 560);
    const age=time-impact;
    const drift=easeOut((age-.13)/1.39);
    // Ambient movement translates the complete group, including hit targets.
    const free=reduced.matches ? 0 : .45*drift*(1-.55*Math.max(...layers.map(l=>l.lift)));
    const xfree=free*(2.28*Math.sin(age*.57)+.53*Math.sin(age*1.11));
    const yfree=free*(2.64*Math.sin(age*.83)+.54*Math.cos(age*1.37));
    stage.style.translate=xfree.toFixed(3)+'% '+yfree.toFixed(3)+'%';
    updateOrbit(dt, drift);
    const poses = layers.map((_, i) => pose(i, time, drift));
    if (age<0) infall(time);
    if (age<.2) drawLens(time);
    else renderDisk=null;
    if (age<.31) wakes(time);
    field(poses, time, drift);
    const names=1-smooth((progress(time)-.70)/.12);
    const labels=Math.max(names,smooth((drift-.77)/.22));
    controls(poses, labels);
    const flash = age<0 ? smooth((age+.42)/.34) : 1-smooth((age-.12)/.32);
    for (let i = 2; i >= 0; i--) {
      if (poses[i].scale > .015) plate(ctx, layers[i], poses[i], flash, labels);
    }
    burst(time - impact);
  }

  // Cap idle drift at 30 fps. Only animate while the illustration is visible.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = document.querySelector('dialog');
  let visible = !('IntersectionObserver' in window);
  let frame, last;
  let time = reduced.matches ? settled+.4 : 0;
  function tick(now) {
    const dt = last === undefined ? 0 : (now-last)/1000;
    if (last === undefined || time < settled+.38 || pointer.active || dt >= .032) {
      last = now;
      // Reach the clickable orbit sooner without speeding up idle motion.
      time += time < settled ? dt*1.5 : dt;
      paint(time, dt);
    }
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = undefined;
    if (!visible || document.hidden) {
      pointer.active = false;
      return;
    }
    tick(performance.now());
  }
  // The same artwork also appears in the skill detail dialog.
  triggers.forEach((trigger, i) => {
    panel.querySelector('#highlights').addEventListener('skillchange', event => {
      if (event.detail!==trigger.dataset.skill) return;
      const art = panel.querySelector('canvas').getContext('2d');
      art.clearRect(0,0,480,280);
      plate(art, layers[i], {x:240,y:135,scale:1,angle:.73,pitch:.61,lift:0}, 0, 0);
    });
  });
  document.addEventListener('keydown', ({key}) => {
    if (key === 'Tab' || key === 'Escape') stage.classList.add('keyboard');
  });
  function usePointer() {
    if (stage.classList.contains('keyboard')) {
      stage.classList.remove('keyboard');
    }
  }
  document.addEventListener('pointerdown', usePointer, true);
  stage.addEventListener('focusin', () => {
    if (stage.classList.contains('keyboard') && time < settled) {
      time = settled+.4;
      paint(time, 0);
    }
    update();
  });
  stage.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = 720*(event.clientX - bounds.left)/bounds.width - 360;
    pointer.y = 560*(event.clientY - bounds.top)/bounds.height - mid;
    pointer.active = true;
    usePointer();
  });
  stage.addEventListener('pointerleave', () => { pointer.active = false; });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      time = settled+.4;
      phase = -.16;
      pointer.active = false;
      pull.x = pull.y = 0;
      for (const layer of layers) layer.lift = layer.dx = layer.dy = 0;
    }
    update();
  });
  document.addEventListener('visibilitychange', update);
  // Size the backing store for the rendered area. Keep supersampling for fine traces.
  if ('ResizeObserver' in window) {
    new ResizeObserver(([entry])=>{
      const width = entry.contentRect.width;
      if (!width) return;
      const unit = Math.min(160, Math.ceil(width*Math.max(2,window.devicePixelRatio)/9));
      if (canvas.width === 9*unit) return;
      renderDisk=null;
      canvas.width = 9*unit;
      canvas.height = 7*unit;
      if (visible) paint(time,0);
    }).observe(stage);
  }
  stage.closest('#home').classList.add('animated');
  stage.hidden = false;
  if (visible) update();
  else {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      update();
    }, {threshold: .25}).observe(stage);
  }
})();
