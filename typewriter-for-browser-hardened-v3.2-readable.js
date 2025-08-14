\
// Typewriter for Browser — Hardened v3.2
// EN UI, bottom-right toasts (inline), improved layout, speed 1–200, Char/Word mode,
// easing curves + smoothing verified, denylist + password/iframe block, 1000 chars, ≤60s timeout, 2s delay, ESC cancels.
(() => {
  const DENYLIST = [
    /(^|\.)mail\.google\.com$/i,/(^|\.)outlook\.office\.com$/i,/(^|\.)slack\.com$/i,
    /(^|\.)teams\.microsoft\.com$/i,/(^|\.)discord\.com$/i,/(^|\.)web\.whatsapp\.com$/i,
    /(^|\.)facebook\.com$/i,/(^|\.)x\.com$/i,/(^|\.)twitter\.com$/i,
    /(^|\.)paypal\.com$/i,/(^|\.)stripe\.com$/i,/(^|\.)mercadopago\.com$/i,
    /(^|\.)bank/i,/(^|\.)admin/i,/(^|\.)erp/i
  ];
  const MAX_CHARS = 1000, MAX_UNITS_PER_SEC = 200, GLOBAL_TIMEOUT_MS = 60_000;

  if (window._typer?.ui) { try{window._typer.ui.remove?.()}catch{} window._typer={running:false}; }

  const host = location.hostname;
  if (DENYLIST.some(rx => rx.test(host))) { alert(`For safety, this host is blocked: ${host}`); return; }

  // ---------- Toasts (bottom-right, inline) ----------
  let toastWrap=null, toastEl=null;
  function ensureToastWrap(){
    if (toastWrap && document.body.contains(toastWrap)) return;
    toastWrap = document.createElement('div');
    toastWrap.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483649;display:flex;flex-direction:column;gap:8px;pointer-events:none';
    document.body.appendChild(toastWrap);
  }
  function showToast(msg, withSpinner=false){
    ensureToastWrap();
    try{toastEl?.remove()}catch{}
    const t = document.createElement('div'); toastEl=t;
    t.style.cssText = 'pointer-events:auto;display:flex;align-items:center;gap:10px;background:rgba(20,22,26,.8);color:#e6e6e6;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:8px 12px;box-shadow:0 8px 24px rgba(0,0,0,.35);backdrop-filter:blur(6px);font:13px system-ui,-apple-system,Segoe UI,Roboto,Arial;opacity:.98;min-width:220px;position:relative';
    if (withSpinner){
      const sp=document.createElement('div');
      sp.style.cssText='width:14px;height:14px;border-radius:50%;border:2px solid #8b90a0;border-top-color:#336aea;animation:tyspin .9s linear infinite';
      if(!document.getElementById('tykf')){const st=document.createElement('style');st.id='tykf';st.textContent='@keyframes tyspin{to{transform:rotate(360deg)}}';document.head.appendChild(st);}
      t.appendChild(sp);
    }
    const d=document.createElement('div'); d.textContent=msg; d.style.cssText='flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    t.appendChild(d);
    toastWrap.appendChild(t);
  }
  function updateToast(msg){ if(!toastEl) return; const d=toastEl.querySelector('div:last-child'); d&&(d.textContent=msg); }
  function hideToast(){ try{toastEl?.remove()}catch{} }

  // ---------- UI (controls) ----------
  const overlay=document.createElement('div'); overlay.className='twp';
  const sh=overlay.attachShadow({mode:'open'});
  const st=document.createElement('style'); st.textContent = `
    :host{all:initial}
    .card{position:fixed;top:72px;left:50%;transform:translateX(-50%);z-index:2147483648;
      background:#2b2d31;color:#e6e6e6;border-radius:16px;padding:18px;width:min(760px,94vw);
      box-shadow:0 12px 28px rgba(0,0,0,.45);font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial;
      display:grid;grid-template-columns:1fr;gap:14px;box-sizing:border-box}
    .ta{width:100%;min-height:200px;background:#101318;color:#e6e6e6;border:3px solid #336aea;border-radius:12px;
      padding:14px;resize:none;font-size:15px;line-height:1.5;outline:none;box-sizing:border-box}
    .grid{display:grid;grid-template-columns: 1fr auto 1fr auto; grid-template-rows:auto auto; gap:12px; align-items:center}
    .label{font-size:15px}
    .range{appearance:none;width:100%;height:4px;background:#3a3d44;border-radius:999px;outline:none}
    .range::-webkit-slider-thumb{appearance:none;width:16px;height:16px;border-radius:50%;background:#336aea;border:none}
    .num{width:78px;background:#101318;color:#e6e6e6;border:1px solid #454955;border-radius:10px;padding:8px 10px;outline:none;text-align:center}
    .select{background:#101318;color:#e6e6e6;border:1px solid #454955;border-radius:10px;padding:8px 10px;outline:none}
    .row{display:flex;align-items:center;gap:10px}
    .actions{display:flex;gap:10px;justify-content:flex-end}
    .btn{border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px}
    .primary{background:#336aea;color:#fff}.primary:hover{filter:brightness(1.06)}
    .ghost{background:#3a3d44;color:#e6e6e6}.ghost:hover{background:#4a4e57}
    .meta{font-size:12px;color:#bfc3ca;text-align:center;margin-top:2px}
  `;
  sh.append(st);
  const card=document.createElement('div'); card.className='card';
  card.innerHTML = `
    <textarea class="ta" placeholder="Paste the text to type… (max. ${MAX_CHARS} chars)"></textarea>
    <div class="grid">
      <div class="label">Speed</div>
      <div class="row">
        <input class="range" type="range" min="1" max="${MAX_UNITS_PER_SEC}" value="20">
        <input class="num speed" type="number" min="1" max="${MAX_UNITS_PER_SEC}" value="20">
        <span class="muted">units/s</span>
      </div>
      <div class="label">Mode</div>
      <select class="select mode">
        <option value="chars" selected>Characters</option>
        <option value="words">Words</option>
      </select>

      <div class="label">Curve</div>
      <select class="select curve">
        <option value="linear">Linear</option>
        <option value="in">Ease-in</option>
        <option value="out">Ease-out</option>
        <option value="inout" selected>Ease-in-out</option>
      </select>

      <div class="label">Smoothing</div>
      <div class="row">
        <input class="range soft" type="range" min="0" max="100" value="60">
        <span class="softv">60%</span>
      </div>
    </div>

    <div class="row" style="justify-content:space-between;align-items:center">
      <div class="meta">Limits: ${MAX_CHARS} chars • ≤${MAX_UNITS_PER_SEC} units/s • 60s</div>
      <div class="actions">
        <button class="btn primary start">Start</button>
        <button class="btn ghost close">Close</button>
      </div>
    </div>

    <div class="meta">After “Start”: click the destination → wait 2s → typing begins. ESC to cancel.</div>
  `;
  sh.append(card); document.body.appendChild(overlay);

  // ---------- Helpers ----------
  const $ = s => card.querySelector(s);
  const TA=$('.ta'), RANGE=$('.range'), NUM=$('.speed'), MODE=$('.mode'),
        CURVE=$('.curve'), SOFT=$('.soft'), SOFTV=$('.softv'),
        BTN_START=$('.start'), BTN_CLOSE=$('.close');

  let escHandler=null, typingTimer=null, running=false, globalTimeoutTimer=null;

  function isTypable(el){ return !!el && (el.tagName==='INPUT' || el.tagName==='TEXTAREA' || el.isContentEditable); }
  function inAnyIframe(el){ try{const w=el.ownerDocument?.defaultView; return !!(w&&w.frameElement);}catch{return true;} }
  function isPassword(el){ return el.tagName==='INPUT' && (el.type||'').toLowerCase()==='password'; }

  function insertChunk(el, chunk){
    if (!el) return;
    if (el.tagName==='INPUT' || el.tagName==='TEXTAREA'){
      const s=el.selectionStart??el.value.length, e=el.selectionEnd??el.value.length;
      const v=el.value.slice(0,s)+chunk+el.value.slice(e), p=s+chunk.length;
      el.value=v; el.setSelectionRange?.(p,p);
      el.dispatchEvent(new InputEvent('input',{bubbles:true}));
    } else if (el.isContentEditable){
      const sel=getSelection(); const r=sel&&sel.rangeCount?sel.getRangeAt(0):null;
      if (r){ r.deleteContents(); r.insertNode(document.createTextNode(chunk)); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
      else { el.appendChild(document.createTextNode(chunk)); }
      el.dispatchEvent(new InputEvent('input',{bubbles:true}));
    }
  }

  function easeValue(curve, p){
    if (curve==='in') return p;
    if (curve==='out') return 1-p;
    if (curve==='inout') return Math.sin(Math.PI*p);
    return 1;
  }
  function nextDelay(i, N, baseMs, curve, smooth01){
    const prog = N<=1 ? 1 : i/(N-1);
    const minF = 1 - 0.8*smooth01;
    const factor = minF + (1-minF) * easeValue(curve, prog);
    return Math.max(5, baseMs / factor);
  }

  function finish(){
    running=false;
    clearTimeout(typingTimer); clearTimeout(globalTimeoutTimer);
    window.removeEventListener('keydown', escHandler, true);
    hideToast();
  }

  function tokenize(text, mode){
    if (mode==='words'){
      // Capture words + following spaces to preserve spacing/punctuation
      const chunks = [];
      const re = /\S+\s*/g; let m;
      while ((m = re.exec(text))){ chunks.push(m[0]); }
      return chunks;
    } else {
      return Array.from(text); // characters
    }
  }

  function typeFlow(text, unitsPerSec, target, curve, smoothVal, mode){
    running=true;
    const chunks = tokenize(text, mode);
    const N = chunks.length;
    const base = 1000/Math.max(1, unitsPerSec);
    let i = 0;
    escHandler = e => { if (e.key==='Escape') finish(); };
    window.addEventListener('keydown', escHandler, true);

    showToast('Typing… • ESC to cancel', true);
    globalTimeoutTimer = setTimeout(() => { showToast('⏱️ Timed out (60s).'); finish(); }, GLOBAL_TIMEOUT_MS);

    const step = () => {
      if (!running) return;
      if (i>=N){ showToast('✔ Done'); setTimeout(hideToast,1200); finish(); return; }
      insertChunk(target, chunks[i++]);
      const d = nextDelay(i, N, base, curve, (smoothVal||0)/100);
      typingTimer = setTimeout(step, d);
    };
    step();
  }

  // ---------- Bindings ----------
  RANGE.addEventListener('input', ()=>{ NUM.value=RANGE.value; });
  NUM.addEventListener('input', ()=>{
    let v=parseInt(NUM.value||'0',10);
    v = isNaN(v) ? 1 : Math.min(MAX_UNITS_PER_SEC, Math.max(1, v));
    NUM.value = v; RANGE.value = v;
  });
  SOFT.addEventListener('input', ()=>{ SOFTV.textContent = `${SOFT.value}%`; });
  BTN_CLOSE.addEventListener('click', ()=>{ finish(); overlay.remove(); });
  card.addEventListener('click', e=>e.stopPropagation());

  BTN_START.addEventListener('click', ()=>{
    let text = (TA.value||'').slice(0, MAX_CHARS).trim();
    let units = Math.min(MAX_UNITS_PER_SEC, Math.max(1, parseFloat(NUM.value)||20));
    const curve = CURVE.value, smooth = parseFloat(SOFT.value)||0, mode = MODE.value;
    if (!text){ alert('Please paste some text.'); return; }

    overlay.remove();
    showToast('Click the destination field… then 2s • ESC to cancel', true);

    const clickOnce = (ev) => {
      let target = ev.target;
      for (let n=target; n && n!==document.body; n=n.parentElement){
        if (isTypable(n)){ target=n; break; }
      }
      if (!isTypable(target)){ showToast('Not a text field. Try again.'); return; }
      if (inAnyIframe(target)){ showToast('Blocked in iframes for safety.'); return; }
      if (isPassword(target)){ showToast('Blocked on password fields.'); return; }
      document.removeEventListener('click', clickOnce, true);

      showToast('Starting in 2s…', true);
      setTimeout(()=>{ try{target.focus?.()}catch{} typeFlow(text, units, target, curve, smooth, mode); }, 2000);
    };
    document.addEventListener('click', clickOnce, true);
  });

  window._typer = { running:false, stop:()=>{ finish(); try{overlay.remove?.()}catch{}; try{toastWrap?.remove?.()}catch{} }, ui:overlay };
})();
