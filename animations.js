(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const mobile = () => window.innerWidth <= 900;

  /* ── INJECT STYLES ───────────────────────────────────────────── */
  const s = document.createElement('style');
  s.textContent = `
    /* Hero h1 line clip-reveal */
    @keyframes hlUp{from{transform:translateY(108%)}to{transform:translateY(0)}}

    /* Fade-only reveals — no position shift so layout is never affected */
    .rev{opacity:0;transition:opacity .7s ease}
    .rev.in{opacity:1}
    .rl{opacity:0;transition:opacity .7s ease}
    .rl.in{opacity:1}

    /* Pinned scroll section */
    .pin-outer{position:relative}
    .pin-section{
      position:sticky;top:0;height:100vh;overflow:hidden;
      display:flex;align-items:center;
    }
    .pin-layout{
      max-width:1320px;margin:0 auto;padding:0 40px;width:100%;
      display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center;
    }
    .pin-left .tag{margin-bottom:20px}
    .pin-left .sec-h{margin-bottom:14px}
    .pin-dots{margin-top:40px;display:flex;flex-direction:column}
    .pind{
      display:flex;align-items:center;gap:16px;
      padding:16px 0;border-bottom:1px solid var(--border);
      opacity:.18;transition:opacity .5s cubic-bezier(.16,1,.3,1);
      cursor:default;
    }
    .pind:first-child{border-top:1px solid var(--border)}
    .pind.active{opacity:1}
    .pind.active .pind-n{color:var(--red)}
    .pind-n{font-size:10px;font-weight:700;letter-spacing:.15em;color:rgba(255,88,69,.4);min-width:26px;transition:color .4s}
    .pind-t{font-size:13px;font-weight:600;color:var(--w)}
    .pin-right{position:relative;height:400px}
    .pstep{
      position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;
      opacity:0;transform:translateY(44px);
      transition:opacity .6s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1);
      pointer-events:none;
    }
    .pstep.active{opacity:1;transform:none;pointer-events:auto}
    .pstep.exit{opacity:0;transform:translateY(-36px)}
    .pstep-bnum{
      font-size:clamp(80px,11vw,172px);font-weight:900;letter-spacing:-.05em;
      line-height:1;color:rgba(255,255,255,.035);margin-bottom:-24px;
      user-select:none;pointer-events:none;
    }
    .pstep-t{
      font-size:clamp(30px,3.6vw,52px);font-weight:900;
      letter-spacing:-.04em;line-height:1.05;margin-bottom:22px;
    }
    .pstep-d{font-size:16px;color:var(--muted);line-height:1.82;max-width:460px}
    .pin-bar{position:absolute;bottom:0;left:0;right:0;height:1px;background:var(--border)}
    .pin-bar-fill{height:100%;background:var(--red);transform-origin:left;transform:scaleX(0)}

    /* Mobile: unpin */
    @media(max-width:900px){
      .pin-outer{height:auto!important}
      .pin-section{position:static;height:auto;padding:80px 0}
      .pin-layout{grid-template-columns:1fr;gap:40px;padding:0 24px}
      .pin-right{height:auto}
      .pstep{position:static;opacity:1;transform:none;pointer-events:auto;margin-bottom:36px}
      .pstep.exit{opacity:1;transform:none}
      .pin-dots{display:none}
      .pin-bar{display:none}
      .pstep-bnum{font-size:72px;margin-bottom:-16px}
    }
  `;
  document.head.appendChild(s);

  /* ── HERO H1 LINE REVEAL ─────────────────────────────────────── */
  /* Each .hh1 .hl clips its overflow — wrap content in an animated
     inner span so lines slide up from below on page load.           */
  document.querySelectorAll('.hh1 .hl').forEach((line, i) => {
    const inner = document.createElement('span');
    inner.style.cssText = [
      'display:block',
      'transform:translateY(108%)',
      'animation:hlUp 1.05s cubic-bezier(.16,1,.3,1) forwards',
      'animation-delay:' + (0.04 + i * 0.085) + 's',
    ].join(';');
    inner.innerHTML = line.innerHTML;
    line.innerHTML = '';
    line.appendChild(inner);
  });

  /* ── MAGNETIC BUTTONS ────────────────────────────────────────── */
  if (!mobile()) {
    document.querySelectorAll('.btn-r, .fbtn').forEach(btn => {
      let raf, tx = 0, ty = 0, cx = 0, cy = 0, running = false;

      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        cx = (e.clientX - r.left - r.width * .5) * .32;
        cy = (e.clientY - r.top - r.height * .5) * .32;
      });

      btn.addEventListener('mouseenter', () => {
        running = true;
        /* Merge in the CSS hover lift (-2px) so it doesn't snap away */
        const liftY = btn.classList.contains('btn-r') || btn.classList.contains('fbtn') ? -2 : 0;
        (function loop() {
          if (!running) return;
          tx += (cx - tx) * .13; ty += (cy - ty) * .13;
          btn.style.transform = `translate(${tx.toFixed(2)}px,${(ty + liftY).toFixed(2)}px)`;
          raf = requestAnimationFrame(loop);
        })();
      });

      btn.addEventListener('mouseleave', () => {
        cx = 0; cy = 0; running = false;
        cancelAnimationFrame(raf);
        (function rel() {
          tx += -tx * .13; ty += -ty * .13;
          btn.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px)`;
          if (Math.abs(tx) > .05 || Math.abs(ty) > .05) raf = requestAnimationFrame(rel);
          else btn.style.transform = '';
        })();
      });
    });
  }

  /* ── PINNED SCROLL SECTION ───────────────────────────────────── */
  function initPin(outerId, barId) {
    const outer = document.getElementById(outerId);
    if (!outer || mobile()) return;

    const steps = Array.from(outer.querySelectorAll('.pstep'));
    const dots  = Array.from(outer.querySelectorAll('.pind'));
    const bar   = document.getElementById(barId);
    if (!steps.length) return;

    outer.style.height = (steps.length * 90 + 15) + 'vh';

    steps[0].classList.add('active');
    if (dots[0]) dots[0].classList.add('active');

    let cur = 0;

    window.addEventListener('scroll', () => {
      const rect = outer.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const prog = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      if (bar) bar.style.transform = `scaleX(${prog})`;

      const idx = Math.min(steps.length - 1, Math.floor(prog * steps.length));
      if (idx === cur) return;

      const prev = cur; cur = idx;
      steps.forEach((st, i) => {
        st.classList.remove('active', 'exit');
        if (i === idx)  st.classList.add('active');
        else if (i === prev) st.classList.add('exit');
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }, { passive: true });
  }

  initPin('procOuter', 'procBar');
  initPin('tlOuter',   'tlBar');

  /* ── PARALLAX DECORATIVE NUMBERS ─────────────────────────────── */
  if (!mobile()) {
    const bnums = document.querySelectorAll('.ps-bnum, .tl-bnum');
    if (bnums.length) {
      window.addEventListener('scroll', () => {
        bnums.forEach(el => {
          const r = el.parentElement.getBoundingClientRect();
          const p = (window.innerHeight * .5 - r.top) / (window.innerHeight + r.height);
          el.style.transform = `translateY(${(p * -56).toFixed(1)}px)`;
        });
      }, { passive: true });
    }
  }

  /* ── MARQUEE VELOCITY ────────────────────────────────────────── */
  /* Drive with rAF + direct transform — changing animation-duration
     restarts the CSS keyframe each interval, causing visible jitter. */
  const tracks = document.querySelectorAll('.mtrack');
  if (tracks.length) {
    /* Remove CSS animation; we own the position from here on */
    tracks.forEach(t => {
      t.style.animation  = 'none';
      t.style.willChange = 'transform';
    });

    const BASE_PX  = 0.65;  /* px per frame @ 60 fps ≈ 39 px/s */
    const MAX_MULT = 5;     /* max speed multiplier on fast scroll */
    const EASE     = 0.07;  /* lerp factor each frame             */

    let scrollVel = 0;
    let lastY     = window.scrollY;

    window.addEventListener('scroll', () => {
      const dy  = window.scrollY - lastY;
      lastY     = window.scrollY;
      scrollVel = Math.min(Math.abs(dy) * 0.18, MAX_MULT - 1);
    }, { passive: true });

    const positions = Array.from(tracks).map(() => 0);
    let   curMult   = 1;

    function tick() {
      curMult   += ((1 + scrollVel) - curMult) * EASE;
      scrollVel *= 0.90;

      tracks.forEach((t, i) => {
        const half = t.scrollWidth / 2;
        if (half <= 0) return;
        positions[i] -= BASE_PX * curMult;
        if (positions[i] <= -half) positions[i] += half;
        t.style.transform = `translateX(${positions[i].toFixed(2)}px)`;
      });

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

})();
