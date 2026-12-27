// Collega i telefoni attraverso server MQTT pubblici e gratuiti. Ogni messaggio parte su tutti:
// basta che ne funzioni uno. Viaggiano solo simboli e punteggi, nessun nome.
const SERVER = window.SERVER_PROVA || [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
  'wss://public:public@public.cloud.shiftr.io', // porta 443: passa anche dalle reti più chiuse (accesso pubblico, non è un segreto)
];

export function collega(stanza, ascolto, alMessaggio, alCambio) {
  const base = `tocca-il-tuo/v1/${stanza}/`;
  const visti = new Set();
  const linee = SERVER.map(url => {
    const c = window.mqtt.connect(url.replace('public:public@', ''), { ...(url.includes('public:public@') && { username: 'public', password: 'public' }), reconnectPeriod: 1500, connectTimeout: 6000, keepalive: 20, clean: true });
    c.pronta = false;
    c.on('connect', () => c.subscribe(base + ascolto, e => { if (!e) { c.pronta = true; alCambio(); } }));
    c.on('close', () => { c.pronta = false; alCambio(); });
    c.on('error', () => {});
    c.on('message', (_, dati) => {
      if (dati.length > 4000) return;
      let m; try { m = JSON.parse(dati.toString()); } catch { return; }
      if (!m || typeof m.k !== 'string' || visti.has(m.k)) return;
      visti.add(m.k);
      if (visti.size > 600) visti.delete(visti.values().next().value);
      alMessaggio(m);
    });
    return c;
  });
  const sigla = Math.random().toString(36).slice(2, 8);
  let n = 0;
  return {
    manda(canale, m) {
      const t = JSON.stringify({ ...m, k: sigla + n++ });
      for (const c of linee) if (c.pronta) c.publish(base + canale, t);
    },
    sveglia: () => linee.forEach(c => { if (!c.connected) try { c.reconnect(); } catch {} }),
    ok: () => linee.some(c => c.pronta),
    chiudi: () => linee.forEach(c => c.end(true)),
  };
}
