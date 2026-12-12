// Bulle « Une question ? » du site — parle à /api/chat (Cloudflare Pages Function). Inclus par <script src="/chat-widget.js" defer>.
(() => {
  const API = /(^|\.)lesalonelegance\.com$/.test(location.hostname) ? 'https://lesalonelegance.pages.dev/api/chat' : '/api/chat';   // the site itself is on GitHub Pages
  const L = { fr: ['Une question ?', 'Bonjour 🌸 Je suis l’assistante du Salon. Une question sur nos prix, nos services ou nos horaires ?', 'Écrivez votre message…', 'Envoyer', 'Fermer', 'Assistante du Salon · réponses automatiques, à vérifier par téléphone'],
              ar: ['عندك سؤال؟', 'مرحبا 🌸 أنا المساعدة ديال الصالون. عندك سؤال على الأثمنة، الخدمات ولا الأوقات؟', 'اكتبي رسالتك…', 'إرسال', 'إغلاق', 'مساعدة الصالون · أجوبة أوتوماتيكية، تأكدي بالهاتف'],
              en: ['A question?', 'Hello 🌸 I’m the Salon’s assistant. Any question about prices, services or opening hours?', 'Type your message…', 'Send', 'Close', 'Salon assistant · automatic answers, please confirm by phone'] };
  const lang = (document.documentElement.lang || 'fr').slice(0, 2), T = L[lang] || L.fr;
  const KEY = 'salon-chat';
  let history = []; try { history = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch {}

  const css = `
  .sc-btn{position:fixed;left:18px;bottom:22px;z-index:70;border:0;border-radius:999px;padding:13px 18px;background:#7A1C2E;color:#fff;font:600 15px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}
  .sc-btn:focus-visible,.sc-panel button:focus-visible{outline:3px solid #F5C85A;outline-offset:2px}
  .sc-panel{position:fixed;left:18px;bottom:22px;z-index:71;width:min(370px,calc(100vw - 24px));height:min(540px,calc(100vh - 110px));display:none;flex-direction:column;background:#FBF7F0;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.3);overflow:hidden;font:15px/1.45 system-ui,sans-serif;color:#2A2522}
  .sc-panel.open{display:flex}
  .sc-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#7A1C2E;color:#fff;font-weight:600}
  .sc-head button{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px}
  .sc-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
  .sc-m{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
  .sc-bot{align-self:flex-start;background:#fff;border:1px solid rgba(46,46,48,.12)}
  .sc-me{align-self:flex-end;background:#D9A23A;color:#fff}
  .sc-dots{opacity:.6}
  .sc-form{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(46,46,48,.12);background:#fff}
  .sc-form input{flex:1;min-width:0;border:1px solid rgba(46,46,48,.25);border-radius:999px;padding:10px 14px;font:inherit}
  .sc-form button{border:0;border-radius:999px;padding:0 16px;background:#7A1C2E;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}
  .sc-form button:disabled{opacity:.5}
  .sc-note{font-size:11px;color:#6A6A6E;text-align:center;padding:0 10px 8px;background:#fff}
  [dir=rtl] .sc-btn,[dir=rtl] .sc-panel{left:auto;right:18px}
  @media (max-width:700px){.sc-btn{bottom:84px}.sc-panel{left:12px;bottom:12px;height:calc(100vh - 90px)}[dir=rtl] .sc-panel{right:12px}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const btn = Object.assign(document.createElement('button'), { className: 'sc-btn', type: 'button', textContent: '💬 ' + T[0] });
  btn.setAttribute('aria-haspopup', 'dialog');
  const panel = document.createElement('div');
  panel.className = 'sc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T[0]);
  panel.innerHTML = `<div class="sc-head"><span>Le Salon Élégance</span><button type="button" aria-label="${T[4]}">×</button></div>
    <div class="sc-log" aria-live="polite"></div>
    <form class="sc-form"><input maxlength="800" autocomplete="off" aria-label="${T[2]}" placeholder="${T[2]}"><button>${T[3]}</button></form>
    <div class="sc-note">${T[5]}</div>`;
  document.body.append(btn, panel);
  const log = panel.querySelector('.sc-log'), form = panel.querySelector('form'), input = form.querySelector('input'), send = form.querySelector('button');

  const add = (text, who) => {   // textContent only: replies are never rendered as HTML
    const d = document.createElement('div'); d.className = 'sc-m ' + (who === 'user' ? 'sc-me' : 'sc-bot'); d.textContent = text;
    log.append(d); log.scrollTop = log.scrollHeight; return d;
  };
  const render = () => { log.textContent = ''; add(T[1], 'assistant'); history.forEach(m => add(m.content, m.role)); };
  const open = v => { panel.classList.toggle('open', v); btn.style.display = v ? 'none' : ''; if (v) { render(); input.focus(); } else btn.focus(); };
  btn.onclick = () => open(true);
  panel.querySelector('.sc-head button').onclick = () => open(false);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });

  form.onsubmit = async e => {
    e.preventDefault();
    const text = input.value.trim(); if (!text || send.disabled) return;
    input.value = ''; send.disabled = true;
    history.push({ role: 'user', content: text }); add(text, 'user');
    const wait = add('…', 'assistant'); wait.classList.add('sc-dots');
    let reply;
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history }) });
      reply = (await r.json()).reply;
    } catch {}
    reply = reply || 'Désolée, problème de connexion. Appelez-nous au 05 32 35 94 91 🌸';
    wait.remove(); add(reply, 'assistant');
    history.push({ role: 'assistant', content: reply }); history = history.slice(-12);
    try { sessionStorage.setItem(KEY, JSON.stringify(history)); } catch {}
    send.disabled = false; input.focus();
  };
})();
