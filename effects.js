(function () {
  'use strict';

  /* ── CONFIG ──────────────────────────────────────────────────────── */
  const HERO_VIDEO_URL  = 'https://cdn.pixabay.com/video/2022/11/15/139025-772041960_large.mp4';
  const HERO_YOUTUBE_ID = ''; // fallback — set an ID here to enable YouTube iframe
  const VIDEO_OVERLAY   = 0.68;

  const mobile = () => window.innerWidth <= 900;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── INJECT STYLES ───────────────────────────────────────────────── */
  const s = document.createElement('style');
  s.textContent = `

    /* ── Dot grid (applied to --bg2 sections) ── */
    .tx-dots {
      background-image: radial-gradient(circle, rgba(255,255,255,.055) 1px, transparent 1px);
      background-size: 22px 22px;
      background-position: 11px 11px;
    }

    /* ── Mouse orb ── */
    .mouse-orb {
      position: fixed;
      width: 520px; height: 520px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      background: radial-gradient(circle at center,
        rgba(255,88,69,.15) 0%,
        rgba(255,88,69,.06) 35%,
        transparent 70%);
      mix-blend-mode: screen;
      transition: left 1.1s cubic-bezier(.16,1,.3,1), top 1.1s cubic-bezier(.16,1,.3,1);
      will-change: left, top;
    }

    /* ── Corner blobs ── */
    .corner-blob {
      position: fixed;
      width: 400px; height: 400px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
      filter: blur(70px);
      animation: cBlobPulse 8s ease-in-out infinite;
    }
    .corner-blob.tr {
      top: -200px; right: -200px;
      background: radial-gradient(circle, rgba(255,88,69,.20) 0%, transparent 70%);
      animation-delay: 0s;
    }
    .corner-blob.bl {
      bottom: -200px; left: -200px;
      background: radial-gradient(circle, rgba(185,52,30,.15) 0%, transparent 70%);
      animation-delay: -4s;
    }
    @keyframes cBlobPulse {
      0%,100% { transform: scale(1);    opacity: 1; }
      50%      { transform: scale(1.18); opacity: .7; }
    }

    /* ── Hero video ── */
    .hvid {
      position: absolute; inset: 0;
      z-index: 0; overflow: hidden;
    }
    .hvid video, .hvid iframe {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      object-fit: cover;
      pointer-events: none;
    }
    .hvid::after {
      content: '';
      position: absolute; inset: 0;
      background: rgba(8,8,8, var(--vo, .68));
      z-index: 1;
    }

    /* ── Scroll indicator ── */
    .scroll-ind {
      position: absolute;
      bottom: 36px; left: 50%;
      transform: translateX(-50%);
      z-index: 10;
      display: flex; flex-direction: column;
      align-items: center; gap: 8px;
      opacity: 1;
      transition: opacity .5s ease;
      pointer-events: none;
    }
    .scroll-ind.hidden { opacity: 0; }
    .scroll-ind-outer {
      width: 28px; height: 44px;
      border: 2px solid rgba(255,255,255,.35);
      border-radius: 14px;
      display: flex; justify-content: center;
      padding-top: 7px;
      animation: indPulse 2.4s ease-in-out infinite;
    }
    .scroll-ind-inner {
      width: 4px; height: 8px;
      background: var(--red);
      border-radius: 2px;
      animation: indBounce 2.4s ease-in-out infinite;
    }
    @keyframes indBounce {
      0%,100% { transform: translateY(0);   opacity: 1; }
      50%      { transform: translateY(10px); opacity: .4; }
    }
    @keyframes indPulse {
      0%,100% { border-color: rgba(255,255,255,.35); }
      50%      { border-color: rgba(255,88,69,.6); }
    }

    /* ── Gradient text on headings ── */
    .sec-h {
      background: linear-gradient(160deg, #ffffff 30%, rgba(255,255,255,.52) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    /* Preserve the red italic em inside sec-h */
    .sec-h em {
      background: linear-gradient(135deg, var(--red) 0%, #ff8a7a 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-style: italic;
    }

    /* ── Glassmorphism cards ── */
    .job-card, .wc, .sc, .gc, .ps, .guar-box, .reg-box, .stat-chip {
      backdrop-filter: blur(14px) saturate(1.4);
      -webkit-backdrop-filter: blur(14px) saturate(1.4);
    }

    /* ── Hero video wrapper — must sit above .hphoto (z:1) ── */
    .hvid { z-index: 3 !important; }

    /* ── Canvas layer ── */
    .fx-canvas {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      pointer-events: none;
      z-index: 2;
    }

    /* ── Light beams ── */
    .lbeam {
      position: absolute; inset: 0;
      pointer-events: none;
      z-index: 2;
      overflow: hidden;
    }
    .lbeam::before, .lbeam::after, .lbeam span {
      content: '';
      position: absolute;
      width: 2px;
      height: 140%;
      background: linear-gradient(to bottom,
        transparent 0%,
        rgba(255,88,69,.07) 40%,
        rgba(255,88,69,.11) 55%,
        rgba(255,88,69,.07) 70%,
        transparent 100%);
      top: -20%; border-radius: 999px;
      animation: beamSweep 9s ease-in-out infinite;
    }
    .lbeam::before { left: 22%;  animation-delay: 0s;    animation-duration: 11s; }
    .lbeam::after  { left: 58%;  animation-delay: -3.7s; animation-duration: 9s;  }
    .lbeam span    { left: 80%;  animation-delay: -6.2s; animation-duration: 13s; }
    @keyframes beamSweep {
      0%   { transform: rotate(-18deg) translateX(-60px); opacity: 0; }
      15%  { opacity: 1; }
      50%  { transform: rotate(18deg)  translateX(60px);  opacity: .7; }
      85%  { opacity: 1; }
      100% { transform: rotate(-18deg) translateX(-60px); opacity: 0; }
    }

    /* ── Section aurora orbs ── */
    .au-orb {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      filter: blur(80px);
      animation: auA 11s ease-in-out infinite;
      z-index: 0;
    }
    @keyframes auA {
      0%,100% { transform: translate(0,0)       scale(1);    opacity: .55; }
      33%      { transform: translate(60px,-40px) scale(1.12); opacity: .7; }
      66%      { transform: translate(-40px,50px) scale(.92);  opacity: .45; }
    }
    @keyframes auB {
      0%,100% { transform: translate(0,0)        scale(1);    opacity: .45; }
      40%      { transform: translate(-70px,30px) scale(1.08); opacity: .65; }
      70%      { transform: translate(50px,-55px) scale(.95);  opacity: .5; }
    }

    /* ── 3-D card tilt glare ── */
    .card-glare {
      position: absolute; inset: 0;
      border-radius: inherit;
      pointer-events: none;
      opacity: 0;
      transition: opacity .3s;
      background: radial-gradient(circle at 30% 30%, rgba(255,255,255,.12), transparent 70%);
    }
    .wc:hover .card-glare,
    .gc:hover .card-glare,
    .job-card:hover .card-glare { opacity: 1; }

    /* ── Process HeroHighlight ── */
    /* Static dim dot grid behind each step */
    .pstep::before {
      content: '';
      position: absolute; inset: 0;
      background-image: radial-gradient(circle, rgba(255,88,69,.10) 1px, transparent 1px);
      background-size: 18px 18px;
      pointer-events: none;
      z-index: 0;
    }
    /* Mouse-tracked bright dot reveal via CSS mask */
    .pstep::after {
      content: '';
      position: absolute; inset: 0;
      background-image: radial-gradient(circle, rgba(255,88,69,.80) 1px, transparent 1px);
      background-size: 18px 18px;
      -webkit-mask-image: radial-gradient(220px circle at var(--mx,-300px) var(--my,-300px), black 0%, transparent 100%);
      mask-image: radial-gradient(220px circle at var(--mx,-300px) var(--my,-300px), black 0%, transparent 100%);
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition: opacity .3s ease;
    }
    .pstep.active:hover::after { opacity: 1; }
    /* Keep pstep text above dot layers */
    .pstep-bnum, .pstep-t, .pstep-d { position: relative; z-index: 1; }

    /* Highlight span — expanding gradient fill (Highlight component) */
    .proc-hl {
      background: linear-gradient(90deg, rgba(255,88,69,.38) 0%, rgba(255,88,69,.18) 100%);
      background-repeat: no-repeat;
      background-position: left center;
      background-size: 0% 100%;
      transition: background-size 1.6s cubic-bezier(.4,0,.2,1) .15s;
      padding: 1px 5px;
      border-radius: 3px;
      -webkit-box-decoration-break: clone;
      box-decoration-break: clone;
    }
    .proc-hl.in-view { background-size: 100% 100%; }

    /* ── How-list item dot reveal (.di items on candidates page) ── */
    .di { position: relative; overflow: hidden; }
    /* Dim static dot grid */
    .di::before {
      content: '';
      position: absolute; inset: 0;
      background-image: radial-gradient(circle, rgba(255,88,69,.10) 1px, transparent 1px);
      background-size: 18px 18px;
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition: opacity .4s ease;
    }
    .di:hover::before { opacity: 1; }
    /* Mouse-tracked bright dot reveal */
    .di::after {
      content: '';
      position: absolute; inset: 0;
      background-image: radial-gradient(circle, rgba(255,88,69,.80) 1px, transparent 1px);
      background-size: 18px 18px;
      -webkit-mask-image: radial-gradient(180px circle at var(--dmx,-300px) var(--dmy,-300px), black 0%, transparent 100%);
      mask-image: radial-gradient(180px circle at var(--dmx,-300px) var(--dmy,-300px), black 0%, transparent 100%);
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition: opacity .3s ease;
    }
    .di:hover::after { opacity: 1; }
    /* Keep di content above dot layers */
    .di-n, .di-c { position: relative; z-index: 1; }
    /* Inset left accent bar on hover */
    .di { box-shadow: inset 3px 0 0 transparent; transition: border-color .3s, box-shadow .35s; }
    .di:hover { box-shadow: inset 3px 0 0 var(--red); }

    /* ── Tag glow ── */
    .tag {
      box-shadow: 0 0 12px rgba(255,88,69,.25);
    }

    /* ── "Live Jobs" nav blinker ── */
    .nav-live { display: inline-flex !important; align-items: center; gap: 7px; }
    .nav-live-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--red);
      flex-shrink: 0;
      position: relative;
      display: inline-block;
    }
    .nav-live-dot::before {
      content: '';
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      border: 1px solid rgba(255,88,69,.6);
      animation: livePing 2s ease-out infinite;
    }

    /* ── Live dot pulse ring ── */
    .live-dot { position: relative; }
    .live-dot::after {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1px solid rgba(255,88,69,.5);
      animation: livePing 2s ease-out infinite;
    }
    @keyframes livePing {
      0%   { transform: scale(1);   opacity: .7; }
      100% { transform: scale(2.4); opacity: 0; }
    }

    /* ── Filter tab active glow ── */
    .filter-tab.active {
      box-shadow: 0 0 18px rgba(255,88,69,.3);
    }

    /* ── Ensure content sits above decorative layers ── */
    .hero > *:not(.hvid):not(.fx-canvas):not(.lbeam):not(.scroll-ind):not(.hbg):not(.hphoto):not(.hgrid):not(.hacc) { position: relative; z-index: 4; }
    #hero .hinner, #hero .hfoot, #hero .hkicker { position: relative; z-index: 4; }
    section > *:not(.au-orb):not(.hbg):not(.hphoto):not(.hgrid):not(.hacc):not(.hvid):not(.fx-canvas):not(.lbeam):not(.scroll-ind) { position: relative; z-index: 1; }

    @media(max-width:900px){
      .mouse-orb { display: none; }
      .corner-blob { width: 320px; height: 320px; }
      .scroll-ind { bottom: 20px; }
    }
  `;
  document.head.appendChild(s);
  document.documentElement.style.setProperty('--vo', VIDEO_OVERLAY);

  /* ── MOUSE ORB ───────────────────────────────────────────────────── */
  function initMouseOrb() {
    if (mobile()) return;
    const orb = document.createElement('div');
    orb.className = 'mouse-orb';
    document.body.prepend(orb);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

    // ~30fps throttle — CSS transition handles the smooth follow
    setInterval(() => {
      orb.style.left = mx + 'px';
      orb.style.top  = my + 'px';
    }, 33);
  }

  /* ── CORNER BLOBS ────────────────────────────────────────────────── */
  function initCornerBlobs() {
    ['tr', 'bl'].forEach(cls => {
      const b = document.createElement('div');
      b.className = 'corner-blob ' + cls;
      document.body.prepend(b);
    });
  }

  /* ── HERO VIDEO ──────────────────────────────────────────────────── */
  function initVideo() {
    const hero = document.querySelector('#hero, .hero');
    if (!hero) return;

    /* Pages with a .hphoto have their own static hero background — skip video */
    if (hero.querySelector('.hphoto')) return;

    /* If the page already has an inline .hvid (e.g. careers.html local video),
       just wire up the canplay fade and bail — don't inject another video. */
    const existing = hero.querySelector('.hvid');
    if (existing) {
      const vid = existing.querySelector('video');
      if (vid) {
        const reveal = () => {
          existing.style.opacity = '1';
          ['.hbg', '.hphoto'].forEach(sel => {
            const el = hero.querySelector(sel);
            if (el) { el.style.transition = 'opacity 2s ease'; el.style.opacity = '0'; }
          });
        };
        if (vid.readyState >= 3) reveal();
        else vid.addEventListener('canplay', reveal, { once: true });
      }
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'hvid';
    /* Keep wrapper invisible until video is ready — prevents the ::after
       dark overlay from blocking the static photo background on load */
    wrap.style.opacity = '0';
    wrap.style.transition = 'opacity 1.4s ease';

    if (HERO_VIDEO_URL) {
      const vid = document.createElement('video');
      vid.src = HERO_VIDEO_URL;
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');

      vid.addEventListener('canplay', () => {
        wrap.style.opacity = '1'; /* reveal wrapper + dark overlay together with video */
        ['.hbg', '.hphoto'].forEach(sel => {
          const el = hero.querySelector(sel);
          if (el) { el.style.transition = 'opacity 2s ease'; el.style.opacity = '0'; }
        });
      }, { once: true });

      wrap.appendChild(vid);
      vid.play().catch(() => {});

    } else if (HERO_YOUTUBE_ID) {
      const ifr = document.createElement('iframe');
      ifr.src = `https://www.youtube.com/embed/${HERO_YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${HERO_YOUTUBE_ID}&controls=0&showinfo=0&rel=0&modestbranding=1`;
      ifr.allow = 'autoplay; fullscreen';
      ifr.setAttribute('allowfullscreen', '');
      ifr.setAttribute('frameborder', '0');
      wrap.appendChild(ifr);
    } else {
      return;
    }

    hero.insertAdjacentElement('afterbegin', wrap);
  }

  /* ── SCROLL INDICATOR ────────────────────────────────────────────── */
  function initScrollIndicator() {
    const hero = document.querySelector('#hero, .hero');
    if (!hero) return;
    /* Skip on pages with a hfoot stats bar — index only */
    if (hero.querySelector('.hfoot')) return;

    const ind = document.createElement('div');
    ind.className = 'scroll-ind';
    ind.innerHTML = '<div class="scroll-ind-outer"><div class="scroll-ind-inner"></div></div>';
    hero.appendChild(ind);

    window.addEventListener('scroll', () => {
      ind.classList.toggle('hidden', window.scrollY > 80);
    }, { passive: true });
  }

  /* ── HERO CANVAS GLOW ORBS ───────────────────────────────────────── */
  function initHeroGlow() {
    const hero = document.querySelector('#hero, .hero');
    if (!hero || reduced) return;

    const cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    hero.insertAdjacentElement('afterbegin', cv);
    const ctx = cv.getContext('2d');

    const orbs = [
      { x: .15, y: .6,  r: .38, c: [255,88,69],   dx: .00022, dy: .00015, phase: 0 },
      { x: .78, y: .35, r: .30, c: [185,52,30],    dx: -.00018,dy: .0002,  phase: 2.1 },
      { x: .5,  y: .85, r: .25, c: [255,130,100],  dx: .00016, dy: -.00019,phase: 4.3 },
    ];

    let W, H;
    function resize() {
      W = cv.width  = hero.offsetWidth;
      H = cv.height = hero.offsetHeight;
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    let t = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 16;
      orbs.forEach(o => {
        const ox = (Math.sin(t * o.dx + o.phase)     * .5 + .5) * .4 + o.x - .2;
        const oy = (Math.cos(t * o.dy + o.phase + 1) * .5 + .5) * .4 + o.y - .2;
        const rr = Math.min(W, H) * o.r;
        const grd = ctx.createRadialGradient(ox * W, oy * H, 0, ox * W, oy * H, rr);
        grd.addColorStop(0,   `rgba(${o.c},0.18)`);
        grd.addColorStop(.45, `rgba(${o.c},0.06)`);
        grd.addColorStop(1,   `rgba(${o.c},0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(ox * W, oy * H, rr, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ── PARTICLE CONSTELLATION ──────────────────────────────────────── */
  function initParticles() {
    const hero = document.querySelector('#hero, .hero');
    if (!hero || reduced) return;

    const cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    cv.style.opacity = '.5';
    hero.insertAdjacentElement('afterbegin', cv);
    const ctx = cv.getContext('2d');

    let W, H, pts = [], mx = -1000, my = -1000;

    function resize() {
      W = cv.width  = hero.offsetWidth;
      H = cv.height = hero.offsetHeight;
      const count = Math.floor((W * H) / 28000);
      pts = Array.from({ length: Math.min(count, 50) }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .35,
        vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.2 + .4,
      }));
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    document.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    }, { passive: true });

    const LINK = 110, REPEL = 90;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        const ddx = p.x - mx, ddy = p.y - my;
        const dd = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dd < REPEL && dd > 0) {
          const f = (REPEL - dd) / REPEL * .6;
          p.vx += (ddx / dd) * f;
          p.vy += (ddy / dd) * f;
        }
        p.vx *= .995; p.vy *= .995;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(255,88,69,${(1 - d / LINK) * .22})`;
            ctx.lineWidth = .8;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ── LIGHT BEAMS ─────────────────────────────────────────────────── */
  function initBeams() {
    const hero = document.querySelector('#hero, .hero');
    if (!hero || reduced) return;
    const lb = document.createElement('div');
    lb.className = 'lbeam';
    lb.innerHTML = '<span></span>';
    hero.insertAdjacentElement('afterbegin', lb);
  }

  /* ── SECTION AURORA ORBS ─────────────────────────────────────────── */
  function initSectionOrbs() {
    // Removed — too much competing background motion on inner pages
  }

  /* ── TEXTURES ────────────────────────────────────────────────────── */
  function initTextures() {
    // 1. Film grain — canvas noise tile as a fixed full-page overlay
    const size = 220;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    const grain = document.createElement('div');
    Object.assign(grain.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '9997',
      backgroundImage: `url(${cv.toDataURL()})`,
      backgroundSize: `${size}px`,
      opacity: '0.032',
      mixBlendMode: 'overlay',
    });
    document.body.appendChild(grain);

    // 2. Dot grid — auto-applied to sections whose background is --bg2 (rgb 14,14,14)
    document.querySelectorAll('section, .mwrap, footer').forEach(el => {
      const bg = getComputedStyle(el).backgroundColor;
      // --bg2: #0e0e0e = rgb(14,14,14)  |  --bg3: #161616 = rgb(22,22,22)
      if (bg === 'rgb(14, 14, 14)' || bg === 'rgb(22, 22, 22)') {
        el.classList.add('tx-dots');
      }
    });
  }

  /* ── 3-D CARD TILT ───────────────────────────────────────────────── */
  function initTilt() {
    if (mobile() || reduced) return;
    document.querySelectorAll('.wc, .gc, .job-card').forEach(card => {
      if (!card.querySelector('.card-glare')) {
        const g = document.createElement('div');
        g.className = 'card-glare';
        card.appendChild(g);
      }
      const glare = card.querySelector('.card-glare');
      const MAX = 10;

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'transform .18s ease';
      });

      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width  - .5;
        const ny = (e.clientY - rect.top)  / rect.height - .5;
        card.style.transform = `perspective(800px) rotateY(${nx * MAX * 2}deg) rotateX(${-ny * MAX * 1.4}deg) scale(1.025)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${(nx + .5) * 100}% ${(ny + .5) * 100}%, rgba(255,255,255,.13), transparent 70%)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform .55s cubic-bezier(.16,1,.3,1)';
        card.style.transform = '';
        setTimeout(() => { card.style.transition = ''; }, 560);
      });
    });
  }

  /* ── NUMBER COUNTERS ─────────────────────────────────────────────── */
  function initCounters() {
    const els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el  = e.target;
        const to  = parseFloat(el.dataset.count);
        const dur = 1800;
        const dec = (el.dataset.decimals || 0) | 0;
        const suf = el.dataset.suffix || '';
        const start = performance.now();
        function tick(now) {
          const p    = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = (to * ease).toFixed(dec) + suf;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: .6 });

    els.forEach(el => io.observe(el));
  }

  /* ── NAV SCRAMBLE ────────────────────────────────────────────────── */
  function initScramble() {
    if (mobile()) return;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    document.querySelectorAll('.nl a, .ndd a').forEach(a => {
      const orig = a.textContent.trim();
      let raf, running = false;

      a.addEventListener('mouseenter', () => {
        if (running) return;
        running = true;
        let iter = 0;
        const total = orig.length * 2;
        raf = setInterval(() => {
          a.textContent = orig.split('').map((c, i) => {
            if (c === ' ') return ' ';
            if (i < iter / 2) return orig[i];
            return chars[Math.floor(Math.random() * chars.length)];
          }).join('');
          iter++;
          if (iter > total) {
            a.textContent = orig;
            clearInterval(raf);
            running = false;
          }
        }, 28);
      });

      a.addEventListener('mouseleave', () => {
        clearInterval(raf);
        a.textContent = orig;
        running = false;
      });
    });
  }

  /* ── PROCESS HERO-HIGHLIGHT ─────────────────────────────────────── */
  function initProcHighlight() {
    if (reduced) return;

    /* Mouse-tracking dot reveal on each step */
    document.querySelectorAll('.pstep').forEach(step => {
      step.addEventListener('mousemove', e => {
        const r = step.getBoundingClientRect();
        step.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        step.style.setProperty('--my', (e.clientY - r.top)  + 'px');
      }, { passive: true });
      step.addEventListener('mouseleave', () => {
        step.style.setProperty('--mx', '-300px');
        step.style.setProperty('--my', '-300px');
      });
    });

    /* Trigger .proc-hl animation when a pstep becomes active (desktop pinned scroll) */
    const triggerHL = (step, on) => {
      step.querySelectorAll('.proc-hl').forEach(el => {
        if (on) el.classList.add('in-view');
        else    el.classList.remove('in-view');
      });
    };

    const mo = new MutationObserver(muts => {
      muts.forEach(m => {
        const step = m.target;
        const isActive = step.classList.contains('active');
        /* Small delay so transition fires after element becomes visible */
        if (isActive) setTimeout(() => triggerHL(step, true),  80);
        else          triggerHL(step, false);
      });
    });

    document.querySelectorAll('.pstep').forEach(step => {
      mo.observe(step, { attributes: true, attributeFilter: ['class'] });
    });

    /* Mobile fallback: all steps visible, use IntersectionObserver */
    if (window.innerWidth <= 900) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => triggerHL(e.target, e.isIntersecting));
      }, { threshold: .4 });
      document.querySelectorAll('.pstep').forEach(s => io.observe(s));
    }

    /* ── .di items (candidates #how section) ── */
    /* Mouse-tracking dot reveal */
    document.querySelectorAll('.di').forEach(item => {
      item.addEventListener('mousemove', e => {
        const r = item.getBoundingClientRect();
        item.style.setProperty('--dmx', (e.clientX - r.left) + 'px');
        item.style.setProperty('--dmy', (e.clientY - r.top) + 'px');
      }, { passive: true });
      item.addEventListener('mouseleave', () => {
        item.style.setProperty('--dmx', '-300px');
        item.style.setProperty('--dmy', '-300px');
      });
    });

    /* Trigger .proc-hl animation when .di items scroll into view */
    const ioHL = new IntersectionObserver(entries => {
      entries.forEach(e => {
        e.target.querySelectorAll('.proc-hl').forEach(span => {
          if (e.isIntersecting) span.classList.add('in-view');
        });
      });
    }, { threshold: .45 });
    document.querySelectorAll('.di').forEach(item => ioHL.observe(item));
  }

  /* ── BOOT ────────────────────────────────────────────────────────── */
  function boot() {
    initMouseOrb();
    initCornerBlobs();
    initVideo();
    initScrollIndicator();
    initHeroGlow();
    initParticles();
    initBeams();
    initSectionOrbs();
    initTextures();
    initTilt();
    initCounters();
    initScramble();
    initProcHighlight();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
