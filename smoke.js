(function () {
  'use strict';

  /* ── CONFIG ──────────────────────────────────────────────────────── */
  const SMOKE_COLOR  = '#ff5845';   // Finch brand red
  const SMOKE_ALPHA  = 0.55;        // overall intensity (0–1)
  const SPEED        = 0.28;        // animation speed multiplier

  /* ── SHADERS ─────────────────────────────────────────────────────── */
  const VERTEX_SRC = /* glsl */`#version 300 es
    in vec2 a_pos;
    void main(){gl_Position=vec4(a_pos,0.,1.);}
  `;

  const FRAGMENT_SRC = /* glsl */`#version 300 es
    precision highp float;

    uniform vec2  u_res;
    uniform float u_time;
    uniform vec3  u_color;
    uniform float u_alpha;

    out vec4 fragColor;

    /* ── Smooth hash ── */
    float hash(vec2 p){
      p = fract(p*vec2(127.1,311.7));
      p += dot(p, p+45.32);
      return fract(p.x*p.y);
    }

    /* ── Value noise ── */
    float noise(vec2 p){
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f*f*(3.-2.*f);
      float a = hash(i);
      float b = hash(i+vec2(1.,0.));
      float c = hash(i+vec2(0.,1.));
      float d = hash(i+vec2(1.,1.));
      return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
    }

    /* ── Fractional Brownian Motion ── */
    float fbm(vec2 p){
      float val  = 0.;
      float amp  = 0.5;
      float freq = 1.;
      for(int i=0;i<6;i++){
        val  += noise(p*freq)*amp;
        p    += vec2(0.4,-0.3)*float(i); /* domain warp */
        freq *= 2.1;
        amp  *= 0.48;
      }
      return val;
    }

    void main(){
      vec2 uv = gl_FragCoord.xy / u_res;
      /* flip Y so smoke rises */
      uv.y = 1. - uv.y;

      float t = u_time * ${SPEED.toFixed(2)};

      /* Two layers of warped FBM for organic look */
      vec2  q  = vec2(fbm(uv + vec2(0.0, t*0.5)),
                      fbm(uv + vec2(1.7, t*0.4)));
      vec2  r  = vec2(fbm(uv + 3.5*q + vec2(1.7, 9.2) + 0.15*t),
                      fbm(uv + 3.5*q + vec2(8.3, 2.8) + 0.12*t));
      float f  = fbm(uv + 3.5*r);

      /* Shape: concentrated towards bottom-centre */
      float cx = 1. - abs(uv.x - 0.5)*2.5;        /* horizontal vignette */
      float cy = smoothstep(0.0, 0.55, uv.y);      /* rise from bottom    */
      float cy2= 1. - smoothstep(0.45, 1.0, uv.y); /* fade at very top    */
      float shape = cx * cy * cy2;

      float intensity = clamp(f * shape * 1.6, 0., 1.);

      /* Colour: brand red core fading to near-black at edges */
      vec3 col = mix(vec3(0.0), u_color, intensity);

      fragColor = vec4(col, intensity * u_alpha);
    }
  `;

  /* ── HELPERS ─────────────────────────────────────────────────────── */
  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16)/255;
    const g = parseInt(hex.slice(3,5),16)/255;
    const b = parseInt(hex.slice(5,7),16)/255;
    return [r,g,b];
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('[smoke.js] shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  /* ── INIT ────────────────────────────────────────────────────────── */
  function init() {
    /* Respect reduced-motion */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* Find hero */
    const hero = document.querySelector('#hero, .hero');
    if (!hero) return;

    /* WebGL2 check */
    const testCanvas = document.createElement('canvas');
    if (!testCanvas.getContext('webgl2')) return;

    /* ── Canvas ── */
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, {
      position        : 'absolute',
      inset           : '0',
      width           : '100%',
      height          : '100%',
      zIndex          : '3',          /* above video layer, below text */
      opacity         : '0',
      transition      : 'opacity 2s ease',
      pointerEvents   : 'none',
    });

    /* Insert after .hphoto or .hvid (whichever is present) so smoke
       renders above the photo/video layer but below the text content. */
    const anchor = hero.querySelector('.hphoto') || hero.querySelector('.hvid');
    if (anchor && anchor.nextSibling) {
      hero.insertBefore(canvas, anchor.nextSibling);
    } else if (anchor) {
      hero.appendChild(canvas);
    } else {
      hero.prepend(canvas);
    }

    /* ── WebGL2 context ── */
    const gl = canvas.getContext('webgl2', {
      alpha             : true,
      premultipliedAlpha: false,
      antialias         : false,
    });
    if (!gl) { canvas.remove(); return; }

    /* ── Compile shaders ── */
    const vert = compileShader(gl, gl.VERTEX_SHADER,   VERTEX_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vert || !frag) { canvas.remove(); return; }

    const prog = gl.createProgram();
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[smoke.js] link error:', gl.getProgramInfoLog(prog));
      canvas.remove(); return;
    }
    gl.useProgram(prog);

    /* ── Full-screen quad ── */
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,-1,  1,-1,  -1,1,  1,1
    ]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    /* ── Uniforms ── */
    const uRes   = gl.getUniformLocation(prog, 'u_res');
    const uTime  = gl.getUniformLocation(prog, 'u_time');
    const uColor = gl.getUniformLocation(prog, 'u_color');
    const uAlpha = gl.getUniformLocation(prog, 'u_alpha');

    const [r,g,b] = hexToRgb(SMOKE_COLOR);
    gl.uniform3f(uColor, r, g, b);
    gl.uniform1f(uAlpha, SMOKE_ALPHA);

    /* ── Alpha blending ── */
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    /* ── Resize ── */
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rTimer;

    function resize() {
      const w = hero.offsetWidth;
      const h = hero.offsetHeight || window.innerHeight;
      canvas.width  = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener('resize', () => {
      clearTimeout(rTimer);
      rTimer = setTimeout(resize, 150);
    });

    /* ── Render loop ── */
    let rafId   = null;
    let paused  = false;
    let start   = null;
    let faded   = false;

    function render(now) {
      if (paused) return;
      if (!start) start = now;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      /* Fade in on first frame */
      if (!faded) {
        faded = true;
        requestAnimationFrame(() => { canvas.style.opacity = '1'; });
      }

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    /* ── Pause when tab hidden ── */
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        paused = true;
        cancelAnimationFrame(rafId);
      } else {
        paused = false;
        start  = null; /* reset clock so no time-jump */
        rafId  = requestAnimationFrame(render);
      }
    });
  }

  /* ── BOOT ────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
