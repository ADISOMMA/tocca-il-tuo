// I 12 simboli: nome, colore di fondo, colore del testo sopra, disegno (viewBox 0 0 100 100).
const N = '#17130f', B = '#ffffff';
export const SIMBOLI = [
  ['Fulmine', '#ffc400', N, `<path fill="${N}" d="M60 4 18 56h26l-8 40 46-56H54z"/>`],
  ['Cuore', '#e5202e', B, `<path fill="${B}" d="M50 90C18 66 8 52 8 36 8 10 40 6 50 28 60 6 92 10 92 36c0 16-10 30-42 54z"/>`],
  ['Goccia', '#1463ff', B, `<path fill="${B}" d="M50 5c18 26 30 40 30 58a30 30 0 0 1-60 0C20 45 32 31 50 5z"/><path fill="none" stroke="#1463ff" stroke-width="6" stroke-linecap="round" d="M33 64a17 17 0 0 0 15 17"/>`],
  ['Foglia', '#0e9a4b', B, `<path fill="${B}" d="M88 10C40 8 10 28 14 62c1 10 8 20 18 22 36 6 58-24 56-74z"/><path fill="none" stroke="#0e9a4b" stroke-width="6" stroke-linecap="round" d="M70 28 30 68M50 48V30M40 58h22"/><path stroke="${B}" stroke-width="8" stroke-linecap="round" d="M24 76 11 90"/>`],
  ['Luna', '#6b2fd6', B, `<path fill="${B}" d="M62 6A46 46 0 1 0 94 66 38 38 0 0 1 62 6z"/><circle cx="34" cy="50" r="6" fill="#6b2fd6"/><circle cx="50" cy="74" r="5" fill="#6b2fd6"/>`],
  ['Sole', '#ff7a00', B, `<circle cx="50" cy="50" r="22" fill="${B}"/><path stroke="${B}" stroke-width="9" stroke-linecap="round" d="M50 8v9M50 83v9M8 50h9M83 50h9M20 20l7 7M73 73l7 7M80 20l-7 7M27 73l-7 7"/>`],
  ['Fungo', '#ff78ba', N, `<path fill="${B}" d="M34 50h32l5 34c1 6-4 9-9 9H38c-5 0-10-3-9-9z"/><path fill="${N}" d="M6 54C6 26 24 8 50 8s44 18 44 46c0 5-88 5-88 0z"/><circle cx="50" cy="26" r="9" fill="${B}"/><circle cx="26" cy="41" r="7" fill="${B}"/><circle cx="75" cy="41" r="7" fill="${B}"/>`],
  ['Pesce', '#00bccb', N, `<path fill="${N}" d="M6 50c14-28 44-32 62-8l24-20c-4 20-4 36 0 56L68 58C50 82 20 78 6 50z"/><circle cx="29" cy="45" r="6" fill="${B}"/>`],
  ['Stella', '#17130f', '#ffd93b', `<path fill="#ffd93b" d="m50 5 14 30 33 4-24 23 6 33-29-16-29 16 6-33L3 39l33-4z"/>`],
  ['Corona', '#ffffff', N, `<path fill="${N}" d="M8 24l22 24L50 14l20 34 22-24-9 52H17z"/><path fill="${N}" d="M17 81h66v9H17z"/><circle cx="50" cy="60" r="6" fill="${B}"/>`],
  ['Ancora', '#7a4420', B, `<g fill="none" stroke="${B}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="17" r="9"/><path d="M50 28v62M31 42h38M12 60c4 20 18 30 38 30s34-10 38-30"/></g>`],
  ['Fantasma', '#b9e52c', N, `<path fill="${N}" d="M16 92V46a34 34 0 0 1 68 0v46l-12-10-11 10-11-10-11 10-11-10z"/><circle cx="38" cy="46" r="7" fill="${B}"/><circle cx="62" cy="46" r="7" fill="${B}"/>`],
].map(([nome, fondo, testo, svg]) => ({ nome, fondo, testo, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">${svg}</svg>` }));
