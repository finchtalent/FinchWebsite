(function () {
  'use strict';

  const ENDPOINT = '/api/chat';
  const WELCOME  = "Hi! I'm the Finch Talent assistant. Whether you're looking for your next role or searching for top talent in FM, Building Services, or Fire & Security — I'm here to help. What can I do for you today?";

  /* ─────────────────────────────────────────────────
     STYLES
  ───────────────────────────────────────────────── */
  const css = `
    /* Bubble */
    #ft-chat-bubble {
      position: fixed; bottom: 24px; right: 24px;
      width: 56px; height: 56px; border-radius: 50%;
      background: #FF5757; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 24px rgba(255,87,87,.45);
      z-index: 9999;
      transition: transform .2s, box-shadow .2s;
    }
    #ft-chat-bubble:hover {
      transform: scale(1.08);
      box-shadow: 0 6px 32px rgba(255,87,87,.55);
    }
    #ft-chat-bubble .ft-icon-chat  { transition: opacity .2s, transform .2s; }
    #ft-chat-bubble .ft-icon-close {
      position: absolute; opacity: 0;
      transform: scale(.6) rotate(-20deg);
      transition: opacity .2s, transform .2s;
    }
    #ft-chat-bubble.open .ft-icon-chat  { opacity: 0; transform: scale(.6) rotate(20deg); }
    #ft-chat-bubble.open .ft-icon-close { opacity: 1; transform: scale(1) rotate(0deg); }

    /* Notification badge */
    #ft-badge {
      position: absolute; top: 0; right: 0;
      width: 13px; height: 13px; border-radius: 50%;
      background: #fff; border: 2px solid #FF5757;
      display: none;
    }
    #ft-badge.show { display: block; }

    /* Panel */
    #ft-chat-panel {
      position: fixed; bottom: 92px; right: 24px;
      width: 368px; height: 540px;
      background: #111; border: 1px solid rgba(255,255,255,.08);
      border-radius: 14px; display: flex; flex-direction: column;
      overflow: hidden; z-index: 9998;
      box-shadow: 0 24px 64px rgba(0,0,0,.65);
      opacity: 0; pointer-events: none;
      transform: translateY(14px) scale(.97);
      transition: opacity .22s, transform .28s cubic-bezier(.16,1,.3,1);
    }
    #ft-chat-panel.open { opacity: 1; pointer-events: all; transform: translateY(0) scale(1); }

    /* Header */
    .ft-header {
      padding: 15px 18px; flex-shrink: 0;
      background: #161616; border-bottom: 1px solid rgba(255,255,255,.07);
      display: flex; align-items: center; gap: 11px;
    }
    .ft-header-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: rgba(255,87,87,.12); border: 1px solid rgba(255,87,87,.25);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .ft-header-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #FF5757; box-shadow: 0 0 6px rgba(255,87,87,.7);
    }
    .ft-header-info { flex: 1; min-width: 0; }
    .ft-header-name  { font-size: 13px; font-weight: 700; color: #fff; letter-spacing: .02em; font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
    .ft-header-sub   { font-size: 11px; color: rgba(255,255,255,.38); margin-top: 1px; font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
    .ft-online { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #4ade80; margin-right: 4px; vertical-align: middle; }

    /* Messages */
    .ft-messages {
      flex: 1; overflow-y: auto; padding: 18px 16px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .ft-messages::-webkit-scrollbar { width: 3px; }
    .ft-messages::-webkit-scrollbar-track { background: transparent; }
    .ft-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,.1); border-radius: 2px; }

    .ft-msg { display: flex; flex-direction: column; max-width: 88%; animation: ft-in .18s ease; }
    @keyframes ft-in { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
    .ft-msg.assistant { align-self: flex-start; }
    .ft-msg.user      { align-self: flex-end; }

    .ft-bubble {
      padding: 10px 14px; border-radius: 14px;
      font-size: 13px; line-height: 1.55;
      font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      word-break: break-word;
    }
    .ft-msg.assistant .ft-bubble {
      background: rgba(255,255,255,.06); color: rgba(255,255,255,.88);
      border-bottom-left-radius: 4px;
    }
    .ft-msg.user .ft-bubble {
      background: #FF5757; color: #fff;
      border-bottom-right-radius: 4px;
    }

    /* Typing dots */
    .ft-typing-wrap { align-self: flex-start; animation: ft-in .18s ease; }
    .ft-typing {
      display: flex; align-items: center; gap: 5px;
      padding: 12px 16px;
      background: rgba(255,255,255,.06); border-radius: 14px; border-bottom-left-radius: 4px;
      width: fit-content;
    }
    .ft-typing span {
      width: 6px; height: 6px; border-radius: 50%;
      background: rgba(255,255,255,.4); animation: ft-dot 1.2s infinite;
    }
    .ft-typing span:nth-child(2) { animation-delay: .18s; }
    .ft-typing span:nth-child(3) { animation-delay: .36s; }
    @keyframes ft-dot {
      0%,60%,100% { transform:translateY(0); opacity:.4; }
      30%          { transform:translateY(-5px); opacity:1; }
    }

    /* Input row */
    .ft-input-row {
      padding: 12px 14px; flex-shrink: 0;
      border-top: 1px solid rgba(255,255,255,.07);
      display: flex; align-items: flex-end; gap: 8px;
    }
    #ft-input {
      flex: 1; resize: none; outline: none; border: none;
      background: rgba(255,255,255,.05); border-radius: 10px;
      padding: 10px 13px; font-size: 13px; color: #fff;
      font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      line-height: 1.45; max-height: 96px;
      border: 1px solid rgba(255,255,255,.08);
      transition: border-color .2s;
    }
    #ft-input::placeholder { color: rgba(255,255,255,.22); }
    #ft-input:focus { border-color: rgba(255,87,87,.35); }
    #ft-send {
      width: 38px; height: 38px; flex-shrink: 0;
      border-radius: 10px; background: #FF5757; border: none;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: background .2s, transform .15s;
    }
    #ft-send:hover   { background: #e04030; transform: translateY(-1px); }
    #ft-send:disabled { background: rgba(255,87,87,.25); cursor: not-allowed; transform: none; }

    /* Powered by */
    .ft-footer {
      text-align: center; padding: 6px 0 10px;
      font-size: 10px; color: rgba(255,255,255,.18);
      font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      letter-spacing: .04em; flex-shrink: 0;
    }

    /* Mobile */
    @media (max-width: 500px) {
      #ft-chat-panel { right:10px; left:10px; width:auto; bottom:82px; height:calc(100svh - 110px); max-height:540px; border-radius:12px; }
      #ft-chat-bubble { bottom:18px; right:18px; }
    }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ─────────────────────────────────────────────────
     HTML
  ───────────────────────────────────────────────── */
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <button id="ft-chat-bubble" aria-label="Open Finch Talent chat assistant">
      <div id="ft-badge"></div>
      <svg class="ft-icon-chat" width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
              stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <svg class="ft-icon-close" width="17" height="17" fill="none" viewBox="0 0 24 24">
        <path d="M18 6 6 18M6 6l12 12" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    </button>

    <div id="ft-chat-panel" role="dialog" aria-label="Finch Talent assistant">
      <div class="ft-header">
        <div class="ft-header-avatar"><div class="ft-header-dot"></div></div>
        <div class="ft-header-info">
          <div class="ft-header-name">Finch Talent</div>
          <div class="ft-header-sub"><span class="ft-online"></span>Recruitment Assistant</div>
        </div>
      </div>
      <div class="ft-messages" id="ft-messages"></div>
      <div class="ft-input-row">
        <textarea id="ft-input" rows="1" placeholder="Ask me anything…" aria-label="Chat message"></textarea>
        <button id="ft-send" aria-label="Send">
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24">
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"
                  stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      <div class="ft-footer">Powered by Finch Talent AI</div>
    </div>
  `;
  document.body.appendChild(wrap);

  /* ─────────────────────────────────────────────────
     ELEMENTS & STATE
  ───────────────────────────────────────────────── */
  const bubble    = document.getElementById('ft-chat-bubble');
  const panel     = document.getElementById('ft-chat-panel');
  const msgsEl    = document.getElementById('ft-messages');
  const inputEl   = document.getElementById('ft-input');
  const sendBtn   = document.getElementById('ft-send');
  const badge     = document.getElementById('ft-badge');

  let isOpen    = false;
  let isLoading = false;
  let greeted   = false;
  let history   = []; // { role, content }[]

  /* ─────────────────────────────────────────────────
     TOGGLE
  ───────────────────────────────────────────────── */
  function toggleChat() {
    isOpen = !isOpen;
    bubble.classList.toggle('open', isOpen);
    panel.classList.toggle('open', isOpen);
    if (isOpen) {
      badge.classList.remove('show');
      if (!greeted) {
        greeted = true;
        appendMsg('assistant', WELCOME);
      }
      setTimeout(() => inputEl.focus(), 260);
    }
  }
  bubble.addEventListener('click', toggleChat);

  /* ─────────────────────────────────────────────────
     MESSAGES
  ───────────────────────────────────────────────── */
  function appendMsg(role, text) {
    const row  = document.createElement('div');
    row.className = `ft-msg ${role}`;
    const bbl  = document.createElement('div');
    bbl.className = 'ft-bubble';
    bbl.textContent = text;
    row.appendChild(bbl);
    msgsEl.appendChild(row);
    scrollDown();
  }

  function showTyping() {
    const row = document.createElement('div');
    row.className = 'ft-typing-wrap';
    row.id = 'ft-typing';
    row.innerHTML = '<div class="ft-typing"><span></span><span></span><span></span></div>';
    msgsEl.appendChild(row);
    scrollDown();
  }

  function hideTyping() {
    const el = document.getElementById('ft-typing');
    if (el) el.remove();
  }

  function scrollDown() {
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  /* ─────────────────────────────────────────────────
     AUTO-RESIZE TEXTAREA
  ───────────────────────────────────────────────── */
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 96) + 'px';
  });

  /* ─────────────────────────────────────────────────
     SEND
  ───────────────────────────────────────────────── */
  async function send() {
    const text = inputEl.value.trim();
    if (!text || isLoading) return;

    inputEl.value = '';
    inputEl.style.height = 'auto';
    appendMsg('user', text);
    history.push({ role: 'user', content: text });

    isLoading = true;
    sendBtn.disabled = true;
    showTyping();

    try {
      const res  = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();
      hideTyping();

      if (!res.ok || data.error) throw new Error(data.error || 'Request failed');

      const reply = data.content;
      history.push({ role: 'assistant', content: reply });
      appendMsg('assistant', reply);
      if (!isOpen) badge.classList.add('show');

    } catch (err) {
      hideTyping();
      const msg = (err.message || '').toLowerCase().includes('api key')
        ? "I'm not quite set up yet — please check back soon or contact us directly."
        : "Sorry, I hit a problem. Try again or reach us through the contact form.";
      appendMsg('assistant', msg);
    }

    isLoading = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  sendBtn.addEventListener('click', send);
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });

})();
