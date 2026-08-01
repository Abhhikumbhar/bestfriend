/* =========================================================
   PAYLEE • 4 Years of Friendship — core engine
   Shared across every page: background, cursor, nav, music,
   reveal-on-scroll, and small effect helpers (confetti/fireworks).
========================================================= */

(function(){
  "use strict";

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Aurora background ---------------- */
  function initAurora(){
    const canvas = document.getElementById('aurora-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w,h,t=0;
    function resize(){ w=canvas.width=window.innerWidth; h=canvas.height=window.innerHeight; }
    resize(); window.addEventListener('resize', resize);

    const bands = [
      { hue:[147,51,234], speed:0.15, amp:120, base:0.28 },
      { hue:[236,72,153], speed:0.11, amp:150, base:0.42 },
      { hue:[56,189,248], speed:0.09, amp:100, base:0.62 },
    ];

    function frame(){
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation = 'lighter';
      bands.forEach((b,i)=>{
        const grad = ctx.createLinearGradient(0,0,w,h);
        grad.addColorStop(0, `rgba(${b.hue[0]},${b.hue[1]},${b.hue[2]},0.16)`);
        grad.addColorStop(1, `rgba(${b.hue[0]},${b.hue[1]},${b.hue[2]},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        const yBase = h*b.base;
        ctx.moveTo(0,yBase);
        for(let x=0;x<=w;x+=20){
          const y = yBase + Math.sin(x*0.004 + t*b.speed + i)*b.amp*0.4
                    + Math.sin(x*0.0012 - t*b.speed*0.6)*b.amp;
          ctx.lineTo(x,y);
        }
        ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath();
        ctx.fill();
      });
      t += 1;
      if(!reduceMotion) requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------------- Particle field ---------------- */
  function initParticles(){
    const canvas = document.getElementById('particle-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w,h;
    function resize(){ w=canvas.width=window.innerWidth; h=canvas.height=window.innerHeight; }
    resize(); window.addEventListener('resize', resize);

    const COUNT = window.innerWidth < 700 ? 45 : 90;
    const particles = Array.from({length:COUNT}, ()=>({
      x:Math.random()*w, y:Math.random()*h,
      r:Math.random()*1.6+0.4,
      vy:Math.random()*0.15+0.03,
      tw:Math.random()*Math.PI*2,
      c: Math.random()<0.5 ? '236,72,153' : (Math.random()<0.5 ? '147,51,234' : '56,189,248')
    }));

    const mouse = {x:w/2,y:h/2,active:false};
    window.addEventListener('mousemove', e=>{ mouse.x=e.clientX; mouse.y=e.clientY; mouse.active=true; });

    function frame(){
      ctx.clearRect(0,0,w,h);
      particles.forEach(p=>{
        p.tw += 0.02;
        const alpha = 0.35 + Math.sin(p.tw)*0.25;
        let px = p.x, py = p.y;
        if(mouse.active){
          const dx = p.x-mouse.x, dy = p.y-mouse.y;
          const dist = Math.sqrt(dx*dx+dy*dy);
          if(dist < 140){
            const force = (140-dist)/140;
            px += (dx/dist)*force*18;
            py += (dy/dist)*force*18;
          }
        }
        ctx.beginPath();
        ctx.arc(px,py,p.r,0,Math.PI*2);
        ctx.fillStyle = `rgba(${p.c},${Math.max(0,alpha)})`;
        ctx.shadowBlur = 6; ctx.shadowColor = `rgba(${p.c},0.8)`;
        ctx.fill();
        p.y -= p.vy;
        if(p.y < -10){ p.y = h+10; p.x = Math.random()*w; }
      });
      if(!reduceMotion) requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------------- Floating hearts ---------------- */
  function initHearts(){
    const field = document.querySelector('.hearts-field');
    if(!field || reduceMotion) return;
    const glyphs = ['❤','💜','💙','✨'];
    function spawn(){
      const el = document.createElement('span');
      el.className = 'heart-particle';
      el.textContent = glyphs[Math.floor(Math.random()*glyphs.length)];
      const left = Math.random()*100;
      const duration = 9 + Math.random()*10;
      const drift = (Math.random()*140-70)+'px';
      el.style.left = left+'vw';
      el.style.fontSize = (12+Math.random()*16)+'px';
      el.style.setProperty('--drift', drift);
      el.style.animationDuration = duration+'s';
      field.appendChild(el);
      setTimeout(()=>el.remove(), duration*1000+500);
    }
    for(let i=0;i<6;i++) setTimeout(spawn, i*900);
    setInterval(spawn, 1800);
  }

  /* ---------------- Custom cursor ---------------- */
  function initCursor(){
    if(window.matchMedia('(hover:none), (pointer:coarse)').matches) return;
    const cursor = document.createElement('div');
    cursor.className = 'cursor-glow';
    document.body.appendChild(cursor);
    window.addEventListener('mousemove', e=>{
      cursor.style.top = e.clientY+'px';
      cursor.style.left = e.clientX+'px';
    });
    document.addEventListener('mouseover', e=>{
      if(e.target.closest('a,button,.hoverable,.gallery-item,.card')) cursor.classList.add('hovering');
      else cursor.classList.remove('hovering');
    });
  }

  /* ---------------- Navbar ---------------- */
  function initNav(){
    const nav = document.querySelector('.navbar');
    if(!nav) return;
    window.addEventListener('scroll', ()=>{
      nav.classList.toggle('scrolled', window.scrollY > 40);
    });
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if(toggle && links){
      toggle.addEventListener('click', ()=>{
        toggle.classList.toggle('open');
        links.classList.toggle('open');
      });
      links.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>{
        toggle.classList.remove('open'); links.classList.remove('open');
      }));
    }
    // mark active page
    const here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a=>{
      const href = a.getAttribute('href');
      if(href === here) a.classList.add('active');
    });
  }

  /* ---------------- Scroll reveal ---------------- */
  function initReveal(){
    const items = document.querySelectorAll('.reveal');
    if(!items.length) return;
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:0.15});
    items.forEach(i=>io.observe(i));
  }

  /* ---------------- Page transition veil ---------------- */
  function initPageTransitions(){
    const internal = document.querySelectorAll('a[data-transition]');
    internal.forEach(a=>{
      a.addEventListener('click', e=>{
        const href = a.getAttribute('href');
        if(!href || href.startsWith('#')) return;
        e.preventDefault();
        const veil = document.createElement('div');
        veil.className = 'page-veil leaving';
        document.body.appendChild(veil);
        setTimeout(()=>{ window.location.href = href; }, 480);
      });
    });
  }

  /* ---------------- Persistent music player ---------------- */
  const Music = {
    audio: null,
    init(){
      this.audio = document.getElementById('bg-audio');
      const player = document.querySelector('.music-player');
      if(!this.audio || !player) return;
      const fill = player.querySelector('.mp-bar-fill');
      const bar = player.querySelector('.mp-bar');
      const disc = player.querySelector('.disc');
      const state = JSON.parse(sessionStorage.getItem('payleeMusic') || '{}');

      if(state.time) this.audio.currentTime = state.time;
      if(state.playing){
        const p = this.audio.play();
        if(p) p.catch(()=>{ /* autoplay blocked until interaction */ });
        player.classList.add('playing');
      }

      disc.addEventListener('click', ()=>{
        if(this.audio.paused){
          this.audio.play().catch(()=>{});
          player.classList.add('playing');
        } else {
          this.audio.pause();
          player.classList.remove('playing');
        }
        player.classList.add('open');
        this.save();
      });

      bar.addEventListener('click', e=>{
        const rect = bar.getBoundingClientRect();
        const ratio = (e.clientX-rect.left)/rect.width;
        if(this.audio.duration) this.audio.currentTime = ratio*this.audio.duration;
      });

      this.audio.addEventListener('timeupdate', ()=>{
        if(this.audio.duration){
          fill.style.width = (this.audio.currentTime/this.audio.duration*100)+'%';
        }
        this.save();
      });

      this.audio.addEventListener('error', ()=>{
        player.querySelector('.mp-title').textContent = 'Add audio/song.mp3';
      });

      window.addEventListener('beforeunload', ()=>this.save());
    },
    save(){
      if(!this.audio) return;
      sessionStorage.setItem('payleeMusic', JSON.stringify({
        time:this.audio.currentTime, playing:!this.audio.paused
      }));
    }
  };

  /* ---------------- Confetti (canvas, no deps) ---------------- */
  window.PayleeFX = {
    confetti(opts={}){
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;z-index:9500;pointer-events:none;width:100%;height:100%;';
      document.body.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      const w = canvas.width = window.innerWidth;
      const h = canvas.height = window.innerHeight;
      const colors = ['#EC4899','#9333EA','#38BDF8','#F3C969','#F472B6'];
      const count = opts.count || 140;
      const pieces = Array.from({length:count}, ()=>({
        x: w/2 + (Math.random()-0.5)*w*0.6,
        y: -20 - Math.random()*200,
        vx:(Math.random()-0.5)*6,
        vy:Math.random()*3+2,
        size:Math.random()*8+4,
        color:colors[Math.floor(Math.random()*colors.length)],
        rot:Math.random()*360, vr:(Math.random()-0.5)*10,
        shape: Math.random()<0.5?'rect':'circle'
      }));
      let frames = 0;
      function tick(){
        ctx.clearRect(0,0,w,h);
        pieces.forEach(p=>{
          p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
          ctx.fillStyle = p.color;
          if(p.shape==='rect') ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
          else { ctx.beginPath(); ctx.arc(0,0,p.size/2,0,Math.PI*2); ctx.fill(); }
          ctx.restore();
        });
        frames++;
        if(frames < 220) requestAnimationFrame(tick);
        else canvas.remove();
      }
      tick();
    },
    fireworks(opts={}){
      const canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;z-index:9500;pointer-events:none;width:100%;height:100%;';
      document.body.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      const w = canvas.width = window.innerWidth;
      const h = canvas.height = window.innerHeight;
      const colors = ['#EC4899','#9333EA','#38BDF8','#F3C969','#F472B6','#FFFFFF'];
      let bursts = [];
      function spawnBurst(){
        const cx = w*0.2 + Math.random()*w*0.6;
        const cy = h*0.15 + Math.random()*h*0.35;
        const color = colors[Math.floor(Math.random()*colors.length)];
        const particles = Array.from({length:44}, ()=>{
          const angle = Math.random()*Math.PI*2;
          const speed = Math.random()*4+2;
          return { x:cx,y:cy, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed, life:1, color };
        });
        bursts.push(particles);
      }
      let count = opts.count || 5;
      let spawned = 0;
      const spawnTimer = setInterval(()=>{
        spawnBurst(); spawned++;
        if(spawned>=count) clearInterval(spawnTimer);
      }, 420);

      let frames = 0;
      function tick(){
        ctx.fillStyle = 'rgba(6,4,15,0.18)';
        ctx.fillRect(0,0,w,h);
        bursts.forEach(particles=>{
          particles.forEach(p=>{
            p.x+=p.vx; p.y+=p.vy; p.vy += 0.03; p.life -= 0.012;
            ctx.globalAlpha = Math.max(p.life,0);
            ctx.beginPath(); ctx.arc(p.x,p.y,2.2,0,Math.PI*2);
            ctx.fillStyle = p.color; ctx.fill();
          });
        });
        ctx.globalAlpha = 1;
        frames++;
        if(frames < 260) requestAnimationFrame(tick);
        else canvas.remove();
      }
      tick();
    },
    heartBurst(x,y){
      const container = document.createElement('div');
      container.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:9500;pointer-events:none;`;
      document.body.appendChild(container);
      for(let i=0;i<14;i++){
        const h = document.createElement('span');
        h.textContent = '❤';
        const angle = Math.random()*Math.PI*2;
        const dist = 60+Math.random()*90;
        h.style.cssText = `position:absolute;font-size:${14+Math.random()*14}px;color:${['#EC4899','#9333EA','#38BDF8'][i%3]};
          transform:translate(-50%,-50%); opacity:1; transition:transform 1s cubic-bezier(.16,.84,.44,1), opacity 1s ease;`;
        container.appendChild(h);
        requestAnimationFrame(()=>{
          h.style.transform = `translate(${Math.cos(angle)*dist-50}%,${Math.sin(angle)*dist-50}%)`;
          h.style.opacity = '0';
        });
      }
      setTimeout(()=>container.remove(), 1100);
    }
  };

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', ()=>{
    initAurora();
    initParticles();
    initHearts();
    initCursor();
    initNav();
    initReveal();
    initPageTransitions();
    Music.init();
  });

})();
