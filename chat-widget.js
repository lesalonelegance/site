// Bulle « Une question ? » du site — assistant GRATUIT sans IA : boutons + mots-clés (fr, darija, arabe, anglais).
// Prix, horaires, adresse : à modifier ici (section PRIX / T). Inclus par <script src="/chat-widget.js" defer>.
(() => {
  const TEL = '05 32 35 94 91', TEL_URL = 'tel:+212532359491';
  const MAPS = 'https://share.google/95vQ137T0D1SVb2Rx', INSTA = 'https://instagram.com/lesalonfes.elegance';

  // PRIX (dh) — même liste que la page d'accueil
  const PRIX = {
    coiffure: ['Coiffure', 'Brushing : à partir de 40 dh\nBrushing Steampod : 60 dh\nWavy : 80 dh · Babyliss : 80 dh\nCoupe : 60 dh\nChignon invitée : 200 dh · Demi-coiffure : 150 dh'],
    couleur: ['Coloration', 'Coloration permanente : 230 dh\nSemi-permanente : 250 dh · Temporaire : 100 dh\nRacines : 130 dh · Pose coloration : 70 dh\nBalayage complet : à partir de 500 dh\nBalayage partiel : à partir de 400 dh · Ombré : à partir de 600 dh'],
    ongles: ['Ongles', 'Pose vernis normal : 40 dh\nVernis permanent : 80 dh\nBIAB : 150 dh · BIAB faux ongles : 200 dh · BIAB capsule : 250 dh\nFaux ongles permanent : 130 dh · Capsules permanent : 200 dh\nGel avec permanent : 220 dh · Gel babyboomer : 250 dh\nDépose gel : 100 dh · Dépose vernis permanent : 30 dh'],
    mains: ['Manucure & pédicure', 'Manucure : 50 dh · Manucure spa : 80 dh\nPédicure : 100 dh · Pédicure spa : 180 dh\nPédicure médicale : 200 dh'],
    epil: ['Épilation', 'Sourcils : 30 dh · Duvet : 20 dh · Menton : 20 dh\nAisselles : 30 dh · Ventre : 40 dh · B.M : 40 dh · M : 80 dh\nDemi-bras : 40 dh · Bras : 60 dh\nJambe entière : 100 dh · Visage complet : 100 dh\nÉpilation complète (jambes, maillot, sourcils, duvet, aisselles) : 200 dh'],
    makeup: ['Maquillage', 'Make-up invitée : 250 dh\nMake-up avec faux cils : 350 dh\nMake-up mariée : prix sur demande, appelez le ' + TEL],
    visage: ['Soins du visage', 'Soin visage normal : 150 dh\nSoin visage complet : 300 dh\nHydraFacial : 500 dh'],
    hammam: ['Hammam privé', 'Hammam privé, une seule cliente à la fois.\nHammam normal (savonnage + gommage) : 150 dh\nHammam royal (savonnage + gommage + massage 15–20 min) : 200 dh\nRéservation conseillée.'],
  };
  // mots-clés (sans accents, minuscules) → catégorie de prix
  const SERVICES = {
    hammam: ['hammam', 'hamam', '7mam', 'hmam', 'حمام', 'gommage', 'massage', 'savonnage'],
    visage: ['hydrafacial', 'hydra', 'visage', 'soin', 'peau', 'facial', 'وجه', 'بشرة'],
    makeup: ['maquillage', 'makeup', 'make up', 'make-up', 'maquiage', 'mekyaj', 'makiyaj', 'ماكياج', 'مكياج', 'mariee', 'mariage', '3rosa', 'aroussa', 'عروسة', 'عرس', 'cils'],
    couleur: ['coloration', 'couleur', 'balayage', 'meche', 'ombre', 'sabgha', 'sbagha', 'صباغة', 'racine', 'blond'],
    coiffure: ['brushing', 'brushin', 'wavy', 'babyliss', 'coupe', 'coiffure', 'cheveux', 'cha3r', 'cha3er', 'شعر', 'chignon', 'steampod', 'hair'],
    mains: ['manucure', 'pedicure', 'pedi', 'mani', 'pieds', 'pied', 'rjlin', 'رجلين'],
    ongles: ['vernis', 'ongle', 'nails', 'nail', 'biab', 'gel', 'capsule', 'faux ongles', 'dfar', 'ظفار', 'أظافر', 'فيرني'],
    epil: ['epilation', 'sourcil', '7wajeb', 'hwajeb', 'حواجب', 'duvet', 'zghb', 'zghab', 'cire', 'wax', 'halawa', '7lawa', 'حلاوة', 'aisselle', 'jambe', 'bras', 'menton', 'maillot', 'ازالة'],
  };
  const INTENTS = {
    adresse: ['adresse', 'address', 'localisation', 'location', 'situe', 'trouver', 'blasa', 'blassa', 'fin kayn', 'fin jat', 'feen', 'fayn', 'فين', 'عنوان', 'بلاصة', 'maps', 'map', 'gps', 'plan', 'where', 'ou etes', 'etes ou', 'ou se trouve', 'ou vous', 'ou est', 'c est ou', 'ou c est'],
    horaires: ['horaire', 'heure', 'ouvert', 'ouvre', 'ferme', 'dimanche', 'wa9t', 'wa9tach', 'fo9ach', 'imta', 'm7lol', 'mhlol', 'وقت', 'الساعة', 'مفتوح', 'مسدود', 'open', 'hours', 'close', 'when'],
    rdv: ['rendez', 'rdv', 'reserv', 'booking', 'book', '7jz', 'hjz', '7ajz', 'حجز', 'موعد', 'numero', 'telephone', 'tel', 'whatsapp', 'appeler', 'contact', 'nmra', 'نمرة', 'رقم'],
    promo: ['promo', 'offre', 'remise', 'reduction', 'solde', 'pack', 'tkhfid', 'تخفيض', 'عرض', 'discount', 'offer'],
    homme: ['homme', 'rjal', 'rajel', 'رجال', 'راجل', 'men ', 'man '],
    prix: ['prix', 'tarif', 'combien', 'cout', 'chhal', 'ch7al', 'bch7al', 'bchhal', 'b ch7al', 'taman', 'thaman', 'tamane', 'بشحال', 'شحال', 'ثمن', 'الثمن', 'الاثمنة', 'price', 'cost', 'how much'],
  };

  const L = {
    fr: { btn: 'Une question ?', hi: 'Bonjour 🌸 Que voulez-vous savoir ?', ph: 'Écrivez votre question…', send: 'Envoyer', close: 'Fermer',
          note: 'Assistant automatique · pour réserver, appelez le ' + TEL,
          chips: { prix: '💅 Prix', adresse: '📍 Adresse', horaires: '🕙 Horaires', rdv: '📞 Réserver' }, choose: 'Quel service ?',
          adresse: '📍 19, rue Abdelkrim Benjelloun, Immeuble Naser, centre-ville de Fès, à côté de l’arrondissement Agdal (bureau d’état civil), à 75 m de l’avenue des FAR. Repères : BMCI, Big Tac, station OiLibya.',
          horaires: '🕙 Ouvert tous les jours, du lundi au dimanche, de 10h à 20h.',
          rdv: '📞 Pour réserver : appelez le ' + TEL + ' ou écrivez-nous sur Instagram. Vous pouvez aussi passer sans rendez-vous, selon les disponibilités.',
          promo: '✨ Pour les offres du moment, appelez le ' + TEL + ' ou regardez notre Instagram.',
          homme: 'Le Salon est réservé aux femmes 🌸', unknown: 'Je n’ai pas bien compris 🙏 Choisissez un bouton, ou appelez le ' + TEL + '.',
          more: 'Pour réserver : ' + TEL, links: { maps: 'Ouvrir Google Maps', tel: 'Appeler', insta: 'Instagram' }, prixHead: 'Prix' },
    ar: { btn: 'عندك سؤال؟', hi: 'مرحبا 🌸 شنو بغيتي تعرفي؟', ph: 'كتبي سؤالك…', send: 'إرسال', close: 'إغلاق',
          note: 'مساعد أوتوماتيكي · للحجز عيطي ل ' + TEL,
          chips: { prix: '💅 الأثمنة', adresse: '📍 العنوان', horaires: '🕙 الأوقات', rdv: '📞 الحجز' }, choose: 'أشمن خدمة؟',
          adresse: '📍 19، زنقة عبد الكريم بنجلون، عمارة ناصر، وسط مدينة فاس، حدا مقاطعة أكدال (الحالة المدنية)، 75 متر من شارع الجيش الملكي. قريب من BMCI و Big Tac و محطة OiLibya.',
          horaires: '🕙 مفتوحين كل يوم، من الإثنين حتى الأحد، من 10 الصباح حتى 8 ديال الليل.',
          rdv: '📞 للحجز: عيطي ل ' + TEL + ' ولا كتبي لينا فإنستغرام. ولا دوزي بلا موعد حسب التوفر.',
          promo: '✨ على العروض ديال دابا، عيطي ل ' + TEL + ' ولا شوفي الإنستغرام ديالنا.',
          homme: 'الصالون خاص بالنساء فقط 🌸', unknown: 'ما فهمتش مزيان 🙏 ختاري زر، ولا عيطي ل ' + TEL + '.',
          more: 'للحجز: ' + TEL, links: { maps: 'Google Maps', tel: 'اتصلي', insta: 'Instagram' }, prixHead: 'الأثمنة' },
    en: { btn: 'A question?', hi: 'Hello 🌸 What would you like to know?', ph: 'Type your question…', send: 'Send', close: 'Close',
          note: 'Automatic assistant · to book, call ' + TEL,
          chips: { prix: '💅 Prices', adresse: '📍 Address', horaires: '🕙 Hours', rdv: '📞 Book' }, choose: 'Which service?',
          adresse: '📍 19, rue Abdelkrim Benjelloun, Immeuble Naser, Fès city centre, next to the Agdal district office, 75 m from Avenue des FAR. Landmarks: BMCI, Big Tac, OiLibya station.',
          horaires: '🕙 Open every day, Monday to Sunday, 10am to 8pm.',
          rdv: '📞 To book: call ' + TEL + ' or message us on Instagram. Walk-ins welcome when we have availability.',
          promo: '✨ For current offers, call ' + TEL + ' or check our Instagram.',
          homme: 'The Salon is for women only 🌸', unknown: 'Sorry, I didn’t understand 🙏 Pick a button, or call ' + TEL + '.',
          more: 'To book: ' + TEL, links: { maps: 'Open Google Maps', tel: 'Call', insta: 'Instagram' }, prixHead: 'Prices' },
  };
  const lang = (typeof document !== 'undefined' && (document.documentElement.lang || 'fr').slice(0, 2)) || 'fr', T = L[lang] || L.fr;

  const norm = s => ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
  const has = (t, words) => words.some(w => /[؀-ۿ\d]/.test(w) ? t.includes(w) : w.length <= 3 ? t.includes(' ' + w + ' ') : t.includes(' ' + w.trim()));   // latin: start of a word (soin ≠ besoin); arabic and darija with digits: anywhere (ال…, l7wajeb)
  const priceReply = keys => ({ text: keys.slice(0, 3).map(k => `${T.prixHead} · ${PRIX[k][0]}\n${PRIX[k][1]}`).join('\n\n') + '\n\n' + T.more, chips: ['prix', 'rdv'], links: ['tel'] });
  const MAIN = ['prix', 'adresse', 'horaires', 'rdv'];

  // Answer for a typed question or a button id. Pure: returns {text, chips, links, cats?}.
  function reply(input) {
    if (PRIX[input]) return priceReply([input]);
    if (input === 'prix') return { text: T.choose, cats: Object.keys(PRIX) };
    if (input === 'adresse') return { text: T.adresse, chips: ['horaires', 'rdv'], links: ['maps'] };
    if (input === 'horaires') return { text: T.horaires, chips: ['adresse', 'rdv'] };
    if (input === 'rdv') return { text: T.rdv, chips: ['prix', 'adresse'], links: ['tel', 'insta'] };
    const t = norm(input);
    const services = Object.keys(SERVICES).filter(k => has(t, SERVICES[k]));
    if (has(t, INTENTS.homme)) return { text: T.homme, chips: MAIN };
    if (services.length) return priceReply(services);
    for (const k of ['adresse', 'horaires', 'rdv']) if (has(t, INTENTS[k])) return reply(k);
    if (has(t, INTENTS.promo)) return { text: T.promo, chips: MAIN, links: ['tel', 'insta'] };
    if (has(t, INTENTS.prix)) return reply('prix');
    return { text: T.unknown, chips: MAIN, links: ['tel'] };
  }
  if (typeof window === 'undefined') { module.exports = { reply }; return; }   // node self-check

  const css = `
  .sc-btn{position:fixed;left:18px;bottom:22px;z-index:70;border:0;border-radius:999px;padding:13px 18px;background:#7A1C2E;color:#fff;font:600 15px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}
  .sc-btn:focus-visible,.sc-panel button:focus-visible,.sc-panel a:focus-visible{outline:3px solid #F5C85A;outline-offset:2px}
  .sc-panel{position:fixed;left:18px;bottom:22px;z-index:71;width:min(370px,calc(100vw - 24px));height:min(560px,calc(100vh - 110px));display:none;flex-direction:column;background:#FBF7F0;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.3);overflow:hidden;font:15px/1.45 system-ui,sans-serif;color:#2A2522}
  .sc-panel.open{display:flex}
  .sc-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:#7A1C2E;color:#fff;font-weight:600}
  .sc-head button{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:2px 6px}
  .sc-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
  .sc-m{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
  .sc-bot{align-self:flex-start;background:#fff;border:1px solid rgba(46,46,48,.12)}
  .sc-me{align-self:flex-end;background:#D9A23A;color:#fff}
  .sc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}
  .sc-chips button,.sc-chips a{border:1px solid #7A1C2E;background:#fff;color:#7A1C2E;border-radius:999px;padding:7px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;text-decoration:none}
  .sc-chips a{background:#7A1C2E;color:#fff}
  .sc-form{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(46,46,48,.12);background:#fff}
  .sc-form input{flex:1;min-width:0;border:1px solid rgba(46,46,48,.25);border-radius:999px;padding:10px 14px;font:inherit}
  .sc-form button{border:0;border-radius:999px;padding:0 16px;background:#7A1C2E;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}
  .sc-note{font-size:11px;color:#6A6A6E;text-align:center;padding:0 10px 8px;background:#fff}
  [dir=rtl] .sc-btn,[dir=rtl] .sc-panel{left:auto;right:18px}
  [dir=rtl] .sc-bot,[dir=rtl] .sc-chips{align-self:flex-end}[dir=rtl] .sc-me{align-self:flex-start}
  @media (max-width:700px){.sc-btn{bottom:84px}.sc-panel{left:12px;bottom:12px;height:calc(100vh - 90px)}[dir=rtl] .sc-panel{right:12px}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const btn = Object.assign(document.createElement('button'), { className: 'sc-btn', type: 'button', textContent: '💬 ' + T.btn });
  btn.setAttribute('aria-haspopup', 'dialog');
  const panel = document.createElement('div');
  panel.className = 'sc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T.btn);
  panel.innerHTML = `<div class="sc-head"><span>Le Salon Élégance</span><button type="button" aria-label="${T.close}">×</button></div>
    <div class="sc-log" aria-live="polite"></div>
    <form class="sc-form"><input maxlength="300" autocomplete="off" aria-label="${T.ph}" placeholder="${T.ph}"><button>${T.send}</button></form>
    <div class="sc-note">${T.note}</div>`;
  document.body.append(btn, panel);
  const log = panel.querySelector('.sc-log'), form = panel.querySelector('form'), input = form.querySelector('input');
  const URLS = { maps: MAPS, tel: TEL_URL, insta: INSTA };

  const bubble = (text, me) => { const d = document.createElement('div'); d.className = 'sc-m ' + (me ? 'sc-me' : 'sc-bot'); d.textContent = text; log.append(d); };
  function bot(r) {
    bubble(r.text);
    const row = document.createElement('div'); row.className = 'sc-chips';
    (r.links || []).forEach(k => { const a = document.createElement('a'); a.href = URLS[k]; a.textContent = T.links[k]; if (k !== 'tel') { a.target = '_blank'; a.rel = 'noopener'; } row.append(a); });
    (r.cats || []).forEach(k => row.append(chip(PRIX[k][0], k)));
    (r.chips || []).forEach(k => row.append(chip(T.chips[k], k)));
    if (row.children.length) log.append(row);
    log.scrollTop = log.scrollHeight;
  }
  function chip(label, id) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    b.onclick = () => { bubble(label, true); bot(reply(id)); };
    return b;
  }
  let started = false;
  const open = v => {
    panel.classList.toggle('open', v); btn.style.display = v ? 'none' : '';
    if (v && !started) { started = true; bot({ text: T.hi, chips: MAIN }); }
    v ? input.focus() : btn.focus();
  };
  btn.onclick = () => open(true);
  panel.querySelector('.sc-head button').onclick = () => open(false);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  form.onsubmit = e => {
    e.preventDefault();
    const text = input.value.trim(); if (!text) return;
    input.value = ''; bubble(text, true); bot(reply(text));
  };
})();
