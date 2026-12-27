// Regole pure, senza schermo e senza rete.
export const DURATA = 30000;   // una manche
export const CAMBIO = 3000;    // ogni quanto cambiano i simboli se nessuno tocca
export const PAUSA = 180;      // dopo un cambio i tocchi non valgono: evita punti dati per sbaglio
export const MASSIMO = 12;

// I simboli in gioco. In due comparirebbero sempre gli stessi: si aggiungono simboli di disturbo.
export function mazzo(scelti) {
  const m = [...scelti];
  for (let i = 0; m.length < 4 && scelti.length < 3 && i < MASSIMO; i++) if (!m.includes(i)) m.push(i);
  return m;
}

// Prossima coppia: preferisce chi è uscito meno su questo telefono e non ripropone il simbolo appena toccato.
export function coppia(m, usciti, toccato = -1, caso = Math.random) {
  const buoni = m.length > 2 ? m.filter(s => s !== toccato) : [...m];
  const voto = new Map(buoni.map(s => [s, (usciti[s] || 0) + caso() * 2]));
  const due = buoni.sort((a, b) => voto.get(a) - voto.get(b)).slice(0, 2);
  if (caso() < .5) due.reverse();
  due.forEach(s => { usciti[s] = (usciti[s] || 0) + 1; });
  return due;
}

export function classifica(scelti, conteggi) {
  const tot = {};
  for (const c of conteggi) for (const s of scelti) tot[s] = (tot[s] || 0) + (c[s] || 0);
  const righe = scelti.map(s => ({ s, p: tot[s] || 0 })).sort((a, b) => b.p - a.p);
  righe.forEach((r, i) => { r.pos = i && righe[i - 1].p === r.p ? righe[i - 1].pos : i + 1; });
  return righe;
}

// Dalla rete arriva di tutto: tiene solo numeri interi sensati per simboli esistenti.
export function pulisci(c) {
  const o = {};
  if (c && typeof c === 'object') for (let s = 0; s < MASSIMO; s++) {
    const n = c[s];
    if (Number.isInteger(n) && n > 0 && n < 1000) o[s] = n;
  }
  return o;
}
