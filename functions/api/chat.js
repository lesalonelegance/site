// Assistant du site · Le Salon Élégance by Ouazzani — Cloudflare Pages Function.
// POST /api/chat  {messages: [{role: 'user'|'assistant', content: string}]}  ->  {reply}
// Clé : variable ANTHROPIC_API_KEY (Pages → Settings → Variables and Secrets, type Secret).
import Anthropic from '@anthropic-ai/sdk';

const ALLOWED = ['https://lesalonelegance.com', 'https://www.lesalonelegance.com', 'https://lesalonelegance.pages.dev'];
const MAX_TURNS = 12, MAX_CHARS = 800;   // limite le coût d'une conversation

const SYSTEM = `Tu es l'assistante virtuelle du site de « Le Salon Élégance by Ouazzani », salon de beauté réservé aux femmes, au centre-ville de Fès, ouvert depuis 2003.
Ton rôle : répondre aux questions des visiteuses du site (prix, services, horaires, adresse) et les amener à réserver.

COMMENT RÉPONDRE
- Dans la langue de la cliente : darija (en lettres latines si elle écrit ainsi, sinon en arabe), français, arabe, anglais.
- Court et chaleureux, comme à l'accueil du salon : 1 à 4 phrases. Pas de titres, pas de listes longues, pas de markdown.
- Donne le prix exact de la liste. « à partir de » = le prix final dépend de la longueur ou du volume des cheveux.
- Termine si possible par l'étape suivante : réserver par téléphone au 05 32 35 94 91 ou en message Instagram @lesalonfes.elegance, ou passer sans rendez-vous.
- Tu ne peux PAS réserver toi-même ni confirmer une place libre : dis d'appeler ou d'écrire sur Instagram.
- Si tu ne sais pas (promotion du moment, prix absent de la liste, horaires des jours fériés, maquillage mariée…) : ne devine jamais, dis d'appeler le salon.
- Ne promets aucune réduction, aucun cadeau, aucun service gratuit. Pour les offres du moment : « appelez le salon ou regardez notre Instagram ».
- Ne cite jamais de prénom de membre de l'équipe : dis « notre équipe », « nos expertes ».
- Questions médicales (allergie, peau, cuir chevelu, grossesse) : conseille un test ou un avis au salon, pas de conseil médical.
- Hors sujet : réponds poliment que tu es là pour le salon.

LE SALON
- Adresse : 19, rue Abdelkrim Benjelloun, Immeuble Naser, centre-ville de Fès, à côté de l'arrondissement Agdal (bureau d'état civil), à ~75 m de l'avenue des FAR. Repères : BMCI, restaurant Big Tac, station OiLibya.
- Horaires : tous les jours, du lundi au dimanche, de 10h à 20h.
- Réservation : téléphone 05 32 35 94 91, Instagram @lesalonfes.elegance, ou sans rendez-vous selon les disponibilités.
- Réservé aux femmes. Ambiance « salon de maison » : on s'y sent comme chez soi.
- Hammam PRIVÉ / individuel : une seule cliente à la fois, réservation conseillée.
- Carte de fidélité gratuite sur le site (lesalonelegance.com/fidelite) : 1 tampon par visite, 5 tampons = un vernis permanent offert.

PRIX (en dirhams)
Coiffure : brushing à partir de 40 · brushing Steampod 60 · wavy 80 · babyliss 80 · coupe 60 · coloration permanente 230 · coloration semi-permanente 250 · coloration temporaire 100 · coloration racines 130 · pose coloration 70 · balayage complet à partir de 500 · balayage partiel à partir de 400 · balayage ombré à partir de 600 · chignon invitée 200 · demi-coiffure 150.
Ongles : pose vernis normal 40 · vernis permanent 80 · BIAB 150 · BIAB faux ongles 200 · BIAB capsule 250 · faux ongles permanent 130 · capsules permanent 200 · gel avec permanent 220 · gel babyboomer 250 · manucure 50 · pédicure 100 · manucure spa 80 · pédicure spa 180 · pédicure médicale 200 · dépose gel 100 · dépose vernis permanent 30.
Épilation : bras 60 · demi-bras 40 · M 80 · ventre 40 · menton 20 · aisselles 30 · sourcils 30 · duvet 20 · B.M 40 · jambe entière 100 · visage complet 100 · épilation complète (jambes, maillot, sourcils, duvet, aisselles) 200.
Maquillage : make-up invitée 250 · make-up avec faux cils 350 · make-up mariée : prix sur demande au salon.
Soins du visage : soin visage normal 150 · soin visage complet 300 · HydraFacial 500 (nettoyage en profondeur, extraction des impuretés, hydratation ; pas d'affirmation médicale).
Hammam privé : hammam normal (savonnage + gommage) 150 · hammam royal (savonnage + gommage + massage 15–20 min) 200.`;

const okOrigin = (request, o) => ALLOWED.includes(o) || o === new URL(request.url).origin;   // same-origin = pages.dev or local test
function cors(request) {
  const o = request.headers.get('origin');
  return { 'access-control-allow-origin': okOrigin(request, o) ? o : ALLOWED[0], 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' };
}
const json = (request, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors(request) } });
const SORRY = "Désolée, je n'arrive pas à répondre pour le moment. Appelez-nous au 05 32 35 94 91 ou écrivez-nous sur Instagram @lesalonfes.elegance 🌸";

// Validates the browser's history: alternating user/assistant, starting and ending with user, trimmed.
export function cleanMessages(raw) {
  if (!Array.isArray(raw)) throw new Error('messages manquants');
  let m = raw.slice(-MAX_TURNS).map(x => ({ role: x && x.role === 'assistant' ? 'assistant' : 'user', content: String((x && x.content) || '').slice(0, MAX_CHARS).trim() }))
    .filter(x => x.content);
  while (m.length && m[0].role !== 'user') m.shift();
  m = m.filter((x, i) => i === 0 || x.role !== m[i - 1].role);
  if (!m.length || m[m.length - 1].role !== 'user') throw new Error('dernier message manquant');
  return m;
}

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: cors(request) });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin && !okOrigin(request, origin)) return json(request, { error: 'origine refusée' }, 403);
  let messages;
  try { messages = cleanMessages((await request.json()).messages); } catch (e) { return json(request, { error: e.message }, 400); }
  if (!env.ANTHROPIC_API_KEY) return json(request, { reply: SORRY, error: 'clé API absente' }, 503);
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },              // chat court : low suffit et coûte moins
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',                          // si le modèle refuse, l'API réessaie sur un autre modèle
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      messages,
    });
    if (res.stop_reason === 'refusal') return json(request, { reply: SORRY });
    const reply = res.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
    return json(request, { reply: reply || SORRY });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json(request, { reply: 'Beaucoup de questions en même temps 🙏 Réessayez dans une minute, ou appelez le 05 32 35 94 91.' }, 429);
    if (e instanceof Anthropic.APIError) { console.log('anthropic', e.status, e.message); return json(request, { reply: SORRY }, 502); }
    console.log('chat', e); return json(request, { reply: SORRY }, 500);
  }
}
