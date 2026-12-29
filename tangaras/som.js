/* Sons e músicas feitos na hora pelo navegador, sem arquivos. */
const Som = (() => {
  let A = null, saida, musica, mestre, mudo = false, timer = 0, prox = 0, passoM = 0, atual = null;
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
    franca: { tom: 65, dur: .15, bal: .06, n: 6, baixo: 'valsa', bat: 'b.h.h.', onda: 'triangle', ac: [0, 0, 4, 4, 1, 4, 0, 0, 3, 3, 0, 5, 1, 4, 0, 0],
      mel: ['7-8765', '4--7..', '8-9876', '4--8..', '6-5432', '8--6-4', '7-6-5-', '4--...', 'a-ba98', '7--a..', '9-a987', '5--7..', '8-7656', '8-6-4-', '7-9-8-', '7--...'] },
    sicilia: { tom: 57, dur: .13, bal: .04, n: 6, baixo: 'valsa', bat: 'b.hc.h', onda: 'square', menor: 1, ac: [0, 0, 4, 4, 3, 0, 4, 0, 2, 2, 6, 2, 3, 0, 4, 0],
      mel: ['7-7898', '7-4-4.', '8-898a', '8-6-4.', 'a-aba9', '9-7-7.', '8-9876', '7--7..', 'b-b9b9', 'b-9-7.', 'a-a8a8', 'a-9-..', 'a-ab98', '9-7-4.', '6-6787', '7--7..'] },
    fimjogo: { tom: 57, dur: .24, bal: 0, baixo: 'longo', bat: '........', onda: 'triangle', menor: 1, ac: [0, 5, 3, 4],
      mel: ['7---4---', '5---2---', '3-4-5-3-', '4-------'] },
    viagem: { tom: 62, dur: .13, bal: .12, baixo: 'anda', bat: 'b.hcb.hc', onda: 'square', ac: [0, 0, 5, 5, 3, 4, 0, 4],
      mel: ['4---4.6.', '7---4...', '9---9.8.', '7---5...', 'a---9.7.', '8-6-4-6-', '9-7-b---', '8-6-4...'] },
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
  // efeitos: só ondas redondas, com entrada e saída graduais
  function nota(f, q, d, tipo, v, dest, ate) { const o = A.createOscillator(), g = A.createGain(), duro = tipo === 'square' || tipo === 'sawtooth'; d *= 1.25; o.type = tipo === 'sine' ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f, q); if (ate) o.frequency.exponentialRampToValueAtTime(ate, q + d); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v * (duro ? 1.15 : .72), q + Math.min(.022, d * .3)); g.gain.setTargetAtTime(0, q + Math.min(.03, d * .35), d * .3); o.connect(g).connect(dest); o.start(q); o.stop(q + d * 1.7); }
  let chiado; function ruido(q, d, v, f, dest) { if (!chiado) { chiado = A.createBuffer(1, A.sampleRate * .5, A.sampleRate); const x = chiado.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = chiado; s.loop = true; b.type = 'lowpass'; b.frequency.value = Math.min(f, 3200) * .8; g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v * .3, q + Math.min(.02, d * .3)); g.gain.setTargetAtTime(0, q + Math.min(.03, d * .4), d * .35); s.connect(b).connect(g).connect(dest); s.start(q); s.stop(q + d * 2); }
  function agenda() {
    if (!A || !atual || A.state !== 'running') return; const m = M[atual], n = m.n || 8, esc = m.menor ? MENOR : MAIOR, d = m.dur * (atual === 'abertura' ? 1 : atual === 'duelo' || atual === 'castelo' ? 1.18 : 1.24), solo = m.onda === 'square' ? 'marimba' : 'flauta';
    const grau = g => m.tom + esc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);
    if (prox < A.currentTime) prox = A.currentTime + .05;
    while (prox < A.currentTime + .3) {
      const tot = m.mel.length * n, i = passoM % tot, k = Math.floor(i / n), b = i % n, a = m.ac[k], q = prox + (b % 2 ? d * m.bal : 0), volta = Math.floor(passoM / tot);
      const x = parseInt(m.mel[k][b], 16);
      if (x >= 0) { let c = 1; while (b + c < n && m.mel[k][b + c] === '-') c++; const du = d * c * .92 + (c < 2 ? d * .25 : 0), v = solo === 'marimba' ? .2 : .13, oit = m.tom > 61 ? 0 : 12;
        voz(hz(grau(x) + oit), q, du, solo, v); if (volta % 2 || k >= 8) { let t = x - 2; while (![0, 2, 4].includes((((t - a) % 7) + 7) % 7)) t--; voz(hz(grau(t) + oit), q, du, solo, v * .4); } }
      // baixo
      const r = a > 4 ? a - 7 : a, B = { anda: { 0: 0, 2: 2, 4: 4, 6: 2 }, pula: { 0: 0, 3: 4, 4: 7, 6: 4 }, polca: { 0: 0, 4: 4 }, valsa: { 0: 0 }, bossa: { 0: 0, 3: 4, 4: 4, 7: 7 }, longo: { 0: 0, 4: 4 }, furtivo: { 0: 0, 3: 2, 4: 4, 6: 5 }, corre: { 0: 0, 1: 0, 2: 7, 3: 0, 4: 0, 5: 0, 6: 7, 7: 4 } }[m.baixo][b];
      if (B !== undefined) voz(hz(grau(r + B) - 24 + (m.tom < 58 ? 12 : 0)), q, d * (m.baixo === 'longo' ? 3.4 : 1.5), 'baixo', .2);
      // acorde de fundo, longo e baixinho
      if (b === 0) for (const t of [0, 2, 4]) { let h = grau(a + t); while (h > 66) h -= 12; voz(hz(h), q, d * n * .92, 'almofada', .032); }
      if (m.arp) voz(hz(grau(a + [0, 2, 4, 7, 9, 7, 4, 2][b])), q, d * 1.6, 'marimba', .06);
      const z = m.bat[b]; if (z === 'b') nota(105, q, .12, 'sine', .15, musica, 48); else if (z === 'c') ruido(q, .06, .1, 2600, musica); else if (z === 'h') ruido(q, .025, .035, 4000, musica); // vassourinha
      prox += d; passoM++;
    }
  }
  // instrumentos macios: [parciais (múltiplo, volume)], entrada, e quanto a nota sustenta (0 = marimba, 1 = flauta)
  const TIMBRE = { marimba: [[[1, 1], [4, .1]], .012, 0], flauta: [[[1, 1], [2, .12]], .05, 1], almofada: [[[1, 1], [1.004, .6]], .09, 1], baixo: [[[1, 1], [2, .16]], .025, .35] };
  function voz(f, q, d, tipo, v) {
    const [P, at, su] = TIMBRE[tipo], g = A.createGain(), fim = su ? q + d + .12 : q + Math.max(.55, d * 1.6); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + at);
    if (su) { g.gain.setTargetAtTime(v * (.45 + .4 * su), q + at, .12); g.gain.setTargetAtTime(0, q + Math.max(at, d * .9), .06); } else g.gain.setTargetAtTime(0, q + at, .16 + d * .25); g.connect(musica);
    for (const [k, a] of P) { const o = A.createOscillator(), h = A.createGain(); o.type = 'sine'; o.frequency.value = f * k; h.gain.setValueAtTime(a, q); if (k > 2) h.gain.setTargetAtTime(0, q, .05); o.connect(h).connect(g); o.start(q); o.stop(fim + .25); }
  }
  const E = {
    pulo: q => nota(300, q, .16, 'square', .05, saida, 620), mola: q => nota(220, q, .35, 'triangle', .2, saida, 900), osso: q => { nota(659, q, .08, 'sine', .09, saida); nota(988, q + .06, .16, 'sine', .08, saida); },
    pena: q => [0, 4, 7, 12, 16].forEach((n, i) => nota(hz(76 + n), q + i * .07, .3, 'triangle', .13, saida)), vida: q => [0, 5, 9].forEach((n, i) => nota(hz(72 + n), q + i * .08, .22, 'triangle', .13, saida)), cp: q => [0, 7, 12].forEach((n, i) => nota(hz(67 + n), q + i * .1, .35, 'triangle', .14, saida)),
    dash: q => ruido(q, .2, .28, 1200, saida), quebra: q => { ruido(q, .25, .5, 500, saida); nota(160, q, .15, 'square', .1, saida, 50); }, poof: q => nota(500, q, .14, 'square', .07, saida, 120),
    dor: q => { nota(520, q, .12, 'sine', .2, saida, 760); nota(700, q + .13, .22, 'sine', .18, saida, 330); }, au: () => bicho(['au1', 'auau', 'au2', 'au3', 'auau', 'au4'], .8, .8),
    troca: q => { nota(520, q, .07, 'sine', .14, saida); nota(780, q + .06, .1, 'sine', .14, saida); }, splash: q => ruido(q, .45, .5, 800, saida), fimjogo: q => [12, 11, 7, 8, 5, 4, 2, 0].forEach((n, i) => nota(hz(57 + n), q + i * .17, i > 6 ? .9 : .3, 'triangle', .17, saida)), caiu: q => [7, 4, 0].forEach((n, i) => nota(hz(60 + n), q + i * .14, .25, 'triangle', .15, saida)), racha: q => ruido(q, .08, .15, 2500, saida),
    surpresa: q => { nota(200, q, .08, 'square', .08, saida, 320); for (let i = 0; i < 3; i++) { nota(988, q + .08 + i * .09, .05, 'square', .04, saida); nota(1319, q + .12 + i * .09, .09, 'square', .04, saida); } },
    pet: q => [0, 5, 9, 12].forEach((n, i) => nota(hz(76 + n), q + i * .05, .12, 'square', .05, saida)), nhac: q => { ruido(q, .06, .4, 1400, saida); ruido(q + .09, .07, .3, 900, saida); nota(180, q, .08, 'square', .06, saida, 90); }, passo: q => nota(520, q, .05, 'square', .03, saida, 700),
    benchega: q => [0, 4, 7, 11, 12].forEach((n, i) => nota(hz(79 + n), q + i * .07, .12, 'triangle', .16, saida)), benajuda: q => [0, 7, 12, 16, 19].forEach((n, i) => nota(hz(72 + n), q + i * .06, .22, 'square', .05, saida)),
    racao: q => { E.nhac(q); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => nota(hz(67 + n), q + .16 + i * .055, .16, 'square', .055, saida)); },
    voo: q => { for (let i = 0; i < 6; i++) nota(260 + i * 34, q + i * .05, .05, 'triangle', .13, saida, 380 + i * 34); }, rola: q => { ruido(q, .3, .2, 600, saida); nota(180, q, .3, 'triangle', .1, saida, 360); }, grr: () => bicho(['grr1', 'grr2', 'grr3'], .9, .7),
    soco: q => { ruido(q, .2, .5, 700, saida); nota(240, q, .3, 'square', .1, saida, 60); }, plano: q => [0, 4, 3, 7].forEach((n, i) => nota(hz(72 + n), q + i * .08, .12, 'square', .05, saida)),
    joga: q => nota(260, q, .2, 'sawtooth', .05, saida, 420), miau: () => bicho(['miau1', 'miau2'], .72, .8), bruma: q => ruido(q, .5, .2, 500, saida), fim: q => { const F = [[0, 1], [4, 1], [7, 1], [12, 2], [7, 1], [9, 1], [14, 2], [11, 1], [12, 5]]; let t = q; for (const [n, c] of F) { nota(hz(67 + n), t, c * .13, 'square', .07, saida); nota(hz(67 + n - (n % 12 === 0 ? 5 : 3)), t, c * .13, 'square', .035, saida); t += c * .11; } nota(hz(43), t - .55, .7, 'triangle', .25, saida); }
  };
  let murm = [];
  // bichos de verdade (bichos.js): cada vez um som diferente, em um tom um pouco diferente, para nunca soar repetido
  const pele = {}, vezB = {};
  function bicho(L, tom, vol) { const i = vezB[L[0]] = ((vezB[L[0]] ?? -1) + 1) % L.length, b = pele[L[i]]; if (!b) return; const o = A.createBufferSource(), g = A.createGain(); o.buffer = b; o.playbackRate.value = tom * (.95 + Math.random() * .1); g.gain.value = vol; o.connect(g).connect(mestre); o.start(); }
  function abreBichos() { for (const k in self.BICHOS || {}) { const t = atob(BICHOS[k]), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); A.decodeAudioData(u.buffer, b => { pele[k] = b; }, () => {}); } }
  return {
    liga() { if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); abreBichos(); saida = A.createGain(); musica = A.createGain(); musica.gain.value = .3;
      // filtro que tira o brilho áspero, um pouco de eco de sala e um compressor para nada estourar
      const f = A.createBiquadFilter(), k = A.createDynamicsCompressor(), e = A.createConvolver(), ge = A.createGain(), n = Math.floor(A.sampleRate * 1.3), ir = A.createBuffer(2, n, A.sampleRate); f.type = 'lowpass'; f.frequency.value = 2800; f.Q.value = .3; k.threshold.value = -16; k.ratio.value = 3;
      for (let l = 0; l < 2; l++) { const x = ir.getChannelData(l); let u = 0; for (let i = 0; i < n; i++) { u += ((Math.random() * 2 - 1) - u) * .25; x[i] = u * (1 - i / n) ** 3; } } e.buffer = ir; ge.gain.value = .22; musica.connect(f); saida.connect(f); f.connect(k); f.connect(ge).connect(e).connect(k); mestre = A.createGain(); k.connect(mestre).connect(A.destination); mestre.gain.value = mudo ? 0 : .9; timer = setInterval(agenda, 90); } if (A.state !== 'running') A.resume().catch(() => {}); },
    dorme() { if (A) A.suspend().catch(() => {}); },
    para() { atual = null; },
    temas: M,
    toca(n) { if (atual !== n) { atual = n; passoM = 0; prox = 0; } },
    ef(n) { if (A && A.state === 'running' && !mudo && E[n]) E[n](A.currentTime); },
    muda(v) { mudo = v; if (A) mestre.gain.setTargetAtTime(v ? 0 : .9, A.currentTime, .05); if (v) Voz.cala(); },
    get mudo() { return mudo; },
    abre(b64, ok) { if (!A) return; const t = atob(b64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); A.decodeAudioData(u.buffer, ok, () => {}); },
    grava(b) { const o = A.createBufferSource(), g = A.createGain(); o.buffer = b; g.gain.value = 1; o.connect(g).connect(mestre); o.start(); return o; }, // voz sai limpa, sem o filtro da música
    abaixa(s) { if (A) { const g = musica.gain, t = A.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.11, t, .1); g.setTargetAtTime(.3, t + s, .4); } },
    // murmúrio: uma notinha redonda por sílaba, no tom de cada personagem
    murmura(texto, tom) { if (!A || A.state !== 'running' || mudo) return 0; const n = Math.min(26, Math.ceil(texto.length / 3.4)), q = A.currentTime + .03; murm.forEach(g => g.gain.setTargetAtTime(0, q, .03)); const g = A.createGain(); g.connect(saida); murm = [g]; for (let i = 0; i < n; i++) if (i % 7 !== 6) { const h = tom * (1 + Math.sin(texto.charCodeAt(i * 3 % texto.length) * 1.7) * .16); nota(h, q + i * .105, .07, 'sine', .15, g, h * (i > n - 3 && texto.endsWith('?') ? 1.3 : .94)); } return n * .105; }
  };
})();

/* Vozes gravadas (vozes.js: "quem|fala" -> [segundos, mp3 em base64]). Enquanto não carregam, ou se faltar alguma, um murmúrio musical. */
const Voz = (() => {
  let on = true, pedida = '', tocando = null, foi = false; const pronta = new Map();
  const NOTA = { 'Simon': 190, 'Benny': 390, 'Mau-Miau': 125, 'Don Mau-Miau': 125, 'Croissant': 290, 'Nico': 105, 'Cannolo': 170, 'Ravióli': 260, 'Rigatoni': 220, 'Paula': 330, 'Benício': 470, 'Gigi': 430, '': 240 }, acha = k => self.VOX && self.VOX[k];
  const cala = () => { pedida = ''; if (tocando) { try { tocando.stop(); } catch (e) {} tocando = null; } };
  return {
    cala, liga(v) { on = v; if (!v) cala(); },
    // só baixa as vozes depois do primeiro toque, para a capa abrir na hora
    acorda() { if (foi) return; foi = true; const s = document.createElement('script'); s.src = 'vozes.js'; s.async = true; document.head.append(s); },
    segundos(quem, texto) { const v = on && !Som.mudo && acha(quem + '|' + texto); return v ? v[0] : 0; },
    fala(quem, texto) {
      cala(); if (!on || Som.mudo) return; const k = quem + '|' + texto, v = acha(k); if (!v) { Som.abaixa(Som.murmura(texto, NOTA[quem] || 350)); return; }
      pedida = k; const vai = b => { if (pedida === k) { tocando = Som.grava(b); Som.abaixa(v[0]); } };
      if (pronta.has(k)) return vai(pronta.get(k));
      Som.abre(v[1], b => { if (pronta.size > 24) pronta.delete(pronta.keys().next().value); pronta.set(k, b); vai(b); });
    }
  };
})();
