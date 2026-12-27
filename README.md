# Che macello!

Gioco di gruppo da browser, da 2 a 12 giocatori. Un telefono crea la partita, gli altri entrano con il QR, il link o il codice.
Ognuno sceglie un simbolo, i telefoni vanno al centro del tavolo e per 30 secondi ogni schermo mostra due simboli: tocca il tuo su qualsiasi telefono. A ogni tocco, o dopo 3 secondi, i simboli cambiano. Se tocchi il simbolo di un altro, il punto va a lui.

## Come funziona

- HTML, CSS e moduli JavaScript, senza build. Pubblicazione con GitHub Pages dal ramo `main`, cartella principale.
- `regole.js` regole pure e tempi, `simboli.js` i disegni, `rete.js` il collegamento, `gioco.js` le schermate, `aiuto.js` la guida con il tavolo di prova, `effetti.js` coriandoli e animazioni.
- Quando cambi un file, alza il numero dopo `?` in `index.html` e negli `import` di `gioco.js` e `aiuto.js`: così nessun telefono mescola versioni vecchie e nuove.
- Durante la manche ogni telefono gioca da solo e conta i tocchi; il telefono che ha creato la partita somma tutto alla fine.
- I telefoni si parlano attraverso quattro server MQTT pubblici e gratuiti (EMQX, HiveMQ, Mosquitto, shiftr.io), usati insieme: ne basta uno. Passano solo simboli e punteggi, ma chi conosce il codice della partita può entrare.

Librerie incluse: MQTT.js (MIT) e qrcode-generator (MIT).
