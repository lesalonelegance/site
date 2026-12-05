// Carte de fidélité · Le Salon Élégance by Ouazzani — Cloudflare Pages Function, data in D1 (binding DB).
// POST /api/carte  {action, tel, name?, pin?}
//   get -> card or null · register -> card · stamp (PIN) · redeem (PIN, card full) · export (PIN) -> CSV
// Staff PIN: environment variable SALON_PIN (Pages → Settings → Variables and Secrets, type Secret).
const GOAL = 5, REWARD = 'Vernis permanent offert';

// numéros marocains : 06 12 34 56 78, +212 6…, 00212 6… → 0612345678
export function normTel(t) {
  let d = String(t || '').replace(/\D/g, '');
  if (d.startsWith('00212')) d = d.slice(5); else if (d.startsWith('212')) d = d.slice(3);
  if (d.length === 9) d = '0' + d;
  if (!/^0[5-7]\d{8}$/.test(d)) throw new Error('Numéro invalide');
  return d;
}

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const view = c => c && ({ name: c.name, stamps: c.stamps, gifts: c.gifts, goal: GOAL, reward: REWARD });
const now = () => new Date().toISOString();

async function checkPin(env, pin) {
  if (!env.SALON_PIN || String(pin || '') !== env.SALON_PIN) { await new Promise(r => setTimeout(r, 1200)); throw new Error('Code PIN incorrect'); }   // slow down guessing
}

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS cards (tel TEXT PRIMARY KEY, name TEXT NOT NULL, stamps INTEGER NOT NULL DEFAULT 0, gifts INTEGER NOT NULL DEFAULT 0, created TEXT, last_visit TEXT)',
  'CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT, tel TEXT, action TEXT, stamps INTEGER)',
];

export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Requête invalide' }, 400); }
  const db = env.DB;
  if (!db) return json({ error: 'Base de données non branchée' }, 500);
  const card = tel => db.prepare('SELECT * FROM cards WHERE tel = ?').bind(tel).first();
  const log = (tel, action, stamps) => db.prepare('INSERT INTO journal (date, tel, action, stamps) VALUES (?, ?, ?, ?)').bind(now(), tel, action, stamps);
  try {
    await db.batch(SCHEMA.map(s => db.prepare(s)));
    if (b.action === 'export') {
      await checkPin(env, b.pin);
      const { results } = await db.prepare('SELECT * FROM cards ORDER BY created').all();
      const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = ['Téléphone;Prénom;Tampons;Cadeaux reçus;Créée le;Dernière visite',
        ...results.map(c => [c.tel, c.name, c.stamps, c.gifts, c.created, c.last_visit].map(esc).join(';'))].join('\n');
      return new Response('﻿' + csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' } });
    }
    const tel = normTel(b.tel);
    switch (b.action) {
      case 'get': return json(view(await card(tel)));
      case 'register': {
        const name = String(b.name || '').trim().slice(0, 40);
        if (!name) throw new Error('Prénom manquant');
        const r = await db.prepare("INSERT OR IGNORE INTO cards (tel, name, stamps, gifts, created, last_visit) VALUES (?, ?, 0, 0, ?, '')").bind(tel, name, now()).run();
        if (r.meta.changes) await log(tel, 'Inscription', 0).run();
        return json(view(await card(tel)));
      }
      case 'stamp': {
        await checkPin(env, b.pin);
        const r = await db.prepare(`UPDATE cards SET stamps = MIN(${GOAL}, stamps + 1), last_visit = ? WHERE tel = ?`).bind(now(), tel).run();
        if (!r.meta.changes) throw new Error('Carte introuvable');
        const c = await card(tel); await log(tel, 'Tampon', c.stamps).run();
        return json(view(c));
      }
      case 'redeem': {
        await checkPin(env, b.pin);
        const r = await db.prepare(`UPDATE cards SET stamps = 0, gifts = gifts + 1 WHERE tel = ? AND stamps >= ${GOAL}`).bind(tel).run();   // atomic: only a full card
        if (!r.meta.changes) throw new Error((await card(tel)) ? "La carte n'est pas encore pleine" : 'Carte introuvable');
        await log(tel, 'Cadeau : ' + REWARD, 0).run();
        return json(view(await card(tel)));
      }
      default: return json({ error: 'Action inconnue' }, 400);
    }
  } catch (e) { return json({ error: e.message }, 400); }
}
