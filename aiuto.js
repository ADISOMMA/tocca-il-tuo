// "Come si gioca": regole, un esempio raccontato e un tavolo finto su cui provare.
import { SIMBOLI } from './simboli.js?6';
import { piu } from './effetti.js?6';
import { coppia } from './regole.js?6';

const FULMINE = 0, CUORE = 1, GOCCIA = 2, FUNGO = 6;
const tessera = s => `<i style="background:${SIMBOLI[s].fondo}">${SIMBOLI[s].svg}</i>`;
const PASSI = [
  ['Scegli il tuo simbolo', 'Uno a testa, tutti diversi. Imparalo bene.'],
  ['Telefoni al centro del tavolo', 'Dopo il via avete 5 secondi per posarli e togliere le mani.'],
  ['Tocca il tuo, ovunque sia', 'Ogni schermo mostra due simboli. Vale su tutti i telefoni, non solo sul tuo.'],
  ['Occhio agli altri', 'A ogni tocco i simboli cambiano. Se nessuno tocca, cambiano dopo 3 secondi.'],
  ['Dopo 30 secondi, giù le mani', 'I tocchi di tutti i telefoni si sommano. Vince chi ne ha di più.'],
];
let foglio = null, timer = 0;

export function chiudiAiuto() { clearInterval(timer); foglio?.remove(); foglio = null; }

export function apriAiuto(suona, chiudi) {
  chiudiAiuto();
  foglio = document.createElement('div');
  foglio.className = 'aiuto'; foglio.setAttribute('role', 'dialog'); foglio.setAttribute('aria-modal', 'true'); foglio.setAttribute('aria-label', 'Come si gioca');
  foglio.innerHTML = `<div class="testa"><h1>Come si gioca</h1><button class="sec" data-chiudi>Chiudi</button></div>
  <div class="corpo"><ol class="passi">${PASSI.map(([t, d], i) => `<li><b>${i + 1}</b><div><h2>${t}</h2><p>${d}</p></div></li>`).join('')}</ol>
  <h2>Un esempio</h2>
  <p>Anna è il Cuore, Luca è il Fulmine.</p>
  <div class="caso">${tessera(CUORE)}<p>Il Cuore spunta sul telefono di Luca. Anna lo tocca: <strong>+1 per Anna</strong>.</p></div>
  <div class="caso">${tessera(FULMINE)}<p>Nella foga Anna tocca il Fulmine: <strong>+1 per Luca</strong>. Il punto va sempre al simbolo, non a chi tocca.</p></div>
  <section class="prova"><h2>Prova tu: sei il Cuore</h2><div class="tavolo">${[0, 1, 2].map(t => `<div class="tel" data-t="${t}"><button data-m="0"></button><button data-m="1"></button></div>`).join('')}</div>
  <p class="esito" aria-live="polite">Tocca il Cuore su uno dei tre telefoni</p></section>
  <button class="pri" data-chiudi>Ho capito, si gioca!</button></div>`;
  document.body.append(foglio);
  const tel = [...foglio.querySelectorAll('.tel')].map(el => ({ el, usciti: {}, due: [], ora: 0 })), esito = foglio.querySelector('.esito');
  let miei = 0, altrui = 0;
  const cambia = (t, toccato) => {
    t.due = coppia([CUORE, FULMINE, GOCCIA, FUNGO], t.usciti, toccato); t.ora = Date.now();
    t.el.querySelectorAll('button').forEach((b, i) => { const x = SIMBOLI[t.due[i]]; b.style.background = x.fondo; b.innerHTML = `<u class="salta">${x.svg}</u>`; b.setAttribute('aria-label', x.nome); });
  };
  tel.forEach(t => cambia(t));
  // almeno un Cuore sempre in vista, così c'è subito qualcosa da toccare
  const vedoCuore = () => { for (let i = 0; i < 9 && !tel.some(t => t.due.includes(CUORE)); i++) cambia(tel[i % 3]); };
  vedoCuore();
  timer = setInterval(() => { const t = tel.reduce((a, b) => a.ora < b.ora ? a : b); if (Date.now() - t.ora >= 3000) { cambia(t); vedoCuore(); } }, 1000);
  foglio.addEventListener('click', e => {
    if (e.target.closest('[data-chiudi]')) return chiudi();
    const b = e.target.closest('[data-m]'); if (!b) return;
    const t = tel[+b.parentElement.dataset.t], s = t.due[+b.dataset.m];
    if (s === CUORE) { miei++; esito.textContent = `Giusto! ${miei === 1 ? '1 punto' : miei + ' punti'} per te`; suona(660, .08); }
    else { altrui++; esito.textContent = `Ops, punto regalato a ${SIMBOLI[s].nome}! Regali fatti: ${altrui}`; suona(180, .18, 'sawtooth'); }
    esito.classList.toggle('male', s !== CUORE);
    piu(e.clientX, e.clientY, SIMBOLI[s]); cambia(t, s); vedoCuore();
  });
  foglio.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  foglio.querySelector('[data-chiudi]').focus({ preventScroll: true });
}
