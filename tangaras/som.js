/* Sons e músicas feitos na hora pelo navegador, sem arquivos. */
const Som = (() => {
  let A = null, saida, musica, mudo = false, timer = 0, prox = 0, passoM = 0, atual = null;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  /* Trilha original. Cada compasso da melodia tem 8 colcheias (6 na valsa): 0 a 9 e a a e são graus da escala
     (7 é a tônica uma oitava acima), '-' segura a nota e '.' é pausa. ac: grau do acorde de cada compasso.
     bal: suingue. bat: bumbo b, caixa c, chimbal h, um caractere por colcheia. */
  const MAIOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 11];
  const M = {
    abertura: { tom: 60, dur: .15, bal: .1, baixo: 'pula', bat: 'b.hcb.hc', onda: 'square', ac: [0, 3, 5, 2, 0, 3, 5, 1, 3, 4, 0, 0],
      mel: ['4.4.4.7.', '7.9.a.9.', '9---7-5-', '6---4-2-', '4.42.4.7', 'a.9.7.5.', '9.9b.9.7', '8.8a.8.5', 'a-9-7-5-', 'b-a-8-6-', '4-7-9-b-', 'b---7-..'] },
    capa: { tom: 60, dur: .17, bal: .1, baixo: 'anda', bat: 'b.h.c.h.', onda: 'square', ac: [0, 3, 0, 4, 0, 3, 4, 0, 5, 2, 3, 0, 5, 3, 4, 4],
      mel: ['4--2-.4.', '5--3-.5.', '7-9-7-4.', '6---4-..', '4--2-.4.', '5--7-.9.', '8-6-8-a.', '7---..4.', '9-9-7-5.', '6-6-4-2.', '5-7-a-7.', '9---7-..', '9-9-b-9.', 'a-9-7-5.', '6-7-8-a.', 'b---8-..'] },
    ladeira: { tom: 60, dur: .15, bal: .16, baixo: 'pula', bat: 'b.hcb.ch', onda: 'square', ac: [0, 5, 3, 4, 0, 5, 3, 0, 3, 4, 2, 5, 3, 4, 0, 0],
      mel: ['4.42.4.7', '9-7.5-4.', '5.53.5.7', '8-6.4---', '4.42.4.7', '9-b.9-7.', 'a.9.7.5.', '7-7.7-..', 'a-9.7.5.', '6-8.b---', '9-8.6.4.', '5-4.5-7.', 'a.a.9.7.', '8.8.6.4.', '7.9.b.9.', '7-7.7-..'] },
    petshop: { tom: 65, dur: .125, bal: 0, baixo: 'polca', bat: 'b.c.b.cc', onda: 'square', ac: [0, 0, 4, 0, 3, 0, 4, 0, 5, 5, 2, 2, 3, 0, 4, 4],
      mel: ['4545424.', '7.4.2-..', '6565646.', '7-4-7-..', 'a.a.9.8.', '9.7.4-..', '8.7.6.4.', '7.4.7...', '9.7.9.7.', '5.6.7-..', '6.4.6.4.', '2.3.4-..', '7.8.9.a.', 'b.9.7-..', '8.8.9.8.', '6.5.4-..'] },
    bosque: { tom: 67, dur: .19, bal: 0, n: 6, baixo: 'valsa', bat: 'b.h.h.', onda: 'triangle', ac: [0, 5, 3, 4, 0, 5, 3, 0, 3, 0, 1, 4, 3, 2, 4, 0],
      mel: ['4--5-4', '2---..', '3--5-7', '6---4.', '4--7-9', '9--7-5', 'a-9-7.', '7---..', 'a--9-7', '9--7-4', '8--7-5', '6---4.', 'a--b-a', '9--8-6', '8-6-4.', '7---..'] },
    pantanal: { tom: 62, dur: .155, bal: 0, baixo: 'bossa', bat: 'b.hcb.hc', onda: 'square', ac: [0, 0, 1, 4, 0, 5, 1, 4, 3, 3, 0, 0, 1, 4, 0, 0],
      mel: ['4..4..6.', '7--4-...', '5..5..7.', '8--6-...', '7..9..7.', '9--7-5..', '8..7..5.', '6--4-...', 'a..a..9.', '7--5-...', '9..9..8.', '7--4-...', '5.7.8.a.', '8.6.4.6.', '7..7.7-.', '7---....'] },
    cachoeira: { tom: 64, dur: .13, bal: 0, baixo: 'longo', bat: 'b...c...', onda: 'triangle', arp: 1, ac: [0, 4, 5, 3, 0, 4, 3, 4, 5, 3, 0, 4, 5, 3, 4, 0],
      mel: ['4---7---', '6---4---', '5-7-9---', '7---5---', '9---b---', 'b-a-8---', '7---a---', '8---6---', '9---7-9-', 'a---9-7-', '9---7-4-', '8---6-8-', '9-b-c---', 'a-c-b---', '8-a-b-8-', '7-------'] },
    floresta: { tom: 57, dur: .19, bal: .18, baixo: 'furtivo', bat: 'b..hc..h', onda: 'triangle', menor: 1, ac: [0, 0, 3, 4, 0, 5, 3, 4, 3, 0, 4, 0, 5, 3, 4, 4],
      mel: ['0.2.4...', '..4.2.0.', '3.5.7...', '6-4-6...', '7.4.2...', '5-7-9...', '7.5.3...', '4-6-8...', 'a.9.7.5.', '9.7.4...', '8.6.4.6.', '7-4-0...', '9.7.5...', '7.5.3...', '4.6.8.b.', 'b---....'] },
    duelo: { tom: 57, dur: .125, bal: 0, baixo: 'corre', bat: 'bhchbhch', onda: 'square', menor: 1, ac: [0, 0, 5, 4, 0, 0, 3, 4],
      mel: ['7.77.4.7', '9.97.4..', '9.7.5.7.', '8.6.4.6.', '7.77.9.b', 'b.97.4..', 'a.a.9.7.', '8.6.8.b.'] },
    castelo: { tom: 55, dur: .135, bal: 0, baixo: 'corre', bat: 'b.hcbbhc', onda: 'square', menor: 1, ac: [0, 0, 3, 4, 0, 5, 4, 0, 3, 3, 0, 0, 5, 3, 4, 4],
      mel: ['4-.4.4.2', '4---2.0.', '5-.5.5.3', '6---4...', '7-.7.7.4', '9---7.5.', '8.6.4.6.', '7---....', 'a-.a.9.7', 'a---7.5.', '9-.9.8.7', '9---7.4.', '9.7.5.7.', 'a.7.5.3.', '4.6.8.a.', 'b---b.b.'] }
  };
  M.festa = Object.assign({}, M.ladeira, { tom: 64, dur: .13 });
  function nota(f, q, d, tipo, v, dest, ate) { const o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, q); if (ate) o.frequency.exponentialRampToValueAtTime(ate, q + d); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + .008); g.gain.exponentialRampToValueAtTime(.0006, q + d); o.connect(g).connect(dest); o.start(q); o.stop(q + d + .03); }
  let chiado; function ruido(q, d, v, f, dest) { if (!chiado) { chiado = A.createBuffer(1, A.sampleRate * .5, A.sampleRate); const x = chiado.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = chiado; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(.0006, q + d); s.connect(b).connect(g).connect(dest); s.start(q); s.stop(q + d); }
  function agenda() {
    if (!A || !atual || A.state !== 'running') return; const m = M[atual], n = m.n || 8, esc = m.menor ? MENOR : MAIOR, d = m.dur;
    const grau = g => m.tom + esc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
    if (prox < A.currentTime) prox = A.currentTime + .05;
    while (prox < A.currentTime + .3) {
      const tot = m.mel.length * n, i = passoM % tot, k = Math.floor(i / n), b = i % n, a = m.ac[k], q = prox + (b % 2 ? d * m.bal : 0), volta = Math.floor(passoM / tot);
      const x = parseInt(m.mel[k][b], 16);
      if (x >= 0) { let c = 1; while (b + c < n && m.mel[k][b + c] === '-') c++; const du = d * c * .92 + (c < 2 ? d * .25 : 0), v = m.onda === 'square' ? .05 : .13;
        voz(hz(grau(x) + 12), q, du, m.onda, v); if (volta % 2 || k >= 8) { let t = x - 2; while (![0, 2, 4].includes((((t - a) % 7) + 7) % 7)) t--; voz(hz(grau(t) + 12), q, du, m.onda === 'square' ? 'square' : 'sine', v * .5); } }
      // baixo
      const r = a > 4 ? a - 7 : a, B = { anda: { 0: 0, 2: 2, 4: 4, 6: 2 }, pula: { 0: 0, 3: 4, 4: 7, 6: 4 }, polca: { 0: 0, 4: 4 }, valsa: { 0: 0 }, bossa: { 0: 0, 3: 4, 4: 4, 7: 7 }, longo: { 0: 0, 4: 4 }, furtivo: { 0: 0, 3: 2, 4: 4, 6: 5 }, corre: { 0: 0, 1: 0, 2: 7, 3: 0, 4: 0, 5: 0, 6: 7, 7: 4 } }[m.baixo][b];
      if (B !== undefined) voz(hz(grau(r + B) - 24 + (m.tom < 58 ? 12 : 0)), q, d * (m.baixo === 'longo' ? 3.4 : 1.25), 'triangle', .24);
      // acordes em contratempo
      const toca = m.baixo === 'polca' ? b % 4 === 2 : m.baixo === 'valsa' ? b === 2 || b === 4 : m.baixo === 'bossa' ? b === 1 || b === 4 || b === 6 : m.baixo === 'corre' ? false : !m.arp && b % 4 === 2;
      if (toca) for (const t of [0, 2, 4]) voz(hz(grau(a + t)), q, d * .7, 'triangle', .045);
      if (m.arp) voz(hz(grau(a + [0, 2, 4, 7, 9, 7, 4, 2][b])), q, d * 1.6, 'sine', .07);
      const z = m.bat[b]; if (z === 'b') nota(150, q, .11, 'sine', .26, musica, 42); else if (z === 'c') { ruido(q, .09, .13, 1900, musica); nota(210, q, .05, 'triangle', .07, musica, 120); } else if (z === 'h') ruido(q, .03, .06, 7500, musica);
      prox += d; passoM++;
    }
  }
  // nota com ataque seco e corpo sustentado, como nos consoles antigos
  function voz(f, q, d, tipo, v) { const o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.value = f; if (d > .4) { o.frequency.setValueAtTime(f, q + .2); o.frequency.linearRampToValueAtTime(f * 1.006, q + .3); o.frequency.linearRampToValueAtTime(f * .995, q + .4); } g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + .006); g.gain.linearRampToValueAtTime(v * .55, q + Math.min(.09, d * .5)); g.gain.setValueAtTime(v * .5, q + d * .85); g.gain.linearRampToValueAtTime(0, q + d); o.connect(g).connect(musica); o.start(q); o.stop(q + d + .02); }
  const E = {
    pulo: q => nota(300, q, .16, 'square', .05, saida, 620), mola: q => nota(220, q, .35, 'triangle', .2, saida, 900), osso: q => { nota(988, q, .07, 'square', .045, saida); nota(1319, q + .06, .14, 'square', .045, saida); },
    pena: q => [0, 4, 7, 12, 16].forEach((n, i) => nota(hz(76 + n), q + i * .07, .3, 'triangle', .13, saida)), vida: q => [0, 5, 9].forEach((n, i) => nota(hz(72 + n), q + i * .08, .22, 'triangle', .13, saida)), cp: q => [0, 7, 12].forEach((n, i) => nota(hz(67 + n), q + i * .1, .35, 'triangle', .14, saida)),
    dash: q => ruido(q, .2, .28, 1200, saida), quebra: q => { ruido(q, .25, .5, 500, saida); nota(160, q, .15, 'square', .1, saida, 50); }, poof: q => nota(500, q, .14, 'square', .07, saida, 120),
    dor: q => { nota(900, q, .13, 'triangle', .2, saida, 1500); nota(1300, q + .13, .22, 'triangle', .18, saida, 500); }, au: q => { for (const d of [0, .17]) { nota(420, q + d, .12, 'sawtooth', .13, saida, 190); ruido(q + d, .08, .2, 900, saida); } },
    troca: q => { nota(520, q, .07, 'sine', .14, saida); nota(780, q + .06, .1, 'sine', .14, saida); }, splash: q => ruido(q, .45, .5, 800, saida), caiu: q => [7, 4, 0].forEach((n, i) => nota(hz(60 + n), q + i * .14, .25, 'triangle', .15, saida)), racha: q => ruido(q, .08, .15, 2500, saida),
    surpresa: q => { nota(200, q, .08, 'square', .08, saida, 320); for (let i = 0; i < 3; i++) { nota(988, q + .08 + i * .09, .05, 'square', .04, saida); nota(1319, q + .12 + i * .09, .09, 'square', .04, saida); } },
    pet: q => [0, 5, 9, 12].forEach((n, i) => nota(hz(76 + n), q + i * .05, .12, 'square', .05, saida)), nhac: q => { ruido(q, .06, .4, 1400, saida); ruido(q + .09, .07, .3, 900, saida); nota(180, q, .08, 'square', .06, saida, 90); }, passo: q => nota(520, q, .05, 'square', .03, saida, 700),
    benchega: q => [0, 4, 7, 11, 12].forEach((n, i) => nota(hz(79 + n), q + i * .07, .12, 'triangle', .16, saida)), benajuda: q => [0, 7, 12, 16, 19].forEach((n, i) => nota(hz(72 + n), q + i * .06, .22, 'square', .05, saida)),
    racao: q => { E.nhac(q); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => nota(hz(67 + n), q + .16 + i * .055, .16, 'square', .055, saida)); },
    voo: q => { for (let i = 0; i < 6; i++) nota(260 + i * 34, q + i * .05, .05, 'triangle', .13, saida, 380 + i * 34); }, rola: q => { ruido(q, .3, .2, 600, saida); nota(180, q, .3, 'triangle', .1, saida, 360); }, grr: q => { for (let i = 0; i < 9; i++) nota(82 + (i % 2) * 14, q + i * .05, .06, 'sawtooth', .11, saida); },
    soco: q => { ruido(q, .2, .5, 700, saida); nota(240, q, .3, 'square', .1, saida, 60); }, plano: q => [0, 4, 3, 7].forEach((n, i) => nota(hz(72 + n), q + i * .08, .12, 'square', .05, saida)),
    joga: q => nota(260, q, .2, 'sawtooth', .05, saida, 420), miau: q => { nota(620, q, .22, 'sawtooth', .13, saida, 980); nota(980, q + .22, .5, 'sawtooth', .13, saida, 340); }, bruma: q => ruido(q, .5, .2, 500, saida), fim: q => { const F = [[0, 1], [4, 1], [7, 1], [12, 2], [7, 1], [9, 1], [14, 2], [11, 1], [12, 5]]; let t = q; for (const [n, c] of F) { nota(hz(67 + n), t, c * .13, 'square', .07, saida); nota(hz(67 + n - (n % 12 === 0 ? 5 : 3)), t, c * .13, 'square', .035, saida); t += c * .11; } nota(hz(43), t - .55, .7, 'triangle', .25, saida); }
  };
  return {
    liga() { if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); saida = A.createGain(); saida.connect(A.destination); musica = A.createGain(); musica.gain.value = .62; musica.connect(saida); saida.gain.value = mudo ? 0 : .8; timer = setInterval(agenda, 90); } if (A.state !== 'running') A.resume().catch(() => {}); },
    dorme() { if (A) A.suspend().catch(() => {}); },
    para() { atual = null; },
    temas: M,
    toca(n) { if (atual !== n) { atual = n; passoM = 0; prox = 0; } },
    ef(n) { if (A && A.state === 'running' && !mudo && E[n]) E[n](A.currentTime); },
    muda(v) { mudo = v; if (A) saida.gain.value = v ? 0 : .8; }
  };
})();
