// The three glass planes use a shared orthographic projection. Bake the
// intricate traces and the luminous symbols once, then move them as textures.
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
    { tint: '#62d9ff', base: '#145883', ink: '#e2faff', symbol: 'cloud' },
    { tint: '#b490ff', base: '#50328b', ink: '#f6ecff', symbol: 'ai' },
    { tint: '#ffb767', base: '#844324', ink: '#fff3d4', symbol: 'shield' }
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
  function square(inset = 0) {
    const edge = 144 - inset;
    const path = new Path2D();
    path.roundRect(-edge, -edge, edge * 2, edge * 2, Math.max(4, 25 - inset));
    return path;
  }
  const outline = square();
  function glass(c, {tint, base, ink}) {
    c.clip(outline);
    c.fillStyle = gradient(c, -140, -100, 130, 120, [
      [0, base + 'b8'], [.38, '#101732eb'], [.72, base + 'ad'], [1, tint + '88']
    ]);
    c.fill(outline);
    glow(c, 8, 0, 105, 105, tint + '60');
    glow(c, -115, 120, 140, 70, tint + '55');
    for (let i = -12; i <= 12; i++) {
      for (let j = -12; j <= 12; j++) dot(c, i*10, j*10, .84, ink + '3a');
    }
    line(c, ink + '62', .9, square(6));
    line(c, tint + '74', 1, square(13));
    for (const radius of [72, 79]) {
      const ring = new Path2D();
      ring.arc(0, 0, radius, 0, TAU);
      line(c, tint + '6e', 1.1, ring);
    }

    const traces = new Path2D('M42 -68 L65 -91 H92 L112 -111 M48 -64 L70 -86 H98 L116 -104 M60 -53 L84 -77 H109 M67 -45 L87 -65 H103 L119 -49 V-30 M74 -32 L94 -52 H103 M78 -18 H97 L107 -28 V-36 M80 -9 H108 L116 -17 M80 0 H123 M79 10 H94 L102 18 H118 M76 24 H91 L110 43 V64 M73 32 H86 L100 46 V53 M69 41 L88 60 V75 M63 51 L78 66 V85');
    for (let i = 0; i < 4; i++) {
      c.rotate(TAU/4);
      line(c, tint + 'a8', 1.3, traces);
      for (const [x, y] of [[109,-77],[119,-30],[103,-52],[107,-36],[123,0],[118,18],[100,53]]) {
        dot(c, x, y, 2.2, ink + 'c9');
      }
      glow(c, 116, -114, 21, 21, tint + 'bf');
      dot(c, 116, -114, 3, ink);
      line(c, ink + 'd4', 2.1, new Path2D('M-50 -138 H3 M9 -138 H15 M21 -138 H27'));
    }
    c.fillStyle = gradient(c, -138, 0, 140, 56, [
      [0, ink + '20'], [.21, ink + '00'], [.6, ink + '00'], [.61, ink + '11'], [1, ink + '00']
    ]);
    c.fill(outline);
  }
  function emblem(c, {tint, ink, symbol}) {
    // Raised, beveled marks with their own pool of light on the glass.
    glow(c, 0, 9, 88, 46, tint + 'bb');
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
    c.shadowColor = tint;
    c.shadowBlur = 20;
    c.fillStyle = '#09142cc9';
    c.fill(mark);
    const width = symbol === 'ai' ? 4.5 : 6.5;
    line(c, tint, width + 2, mark);
    c.shadowBlur = 0;
    c.translate(0, -3);
    line(c, ink, width, mark);
    if (symbol === 'ai') {
      c.fillStyle = ink;
      c.font = 'bold 36px Arial,sans-serif';
      c.textAlign = 'center';
      c.fillText('AI', 0, 13);
    }
  }

  const mark = stage.querySelector('.orbit-mark');
  const triggers = stage.querySelectorAll('.layer-trigger');
  for (const layer of layers) {
    layer.face = texture(300, c => glass(c, layer));
    layer.icon = texture(180, c => emblem(c, layer));
    layer.lift = layer.dx = layer.dy = 0;
  }
  function plate(ctx, layer, {x, y, angle, pitch, scale, lift}, flash, sweep) {
    const {tint, ink, base, face, icon} = layer;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const half = (Math.sin(angle) + Math.cos(angle)) * 119 + 25;
    glow(ctx, 0, 9, 238, 113, tint + '3b');
    glow(ctx, 0, 20, half, 91, '#060910b5');
    const edge = gradient(ctx, -half, 0, half, 0, [
      [0, ink], [.025, tint], [.09, base], [.3, tint + 'aa'], [.47, base],
      [.52, tint], [.54, ink], [.56, tint], [.82, base], [.97, tint], [1, ink]
    ]);
    const surface = new Path2D();
    const cos = Math.cos(angle), sin = Math.sin(angle);
    surface.addPath(outline, {a:cos, b:sin*pitch, c:-sin, d:cos*pitch});
    ctx.save();
    ctx.translate(0, 12);
    ctx.fillStyle = '#0a1121b0';
    ctx.fill(surface);
    line(ctx, tint, 2, surface);
    for (let i = 0; i < 6; i++) {
      ctx.translate(0, -2);
      line(ctx, edge, 2.5, surface);
    }
    ctx.restore();
    ctx.save();
    ctx.scale(1, pitch);
    ctx.rotate(angle);
    ctx.drawImage(face, -150, -150, 300, 300);
    ctx.restore();
    line(ctx, ink, 1.6, surface);

    ctx.save();
    ctx.clip(surface);
    if (sweep > 0 && sweep < 1) {
      const sx = 700 * sweep - 350;
      ctx.fillStyle = gradient(ctx, sx-60, -30, sx+50, 30, [[0, ink+'00'], [.5, ink+'65'], [1, ink+'00']]);
      ctx.fillRect(-210, -140, 420, 280);
    }
    ctx.restore();
    for (const side of [-1,1]) {
      const x = side * half;
      const y = side * 119 * (sin - cos) * pitch + 5;
      glow(ctx, x, y, 23, 16, tint + '6b');
      glow(ctx, x, y, 30, 2.2, ink + 'da');
    }
    ctx.translate(0, -1);
    const magnify = 1 + (1-scale)*.72 + lift*.06;
    ctx.scale(.97*magnify, (.51 + pitch * .65)*magnify);
    ctx.drawImage(icon, -90, -90, 180, 180);
    if (flash) {
      ctx.globalAlpha = flash;
      glow(ctx, 0, 0, 220, 140, ink);
    }
    ctx.restore();
  }

  const clamp = x => Math.max(0, Math.min(1, x));
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const impact = 1.75;
  const radiusX = 201, radiusY = 165;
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
    phase += dt * drift * (TAU/43) * (1 - .85*nearest);
  }
  function pose(i, time, drift) {
    const a = phase - Math.PI/2 - i*TAU/3;
    if (time < impact) {
      // Accelerate along a single inward trajectory, shrinking into the core.
      const p = clamp(time/impact);
      const r = 1 - .09*p - .91*p*p*p;
      return {
        x: 360 + [0,-204,204][i]*r,
        y: mid + [-184,116,116][i]*r,
        angle: .74 + (i === 1 ? -1 : 1)*(.08 + .34*(1-r)),
        pitch: .48 - .13*(1-r),
        scale: .64*Math.pow(r,.78), lift: 0, a
      };
    }
    const depth = Math.sin(a);
    const wave = Math.sin(time*1.24 + i*TAU/3);
    const {dx, dy, lift} = layers[i];
    return {
      x: 360 + drift*(radiusX*Math.cos(a) + pull.x*(17 + depth*6) + dx*.28),
      y: mid + drift*(radiusY*depth + wave*5 + pull.y*(14 - depth*6) + dy*.30 - lift*6),
      angle: .73 + .07*Math.sin(a*2) + .11*pull.x + dx*.0025,
      pitch: .485 + wave*.023 + pull.y*.054 + dy*.001,
      scale: drift*(.565 + .055*depth + lift*.035),
      lift: lift*drift, a
    };
  }

  function blackHole(time, poses) {
    const p = clamp(time/impact);
    const fall = p*p*p;
    // Trailing light points back to where each plate was a moment earlier.
    poses.forEach(({x,y}, i) => {
      const start = pose(i, Math.max(0,time-.19), 0);
      const trail = gradient(ctx, start.x,start.y,x,y,[[0,layers[i].tint+'00'],[1,layers[i].ink]]);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(x,y);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2 + 3*fall;
      ctx.stroke();
    });
    ctx.save();
    ctx.translate(360, mid);
    ctx.rotate(-.18);
    const size = 1 + .12*p - .9*Math.pow(p,9);
    ctx.scale(size,size);
    glow(ctx, 0, 0, 178, 105, '#ff954563');
    glow(ctx, 0, 0, 210, 24, '#ffad6999');
    const ring = (rx, ry, start, end, color, width) => {
      const path = new Path2D();
      path.ellipse(0, 0, rx, ry, 0, start, end);
      line(ctx, color, width, path);
    };
    for (let j=0; j<90; j++) {
      const q = (j*Math.SQRT2 + p*.7 + fall*.38) % 1;
      const theta = j*2.4 + .5*q*q;
      const r = 54 + (1-q)*209;
      const c = Math.cos(theta), s = Math.sin(theta)*.72;
      const length = (3+fall*24)*q*q;
      ctx.globalAlpha = Math.sin(q*Math.PI)*.65;
      ctx.beginPath();
      ctx.moveTo(c*r,s*r);
      ctx.lineTo(c*(r+length),s*(r+length));
      ctx.strokeStyle = layers[j%3].ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Far side of the accretion disk, dark horizon, then the near side.
    ring(133,14,Math.PI,TAU,'#ed9d52db',1.2);
    ctx.shadowColor = '#ff9234';
    ctx.shadowBlur = 16;
    const lens = new Path2D('M-159 0 Q-92 -1 -52 -19 C-32 -68 29 -68 52 -19 Q85 -2 159 0');
    const band = color => gradient(ctx,-159,0,159,0,[
      [0,'#ffac5c00'],[.27,color],[.73,color],[1,'#ffac5c00']
    ]);
    line(ctx, band('#ffab6480'), 12, lens);
    line(ctx, band('#ffdc97'), 2.4, lens);
    line(ctx, '#ffeabb83', 1, new Path2D('M-120 2 Q-76 -5 -51 -25 C-27 -72 28 -72 51 -25 Q78 -4 120 2'));
    glow(ctx,0,0,78,78,'#ffbd6c');
    ring(47,47,0,TAU,'#ff9d52b3',8);
    ctx.shadowBlur = 0;
    dot(ctx,0,0,46,'#020208');
    ring(46,46,0,TAU,'#fff2bc',1.75);
    ring(49,49,.22,Math.PI-.55,'#ffce8edb',1);
    ring(116,12,0,Math.PI,'#ffb7729c',10);
    ring(139,13,0,Math.PI,'#ffdc96',2.6);
    for (let j=0;j<45;j++) {
      const r = 67 + j*2.2;
      const start = (j*2.4 + (time+fall)*215/r) % TAU;
      if (start > Math.PI) continue;
      ring(r, r*.112, start, Math.min(Math.PI,start+1.05),
        j%3===0 ? '#ffecb4b0' : '#ff985676', 1.3);
    }
    glow(ctx, -62, 10, 83, 10, '#fff3bd');
    glow(ctx, -46, 0, 120, 3, '#fff3bd');
    glow(ctx, 66, 10, 78, 6, '#ffb158d1');
    ctx.restore();
  }
  function place(el, x, y, opacity) {
    el.style.left = (x/720*100) + '%';
    el.style.top = (y/560*100) + '%';
    el.style.opacity = opacity;
  }
  // A feathered cutout keeps the orbit from crossing the moving lettering.
  const fade = texture(120, c => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60);
    g.addColorStop(0, '#000');
    g.addColorStop(.65, '#000');
    g.addColorStop(1, '#0000');
    c.fillStyle = g;
    c.fillRect(-60, -60, 120, 120);
  });
  function controls(poses, opacity) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = opacity;
    poses.forEach(({x, y, scale, pitch}, i) => {
      const h = scale*(194*pitch + 12);
      const trigger = triggers[i];
      const disabled = scale <= .34;
      if (trigger.disabled !== disabled) trigger.disabled = disabled;
      place(trigger, x, y, opacity);
      trigger.style.width = (388*scale/720*100)+'%';
      trigger.style.height = (2*h/560*100)+'%';
      if (opacity > 0) {
        const r = [86, 48, 156][i];
        ctx.drawImage(fade, x-r, y+h-8, 2*r, 52);
      }
    });
    ctx.restore();
  }
  function field(poses, time, drift) {
    const cx = 360 + pull.x*10*drift, cy = mid + pull.y*9*drift;
    const reveal = easeOut((time-impact)/.46);
    place(mark, cx, cy, reveal);
    mark.style.transform = 'translate(-50%,-50%) scale('+(.3 + .7*reveal)+')';
    if (!reveal) return;
    ctx.save();
    ctx.translate(cx, cy);
    function arc(rx, ry, start, end, color, width) {
      const path = new Path2D();
      path.ellipse(0, 0, rx, ry, 0, start, end);
      line(ctx, color, width, path);
    }
    ctx.globalAlpha = drift;
    arc(radiusX, radiusY, 0, TAU, '#edcf9d5c', 1.25);
    arc(radiusX+13, radiusY+11, 0, TAU, '#efdbbc24', 1);
    poses.forEach(({a}, i) => {
      const {tint, ink} = layers[i];
      arc(radiusX, radiusY, a-1.08, a, tint+'ab', 1.8);
      const x = radiusX*Math.cos(a-1.08), y = radiusY*Math.sin(a-1.08);
      glow(ctx, x, y, 14, 14, tint+'98');
      dot(ctx, x, y, 2.4, ink);
    });

    ctx.globalAlpha = reveal;
    const pulse = 2*Math.sin(time*1.4);
    glow(ctx, 0, 0, 132+pulse, 132+pulse, '#fdc16a38');
    arc(67+pulse, 67+pulse, 0, TAU, '#ffd39975', 1);
    arc(74+pulse, 74+pulse, 0, TAU, '#ffd39933', 1);
    for (let j = 0; j < 3; j++) {
      const a = phase*2 + j*TAU/3;
      arc(67+pulse, 67+pulse, a-.48, a, '#ffdfa2b3', 1.6);
      const x = Math.cos(a)*(67+pulse), y = Math.sin(a)*(67+pulse);
      glow(ctx, x, y, 11, 11, '#ffbd66c0');
      dot(ctx, x, y, 1.9, '#fff2c7');
    }
    ctx.restore();
  }
  // One outward pulse, with separate spark velocities and a small gravity term.
  function burst(t) {
    if (t < 0 || t >= 1.5) return;
    ctx.save();
    ctx.translate(360, mid);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 - easeOut(t/.68);
    glow(ctx, 0, 0, 360, 16, '#ffe7c2');
    glow(ctx, 0, 0, 165, 130, '#fff3de');
    for (let i = 0; i < 3; i++) {
      const age = clamp((t - i*.055)/.95);
      if (age === 0) continue;
      ctx.globalAlpha = Math.pow(1-age, 2);
      const r = 35 + easeOut(age)*305;
      const ripple = new Path2D();
      ripple.ellipse(0, 0, r, r*(.48+.08*i), 0, 0, TAU);
      line(ctx, layers[i].tint, 3*(1-age), ripple);
    }
    for (let i = 0; i < 108; i++) {
      const angle = i*2.4;
      const age = clamp(t/(.7 + (i%13)*.065));
      const r = (150 + 145*Math.pow(Math.sin(i*31), 2)) * (1-Math.pow(1-age, 2));
      const x = r*Math.cos(angle);
      const y = r*Math.sin(angle)*.82 + age*age*60;
      ctx.globalAlpha = 1 - age;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle)*18*(1-age), y + Math.sin(angle)*14*(1-age));
      ctx.strokeStyle = layers[i%3].tint;
      ctx.lineWidth = 1 + i%4*.46;
      ctx.stroke();
    }
    ctx.restore();
  }
  function paint(time, dt) {
    ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 560, 0, 0);
    ctx.clearRect(0, 0, 720, 560);
    const drift = easeOut((time - impact - .2)/1.35);
    updateOrbit(dt, drift);
    const poses = layers.map((_, i) => pose(i, time, drift));
    if (time < impact) blackHole(time, poses);
    field(poses, time, drift);
    controls(poses, clamp((drift-.8)*5));
    const flash = clamp(1 - Math.abs(time - impact) / .14);
    for (let i = 2; i >= 0; i--) {
      if (poses[i].scale > .015) plate(ctx, layers[i], poses[i], flash, (time - 2.05 - i*.21)/.99);
    }
    burst(time - impact);
  }

  // Cap idle drift at 30 fps. Only animate while the illustration is visible.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = document.querySelector('dialog');
  let visible = !('IntersectionObserver' in window);
  const motion = stage.querySelector('#motion');
  let paused = false;
  motion.addEventListener('click',()=>{
    paused = !paused;
    motion.title = paused ? 'Resume orbit' : 'Pause orbit';
    motion.setAttribute('aria-label',motion.title);
    motion.querySelector('path').setAttribute('d',paused?'M9 6l9 6-9 6Z':'M9 7v10m6-10v10');
    update();
  });
  let pressed = false;
  let frame, last;
  let time = reduced.matches ? 4 : 0;
  function tick(now) {
    const dt = last === undefined ? 0 : (now-last)/1000;
    if (last === undefined || time < 4 || pointer.active || dt >= .032) {
      last = now;
      time += dt;
      const hideMotion = reduced.matches || time < 3.3;
      if (motion.hidden !== hideMotion) motion.hidden = hideMotion;
      paint(time, dt);
    }
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = undefined;
    if (!visible || document.hidden || panel.open) {
      pointer.active = pressed = false;
      return;
    }
    if (pressed || paused || stage.querySelector('.keyboard .layer-trigger:focus')) return;
    tick(performance.now());
  }
  // Hold the target under a finger or keyboard focus. Keep the scene in
  // place behind the dialog so closing it returns to the same layer.
  triggers.forEach((trigger, i) => {
    panel.querySelector('#highlights').addEventListener('skillchange', event => {
      if (event.detail!==trigger.dataset.skill) return;
      const art = panel.querySelector('canvas').getContext('2d');
      art.clearRect(0,0,480,280);
      plate(art, layers[i], {x:240,y:135,scale:1,angle:.73,pitch:.49,lift:0}, 0, 0);
    });
    trigger.addEventListener('pointerdown', () => {
      pressed = true;
      update();
    });
  });
  function release() {
    if (pressed) {
      pressed = false;
      update();
    }
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // A browser may restore :focus-visible even when the close button was
  // clicked. Track the actual input so only keyboard navigation holds a plate.
  document.addEventListener('keydown', ({key}) => {
    if (key === 'Tab' || key === 'Escape') stage.classList.add('keyboard');
  });
  function usePointer() {
    if (stage.classList.contains('keyboard')) {
      stage.classList.remove('keyboard');
      update();
    }
  }
  document.addEventListener('pointerdown', usePointer, true);
  stage.addEventListener('focusin', () => {
    if (stage.classList.contains('keyboard') && time < 3.3) {
      time = 4;
      paint(time, 0);
    }
    update();
  });
  stage.addEventListener('focusout', () => queueMicrotask(update));
  new MutationObserver(update).observe(panel,{attributes:true,attributeFilter:['open']});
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
      if (paused) motion.click();
      time = 4;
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
      canvas.width = 9*unit;
      canvas.height = 7*unit;
      paint(time,0);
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
