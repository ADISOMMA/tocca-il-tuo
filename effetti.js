// Effetti solo visivi: non toccano punti e tempi, e si spengono con "riduci movimento".
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// "+1" del colore del simbolo toccato, dove si è posato il dito.
export function piu(x, y, simbolo) {
  if (calmo() || !Number.isFinite(x)) return;
  const e = document.createElement('div');
  e.className = 'piu'; e.style.cssText = `left:${x}px;top:${y}px;background:${simbolo.fondo};color:${simbolo.testo}`; e.textContent = '+1';
  document.body.append(e); setTimeout(() => e.remove(), 500);
}

// Il numero sale fino al totale.
export function conta(b) {
  if (calmo()) return;
  const n = +b.dataset.n, t0 = performance.now() + 250;
  (function passo(t) {
    if (!b.isConnected) return;
    const k = Math.min(1, Math.max(0, (t - t0) / 800));
    b.textContent = Math.round(n * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(passo);
  })(performance.now());
}

export function coriandoli(simboli) {
  if (calmo()) return;
  const c = document.createElement('canvas'), W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1), x = c.getContext('2d');
  c.className = 'coriandoli'; c.width = W * d; c.height = H * d; x.scale(d, d); document.body.append(c);
  const colori = [...simboli.map(s => s.fondo), '#ffc400', '#e5202e', '#1463ff', '#ff78ba', '#0e9a4b'];
  const pezzi = Array.from({ length: 110 }, (_, i) => ({ x: i % 2 ? W : 0, y: H * .45, u: (i % 2 ? -1 : 1) * (80 + Math.random() * W * 1.1), v: -300 - Math.random() * 520,
    g: Math.random() * 6, w: 7 + Math.random() * 8, c: colori[i % colori.length], q: (Math.random() - .5) * 14 }));
  const t0 = performance.now();
  (function passo(ora) {
    const t = Math.max(0, ora - t0) / 1000;
    if (t > 2.6) return c.remove();
    x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, (2.6 - t) * 2);
    for (const p of pezzi) {
      x.save(); x.translate(p.x + p.u * t * (1 - t * .16), p.y + p.v * t + 430 * t * t); x.rotate(p.g + p.q * t);
      x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * .66 * Math.abs(Math.cos(p.g + t * 7))); x.restore();
    }
    requestAnimationFrame(passo);
  })(t0);
}
