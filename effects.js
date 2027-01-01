(() => {
  'use strict';
  const canvas = document.querySelector('.celebration');
  const button = document.querySelector('.effects-toggle');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx || !button) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !motion.matches, w = 0, h = 0, frame = 0, last = 0, nextBurst = 0;
  let flakes = [], stars = [], sparks = [], side = 0;
  const rand = (min, max) => min + Math.random() * (max - min);
  function resize() {
    const r = canvas.getBoundingClientRect();
    w = r.width; h = r.height;
    if (!w || !h) return;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * density); canvas.height = Math.round(h * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const count = w < 600 ? 27 : 48;
    flakes = Array.from({length: count}, () => ({x:rand(0,w),y:rand(0,h),r:rand(.65,2.1),v:rand(12,31),a:rand(.12,.48),phase:rand(0,Math.PI*2)}));
    stars = Array.from({length: w < 600 ? 8 : 14}, (_,i) => ({x: (i%2 ? rand(.80,.96) : rand(.04,.20))*w,y:rand(.06,.57)*h,r:rand(1.2,3),phase:rand(0,Math.PI*2),rate:rand(.8,1.9)}));
    sparks = [];
  }
  function burst() {
    const x = (w < 600 ? (side++%2 ? .82 : .18) : (side++%2 ? .87 : .13))*w;
    const y = rand(.12,.24)*h;
    const n = w < 600 ? 24 : 36;
    for (let i=0; i<n; i++) {
      const angle = i/n*Math.PI*2 + rand(-.13,.13), speed = rand(18,w<600?45:75);
      sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:rand(.7,1.4),r:rand(.7,1.5)});
    }
  }
  function animate(now) {
    if (!enabled || document.hidden) { frame=0; return; }
    const dt = last ? Math.min((now-last)/1000,.05) : 0;
    last = now;
    ctx.clearRect(0,0,w,h);
    const t = now/1000;
    flakes.forEach(f => {
      f.y+=f.v*dt; f.x+=Math.sin(t*.6+f.phase)*11*dt;
      if (f.y>h+4) {f.y=-4;f.x=rand(0,w);}
      if(f.x<-4)f.x=w+4; if(f.x>w+4)f.x=-4;
      ctx.fillStyle='rgba(255,247,231,'+f.a+')'; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    });
    stars.forEach(s => {
      const brightness = .1+.6*Math.pow((1+Math.sin(t*s.rate+s.phase))*.5,2);
      ctx.strokeStyle='rgba(255,216,143,'+brightness+')'; ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(s.x-s.r,s.y);ctx.lineTo(s.x+s.r,s.y);ctx.moveTo(s.x,s.y-s.r);ctx.lineTo(s.x,s.y+s.r);ctx.stroke();
    });
    if (now>=nextBurst) {burst();nextBurst=now+rand(6500,9500);}
    sparks=sparks.filter(s => s.age<s.life);
    sparks.forEach(s => {
      s.age+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=18*dt;
      const a=Math.max(0,(1-s.age/s.life)*.65);
      ctx.fillStyle='rgba(248,194,105,'+a+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    });
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    button.setAttribute('aria-pressed', String(enabled));
    if (frame) cancelAnimationFrame(frame);
    frame=0;last=0;
    if (!enabled || document.hidden) {ctx.clearRect(0,0,w,h);return;}
    nextBurst=performance.now()+1800;
    frame=requestAnimationFrame(animate);
  }
  button.hidden=false;
  button.addEventListener('click',()=>{enabled=!enabled;sync();});
  document.addEventListener('visibilitychange',sync);
  if (motion.addEventListener) motion.addEventListener('change', e=>{enabled=!e.matches;sync();});
  window.addEventListener('resize',resize);
  if (typeof ResizeObserver!=='undefined') new ResizeObserver(resize).observe(canvas);
  resize();sync();
})();
