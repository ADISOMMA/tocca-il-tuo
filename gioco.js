import { SIMBOLI } from './simboli.js?5';
import { DURATA, CAMBIO, PAUSA, MASSIMO, mazzo, coppia, classifica, pulisci } from './regole.js?5';
import { collega } from './rete.js?5';
import { apriAiuto, chiudiAiuto } from './aiuto.js?5';
import { coriandoli, conta, piu, calmo } from './effetti.js?5';

const app = document.getElementById('app');
const $ = s => app.querySelector(s);
const ATTESA = 5000;                       // tempo per posare i telefoni
const LETTERE = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const valido = s => Number.isInteger(s) && s >= 0 && s < MASSIMO;
const codicePulito = t => String(t || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

/* ---------- memoria: se la pagina si ricarica, si torna nella stessa partita ---------- */
// La copia in localStorage serve a chi ha chiuso la scheda per sbaglio: vale 10 minuti.
const leggi = () => { try {
  const v = JSON.parse(sessionStorage.getItem('partita')); if (v) return v;
  const l = JSON.parse(localStorage.getItem('partita')); return l && Date.now() - l.ora < 600000 ? l : null;
} catch { return null; } };
let uscito = false;
const salva = () => { if (!uscito) try {
  const t = JSON.stringify({ io, stanza, capo, st: capo ? st : null, conti, ora: Date.now() });
  sessionStorage.setItem('partita', t); localStorage.setItem('partita', t);
} catch {} };

let io = Math.random().toString(36).slice(2, 10);
let stanza = '', capo = false, rete = null;
let st = null;        // stato della partita: lo decide solo il telefono che l'ha creata
let voglio = -1;      // simbolo richiesto
let conti = { r: 0, c: {} };
let ultimo = 0;       // ultima notizia dal capo
let partita = null, vista = '', battito = 0;
const sentiti = {};   // capo: quando ho sentito ciascuno

/* ---------- suoni e schermo acceso ---------- */
let audio, muto = false;
try { muto = localStorage.getItem('muto') === '1'; } catch {}
const sveglia = () => { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); } catch {} schermo(); };
function suona(f, d = .08, tipo = 'square', quando = 0) {
  if (muto || !audio || audio.state !== 'running') return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + quando;
  o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
}
let blocco;
async function schermo() { try { if (stanza && (!blocco || blocco.released)) blocco = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { schermo(); rete?.sveglia(); pulsa(); } });
document.addEventListener('pointerdown', sveglia, true);
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- niente uscite per sbaglio ---------- */
// "Indietro" (tasto o gesto dal bordo) consuma una voce finta della cronologia e si resta qui.
const guardia = () => { if (stanza && !uscito && history.state !== 'guardia') history.pushState('guardia', '', '?stanza=' + stanza); };
window.addEventListener('popstate', () => { chiudiAiuto(); guardia(); });
window.addEventListener('beforeunload', e => { if (vista === 'campo') e.preventDefault(); });
// Schermo intero dove il browser lo permette: spariscono le barre. Va chiesto dentro un tocco.
const aTuttoSchermo = () => document.fullscreenElement || document.webkitFullscreenElement || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone;
function schermoIntero() {
  const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!stanza || uscito || !f || aTuttoSchermo() || !matchMedia('(pointer:coarse)').matches) return;
  try { f.call(d, { navigationUI: 'hide' })?.catch?.(() => {}); } catch {}
}
document.addEventListener('click', e => { guardia(); if (!e.target.closest('[data-a=invita],[data-a=esci]')) schermoIntero(); });
document.addEventListener('touchend', () => { if (vista === 'campo') { guardia(); schermoIntero(); } });
// Durante la manche il dito non scorre, non ingrandisce e non trascina la pagina.
for (const t of ['touchstart', 'touchmove']) document.addEventListener(t, e => { if (vista === 'campo' && e.cancelable) e.preventDefault(); }, { passive: false });
const iphone = /iPhone|iPod/.test(navigator.userAgent);

/* ---------- capo: tiene lo stato e lo ripete a tutti ---------- */
const scelti = () => st.g.map(p => p.s);
const libero = () => SIMBOLI.findIndex((_, i) => !scelti().includes(i));

function ricevi(m) {                       // messaggi dai telefoni verso il capo
  if (typeof m.id !== 'string' || m.id.length > 12 || m.id.startsWith('+')) return;
  sentiti[m.id] = Date.now();
  let p = st.g.find(x => x.id === m.id);
  if (st.f !== 'gioco') {
    if (m.via) st.g = st.g.filter(x => x !== p);
    else if (!p && st.g.length < MASSIMO) st.g.push(p = { id: m.id, s: valido(m.v) && !scelti().includes(m.v) ? m.v : libero(), w: 0 });
    else if (p && valido(m.v) && m.v !== p.s && !scelti().includes(m.v)) p.s = m.v;
  }
  if (m.r === st.r && m.c && st.tel?.includes(m.id) && !st.arrivati[m.id]) { st.arrivati[m.id] = pulisci(m.c); chiudi(); }
  diffondi();
}
function chiudi(forza) {                   // somma i telefoni a fine manche
  if (st.f === 'attesa') return;
  const mancano = st.tel.filter(id => !st.arrivati[id]).length;
  if (st.f === 'gioco' && mancano && !forza) return;
  const prima = st.vinto || [];
  st.f = 'fine'; st.mancano = mancano;
  st.ris = classifica(st.in, Object.values(st.arrivati));
  st.vinto = st.ris.filter(r => r.pos === 1 && r.p).map(r => r.s);
  for (const p of st.g) { const s = st.di[p.id]; p.w += st.vinto.includes(s) - prima.includes(s); }
}
function via() {
  if (st.g.length < 2) return;
  Object.assign(st, { f: 'gioco', r: st.r + 1, t0: Date.now() + ATTESA, in: scelti(), di: Object.fromEntries(st.g.map(p => [p.id, p.s])),
    tel: st.g.filter(p => p.id[0] !== '+').map(p => p.id), arrivati: {}, ris: null, vinto: null, mancano: 0 });
  diffondi();
}
function diffondi() {
  const { arrivati, di, tel, t0, ...m } = st;
  rete?.manda('giu', { ...m, tra: t0 ? t0 - Date.now() : 0, ok: Object.keys(arrivati || {}) });
  salva(); mostra();
}

/* ---------- tutti: un battito al secondo tiene insieme le partite anche se si perde un messaggio ---------- */
function pulsa() {
  if (!stanza) return;
  if (capo) {
    const ora = Date.now();
    if (st.f !== 'gioco') st.g = st.g.filter(p => p.id === io || p.id[0] === '+' || ora - (sentiti[p.id] ??= ora) < 12000);
    else if (ora > st.t0 + DURATA + 6000) chiudi(true);
    diffondi();
  } else {
    const m = { id: io, v: voglio };
    if (conti.finito && !st?.ok?.includes(io)) { m.r = conti.r; m.c = conti.c; }
    rete?.manda('su', m);
    if (st?.f !== 'gioco') mostra();
  }
}
function daCapo(m) {                       // stato ricevuto dal capo
  if (!Array.isArray(m.g) || m.g.length > MASSIMO || !m.g.every(p => p && typeof p.id === 'string' && valido(p.s))) return;
  if (!['attesa', 'gioco', 'fine'].includes(m.f) || !Number.isInteger(m.r) || !Number.isFinite(m.tra)) return;
  if (m.ris && !(Array.isArray(m.ris) && m.ris.every(r => valido(r.s) && Number.isInteger(r.p) && Number.isInteger(r.pos)))) return;
  if (m.in && !(Array.isArray(m.in) && m.in.every(valido))) return;
  ultimo = Date.now();
  m.g.forEach(p => { p.w = Number.isInteger(p.w) ? p.w : 0; });
  const t0 = st?.r === m.r && st.t0 ? st.t0 : Date.now() + m.tra;
  st = { ...m, t0, mancano: Number(m.mancano) || 0 };
  salva(); mostra();
}

function entra(codice, crea) {
  stanza = codice; capo = crea; ultimo = Date.now();
  if (crea && !st) st = { f: 'attesa', r: 0, g: [{ id: io, s: 0, w: 0 }] };
  if (history.state !== 'guardia') history.replaceState(null, '', '?stanza=' + codice);
  guardia();
  rete = collega(codice, crea ? 'su' : 'giu', crea ? ricevi : daCapo, () => { pulsa(); mostra(); });
  clearInterval(battito); battito = setInterval(pulsa, 1000);
  salva(); schermo(); mostra();
}
function esci() {
  if (!capo) rete?.manda('su', { id: io, via: 1 });
  uscito = true; clearInterval(battito);
  try { sessionStorage.removeItem('partita'); localStorage.removeItem('partita'); } catch {}
  setTimeout(() => location.replace(location.pathname), 150);
}

/* ---------- schermate ---------- */
const link = () => location.origin + location.pathname + '?stanza=' + stanza;
const mio = () => st?.g.find(p => p.id === io)?.s ?? -1;
const tinta = s => `background:${SIMBOLI[s].fondo};color:${SIMBOLI[s].testo}`;

function disegna(nome, html) {             // riscrive lo schermo solo se è cambiato qualcosa
  if (disegna.html === html) return false;
  disegna.html = html; app.className = nome + (vista === nome ? '' : ' nuova'); vista = nome; app.innerHTML = html; return true;
}
function mostra() {
  if (!stanza) return casa();
  if (st?.f === 'gioco' && st.g.some(p => p.id === io)) return gioca();
  if (partita && !conti.finito) return;
  partita = null;
  if (!st) return disegna('avviso', `<h1>${rete.ok() ? 'Cerco la partita' : 'Mi collego'} ${stanza}</h1>
    <p>${Date.now() - ultimo > 9000 ? (rete.ok() ? 'Nessuna risposta. Controlla il codice e che il telefono di chi ha creato la partita sia acceso sulla pagina.' : 'Non riesco a collegarmi. Controlla internet su questo telefono.') : 'Un attimo...'}</p><button class="sec" data-a="esci">Torna indietro</button>`);
  if (st.f === 'gioco') return disegna('avviso', '<h1>Stanno giocando</h1><p>Entri tu dalla prossima manche.</p>');
  if (st.f === 'fine') return fine();
  sala();
}

function casa() {
  disegna('casa', `<div class="scena"><i style="${tinta(0)}"><u>${SIMBOLI[0].svg}</u></i><i style="${tinta(1)}"><u>${SIMBOLI[1].svg}</u></i></div>
  <section><h1>Tapdemonium</h1>
  <p>Telefoni sul tavolo, 30 secondi, mani ovunque. Tocca il tuo simbolo più volte di tutti.</p>
  <button class="pri" data-a="crea">Crea la partita</button>
  <form id="entra"><input id="codice" aria-label="Codice della partita" placeholder="Codice" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="sec">Entra</button></form>${tastoAiuto}${tastoSuoni()}</section>`);
  vetrina ||= setInterval(() => {           // la copertina gioca da sola
    const b = app.querySelectorAll('.scena i'); if (!b.length || document.hidden || calmo()) return;
    const k = giroVetrina++ % 2, altro = +b[1 - k].dataset.s || 0;
    let n; do n = Math.random() * MASSIMO | 0; while (n === altro || n === +b[k].dataset.s);
    b[k].dataset.s = n; b[k].style.background = SIMBOLI[n].fondo; b[k].innerHTML = `<u class="salta">${SIMBOLI[n].svg}</u>`;
  }, 1100);
}
let vetrina = 0, giroVetrina = 0;
const tastoAiuto = '<button class="testo" data-a="aiuto">Come si gioca</button>';
const tastoSuoni = () => `<button class="testo" data-a="suoni">Suoni: ${muto ? 'spenti' : 'accesi'}</button>`;

let qr = {};
function disegnaQr() {
  if (qr.di === stanza) return qr.svg;
  const q = window.qrcode(0, 'M'); q.addData(link()); q.make();
  return (qr = { di: stanza, svg: q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }) }).svg;
}
let presenti = null;
function griglia() {
  const m = mio(), prima = presenti;
  presenti = st.g.map(p => p.s);
  return `<div class="griglia">${SIMBOLI.map((x, i) => {
    const p = st.g.find(g => g.s === i), extra = p && p.id[0] === '+';
    const cosa = i === m ? 'Tu' : extra ? (capo ? 'Togli' : 'Preso') : p ? 'Preso' : '';
    return `<button data-s="${i}" ${p && i !== m && !(extra && capo) ? 'disabled' : ''} class="${i === m ? 'mio' : p ? 'preso' : ''}${p && prima && !prima.includes(i) ? ' appena' : ''}" style="${tinta(i)}" aria-label="${x.nome} ${cosa}">${x.svg}${cosa ? `<b>${cosa}</b>` : ''}</button>`;
  }).join('')}</div>`;
}
const linea = () => rete.ok() && (capo || Date.now() - ultimo < 7000) ? '' : '<p class="allarme">Mi sto collegando...</p>';
function piede(testo) {
  const n = st.g.length;
  return `<footer>${linea()}${capo ? `<button class="pri" data-a="via" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Servono almeno 2 giocatori' : testo}</button>`
    : '<p class="attesa">Si parte quando chi ha creato la partita preme il via</p>'}</footer>`;
}
function sala() {
  const n = st.g.length;
  const erano = presenti?.length || 0;
  const nuovo = disegna('sala', `<header><div class="qr">${disegnaQr()}</div><div><p>Inquadra il QR oppure scrivi il codice</p><strong>${stanza}</strong>
    <button class="sec" data-a="invita">Manda il link</button></div></header>
  <section><h2>Scegli il tuo simbolo</h2><p>${n === 1 ? 'Per ora ci sei solo tu' : `Siete in ${n}`}${capo ? '. Tieni aperta questa pagina' : ''}</p>${griglia()}
  ${capo && n < MASSIMO ? '<button class="testo" data-a="extra">Aggiungi chi non ha il telefono</button>' : ''}
  ${tastoAiuto}${tastoSuoni()}<button class="testo" data-a="esci">Esci</button>
  ${iphone && !aTuttoSchermo() ? '<p class="nota">Con iPhone conviene: Condividi, Aggiungi alla schermata Home, poi apri il gioco da lì e scrivi il codice. Spariscono le barre di Safari.</p>' : ''}</section>${piede('Via!')}`);
  if (nuovo && erano && n > erano) { suona(660, .1, 'triangle'); suona(990, .14, 'triangle', .09); }
}
function fine() {
  const max = Math.max(1, ...st.ris.map(r => r.p)), primi = st.ris.filter(r => r.pos === 1 && r.p), m = mio();
  const v = primi[0]?.s ?? 9;
  const nuovo = disegna('fine', `<header style="${tinta(v)}">${primi.map(r => `<u>${SIMBOLI[r.s].svg}</u>`).join('')}
    <h1>${!primi.length ? 'Nessun punto!' : primi.length > 1 ? 'Pareggio!' : primi[0].s === m ? 'Hai vinto!' : 'Vince ' + SIMBOLI[v].nome}</h1></header>
  <section>${st.mancano ? `<p class="allarme">${st.mancano === 1 ? 'Manca il conteggio di un telefono' : `Mancano i conteggi di ${st.mancano} telefoni`}: il totale è parziale.</p>` : ''}
  <ol>${st.ris.map((r, i) => { const g = st.g.find(p => p.s === r.s); return `<li class="${r.s === m ? 'mio' : ''}" style="--i:${st.ris.length - 1 - i}"><i style="${tinta(r.s)}">${SIMBOLI[r.s].svg}</i><span><em style="width:${r.p / max * 100}%;background:${SIMBOLI[r.s].fondo}"></em><small>${r.s === m ? 'Tu' : SIMBOLI[r.s].nome}${g?.w ? ` · ${g.w} ${g.w === 1 ? 'vittoria' : 'vittorie'}` : ''}</small></span><b data-n="${r.p}">${r.p}</b></li>`; }).join('')}</ol>
  ${capo ? '<button class="testo" data-a="sala">Cambia simboli o giocatori</button>' : ''}</section>${piede('Un’altra!')}`);
  if (nuovo && fine.r !== st.r) { fine.r = st.r; [523, 659, 784, 1047].forEach((f, i) => suona(f, .16, 'triangle', i * .11));
    if (primi.length) coriandoli(primi.map(r => SIMBOLI[r.s]));
    app.querySelectorAll('[data-n]').forEach(b => conta(b)); }
}

/* ---------- la manche: ogni telefono gioca da solo e conta i tocchi, i totali si sommano alla fine ---------- */
function gioca() {
  if (partita?.r === st.r) return;
  chiudiAiuto();
  if (conti.r !== st.r) conti = { r: st.r, c: {} };
  partita = { r: st.r, t0: st.t0, m: mazzo(st.in), usciti: {}, due: null, cambio: 0, detto: 9 };
  const s = st.in.includes(mio()) ? mio() : 0;
  disegna('conto', `<div style="${tinta(s)}"><u>${SIMBOLI[s].svg}</u><h1>Tu sei ${SIMBOLI[s].nome}</h1><p>Posa il telefono al centro del tavolo</p><strong id="tre"></strong></div>`);
  if (conti.finito) return aspetta();
  requestAnimationFrame(giro);
}
function giro() {
  if (!partita || conti.finito) return;
  const ora = Date.now(), t = ora - partita.t0;
  if (t < 0) {
    const n = Math.ceil(-t / 1000);
    if (n !== partita.detto) { partita.detto = n; if ($('#tre')) $('#tre').innerHTML = `<span>${n}</span>`; if (n < 4) suona(440, .1); }
  } else if (t >= DURATA) return aspetta(true);
  else {
    if (!partita.due) {
      disegna('campo', '<button class="meta" data-m="0"></button><div class="tempo"><i id="tempo"></i></div><button class="meta" data-m="1"></button>');
      suona(880, .25); cambia();
    } else if (ora - partita.cambio >= CAMBIO) cambia();
    $('#tempo').style.transform = `scaleX(${1 - t / DURATA})`;
    const resta = Math.ceil((DURATA - t) / 1000);
    $('.tempo').classList.toggle('ultimi', resta <= 5);
    if (resta <= 5 && resta !== partita.detto) { partita.detto = resta; suona(990, .07, 'triangle'); }
  }
  requestAnimationFrame(giro);
}
function cambia(toccato) {
  // Ogni disegno esce girato a caso: chi sta dall'altra parte del tavolo non è svantaggiato.
  partita.due = coppia(partita.m, partita.usciti, toccato); partita.cambio = Date.now();
  app.querySelectorAll('.meta').forEach((b, i) => {
    const x = SIMBOLI[partita.due[i]];
    b.style.background = x.fondo; b.innerHTML = `<u class="salta" style="--g:${(Math.random() * 4 | 0) * 90}deg">${x.svg}</u>`; b.setAttribute('aria-label', x.nome);
  });
}
function tocca(i, x, y) {
  const ora = Date.now();
  if (!partita?.due || conti.finito || ora - partita.t0 >= DURATA || ora - partita.cambio < PAUSA) return;
  const s = partita.due[i];
  conti.c[s] = (conti.c[s] || 0) + 1;
  suona(500 + s * 60, .06); navigator.vibrate?.(15);
  cambia(s); piu(x, y, SIMBOLI[s]); salva();
}
function aspetta(appena) {
  conti.finito = true; salva();
  disegna('avviso', '<h1>Giù le mani!</h1><p>Sommo i tocchi di tutti i telefoni...</p>');
  if (appena) { suona(220, .5, 'sawtooth'); navigator.vibrate?.(200); }
  if (capo) { if (!st.arrivati[io]) st.arrivati[io] = conti.c; chiudi(); }
  pulsa();
}

/* ---------- comandi ---------- */
app.addEventListener('pointerdown', e => {
  const m = e.target.closest('[data-m]');
  if (m) { e.preventDefault(); tocca(+m.dataset.m, e.clientX, e.clientY); }
});
app.addEventListener('contextmenu', e => { if (vista === 'campo') e.preventDefault(); });
app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const { a, s } = b.dataset;
  if (s !== undefined) {
    const n = +s, p = st.g.find(x => x.s === n);
    if (!capo) { voglio = n; pulsa(); }
    else if (p?.id[0] === '+') { st.g = st.g.filter(x => x !== p); diffondi(); }
    else if (!p) { st.g.find(x => x.id === io).s = n; diffondi(); }
  }
  if (a === 'crea') entra(Array.from({ length: 5 }, () => LETTERE[Math.random() * LETTERE.length | 0]).join(''), true);
  if (a === 'esci') esci();
  if (a === 'aiuto') {
    if (!stanza) history.pushState('aiuto', '');
    apriAiuto(suona, () => { chiudiAiuto(); if (history.state === 'aiuto') history.back(); });
  }
  if (a === 'suoni') { muto = !muto; try { localStorage.setItem('muto', muto ? '1' : '0'); } catch {} b.textContent = 'Suoni: ' + (muto ? 'spenti' : 'accesi'); suona(660, .1, 'triangle'); }
  if (a === 'via') via();
  if (a === 'sala') { st.f = 'attesa'; diffondi(); }
  if (a === 'extra' && st.g.length < MASSIMO) { st.g.push({ id: '+' + Math.random().toString(36).slice(2, 8), s: libero(), w: 0 }); diffondi(); }
  if (a === 'invita') {
    try {
      if (navigator.share) await navigator.share({ title: 'Tapdemonium', text: 'Entra nella partita di Tapdemonium', url: link() });
      else { await navigator.clipboard.writeText(link()); b.textContent = 'Link copiato'; }
    } catch {}
  }
});
app.addEventListener('submit', e => {
  e.preventDefault();
  const c = codicePulito($('#codice').value);
  if (c.length === 5) entra(c, false); else $('#codice').focus();
});

/* ---------- avvio ---------- */
{
  const invito = codicePulito(new URLSearchParams(location.search).get('stanza')), v = leggi();
  if (v?.stanza && (!invito || invito === v.stanza)) {
    io = v.io; conti = v.conti || conti; if (v.capo) st = v.st;
    entra(v.stanza, v.capo);
  } else if (invito.length === 5) entra(invito, false);
  else casa();
}
