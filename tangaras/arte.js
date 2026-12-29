/* Todo o desenho do jogo, feito em canvas. Usa T, DT e os mundos criados em mundo.js. */
const TAU = Math.PI * 2, sen = Math.sin, cosn = Math.cos;
const acaso = s => { let a = Math.abs(s) * 7919 + 13; return () => (a = (a * 16807 + 11) % 2147483647) / 2147483647 };
function cheio(c, cor, linha, esp) { if (cor) { c.fillStyle = cor; c.fill(); } if (linha) { c.strokeStyle = linha; c.lineWidth = esp || 1.6; c.stroke(); } }
function elipse(c, x, y, rx, ry, cor, linha, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); cheio(c, cor, linha); }
// bolota de pelo com borda ondulada
function pelo(c, x, y, rx, ry, n, a, cor, linha, rot) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.beginPath();
  for (let i = 0; i <= n; i++) { const t = i / n * TAU, m = (i - .5) / n * TAU; const px = cosn(t) * rx, py = sen(t) * ry; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(cosn(m) * rx * (1 + a), sen(m) * ry * (1 + a), px, py); }
  c.closePath(); c.restore(); cheio(c, cor, linha);
}
function forma(c, p, cor, linha, esp) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); cheio(c, cor, linha, esp); }

const PELAGEM = {
  simon: { corpo: '#fffaf2', sombra: '#ddd3cb', longe: '#cfc5be', manta: '#26242d', brilho: '#5b5868', orelha: '#211f28', cabeca: '#26242d', topo: '#fffefa', risco: '#cfc8c8', focinho: '#fff6e6', barba: '#ecd6b4', barba2: '#c9a878', linha: '#1a1820', rabo: '#fffaf2', iris: '#4a2e20' },
  benidict: { corpo: '#fff8ec', sombra: '#ecd9bb', longe: '#dcc6a2', manta: '#f6e4c4', brilho: '#ffe9c6', orelha: '#dfae6c', cabeca: '#fbebcd', topo: '#fffdf6', risco: '#dfc394', focinho: '#fffaf0', barba: '#f3dcb4', barba2: '#cf9f62', linha: '#74502f', rabo: '#fff3dd', iris: '#d98a2e' }
};
let ESTILO = ''; // acessório do Ateliê da Gigi em uso: morango, vento, ima ou estrela
function morango(c, s) { c.save(); c.scale(s, s); forma(c, [0, 8, -7, 2, -7, -5, 0, -6, 7, -5, 7, 2, 0, 8], '#ea2a36', '#7c0f1c', 1.4); for (const [x, y] of [[-3.4, -1.5], [3.2, -1.5], [0, 1.8], [-2, 4], [2.4, 4.2]]) elipse(c, x, y, .7, 1, '#ffe9a0'); forma(c, [0, -3, -4, -4, -6.5, -7.5, -2, -6.6, 0, -10, 2, -6.6, 6.5, -7.5, 4, -4, 0, -3], '#3f9a3a', '#17401b', 1); c.restore(); }
function estrelona(c, r, cor, l) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; c.lineTo(cosn(a) * q, sen(a) * q); } c.closePath(); cheio(c, cor, l, 1.3); }
function ima(c, s) { c.save(); c.scale(s, s); c.beginPath(); c.arc(0, 0, 6, 0, Math.PI); c.lineTo(-6, -6); c.moveTo(6, 0); c.lineTo(6, -6); c.lineCap = 'butt'; cheio(c, 0, '#4a0d12', 6.6); cheio(c, 0, '#ea2a36', 4.4); c.fillStyle = '#e8edf5'; c.fillRect(-8.2, -8, 4.4, 3.6); c.fillRect(3.8, -8, 4.4, 3.6); c.restore(); }
function laco(c, x, y, s, k) { // lacinho de Natal
  c.save(); c.translate(x, y); c.scale(s, s);
  const a = k === 'simon' ? '#1f9a5b' : '#e0282e', b = k === 'simon' ? '#d8262c' : '#1c7a49';
  forma(c, [0, 0, -9, -8, -9, 0, -9, 7, 0, 0], a, '#0006', 1); forma(c, [0, 0, 9, -8, 9, 0, 9, 7, 0, 0], a, '#0006', 1);
  if (ESTILO === 'morango') { morango(c, .92); c.restore(); return; }
  elipse(c, 0, 0, 3.4, 3.4, b); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3; c.moveTo(cosn(t) * 2.7, sen(t) * 2.7); c.lineTo(-cosn(t) * 2.7, -sen(t) * 2.7); } c.stroke(); c.restore();
}
// fios ondulados: cada fio é [x, y, comprimento, inclinação]
function fios(c, l, cor, esp) { c.beginPath(); for (const [x, y, h, a] of l) { const k = h * .3; c.moveTo(x, y); c.bezierCurveTo(x + a * .3 + k, y + h * .3, x + a * .6 - k, y + h * .6, x + a, y + h); } c.lineCap = 'round'; cheio(c, 0, cor, esp || 1.1); }
/* cachorro olhando para a direita, patas em y=0, uns 68 de altura. Tudo é vetor, montado em partes que giram
   em suas juntas: cauda, quatro patas, tronco, cabeça e orelhas.
   o: {fase, corre 0..1, ar -1..1, plana, dash, pisca, late, senta, rosna, rola, voa, feliz, fala, t} */
function cao(c, k, o) {
  const P = PELAGEM[k], sim = k === 'simon', r = o.fase || 0, m = o.corre || 0, ar = o.ar || 0, t = o.t || 0, L = P.linha, no = Math.abs(ar);
  const pulo = Math.max(0, sen(r + .6)) * 5 * m, resp = sen(t * 3) * .6 * (1 - m);
  c.save(); if (o.dash) c.rotate(.16); if (o.rola) { c.translate(0, -25); c.rotate(o.rola); c.scale(.86, .86); c.translate(0, 28); }
  c.translate(0, -pulo); c.scale(1 - no * .05, 1 + no * .06); // estica no pulo
  if (!o.cabeca) {
    if (m) { c.translate(0, -22); c.rotate(sen(r) * .06 * m); c.translate(0, 22); } // o tronco embala no galope
    // cauda de pluma, enrolada sobre as costas
    const ab = sen(t * (o.feliz ? 20 : m ? 15 : 9)) * (o.feliz ? .3 : .19), pluma = () => {
      forma(c, [3, 5, -12, 3, -15, -7, -21, -8, -21, -14, -16, -15, -18, -21, -24, -25, -21, -30, -15, -28, -15, -33, -16, -41, -10, -42, -8, -37, -4, -39, -1, -46, 5, -43, 3, -37, 7, -36, 15, -39, 17, -33, 11, -30, 10, -27, 15, -24, 14, -19, 8, -20, 6, -17, 11, -11, 9, -5, 9, 2, 3, 5], P.rabo, L);
      if (sim) forma(c, [3, 3, -12, 0, -15, -13, -18, -19, -11, -21, -8, -12, -3, -10, 0, -4, 3, 3], P.manta); else forma(c, [3, 3, -12, 0, -15, -13, -17, -19, -11, -20, -8, -12, -3, -10, 0, -4, 3, 3], '#f0cf9a');
      fios(c, [[-8, -31, 13, -4], [-1, -35, 14, -5], [4, -30, 9, -3]], P.risco);
    };
    if (o.voa) { c.globalAlpha = .28; elipse(c, -27, -36, 32, 32, '#fff'); c.globalAlpha = .4; for (let i = 1; i < 4; i++) { c.save(); c.translate(-24, -34); c.rotate(t * 34 + i * 1.57); pluma(); c.restore(); } c.globalAlpha = 1; }
    c.save(); if (o.voa) { c.translate(-24, -34); c.rotate(t * 34); } else if (o.senta) { c.translate(-18, -11); c.rotate(ab * 1.6 - .55); } else { c.translate(-20, -29); c.rotate(ab - ar * .35 - m * .12); } pluma(); c.restore();
    // pata: gira no quadril, dobra ao subir, termina em pé peludo com dedinhos
    const pata = (x, ang, sobe, cor, longe) => {
      c.save(); c.translate(x, -18); c.rotate(ang); const y = 18 - sobe;
      forma(c, [-8, -5, 0, -10, 8, -5, 10, 3, 7, 8, 9.5, y - 8, 7.5, y - 6, 11, y - 5, 10.5, y - 2, 9, y + 1, 1, y + .6, -7, y + 1, -7, y - 3, -10, y - 7, -7.5, y - 9, -10, 2, -8, -5], cor, L);
      if (!longe) { fios(c, [[-4, -2, 9, -1], [1, 0, 10, 0], [5, -1, 8, 1]], P.sombra, 1.3); c.beginPath(); for (const d of [2.4, 6]) { c.moveTo(d, y - 3.4); c.lineTo(d + .3, y - .4); } cheio(c, 0, P.barba2, 1); } c.restore();
    };
    if (o.senta) { // sentado: tronco em pé, coxa redonda e patas da frente juntas
      pelo(c, -5, -22 + resp, 18, 21.5, 17, .24, P.corpo, L); c.save(); c.beginPath(); c.ellipse(-5, -22 + resp, 18.5, 22, 0, 0, TAU); c.clip(); pelo(c, -21, -28, 14, 23, 12, .3, P.manta); c.globalAlpha = .5; pelo(c, 2, -5, 18, 7, 11, .3, P.sombra); c.globalAlpha = 1; c.restore();
      pelo(c, -9, -9, 13.5, 9.5, 11, .24, P.corpo, L); fios(c, [[-14, -14, 9, -2], [-8, -15, 10, -1]], P.sombra, 1.3); elipse(c, 1, -2.8, 8, 3.6, P.corpo, L); pata(5, 0, 0, P.corpo); pata(13, -.05, 0, P.corpo);
    } else {
      const g = f => sen(r + f) * .62 * m, s = f => Math.max(0, cosn(r + f)) * 6 * m; // galope: o par de trás empurra, o da frente alcança
      pata(-10, g(.7) + no * .75, s(.7), P.longe, 1); pata(13, g(3.6) - no * .8, s(3.6), P.longe, 1);
      pata(-15, g(0) + no * .6, s(0), P.corpo); 
      // tronco com saia de pelo ondulado
      const y = resp; forma(c, [-25, -25 + y, -27, -38 + y, -13, -39 + y, 2, -42 + y, 15, -37 + y, 24, -30 + y, 20, -18 + y, 19, -9 + y, 13, -11 + y, 10, -4 + y, 5, -9 + y, 0, -3 + y, -4, -9 + y, -9, -4 + y, -13, -10 + y, -19, -6 + y, -20, -13 + y, -28, -14 + y, -25, -25 + y], P.corpo, L);
      c.save(); c.clip(); c.globalAlpha = .6; pelo(c, -3, -7 + y, 24, 6.5, 13, .4, P.sombra); c.globalAlpha = 1;
      if (sim) { pelo(c, -9, -39 + y, 19, 11, 11, .3, P.manta); pelo(c, -25, -27, 9, 11, 9, .3, P.manta); fios(c, [[-16, -38, 7, -3], [-9, -39, 8, -2], [-2, -39, 7, -1]], P.brilho); } else { pelo(c, -10, -39 + y, 19, 9, 11, .3, P.manta); pelo(c, -26, -28, 8, 9, 9, .3, P.manta); }
      c.restore(); fios(c, [[-13, -25 + y, 11, -2], [-6, -26 + y, 12, -1], [1, -24 + y, 11, 0], [8, -23 + y, 10, 1], [-18, -22 + y, 9, -2]], P.risco, 1.2);
      pata(9, g(3) - no * .65, s(3), P.corpo);
    }
  }
  // capa de vento, presa no pescoço
  if (!o.cabeca && ESTILO === 'vento') { const v = Math.min(1, m + no), w = sen(t * 9) * (2 + v * 4), w2 = sen(t * 9 - 1.2) * (2 + v * 5), x = o.senta ? -4 : 0; forma(c, [x + 14, -37, x + 2, -44, x - 14 - v * 10, -38 + w * .5, x - 27 - v * 19, -25 - v * 10 + w, x - 33 - v * 20, -9 - v * 16 + w2, x - 20 - v * 13, -10 - v * 9 + w, x - 6 - v * 6, -13 - v * 5, x + 6, -24, x + 14, -37], sim ? '#1fa596' : '#e5322d', sim ? '#0c4a48' : '#7c0f14', 1.6); c.beginPath(); c.moveTo(x + 1, -39); c.quadraticCurveTo(x - 14 - v * 8, -31 + w * .5, x - 25 - v * 17, -15 - v * 12 + w2); c.moveTo(x + 5, -35); c.quadraticCurveTo(x - 5 - v * 4, -26, x - 12 - v * 9, -14 - v * 7 + w); cheio(c, 0, '#ffffff66', 1.8); }
  // cabeça
  c.save(); c.translate(o.senta ? 7 : 11, (o.senta ? -46 : -42) + resp * 1.3 + sen(r + 1.2) * 1.6 * m); c.rotate(ar * -.12 + (o.late ? -.16 : 0) + sen(r) * -.04 * m + (o.senta ? sen(t * .9) * .05 : 0));
  // orelhas compridas: a base gira e a ponta chega um pouco depois
  const abre = o.plana ? 1 : Math.max(0, ar) * .55 + m * .16, bate = o.plana ? sen(t * 13) * .22 : sen(r) * .13 * m + sen(t * 1.7) * .02, q = o.plana ? sen(t * 13 - 1.1) * 7 : sen(r - 1.1) * 5 * m + sen(t * 1.7 - .8) * .8;
  const orelha = lado => { c.save(); c.translate(lado * 16 + (lado < 0 ? .5 : 2), -12); c.scale(lado * .84, .94); c.rotate(-(abre * 1.75 + bate));
    forma(c, [-6, -3, 3, -10, 10, -2, 18 + q * .4, 12, 14 + q * .8, 25, 15 + q, 34, 9 + q, 31, 8 + q * 1.3, 39, 3 + q, 33, -1 + q * 1.3, 38, -3 + q * .8, 29, -8 + q * .6, 29, -7 + q * .4, 20, -10, 8, -6, -3], P.orelha, L);
    c.beginPath(); for (const [a, b, h] of [[-1, 3, 25], [3.5, 1, 28], [8, 5, 21]]) { c.moveTo(a, b); c.bezierCurveTo(a + 4, b + h * .35, a - 2 + q * .5, b + h * .65, a + 1.5 + q * .8, b + h); } c.lineCap = 'round'; cheio(c, 0, sim ? P.brilho : '#f6d6a2', 1.7); if (!sim) fios(c, [[-4, 6, 18, 1 + q * .5], [10.5, 8, 15, 1 + q * .5]], '#b87f3f'); c.restore(); };
  orelha(1);
  // gravata do Simon, bandana do Benny
  if (o.cabeca) {} else if (sim) { for (const [d, a] of [[0, .16], [6, -.14]]) { c.save(); c.translate(3 + d, 14); c.rotate(a); forma(c, [-3, 0, 1, -1, 5, 0, 6, 12, 6.5, 20, 1, 21, -5, 19, -4, 10, -3, 0], '#2aa79f', '#0c4a48', 1.2); c.save(); c.translate(.8, 11); c.scale(.3, .3); patinha(c, '#fff'); c.restore(); for (const [x, y] of [[-2, 4], [3.6, 4], [-2.4, 17], [3.8, 17]]) elipse(c, x, y, .7, .7, '#ffd9d9'); c.restore(); } }
  else { forma(c, [-10, 11, 5, 19, 19, 11, 15, 26, 5, 34, -5, 26, -10, 11], '#e2262c', '#7c0f14', 1.3); c.beginPath(); c.moveTo(15.5, 18); c.quadraticCurveTo(12, 27, 5, 32.5); cheio(c, 0, '#ffd34a', 2.2); c.beginPath(); c.moveTo(-6, 16); c.quadraticCurveTo(4, 21, 13, 16); cheio(c, 0, '#a8161c', 1.2); for (const [x, y] of [[0, 21.5], [6, 25], [9, 20.5]]) elipse(c, x, y, 1.1, 1.1, '#ffe9a0'); }
  if (!o.cabeca && (ESTILO === 'ima' || ESTILO === 'estrela')) { c.save(); c.translate(5, 23); elipse(c, 0, 1, 10.5, 10.5, ESTILO === 'ima' ? '#fff6d8' : '#2a5bd0', '#10204a'); if (ESTILO === 'ima') { c.translate(0, 1.4); ima(c, .8); } else { c.translate(0, 1.6); estrelona(c, 8.4 + sen(t * 5) * .4, '#ffd23b', '#8a5a08'); } c.restore(); }
  pelo(c, 2.4, -3, 19.5, 17.5, 17, .16, P.cabeca, L);
  // barba farta, com pontas
  // boca: aberta no latido e na alegria, mexendo na fala, e no resto do tempo ofegando de contente
  const bravo = !o.feliz && (o.rosna || o.dash), boca = o.triste ? 0 : o.late ? 1 : o.fala ? .25 + .7 * Math.abs(sen(t * 11)) : o.feliz ? .75 + .2 * sen(t * 12) : .34 + .26 * sen(t * 6.5 + (sim ? 0 : 1.6)), fala = bravo && !o.late ? 0 : boca * 4; forma(c, [-9, 3, -13, 9, -9, 13, -10, 18 + fala, -4, 17 + fala, -2, 22 + fala, 2, 18.5 + fala, 5, 24 + fala, 8, 18.5 + fala, 13, 22 + fala, 14, 16.5 + fala, 20, 17 + fala, 18.5, 12, 23, 8, 18.5, 3, 5, -5, -9, 3], P.barba, L); fios(c, [[-5, 11, 6, 0], [1, 14, 5 + fala, 0], [9, 14, 5 + fala, 0], [14.5, 11, 6, 0]], P.barba2);
  // olhos
  for (const [x, z] of [[-4.6, 1], [13.2, .94]]) {
    elipse(c, x, -1.2, 7 * z, 6.8, sim ? '#4d4958' : '#e6c08c', 0, x < 0 ? .2 : -.2);
    if (o.feliz) { c.beginPath(); c.arc(x, 1.4, 4.6 * z, Math.PI * 1.1, Math.PI * 1.9); c.lineCap = 'round'; cheio(c, 0, sim ? '#fff6ea' : '#3a2010', 2.5); continue; } // olhos sorrindo
    if (o.pisca) { c.beginPath(); c.arc(x, -2.6, 3.9, .25, 2.89); cheio(c, 0, sim ? '#d6cfe0' : '#3a2415', 2); continue; }
// branco em volta, íris (caramelo no Benny, escura no Simon) e pupila preta bem no centro
    elipse(c, x, -1.4, 5.7 * z, 5.6, '#fffdf8', '#15100e'); elipse(c, x, -1.2, 3.7 * z, 3.9, P.iris); elipse(c, x, -1.2, (sim ? 2.9 : 2.3) * z, sim ? 3.1 : 2.6, '#060404');
  }
  if (!o.pisca && !o.feliz) for (const [x, l] of [[-4.6, 1], [13.2, -1]]) {
    if (sim) { c.beginPath(); c.ellipse(x, -1.8, 5.8, 6, 0, Math.PI * (bravo ? 1.1 : 1.22), Math.PI * (bravo ? 1.9 : 1.78)); c.closePath(); cheio(c, '#6a6577'); const yp = bravo ? -3.7 : -5.5, xp = bravo ? 5.5 : 4.4; c.beginPath(); c.moveTo(x - xp, yp); c.lineTo(x + xp, yp); cheio(c, 0, '#1a1820', 1.4); } // pálpebra de quem já viu tudo
    else if (o.triste) { c.beginPath(); c.moveTo(x - 5 * l, -7.6); c.lineTo(x + 5 * l, -11.4); c.lineCap = 'round'; cheio(c, 0, '#9a6430', 2.4); }
    else if (!bravo) { c.beginPath(); const e = l > 0 ? -1.6 : 0; c.moveTo(x - 5, -8.6 + e); c.quadraticCurveTo(x, -12 + e, x + 5, -8.4 + e); c.lineCap = 'round'; cheio(c, 0, '#9a6430', 2.3); } // sobrancelha alegre, uma mais alta, de quem vai aprontar
    else { c.beginPath(); c.moveTo(x - 5.5 * l, -9.4); c.quadraticCurveTo(x, -9, x + 5 * l, -5.4); cheio(c, 0, '#9a6430', 2.6); } // sobrancelha de encrenqueiro
  }
  if (!o.pisca && !o.feliz) for (const x of [-4.6, 13.2]) elipse(c, x + 1, -2.2, .7, .7, '#fff');
  // bochechas coradas, boca sorridente e língua que acompanha a respiração
  if (!bravo) for (const x of [-8.5, 17.6]) elipse(c, x, 4.6, 4, 2.7, o.feliz ? '#ff7f8ca0' : '#ff8f9a66');
  if (o.triste) { c.beginPath(); c.moveTo(.4, 15); c.quadraticCurveTo(5.2, 9.6, 10, 15); c.lineCap = 'round'; cheio(c, 0, L, 2.2); for (const x of [-8, 17]) { const k = (t * .55 + (x > 0 ? .5 : 0)) % 1; c.globalAlpha = 1 - k; forma(c, [x, 2 + k * 16, x - 3, 7 + k * 16, x, 9 + k * 16, x + 3, 7 + k * 16, x, 2 + k * 16], '#7fd0ff', '#2a7de1', .8); c.globalAlpha = 1; } }
  else if (bravo && !o.late) { c.beginPath(); c.roundRect(-2.5, 9, 15.5, 6.6, 3); cheio(c, '#7a1c24', L, 1); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-1.6 + i * 3.6, 9.4); c.lineTo(.1 + i * 3.6, 12.8); c.lineTo(1.8 + i * 3.6, 9.4); } c.fill(); }
  else { const b = 15.5 + boca * 8, w = sen(t * 5 + (sim ? 0 : 2)) * .7 + (m ? sen(r * 2) * 1.2 : 0), l = o.fala || o.late ? b - 1.2 : b + (sim ? .6 : 3);
    forma(c, [-5.6, 7.6, -5.4, b - 1, 1, b, 5, b + .8, 9, b, 15.6, b - 1, 15.8, 7.6], '#6d1a22', L, 1.1);
    if (boca > .5) { c.fillStyle = '#fff'; c.beginPath(); for (const x of [-1, 9]) { c.moveTo(x, 10.6); c.lineTo(x + 1.1, 13.6); c.lineTo(x + 2.2, 10.6); } c.fill(); }
    forma(c, [.8, Math.min(12, l - 3), .2 + w, l, 5.3 + w, l + .4, 10.6 + w, l, 9.8, Math.min(12, l - 3)], '#ff8a97', '#b34655', .9); c.beginPath(); c.moveTo(5.3, 13); c.lineTo(5.4 + w * .7, l - 2); cheio(c, 0, '#d65f70', 1); }
  // bigodes fofos e nariz
  pelo(c, -.6, 6.4, 8, 5.8, 10, .24, P.focinho); pelo(c, 10.8, 6.4, 7.6, 5.7, 10, .24, P.focinho); fios(c, [[-5, 5, 5, -2], [-2, 7, 4, -1], [12.4, 7, 4, 1], [15.4, 5, 5, 2]], P.risco, 1); for (const [x, y] of [[-2, 5.4], [-4.4, 6.8], [12, 5.4], [14.4, 6.8]]) elipse(c, x, y, .55, .55, P.barba2);
  c.beginPath(); c.moveTo(5.2, 6); c.lineTo(5.2, 9.2); cheio(c, 0, '#3a2a26', 1.1); forma(c, [.2, 1.4, 1, -2.2, 5.2, -2.2, 9.4, -2.2, 10.2, 1.4, 9.6, 5.8, 5.2, 6.6, .8, 5.8, .2, 1.4], '#16110f'); elipse(c, 3.6, .2, 2, 1, '#ffffff99', 0, -.2); elipse(c, 3.2, 3.6, 1, .8, '#000'); elipse(c, 7.4, 3.6, 1, .8, '#000');
  // franja: mecha branca repartida ao meio no Simon, topete creme no Benny
  if (sim) { forma(c, [-11, -12, -10, -22, -2, -23, 4, -27, 10, -23, 19, -22, 19.5, -12, 20.5, -9, 18, -7.6, 16, -11.5, 12, -11.5, 9, -11, 7.4, -4, 5.2, -1.5, 3, -4, 1, -11, -2, -11.5, -7, -11.5, -9, -7.6, -12, -9, -11, -12], P.topo, '#b9b2b6', .9); fios(c, [[1, -23, 13, -9], [3, -23, 17, -1], [6, -23, 17, 1], [9, -23, 13, 8]], P.risco, 1.2); }
  else { forma(c, [-15, -7, -17, -21, -5, -23, 4, -29, 12, -23, 23, -21, 20.5, -7, 18, -11, 14, -11.5, 11, -8, 8, -12, 6, -5, 3.6, -11.5, 0, -7, -3, -11.5, -8, -12, -10, -8, -13, -9, -15, -7], P.topo, '#d9bd90', .9); fios(c, [[-1, -23, 11, -10], [3, -24, 13, -4], [7, -24, 13, 3], [10, -23, 11, 9]], P.risco, 1.2); }
  orelha(-1); laco(c, -12, -16, .98, k); laco(c, 17, -16.5, .9, k);
  c.restore(); c.restore();
}

// cabecinhas usadas no placar (vidas) e no item que devolve vida
const cabecas = {};
function cabecinha(c, k, x, y, s, viva) {
  const id = k + !!viva + ESTILO; if (!cabecas[id]) { const cv = document.createElement('canvas'); cv.width = cv.height = 180; const q = cv.getContext('2d'); q.lineJoin = 'round'; q.translate(90, 90); q.scale(2.5, 2.5); q.translate(-13, 44); cao(q, k, { cabeca: 1, t: 0 }); if (!viva) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#10204acc'; q.fillRect(0, 0, 180, 180); } cabecas[id] = cv; }
  c.drawImage(cabecas[id], x - s / 2, y - s / 2, s, s);
}

/* Tangará: cachorro do povo da mata, com as cores do pássaro */
function tangara(c, i, t, danca) {
  const az = ['#2f8bf0', '#2374dc', '#459df5', '#2a80d8'][i % 4], cl = '#8ccbff', L = '#0d1b36', pt = '#1b1d29', h = danca ? Math.abs(sen(danca)) * 30 : Math.max(0, sen(t * 2.4 + i * 1.7) - .75) * 18, voa = h > 3, bate = voa ? sen(t * 34 + i) : 0, vira = sen(t * .9 + i * 2) * .1;
  // perninhas
  c.beginPath(); for (const x of [-6, 6]) { c.moveTo(x, -13 - h); c.lineTo(x + 1, voa ? -4 - h : -1); const y = voa ? -4 - h : -1; c.moveTo(x - 1.5, y + 1); c.lineTo(x + 4.5, y + 1); } c.lineCap = 'round'; cheio(c, 0, '#e08a2c', 2.8);
  c.save(); c.translate(0, -h); c.rotate(voa ? -.08 : 0);
  // cauda preta com as duas penas azuis compridas
  c.save(); c.translate(-15, -20); c.rotate(-.25 + sen(t * 5 + i) * .12); forma(c, [4, -5, -14, -6, -20, 0, -13, 6, 4, 6], pt, L); for (const y of [-2, 2.6]) forma(c, [2, y - 2, -26, y - 2.4, -34, y, -26, y + 2.4, 2, y + 2], az, L, 1.4); c.restore();
  // asa de trás, só no voo
  if (voa) { c.save(); c.translate(0, -30); c.rotate(-.9 + bate * .7); forma(c, [0, 6, -20, 6, -31, -4, -20, -9, 0, -6], '#2b2e40', L); c.restore(); }
  // corpo redondo e peito claro
  forma(c, [-19, -21, -17, -34, -2, -40, 14, -36, 19, -24, 14, -12, 0, -8, -13, -11, -19, -21], az, L, 2); forma(c, [4, -30, 14, -30, 16, -22, 10, -13, 0, -12, 0, -22, 4, -30], cl); 
  // asa da frente
  c.save(); c.translate(-2, -29); c.rotate(voa ? -.5 + bate * .9 : sen(t * 2 + i) * .04); if (voa) forma(c, [4, 6, -18, 9, -32, 0, -24, -7, 2, -7], pt, L); else forma(c, [5, -4, -8, -6, -20, 4, -25, 13, -8, 12, 4, 6], pt, L); c.beginPath(); c.moveTo(-6, 1); c.lineTo(-19, voa ? 2 : 9); c.moveTo(-5, 5); c.lineTo(-13, voa ? 6 : 10); cheio(c, 0, '#454a63', 1.8); c.restore();
  // cabeça preta, topete vermelho, olhos e bico
  c.translate(6, -44); c.rotate(vira); elipse(c, 0, 0, 14.5, 13.5, pt, L);
  forma(c, [-13.5, -4, -17, -14, -9, -13, -8, -22, -1, -16, 5, -23, 7, -14, 13, -14, 12, -5, 0, -8.5, -13.5, -4], '#f0382f', '#7c1010', 1.8); forma(c, [-9, -9, -6, -15, 0, -12, 5, -16, 7, -10, 0, -11, -9, -9], '#ff7a4d');
  elipse(c, -7.5, 5, 3.2, 2.2, '#ff8f9a88'); for (const x of [-1.5, 8]) { elipse(c, x, -.4, 4, 4.6, '#fff'); elipse(c, x + .7, .1, 2.3, 2.9, '#0b0b12'); elipse(c, x + 1.4, -1, .8, .8, '#fff'); }
  const a = danca || voa ? 2.6 + sen(t * 16) * 1.6 : .4; forma(c, [2, 4, 8, 3, 19, 6.4, 9, 8, 2, 7.6], '#f6a52e', '#7a4310', 1.4); forma(c, [3, 7.4, 9, 8, 14, 7.6 + a, 7, 9.5 + a, 3, 7.4], '#dd8420', '#7a4310', 1.2);
  c.restore();
}

/* Gato Mau-Miau, um angorá enorme e vaidoso */
function maumiau(c, t, o) {
  const dor = o.dor, L = '#6a5f86', b = '#fdfbff', s = '#dcd4ea';
  c.save(); if (dor) c.rotate(sen(t * 40) * .06);
  c.save(); c.translate(34, -22); c.rotate(sen(t * 2.2) * .22); forma(c, [-6, 12, 40, 16, 46, -20, 48, -58, 24, -62, 20, -38, 22, -22, 16, -8, -4, -10, -6, 12], b, L, 2); forma(c, [0, 8, 34, 10, 40, -18, 42, -34, 36, -44, 34, -18, 22, 0, 6, -2, 0, 8], s); c.restore();
  pelo(c, 0, -30, 46, 32, 22, .2, b, L); c.save(); c.beginPath(); c.ellipse(0, -30, 46, 32, 0, 0, TAU); c.clip(); pelo(c, 4, 2, 48, 14, 16, .35, s); c.restore();
  for (const x of [-20, 16]) { pelo(c, x, -5, 13, 8, 9, .18, b, L); c.beginPath(); for (const d of [-4, 1]) { c.moveTo(x + d, -3); c.lineTo(x + d, 1); } cheio(c, 0, L, 1.4); }
  if (o.braco) { c.save(); c.translate(-30, -44); c.rotate(-1.5 + o.braco * 3); pelo(c, -14, 0, 20, 9, 11, .2, b, L); c.restore(); }
  pelo(c, 0, -52, 34, 18, 18, .4, '#fff', L); // juba
  // gravata-borboleta, rosa na lapela e corrente
  forma(c, [0, -50, -18, -62, -18, -48, -18, -38, 0, -46], '#1d1728', '#000', 1.4); forma(c, [0, -50, 18, -62, 18, -48, 18, -38, 0, -46], '#1d1728', '#000', 1.4); elipse(c, 0, -48, 5, 5, '#3a3150');
  pelo(c, 25, -38, 8, 8, 7, .3, '#d81f3c', '#6d0a1c'); elipse(c, 25, -38, 3.6, 3.6, '#8f0f26'); forma(c, [22, -30, 14, -24, 20, -20, 26, -24, 24, -30], '#3f8a3a');
  // cabeça
  c.translate(0, -84);
  for (const l of [-1, 1]) { c.save(); c.scale(l, 1); forma(c, [10, -20, 20, -46, 32, -48, 38, -28, 33, -8], b, L, 2); forma(c, [17, -22, 24, -38, 30, -40, 33, -26, 29, -14], '#f4a9bd'); c.restore(); }
  pelo(c, 0, 0, 37, 29, 22, .17, b, L);
  for (const l of [-1, 1]) {
    c.save(); c.scale(l, 1);
    if (dor) { c.beginPath(); c.moveTo(8, -10); c.lineTo(20, -3); c.lineTo(8, 4); cheio(c, 0, '#3a2c55', 3); }
    else { elipse(c, 14, -3, 9, 8, l > 0 ? '#49b7f0' : '#f0b429', '#3a2c55'); elipse(c, 13, -3, 2.6, 6.6, '#120c1c'); elipse(c, 15.5, -6, 1.8, 1.8, '#fff'); c.beginPath(); c.moveTo(3, -10); c.lineTo(25, -17); c.lineTo(25, -8); c.quadraticCurveTo(14, -12, 3, -7); c.closePath(); cheio(c, b); c.beginPath(); c.moveTo(3, -7); c.quadraticCurveTo(14, -13, 25, -9); cheio(c, 0, '#3a2c55', 2.4); }
    c.beginPath(); for (const d of [0, 5, 10]) { c.moveTo(16, 8 + d * .5); c.quadraticCurveTo(32, 4 + d, 50, 2 + d * 1.5); } cheio(c, 0, '#8d82a8', 1.2); c.restore();
  }
  pelo(c, -7, 12, 9, 7, 9, .14, '#fff'); pelo(c, 7, 12, 9, 7, 9, .14, '#fff'); forma(c, [-5, 5, 0, 3, 5, 5, 2, 10, 0, 10, -2, 10, -5, 5], '#e8718f');
  if (dor || o.braco) { elipse(c, 0, 18, 6, 6, '#8c2440', L); forma(c, [-5, 15, -4, 20, -3, 15], '#fff'); forma(c, [3, 15, 4, 20, 5, 15], '#fff'); } else { c.beginPath(); c.moveTo(-9, 14); c.quadraticCurveTo(-4, 20, 0, 13); c.quadraticCurveTo(4, 20, 11, 11); cheio(c, 0, '#3a2c55', 2); }
  // chapéu de chefão, inclinado
  c.save(); c.translate(-2, -23); c.rotate(-.12); forma(c, [-46, 4, -30, -7, 0, -8, 30, -7, 46, 2, 28, 11, 0, 10, -28, 12, -46, 4], '#2b2438', '#120c1c', 2); forma(c, [-26, -4, -27, -36, -12, -36, 0, -28, 12, -37, 27, -36, 26, -4, 0, 1, -26, -4], '#3a3150', '#120c1c', 2); forma(c, [-26, -5, -26, -15, 0, -11, 26, -15, 26, -5, 0, 0, -26, -5], '#c2203a'); c.restore();
  c.restore();
}

/* Nico, cane corso branco: boina, colete riscado e corrente de ouro */
function nico(c, t, o) {
  const L = '#4a4650', b = '#fbf8f2', s = '#d9d3cb', r = o.corre ? t * 22 : 0, m = o.corre ? 1 : 0;
  c.save(); c.translate(0, -Math.abs(sen(r)) * 5 * m); if (o.tonto) c.rotate(sen(t * 5) * .05); if (o.mira) c.translate(sen(t * 60) * 1.5, 0);
  forma(c, [-44, -44, -60, -50, -58, -66, -52, -56, -38, -52], b, L, 2);
  const pata = (x, f, k) => { const a = sen(r + f) * 15 * m; forma(c, [x - 9, -32, x - 11 + a * .5, -14, x - 8 + a, -4, x + 2 + a, 2, x + 14 + a, 0, x + 12 + a, -8, x + 6 + a, -9, x + 9, -20, x + 10, -34], k, L, 2); };
  pata(-26, 2, s); pata(24, 5, s);
  forma(c, [-46, -30, -48, -62, -14, -60, 10, -66, 38, -66, 50, -44, 36, -20, 0, -26, -30, -16, -46, -30], b, L, 2.4);
  // colete
  c.save(); c.beginPath(); c.moveTo(-24, -70); c.lineTo(34, -72); c.lineTo(38, -16); c.lineTo(-20, -16); c.closePath(); c.clip(); forma(c, [-46, -30, -48, -62, -14, -60, 10, -66, 38, -66, 50, -44, 36, -20, 0, -26, -30, -16, -46, -30], '#26304a', L, 2.4); c.clip(); c.strokeStyle = '#8c9ac0'; c.lineWidth = 1.6; c.beginPath(); for (let x = -20; x < 40; x += 9) { c.moveTo(x, -70); c.lineTo(x + 3, -16); } c.stroke(); c.restore();
  pata(-36, 0, b); pata(14, 3.3, b);
  // cabeça larga e quadrada
  c.save(); c.translate(38, -64); if (o.corre) { c.translate(6, 10); c.rotate(.22); } 
  forma(c, [-22, 18, -10, 30, 8, 24, 10, 14, 0, 12, -18, 8, -22, 18], b, L, 2); c.beginPath(); c.moveTo(-20, 14); c.quadraticCurveTo(-8, 32, 12, 20); cheio(c, 0, '#e0a51a', 5); elipse(c, -3, 26, 5, 5, '#ffcb2e', '#8a5a08');
  forma(c, [-24, 4, -28, -24, -6, -28, 18, -28, 20, -8, 36, -10, 38, 4, 36, 20, 16, 19, -6, 20, -24, 4], b, L, 2.4);
  forma(c, [10, 8, 18, 14, 36, 9, 34, 23, 22, 21, 12, 24, 10, 8], s, L, 1.6); if (!o.tonto) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(16, 13); c.lineTo(18, 7); c.lineTo(21, 13); c.moveTo(28, 12); c.lineTo(30, 6); c.lineTo(33, 11); c.fill(); }
  forma(c, [26, -9, 32, -14, 40, -9, 40, -1, 33, 0, 27, -1, 26, -9], '#1a1718');
  for (const x of [0, 17]) { if (o.tonto) { c.beginPath(); for (let i = 0; i < 14; i++) c.lineTo(x + cosn(i * .9 + t * 6) * i * .42, -9 + sen(i * .9 + t * 6) * i * .42); cheio(c, 0, '#26304a', 1.8); } else { elipse(c, x, -8, 4.6, 4.2, '#ffe9a8', L); elipse(c, x + 1.4, -8, 2.2, 2.6, '#111'); c.beginPath(); c.moveTo(x - 7, x ? -11 : -16); c.lineTo(x + 6, x ? -15 : -11); cheio(c, 0, L, 3.6); } }
  forma(c, [-16, -18, -34, -20, -33, 2, -24, 6, -16, -6], s, L, 2);
  c.beginPath(); c.moveTo(8, -20); c.lineTo(13, -12); cheio(c, 0, '#d98f8f', 2.4);
  forma(c, [-24, -20, -28, -40, 0, -42, 22, -40, 30, -22, 4, -26, -24, -20], '#5d6470', '#22262e', 2); forma(c, [10, -26, 30, -30, 38, -20, 22, -20, 8, -22], '#3f4550', '#22262e', 2); elipse(c, 0, -40, 3.4, 2.4, '#3f4550');
  c.restore(); if (o.tonto) for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; c.save(); c.translate(42 + cosn(a) * 32, -116 + sen(a) * 7); estrela(c); c.restore(); }
  if (o.mira) for (let i = 0; i < 2; i++) pelo(c, 82 + i * 10 + sen(t * 20) * 4, -66 + i * 8, 7, 5, 7, .3, '#ffffffcc');
  c.restore();
}
function estrela(c) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 4 : 9; c.lineTo(cosn(a) * r, sen(a) * r); } c.closePath(); cheio(c, '#ffcb2e', '#8a5a08', 1.4); }

/* Croissant, chefe dos Gatos do Pavan: Chartreux de jaqueta de oficina, boné virado, orelha rasgada e chave de boca */
function croissant(c, t, o) {
  const L = '#2b3648', b = '#8496b0', J = '#3b3f4d', JL = '#1c1f2a';
  c.save(); if (o.dor) c.rotate(sen(t * 30) * .12);
  c.save(); c.translate(-18, -14); c.rotate(sen(t * 3) * .2); forma(c, [0, 6, -26, 8, -26, -14, -26, -34, -14, -34, -16, -24, -16, -12, -14, -2, 0, -6], b, L, 2); c.restore();
  for (const x of [-9, 9]) { forma(c, [x - 8, -14, x - 10, 1, x, 1, x + 11, 2, x + 8, -14], b, L, 2); }
  pelo(c, 0, -24, 28, 23, 20, .12, b, L); forma(c, [-13, -8, -14, -42, 0, -46, 14, -42, 13, -8, 0, -3, -13, -8], '#f4efe6', L, 1.6);
  c.save(); c.globalAlpha = .55; elipse(c, 4, -15, 4.4, 2.6, '#55504a', 0, .4); elipse(c, -4, -24, 2.4, 1.8, '#55504a'); c.restore();
  for (const l of [-1, 1]) { forma(c, [l * 6, -45, l * 25, -43, l * 30, -24, l * 25, -7, l * 14, -3, l * 9, -6, l * 11, -24, l * 6, -45], J, JL, 2); forma(c, [l * 5, -46, l * 17, -45, l * 14, -33, l * 9, -29, l * 7, -36, l * 5, -46], '#565b6d', JL, 1.5); }
  c.save(); c.translate(18, -23); c.fillStyle = '#ffcb2e'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-1.6, -7.2, 3.2, 4); } elipse(c, 0, 0, 5.4, 5.4, '#ffcb2e', '#8a5a08'); elipse(c, 0, 0, 2, 2, J); c.restore(); // engrenagem: emblema da gangue
  // braços: um manda na gangue, o outro segura a chave
  const g = o.plano ? sen(t * 9) * .3 - 2.1 : -.5; c.save(); c.translate(17, -34); c.rotate(g); forma(c, [-4, -5, 12, -8, 18, -6, 18, 6, 12, 7, -4, 7], J, JL, 2); elipse(c, 22, 0, 6, 5.6, b, L); c.restore();
  c.save(); c.translate(-20, -28); c.rotate(o.plano ? -.5 : -.9 + sen(t * 2) * .06); chave(c); c.restore(); elipse(c, -21, -27, 6.4, 5.8, b, L);
  forma(c, [-15, -42, 0, -36, 15, -42, 13, -34, 4, -32, 0, -26, -5, -32, -13, -34, -15, -42], '#e5322d', '#6d0f10', 1.6);
  c.translate(0, -60);
  c.save(); c.scale(-1, 1); forma(c, [8, -14, 16, -36, 25, -30, 27, -18, 23, -4], b, L, 2); forma(c, [14, -16, 18, -28, 23, -24, 23, -16, 20, -10], '#e8a7b0'); c.restore();
  c.beginPath(); c.moveTo(8, -14); c.lineTo(15, -31); c.lineTo(19, -25); c.lineTo(22, -32); c.lineTo(27, -18); c.lineTo(23, -4); c.closePath(); cheio(c, b, L, 2); forma(c, [15, -16, 17, -22, 22, -22, 23, -15, 20, -10], '#e8a7b0'); // orelha rasgada
  pelo(c, 0, -2, 29, 21, 24, .1, b, L); pelo(c, -14, 7, 14, 10, 12, .14, b); pelo(c, 14, 7, 14, 10, 12, .14, b);
  // boné virado para trás
  forma(c, [-26, -10, -27, -30, 0, -34, 27, -30, 26, -10, 0, -18, -26, -10], '#c9342c', '#5d1210', 2); c.beginPath(); c.moveTo(-9, -15); c.quadraticCurveTo(0, -25, 9, -15); c.closePath(); cheio(c, b, '#5d1210', 1.8); c.beginPath(); c.moveTo(-25, -11); c.quadraticCurveTo(0, -19, 25, -11); cheio(c, 0, '#ffcb2e', 2.4); elipse(c, 0, -29, 2.6, 1.8, '#ffcb2e', '#5d1210');
  // olhos cor de cobre, semicerrados
  const ab = o.dor ? 1 : .62; for (const x of [-10, 11]) { elipse(c, x, -2, 7, 6.8, '#f59a23', L); elipse(c, x + (o.dor ? 0 : 1.8), -1.6, 2.6, 3.8, '#111'); elipse(c, x + 1, -4, 1.3, 1.3, '#fff'); if (!o.dor) { c.save(); c.beginPath(); c.ellipse(x, -2, 7.4, 7.2, 0, 0, TAU); c.clip(); c.fillStyle = '#71839d'; c.fillRect(x - 9, -11, 18, 11 * ab); c.restore(); } }
  if (!o.dor) { c.beginPath(); c.moveTo(-17.5, -5.6); c.lineTo(-3, -3.4); c.moveTo(4, -3.4); c.lineTo(18.5, -5.6); cheio(c, 0, L, 2.8); }
  c.beginPath(); c.moveTo(-17, 3); c.lineTo(-13, 11); c.moveTo(-18, 8); c.lineTo(-12, 5.6); cheio(c, 0, '#eef2f8', 1.8); // cicatriz
  forma(c, [-3, 5, 0, 3, 3, 5, 1, 8, 0, 8, -1, 8, -3, 5], '#e8718f');
  if (o.plano || o.dor) { elipse(c, 1, 13, 6, 3.6 + Math.abs(sen(t * 10)) * 2.6, '#6d1726', L); forma(c, [-3, 10.4, -1, 10, 0, 10.4, -1, 14, -2, 14], '#fff'); }
  else { c.beginPath(); c.moveTo(-7, 11); c.quadraticCurveTo(-2, 14, 1, 11); c.quadraticCurveTo(8, 15, 13, 8); cheio(c, 0, L, 2.2); forma(c, [6, 12.4, 8, 12.2, 9.6, 11, 9, 16, 7.4, 16.4], '#fff', L, 1); }
  c.beginPath(); for (const l of [-1, 1]) for (const k of [0, 5]) { c.moveTo(l * 18, 5 + k); c.lineTo(l * 32, 3 + k * 1.5); } cheio(c, 0, '#e9eef6', 1.2);
  c.restore();
}
function chave(c) { forma(c, [-5, -4, 24, -4, 24, 4, -5, 4], '#c3cbd8', '#3b4454', 1.8); c.beginPath(); c.arc(31, 0, 11, .5, TAU - .5); c.lineTo(31, -4); c.lineTo(31, 4); c.closePath(); cheio(c, '#c3cbd8', '#3b4454', 1.8); elipse(c, -8, 0, 7, 7, '#c3cbd8', '#3b4454'); elipse(c, -8, 0, 3, 3, '#3b4454'); }
function pneu(c, r) { elipse(c, 0, 0, r, r, '#2b2d36', '#101218'); c.strokeStyle = '#4b4f5c'; c.lineWidth = r * .14; c.setLineDash([r * .22, r * .2]); c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.stroke(); c.setLineDash([]); elipse(c, 0, 0, r * .56, r * .56, '#b9c1ce', '#101218'); for (let i = 0; i < 5; i++) elipse(c, cosn(i * 1.257) * r * .34, sen(i * 1.257) * r * .34, r * .09, r * .09, '#3b4454'); elipse(c, 0, 0, r * .14, r * .14, '#3b4454'); }
/* gato de rua da gangue, de perfil para a direita, patas em y=0. o: {cor 0..3, anda, torce, tonto} */
const RUA = [['#e8903a', '#b85f18', '#5a2a08'], ['#7d8492', '#555b69', '#262a34'], ['#f1e6d4', '#4a4350', '#2b2530'], ['#4a4858', '#6c6a80', '#17161f']];
function gatoRua(c, t, o) {
  const [a, m, L] = RUA[o.cor % 4], v = o.anda ? 1 : 0, r = t * 11, y = Math.abs(sen(r)) * 2 * v;
  c.save(); c.translate(0, -y - (o.torce ? Math.abs(sen(t * 8 + o.cor)) * 9 : 0));
  c.beginPath(); c.moveTo(-17, -20); c.bezierCurveTo(-32, -22, -24, -40, -33, -46 + sen(t * 5) * 4); cheio(c, 0, L, 9.5); cheio(c, 0, a, 6); // cauda
  for (const [x, f] of [[-11, 0], [-5, 2.6], [8, 3.4], [14, .8]]) { c.save(); c.translate(x, -13); c.rotate(sen(r + f) * .5 * v); c.beginPath(); c.roundRect(-3.6, -3, 7.6, 16 + y, 3.4); cheio(c, f > 2 ? m : a, L, 1.7); c.restore(); }
  pelo(c, 0, -20, 20, 11, 14, .16, a, L); c.beginPath(); for (const x of [-10, -3, 4]) { c.moveTo(x, -29); c.quadraticCurveTo(x + 3, -24, x, -19); } cheio(c, 0, m, 3.4);
  c.translate(15, -31); for (const l of [-1, 1]) { c.beginPath(); c.moveTo(l * 4, -7); c.lineTo(l * 11 - (l > 0 ? 1 : 0), -20); if (l > 0) { c.lineTo(8, -14); c.lineTo(13, -15); } c.lineTo(l * 14, -4); c.closePath(); cheio(c, a, L, 1.8); }
  forma(c, [-12, 8, 0, 12, 13, 8, 9, 17, 0, 20, -8, 16, -12, 8], '#e5322d', '#6d0f10', 1.4); // lenço da gangue
  pelo(c, 0, 0, 16, 12.5, 14, .1, a, L); elipse(c, 5, 5, 8, 5, '#fff4e4'); c.beginPath(); for (const x of [-4, 1, 6]) { c.moveTo(x, -12); c.lineTo(x, -7); } cheio(c, 0, m, 2.4);
  for (const x of [-3, 9]) { if (o.tonto) { c.beginPath(); c.moveTo(x - 3, -4); c.lineTo(x + 3, 2); c.moveTo(x + 3, -4); c.lineTo(x - 3, 2); cheio(c, 0, L, 2); } else { elipse(c, x, -1, 3.8, 4, '#d9ea5a', L); elipse(c, x + 1, -.6, 1.4, 2.8, '#111'); c.beginPath(); c.moveTo(x - 4.4, -5.6 + (x < 0 ? -.8 : 2)); c.lineTo(x + 4.4, -5.6 + (x < 0 ? 2 : -.8)); cheio(c, 0, L, 2); } }
  elipse(c, 5, 3.6, 1.8, 1.3, '#e8718f'); if (o.torce) elipse(c, 5, 8, 3, 2.6, '#6d1726', L); else { c.beginPath(); c.moveTo(1, 7.4); c.quadraticCurveTo(5, 9.6, 10, 6.4); cheio(c, 0, L, 1.6); }
  c.restore();
}
function racao(c, t) { // saco de ração com brilho, uns 60 de altura, centro em 0,0
  const L = '#10204a'; c.save(); c.globalAlpha = .3 + sen(t * 4) * .1; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * .785 + t * .6); c.beginPath(); c.moveTo(-5, -22); c.lineTo(0, -46); c.lineTo(5, -22); c.closePath(); cheio(c, '#fff3b0'); c.restore(); } c.restore();
  forma(c, [-19, -22, 0, -18, 19, -22, 17, 0, 21, 24, 0, 28, -21, 24, -17, 0, -19, -22], '#e5322d', L, 2.4); forma(c, [-20, -30, 0, -26, 20, -30, 18, -25, 19, -19, 0, -15, -19, -19, -18, -25, -20, -30], '#ffcb2e', L, 2.2);
  elipse(c, 0, 3, 12.5, 12, '#fffdf4', L); c.save(); c.translate(0, 3); c.scale(.85, .85); patinha(c, '#a9632c'); c.restore(); for (const [x, y] of [[-15, 26], [-24, 27], [17, 27]]) elipse(c, x, y, 4.4, 3.6, '#a9632c', '#4a230c');
}
function petisco(c, k) {
  if (k === 'biscoito') { pelo(c, 0, 0, 16, 16, 10, .16, '#d9913f', '#6b3614'); patinha(c, '#8a4f1f'); }
  else if (k === 'bife') { forma(c, [-17, 2, -20, -14, -3, -14, 12, -16, 18, -2, 20, 13, 3, 13, -14, 15, -17, 2], '#c8433a', '#5e1512', 2); forma(c, [-12, 1, -13, -9, -2, -9, 9, -11, 13, -1, 13, 8, 2, 8, -10, 10, -12, 1], '#e8736a'); elipse(c, -4, -1, 4.6, 4, '#fff3e4', '#5e1512'); }
  else if (k === 'cenoura') { c.save(); c.rotate(.6); for (const a of [-.5, 0, .5]) { c.save(); c.translate(0, -11); c.rotate(a); forma(c, [0, 2, -6, -8, 0, -15, 6, -8, 0, 2], '#4aa53a', '#1d5a1a', 1.4); c.restore(); } forma(c, [-8, -10, 0, -15, 8, -10, 8, 6, 0, 20, -8, 6, -8, -10], '#ff8a1f', '#8a3d05', 2); c.beginPath(); c.moveTo(-6, -3); c.lineTo(0, -2); c.moveTo(6, 3); c.lineTo(1, 4); cheio(c, 0, '#c9600d', 1.8); c.restore(); }
  else if (k === 'melancia') { c.beginPath(); c.arc(0, -7, 19, 0, Math.PI); c.closePath(); cheio(c, '#3a9a3f', '#174d1c', 2); c.beginPath(); c.arc(0, -7, 15.5, 0, Math.PI); c.closePath(); cheio(c, '#e6f5c8'); c.beginPath(); c.arc(0, -7, 13, 0, Math.PI); c.closePath(); cheio(c, '#f2475a'); for (const [x, y] of [[-6, -2], [0, 2], [6, -2]]) elipse(c, x, y, 1.3, 2, '#2a1512'); }
  else { forma(c, [-18, 4, -6, -10, 14, -13, 20, -8, 18, 4], '#ffe27a', '#8a5a08', 2); c.beginPath(); c.rect(-18, 3, 36, 10); cheio(c, '#ffcb2e', '#8a5a08', 2); elipse(c, -8, 8, 3, 2.6, '#d99a12'); elipse(c, 6, 7, 3.6, 3, '#d99a12'); elipse(c, 4, -4, 3, 2, '#e5b02a'); }
}

/* Casa da Paula: base em y=0, uns 230 de largura */
function casaPaula(c, t) {
  const L = '#5b2c0a'; for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; c.globalAlpha = (1 - k) * .8; pelo(c, 62 + sen(k * 5 + i) * 6, -196 - k * 60, 9 + k * 13, 7 + k * 9, 8, .25, '#fff'); } c.globalAlpha = 1;
  c.beginPath(); c.rect(50, -190, 24, 60); cheio(c, '#c2553a', L, 3); c.beginPath(); c.rect(45, -194, 34, 10); cheio(c, '#e07a55', L, 3);
  c.beginPath(); c.rect(-96, -104, 192, 104); cheio(c, '#ffd76a', L, 3); c.fillStyle = '#f0b93c'; c.fillRect(-94, -16, 188, 14);
  forma(c, [-120, -98, -60, -150, 0, -178, 60, -150, 120, -98, 0, -108, -120, -98], '#d8452e', L, 3); c.beginPath(); for (let i = -4; i < 5; i++) { c.moveTo(i * 9, -166 + Math.abs(i) * 6); c.quadraticCurveTo(i * 17, -130, i * 24, -104); } cheio(c, 0, '#a92c1a', 2);
  c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -58); c.arc(0, -58, 24, Math.PI, 0); c.lineTo(24, 0); c.closePath(); cheio(c, '#27a19a', L, 3); elipse(c, 14, -34, 3.4, 3.4, '#ffcb2e', L); c.beginPath(); c.roundRect(-13, -24, 26, 24, 8); cheio(c, '#17605c', L, 2);
  for (const x of [-78, 42]) { c.beginPath(); c.roundRect(x, -80, 36, 38, 5); cheio(c, '#bfeaff', L, 3); c.beginPath(); c.moveTo(x + 18, -79); c.lineTo(x + 18, -43); c.moveTo(x + 2, -61); c.lineTo(x + 34, -61); cheio(c, 0, '#fff', 3); c.beginPath(); c.rect(x - 4, -42, 44, 9); cheio(c, '#b86b32', L, 2); for (let k = 0; k < 4; k++) elipse(c, x + 3 + k * 10, -46, 5, 5, ['#e5322d', '#ff8fb0', '#fff', '#a565c9'][k], L); }
  c.beginPath(); c.roundRect(-52, -126, 104, 26, 8); cheio(c, '#fffdf4', L, 3); c.fillStyle = '#c2203a'; c.font = '900 17px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('Paula', 0, -107); c.textAlign = 'left';
}
/* aviãozinho da Paula, voando para a direita; centro da fuselagem em 0,0, uns 260 de largura. o: {pousado} */
function aviao(c, t, o) {
  const L = '#10204a', v = '#e5322d', b = '#fffdf4';
  if (o.pousado) for (const x of [-62, 52]) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, 52); cheio(c, 0, L, 6); elipse(c, x, 56, 12, 12, '#3b3f4d', L); elipse(c, x, 56, 4.5, 4.5, '#cfd6e2'); }
  forma(c, [-104, -10, -140, -66, -112, -70, -78, -34, -60, -18, -104, -10], v, L, 3); forma(c, [-112, 2, -150, -6, -148, 8, -108, 16, -112, 2], '#c0261f', L, 2.6);
  forma(c, [-124, -4, -70, -44, 20, -46, 92, -38, 122, -4, 96, 34, 10, 42, -72, 30, -124, -4], b, L, 3); c.save(); c.beginPath(); c.rect(-150, 12, 300, 11); c.clip(); forma(c, [-124, -4, -70, -44, 20, -46, 92, -38, 122, -4, 96, 34, 10, 42, -72, 30, -124, -4], v); c.restore();
  // janelas: Benny, Simon e a Paula pilotando
  const jan = (x, r, pinta) => { c.save(); c.beginPath(); c.arc(x, -13, r, 0, TAU); cheio(c, '#bfeaff'); c.clip(); if (!o.pousado) pinta(); else { c.beginPath(); c.moveTo(x - r * .5, r * .3 - 13); c.lineTo(x + r * .4, -13 - r * .7); cheio(c, 0, '#ffffffc0', 5); } c.restore(); c.beginPath(); c.arc(x, -13, r, 0, TAU); cheio(c, 0, L, 3); };
  jan(-54, 19, () => cabecinha(c, 'benidict', -54, -11 + sen(t * 5) * 1.6, 42, 1)); jan(-9, 19, () => cabecinha(c, 'simon', -9, -11 + sen(t * 3) * 1, 42, 1));
  jan(46, 23, () => { c.save(); c.translate(46, 98); c.scale(.8, .8); tiaPaula(c, t, {}); c.restore(); });
  forma(c, [-28, 20, -60, 52, -34, 56, 28, 28, 34, 18, -28, 20], v, L, 3); // asa
  elipse(c, 122, -3, 9, 12, '#ffcb2e', L); c.save(); c.translate(129, -3); if (o.pousado) forma(c, [-3, -36, 3, -36, 4, 0, 3, 36, -3, 36, -4, 0, -3, -36], '#a9632c', L, 2); else { c.globalAlpha = .3; elipse(c, 0, 0, 6, 40, '#fff'); c.globalAlpha = 1; const h = 38 * Math.abs(sen(t * 31)); c.beginPath(); c.moveTo(0, -h); c.lineTo(0, h); cheio(c, 0, '#a9632c', 5); } c.restore();
}
function mala(c, cor) { // mala de viagem com adesivos, base em y=0
  const L = '#4a2413'; c.beginPath(); c.roundRect(-9, -46, 18, 14, 5); cheio(c, 0, L, 4); c.beginPath(); c.roundRect(-25, -37, 50, 36, 6); cheio(c, cor, L, 2.4); c.beginPath(); for (const x of [-15, 15]) { c.moveTo(x, -36); c.lineTo(x, -2); } cheio(c, 0, '#ffe2a8', 4); elipse(c, 0, -20, 8, 8, '#fff', L); c.save(); c.translate(0, -20); c.scale(.55, .55); patinha(c, '#e5322d'); c.restore(); for (const x of [-16, 16]) elipse(c, x, 0, 3.4, 3.4, '#333', L);
}
/* Paula, uns 162 de altura, alta e esguia; o: {feliz} */
function tiaPaula(c, t, o) {
  const L = '#4a2413', p = '#f3c3a0', H = '#3a241b', bege = '#d9bf95', creme = '#f7eddc', ouro = '#f2b632', b = sen(t * 2) * 1.2, ac = o.feliz ? sen(t * 9) * .25 : sen(t * 2) * .05;
  // mocassins e calça bege comprida, de corte reto
  for (const l of [-1, 1]) { forma(c, [l * 4, -5, l * 7, -10, l * 12, -9, l * 21, -6, l * 20, -1, l * 12, 2, l * 4, 0, l * 3, -2, l * 4, -5], '#a9632c', L, 2); c.beginPath(); c.moveTo(l * 9.5, -7); c.lineTo(l * 14, -6); cheio(c, 0, ouro, 2.2); }
  forma(c, [-11.5, -82, 0, -84, 11.5, -82, 15, -68, 13.5, -38, 12.5, -8, 8, -5, 4, -8, 3, -38, 0, -62, -3, -38, -4, -8, -8, -5, -12.5, -8, -13.5, -38, -15, -68, -11.5, -82], bege, L, 2.2);
  c.beginPath(); for (const l of [-1, 1]) { c.moveTo(l * 6, -76); c.quadraticCurveTo(l * 8, -68, l * 13, -68); c.moveTo(l * 8.5, -58); c.quadraticCurveTo(l * 9.5, -36, l * 8.5, -13); } cheio(c, 0, '#b3966a', 1.5);
  c.save(); c.translate(0, b);
  c.beginPath(); c.roundRect(-4.6, -126, 9.2, 22, 4); cheio(c, p, L, 2);
  // braços à mostra
  for (const l of [-1, 1]) { c.save(); c.scale(l, 1); c.translate(12.5, -109); c.rotate((o.feliz ? -2.35 : -.42) + ac); c.scale(.8, 1.16); if (l > 0 && !o.feliz) { c.save(); c.translate(0, 35); c.rotate(.6 - ac); const guia = () => { c.beginPath(); c.moveTo(-2, 2); c.bezierCurveTo(-9, 12, -7, 24, 0, 24); c.bezierCurveTo(7, 24, 8, 12, 2, 2); }; guia(); cheio(c, 0, L, 5.4); guia(); cheio(c, 0, '#fff', 3); c.setLineDash([4, 4]); guia(); c.lineCap = 'butt'; cheio(c, 0, '#e5322d', 3); c.setLineDash([]); elipse(c, 0, 25, 2.6, 3.2, '#f2b632', L); c.restore(); } forma(c, [-5, -1, 0, -7, 5, -1, 7, 14, 4, 32, 0, 35, -4, 32, -6, 14, -5, -1], p, L, 2); elipse(c, 0, 35, 6, 6, p, L); c.restore(); }
  // regata creme, acinturada, e colar
  forma(c, [-13, -109, -11.5, -114, -7.5, -115, -4.5, -105, 0, -104.5, 4.5, -105, 7.5, -115, 11.5, -114, 13, -109, 11, -100, 9, -91, 12.5, -77, 0, -73.5, -12.5, -77, -9, -91, -11, -100, -13, -109], creme, L, 2.2); c.beginPath(); c.moveTo(-6.6, -112); c.quadraticCurveTo(-4, -102.4, 0, -102.4); c.quadraticCurveTo(4, -102.4, 6.6, -112); cheio(c, 0, '#d8c6a6', 1.5);
  c.beginPath(); c.moveTo(-4.6, -114); c.quadraticCurveTo(0, -105, 4.6, -114); cheio(c, 0, ouro, 1.4); elipse(c, 0, -108.6, 1.7, 2.1, ouro);
  c.beginPath(); c.moveTo(-2, -75); c.lineTo(-4, -67); c.moveTo(2, -75); c.lineTo(3.4, -66); cheio(c, 0, '#8a6b40', 1.4);
  c.save(); c.translate(0, -59); c.scale(.8, .84);
  // cabelo castanho-escuro, liso e preso
  elipse(c, -15, -115, 10, 9, H, L, -.5); elipse(c, 0, -100, 24, 24, H, L);
  for (const l of [-1, 1]) { elipse(c, l * 20.5, -96, 4, 5.4, p, L); c.beginPath(); c.arc(l * 21.5, -88, 3.6, 0, TAU); cheio(c, 0, ouro, 2.2); }
  elipse(c, 0, -97, 20, 21, p, L); forma(c, [-21, -98, -23, -121, 0, -121, 23, -121, 21, -98, 17, -108, 4, -114, -10, -110, -21, -98], H, L, 1.8);
  c.beginPath(); c.moveTo(-14, -112); c.quadraticCurveTo(-7, -119, 3, -117); c.moveTo(8, -116); c.quadraticCurveTo(15, -113, 17, -107); cheio(c, 0, '#6b4634', 2);
  for (const x of [-8, 8]) { c.beginPath(); c.moveTo(x - 4.5, -104.5); c.quadraticCurveTo(x, -107.5, x + 4.5, -104.5); cheio(c, 0, H, 2); if (o.feliz || t % 3.7 < .12) { c.beginPath(); c.arc(x, -97, 4, 3.4, 6); cheio(c, 0, L, 2.2); } else { elipse(c, x, -98, 2.7, 3.5, '#2a1512'); elipse(c, x + .9, -99.4, 1, 1, '#fff'); } elipse(c, x * 1.6, -91, 4, 2.6, '#f08a7a77'); }
  c.beginPath(); c.arc(0, -94.5, 2, .3, 2.84); cheio(c, 0, '#d08f6c', 1.6); forma(c, [-8.5, -90, 0, -87.5, 8.5, -90, 6.5, -81.5, 0, -81.5, -6.5, -81.5, -8.5, -90], '#fff', '#a3363a', 1.8);
  c.restore(); c.restore();
}
/* Benício, uns 118 de altura; o: {pipa: voa pendurado, feliz} */
function menino(c, t, o) {
  const L = '#3a2214', p = '#f7cfae', H = '#6d4526', az = '#23356e', b = sen(t * 2.2) * 1.2;
  if (o.pipa) { // pipa, linha e rabiola
    const px = -6 + sen(t * 1.7) * 5, py = -196 + sen(t * 2.3) * 4; c.beginPath(); c.moveTo(22, -108); c.quadraticCurveTo(26, -140, px, py + 10); cheio(c, 0, '#fff', 2);
    c.beginPath(); c.moveTo(px, py + 38); for (let i = 1; i < 7; i++) c.lineTo(px - i * 9, py + 38 + i * 8 + sen(t * 7 + i) * 5); cheio(c, 0, '#fff', 2); for (let i = 1; i < 7; i += 1) elipse(c, px - i * 9, py + 38 + i * 8 + sen(t * 7 + i) * 5, 5, 3.4, i % 2 ? '#ffcb2e' : '#e5322d', L);
    c.save(); c.translate(px, py); c.rotate(.16 + sen(t * 1.7) * .08); const q = (a, cor) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(...a[0]); c.lineTo(...a[1]); c.closePath(); cheio(c, cor, L, 2); }; q([[0, -44], [36, 0]], '#ffcb2e'); q([[36, 0], [0, 42]], '#27a19a'); q([[0, 42], [-36, 0]], '#ffcb2e'); q([[-36, 0], [0, -44]], '#e5322d'); c.restore();
  }
  for (const l of [-1, 1]) { c.save(); c.translate(l * 8, -28); c.rotate(o.pipa ? .35 + sen(t * 5 + l) * .22 : 0); c.beginPath(); c.roundRect(-6.5, -4, 13, 25, 4); cheio(c, '#4d78a8', L, 2); forma(c, [-7, 20, -5, 17, 2, 18, 13, 20, 13, 26, 3, 29, -7, 27, -8, 24, -7, 20], '#fff', L, 1.8); c.restore(); }
  const braco = (l, a) => { c.save(); c.translate(l * 15, -60); c.rotate(a); c.beginPath(); c.roundRect(-4.5, 8, 9, 22, 4); cheio(c, p, L, 2); elipse(c, 0, 31, 5.4, 5.4, p, L); forma(c, [-7, -3, 0, -7, 7, -3, 9, 6, 8, 15, 0, 17, -8, 15, -9, 6, -7, -3], az, L, 2); c.restore(); };
  braco(-1, o.feliz ? 2.5 + sen(t * 9) * .25 : .3 + sen(t * 2) * .05);
  forma(c, [-17, -62, 0, -68, 17, -62, 18, -42, 18, -25, 0, -21, -18, -25, -18, -42, -17, -62], '#fff', L, 2.2); c.beginPath(); c.moveTo(-8, -65); c.quadraticCurveTo(0, -56, 8, -65); cheio(c, 0, '#d8322d', 3.4);
  braco(1, o.pipa ? 3.02 : o.feliz ? -2.5 - sen(t * 9) * .25 : -.3 - sen(t * 2) * .05);
  c.save(); c.translate(0, b);
  for (const l of [-1, 1]) elipse(c, l * 23, -84, 4.6, 6, p, L); elipse(c, 0, -87, 23, 22, p, L);
  // cabelo castanho, liso, com franja
  forma(c, [-25, -84, -30, -112, -4, -116, 8, -119, 20, -108, 29, -100, 25, -83, 23, -88, 21, -94, 16, -90, 13, -96, 8, -90, 4, -97, -2, -90, -7, -96, -12, -89, -16, -94, -21, -91, -23, -89, -25, -84], H, L, 2.2);
  c.beginPath(); c.moveTo(-15, -105); c.quadraticCurveTo(-4, -112, 6, -110); c.moveTo(3, -103); c.quadraticCurveTo(13, -106, 18, -98); cheio(c, 0, '#a87443', 3);
  // óculos azuis
  for (const x of [-9.5, 9.5]) { if (o.feliz || t % 3.4 < .12) { c.beginPath(); c.arc(x, -81, 3.8, 3.4, 6); cheio(c, 0, L, 2.2); } else { elipse(c, x + 1, -82, 2.7, 3.4, '#2a1a12'); elipse(c, x + 2, -83.4, 1, 1, '#fff'); } c.beginPath(); c.roundRect(x - 8, -89, 16, 13, 4); cheio(c, '#dff1ff44', '#3450a8', 2.8); }
  c.beginPath(); c.moveTo(-1.6, -84); c.lineTo(1.6, -84); c.moveTo(-17.5, -84); c.lineTo(-22, -85); c.moveTo(17.5, -84); c.lineTo(22, -85); cheio(c, 0, '#3450a8', 2.8);
  c.beginPath(); c.arc(0, -75.5, 2, .3, 2.8); cheio(c, 0, '#d99a74', 1.6); forma(c, [-7, -72, 0, -70, 7, -72, 5, -66, 0, -66, -5, -66, -7, -72], '#8c2b2b', L, 1.4); c.beginPath(); c.rect(-3.6, -71.2, 7.2, 2.3); cheio(c, '#fff');
  c.restore();
}
/* Gigi, a costureira: cabelo comprido e ondulado, jardineira, fita métrica e um broche de morango. o: {feliz, fala} */
function gigi(c, t, o) {
  const L = '#3a2214', p = '#f3c9a6', H = '#33201b', jeans = '#8d9fe0', js = '#6f80c6', b = sen(t * 2.1) * 1.2, ond = sen(t * 1.6) * 1.4;
  c.save(); c.translate(0, b);
  // cabelo de trás, até o peito
  forma(c, [-24, -96, -31, -84, -30, -70, -35, -58, -30, -46 + ond, -21, -43 + ond, -13, -50, 0, -56, 13, -50, 22, -43 - ond, 31, -46 - ond, 35, -58, 30, -70, 31, -84, 24, -96, 0, -112, -24, -96], H, L, 2.2); c.restore();
  // tênis e pernas compridas da jardineira
  for (const l of [-1, 1]) { forma(c, [l * 3, -6, l * 5, -10, l * 12, -10, l * 21, -6, l * 21, 0, l * 11, 2, l * 3, 0, l * 3, -6], '#e5322d', L, 2); c.beginPath(); c.moveTo(l * 4, 0); c.lineTo(l * 20, 0); cheio(c, 0, '#fff', 2.4); }
  const braco = (l, a, mao) => { c.save(); c.translate(l * 15, -59); c.rotate(a); c.beginPath(); c.roundRect(-4.4, 8, 8.8, 21, 4); cheio(c, p, L, 2); elipse(c, 0, 30, 5.2, 5.2, p, L); if (mao) mao(); forma(c, [-7, -3, 0, -7, 7, -3, 9, 6, 8, 14, 0, 16, -8, 14, -9, 6, -7, -3], '#fff', L, 2); c.restore(); };
  braco(-1, o.feliz ? 2.4 + sen(t * 9) * .25 : .38 + sen(t * 2) * .05);
  forma(c, [-17, -61, 0, -67, 17, -61, 18, -44, 17, -30, 0, -26, -17, -30, -18, -44, -17, -61], '#fff', L, 2.2);
  forma(c, [-17, -40, 0, -43, 17, -40, 20, -24, 17, -8, 10, -5, 3, -8, 2, -20, 0, -26, -2, -20, -3, -8, -10, -5, -17, -8, -20, -24, -17, -40], jeans, L, 2.2);
  c.beginPath(); c.roundRect(-11.5, -56, 23, 19, 4); cheio(c, jeans, L, 2); c.beginPath(); c.roundRect(-10, -41, 20, 6, 2); cheio(c, jeans); c.beginPath(); c.moveTo(-9, -55); c.lineTo(-13, -64); c.moveTo(9, -55); c.lineTo(13, -64); cheio(c, 0, L, 6.4); cheio(c, 0, js, 3.6); for (const x of [-8.6, 8.6]) elipse(c, x, -53, 1.9, 1.9, '#ffd23b', L);
  // bolso com tesourinha e lápis, e barra dobrada
  c.beginPath(); c.moveTo(-14, -31); c.lineTo(-6, -31); c.moveTo(6, -31); c.lineTo(14, -31); for (const l of [-1, 1]) { c.moveTo(l * 5, -11); c.lineTo(l * 17, -13); } cheio(c, 0, js, 2);
  c.save(); c.translate(3.4, -47.5); morango(c, .72); c.restore();
  // fita métrica no pescoço
  c.beginPath(); c.moveTo(-8, -66); c.quadraticCurveTo(-13, -54, -10, -36); c.moveTo(8, -66); c.quadraticCurveTo(14, -52, 11.5, -40); c.lineCap = 'butt'; cheio(c, 0, '#8a5a08', 5.4); cheio(c, 0, '#ffd23b', 3.6); c.setLineDash([1.2, 3]); cheio(c, 0, '#8a5a08', 3.6); c.setLineDash([]);
  braco(1, o.feliz ? -2.4 - sen(t * 9) * .25 : -.85 - sen(t * 2) * .06, () => { c.save(); c.translate(0, 36); c.rotate(.5); forma(c, [0, 0, -13, -9, -12, 0, -13, 9, 0, 0], '#ff6f91', L, 1.6); forma(c, [0, 0, 13, -9, 12, 0, 13, 9, 0, 0], '#ff6f91', L, 1.6); elipse(c, 0, 0, 3.6, 3.6, '#ffd23b', L); c.restore(); });
  c.save(); c.translate(0, b); c.rotate(sen(t * 1.3) * .04);
  c.beginPath(); c.roundRect(-5, -70, 10, 9, 3); cheio(c, p); elipse(c, 0, -86, 22, 21, p, L);
  // franja repartida de lado e mechas onduladas na frente
  forma(c, [-9, -106, -22, -103, -29, -88, -27, -74, -31, -62, -27, -52 + ond, -21, -56, -20, -68, -20, -82, -13, -92, -5, -101, -9, -106], H, L, 2); forma(c, [-10, -105, 6, -112, 22, -104, 30, -88, 27, -74, 31, -62, 27, -52 - ond, 21, -56, 20, -68, 21, -80, 15, -90, 4, -97, -10, -105], H, L, 2);
  c.beginPath(); c.moveTo(-24, -92); c.quadraticCurveTo(-27, -78, -26, -64); c.moveTo(6, -106); c.quadraticCurveTo(22, -102, 25, -86); c.moveTo(25, -76); c.quadraticCurveTo(24, -68, 27, -61); cheio(c, 0, '#7a5144', 2.4);
  for (const x of [-8, 8.5]) { if (o.feliz || t % 3.6 < .12) { c.beginPath(); c.arc(x, -81, 4, 3.4, 6); cheio(c, 0, L, 2.3); } else { elipse(c, x, -83, 3.1, 4, '#2b1812'); elipse(c, x + 1.1, -84.6, 1.2, 1.3, '#fff'); } c.beginPath(); c.moveTo(x - 4, -90); c.quadraticCurveTo(x, -92.4, x + 4, -90); cheio(c, 0, H, 1.9); }
  for (const x of [-14, 14]) elipse(c, x, -76, 4, 2.8, '#f58a8a77'); c.beginPath(); c.arc(0, -77.5, 1.8, .3, 2.8); cheio(c, 0, '#cf9270', 1.5);
  const f = o.fala ? 2 + Math.abs(sen(t * 11)) * 3 : 4; forma(c, [-7.5, -73.6, 0, -72, 7.5, -73.6, 4.5, -71 + f, 0, -70.2 + f, -4.5, -71 + f, -7.5, -73.6], '#a5343c', L, 1.4); c.beginPath(); c.roundRect(-4.6, -72.6, 9.2, 1.9, .8); cheio(c, '#fff');
  c.restore();
}
/* barraquinha do ateliê, base em y=0, uns 190 de largura */
function atelie(c, t) {
  const L = '#5b2c0a'; for (const x of [-88, 88]) { c.beginPath(); c.rect(x - 5, -150, 10, 150); cheio(c, '#c98a4b', L, 2.4); }
  c.beginPath(); c.rect(-84, -146, 168, 146); cheio(c, '#fff0dc', L, 2.4); c.fillStyle = '#ffd9e2'; for (let i = 0; i < 6; i++) c.fillRect(-82 + i * 28, -144, 14, 142);
  c.beginPath(); c.moveTo(-80, -104); c.quadraticCurveTo(0, -92, 80, -104); cheio(c, 0, '#8a5a3a', 2); // varal com as novidades
  [[-60, '#e5322d'], [-30, '#ffcb2e'], [30, '#27a19a'], [60, '#8d6fd1']].forEach(([x, q], i) => { c.save(); c.translate(x, -98 + (1 - x * x / 6400) * 6 + 8); c.rotate(sen(t * 1.8 + i) * .12); c.scale(1.25, 1.25); forma(c, [0, 0, -9, -7, -9, 0, -9, 7, 0, 0], q, L, 1.3); forma(c, [0, 0, 9, -7, 9, 0, 9, 7, 0, 0], q, L, 1.3); elipse(c, 0, 0, 3, 3, '#fff', L); c.restore(); });
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-105 + i * 30, -176); c.lineTo(-75 + i * 30, -176); c.lineTo(-75 + i * 30, -146); c.arc(-90 + i * 30, -146, 15, 0, Math.PI); c.closePath(); cheio(c, i % 2 ? '#fff' : '#ff6f91', L, 2.4); }
  c.beginPath(); c.roundRect(-84, -206, 168, 34, 9); cheio(c, '#fffaf0', L, 3); c.fillStyle = '#c0264f'; c.font = '900 20px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('Ateliê da Gigi', 0, -182); c.textAlign = 'left';
}
function tigela(c, q, cor, pets) { // q: quanto falta comer, de 0 a 1
  if (q > 0) { for (let i = 0; i < 9; i++) if (i / 9 < q) elipse(c, -18 + (i * 13 % 37), -20 - (i % 3) * 5 * q, 6, 5, i % 2 ? '#a9632c' : '#8a4a1c', '#4a230c'); pets.slice(0, Math.ceil(pets.length * q)).forEach((k, i) => { c.save(); c.translate(-14 + i * 14, -34); c.scale(.7, .7); petisco(c, k); c.restore(); }); }
  forma(c, [-28, -20, 0, -14, 28, -20, 34, -2, 30, 0, 0, 3, -30, 0, -34, -2, -28, -20], cor, '#10204a', 2.4); c.save(); c.translate(0, -7); c.scale(.55, .5); patinha(c, '#fff'); c.restore();
}

/* ---- mapa da Terra dos Tangarás ---- */
const MAPA_P = { deitado: [[.06, .74], [.168, .43], [.28, .78], [.388, .44], [.498, .79], [.6, .44], [.712, .8], [.825, .46], [.935, .8]], em_pe: [[.22, .935], [.74, .85], [.24, .755], [.74, .66], [.23, .565], [.75, .47], [.25, .365], [.73, .26], [.27, .155]] };
function pontoMapa(R, s) { const P = R.w > R.h ? MAPA_P.deitado : MAPA_P.em_pe, i = Math.min(P.length - 2, Math.max(0, Math.floor(s))), f = s - i, g = f * f * (3 - 2 * f), a = P[i], b = P[i + 1], d = R.w > R.h; return [R.x + R.w * (a[0] + (b[0] - a[0]) * (d ? f : g)), R.y + R.h * (a[1] + (b[1] - a[1]) * (d ? g : f))]; }
const MARCO = [ // desenho que representa cada fase; base em 0,0
  (c, t) => { casa(c, 0, 0, .85); for (const [x, y] of [[-46, -13], [46, -13], [58, -13]]) { c.save(); c.translate(x, y); c.scale(.62, .62); c.rotate(x > 0 ? t : 0); barril(c); c.restore(); } },
  (c, t) => { forma(c, [-52, -44, 0, -40, 52, -44, 50, -8, 34, -4, 0, 0, -34, -4, -50, -8, -52, -44], '#fff', '#5a7f95', 2.6); bolhas(c, -48, -44, 96, t, 6, 13); c.save(); c.translate(-14, -66); c.scale(.55, .55); plataforma(c, 'pato', 60, t, { c: -1 }); c.restore(); for (let i = 0; i < 4; i++) { const k = (t * .3 + i / 4) % 1; c.globalAlpha = 1 - k; elipse(c, -30 + i * 22 + sen(t + i) * 5, -70 - k * 40, 6, 6, '#e3f6ff', '#5aa9cf'); } c.globalAlpha = 1; },
  (c) => { arvore(c, acaso(3), -34, 0, .72, 'copa', ['#f06fae', '#5b3a2c']); arvore(c, acaso(4), 36, 0, .66, 'copa', ['#c85fd0', '#5b3a2c']); arvore(c, acaso(5), 2, 6, .8, 'copa', ['#f7c62f', '#5b3a2c']); },
  (c, t) => { elipse(c, 0, -6, 78, 20, '#2f7d86', '#17505a'); arvore(c, acaso(3), 44, -14, .5, 'palmeira', ['#3f8a4c', '#7d5140']); c.save(); c.translate(-64, -16 + sen(t * 2) * 1.5); c.scale(.5, .5); jacare(c, 120, t, 0); c.restore(); c.save(); c.translate(-20, -34 + sen(t * 2 + 1) * 1.5); c.scale(.55, .55); capivara(c, 100, t, 1); c.restore(); },
  (c, t) => { forma(c, [-60, 0, -56, -60, -40, -104, 0, -118, 40, -104, 56, -60, 60, 0, 0, 8, -60, 0], '#4b797b', '#24434a', 2.6); c.beginPath(); c.roundRect(-20, -110, 40, 112, 8); cheio(c, '#c9f1f8', '#3a8aa0', 2); c.fillStyle = '#6cc4de'; for (let i = 0; i < 4; i++) c.fillRect(-15 + i * 9, -104 + (t * 70 + i * 27) % 78, 4, 26); bolhas(c, -36, 0, 72, t, 5, 12); },
  (c, t) => { elipse(c, 0, -52, 62, 58, '#173a56', '#0b1a3c'); elipse(c, 26, -80, 13, 13, '#f3f6dc'); elipse(c, 20, -83, 11, 11, '#173a56'); c.save(); c.beginPath(); c.ellipse(0, -52, 61, 57, 0, 0, TAU); c.clip(); for (const x of [-38, -6, 30]) arvore(c, acaso(x + 60), x, 6, .52, 'copa', ['#1f7a5c', '#0c2830']); c.restore(); for (let i = 0; i < 5; i++) { c.globalAlpha = .5 + .5 * sen(t * 3 + i * 2); elipse(c, -36 + i * 18, -40 - (i % 3) * 16, 3, 3, '#eaff8a'); } c.globalAlpha = 1; },
  (c, t) => { torreEiffel(c, 58, 4, .5, '#7a6a8f'); oficina(c, -12, 0, .5, t); c.save(); c.translate(-60, 2); c.scale(.8, .8); gatoRua(c, t, { cor: 0 }); c.restore(); },
  (c, t) => { c.save(); c.translate(30, 2); c.scale(.52, .52); casarao(c, 0, 0, 0, t); c.restore(); limoeiro(c, 66, 4, .5); c.save(); c.translate(-46, 8); c.scale(.62, .62); barco(c, 110, t, 1); c.restore(); c.save(); c.translate(-14, 6); c.scale(.72, .72); cirneco(c, t, { cor: 0 }); c.restore(); },
  (c, t) => { etna(c, 34, 2, .27, '#6b4a78', '#fff', t); for (const [x, w, h] of [[-48, 30, 66], [18, 30, 66], [-22, 44, 88]]) { c.beginPath(); c.rect(x, -h, w, h); cheio(c, '#7a63a8', '#2b1b48', 2.6); forma(c, [x - 6, -h, x + w * .3, -h - 14, x + w / 2, -h - 38, x + w * .7, -h - 14, x + w + 6, -h], '#e0395a', '#2b1b48', 2.4); c.beginPath(); c.roundRect(x + w / 2 - 5, -h + 14, 10, 16, 5); cheio(c, '#ffd27a', '#2b1b48', 1.6); } for (const x of [-33, 33]) bandeira(c, x, -100, ITALIA, .5, t); c.beginPath(); c.roundRect(-10, -30, 20, 30, 9); cheio(c, '#2b1b48'); c.save(); c.translate(0, -124 + sen(t * 2) * 3); c.scale(.36, .36); c.translate(0, 84); maumiau(c, t, { dor: 0, braco: 0 }); c.restore(); }
];
function desenhaMapa(c, V, R, o, t) { // o: {max, s, corre, dir, feitas}
  const g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, '#3db6dc'); g.addColorStop(1, '#1f86bd'); c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
  c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 34; i++) { const x = (i * 197 + t * 9) % (V.w + 60) - 30, y = i * 131 % V.h; c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 7, x + 20, y); c.quadraticCurveTo(x + 30, y + 7, x + 40, y); } c.stroke();
  const n = 26, borda = (e, cor) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = (v) => Math.sign(v) * Math.abs(v) ** .42, r = 1 + sen(i * 2.7) * .025, x = R.x + R.w / 2 + q(cosn(a)) * (R.w / 2 + e) * r, y = R.y + R.h / 2 + q(sen(a)) * (R.h / 2 + e) * r; if (!i) c.moveTo(x, y); else { const m = (i - .5) / n * TAU; c.quadraticCurveTo(R.x + R.w / 2 + q(cosn(m)) * (R.w / 2 + e) * 1.035, R.y + R.h / 2 + q(sen(m)) * (R.h / 2 + e) * 1.035, x, y); } } c.closePath(); cheio(c, cor); };
  borda(16, '#ffffff66'); borda(7, '#ffe2a0'); borda(-7, '#8ccf5a');
  const cores = ['#d9854f', '#ffc3d3', '#d5b4ea', '#e9b45a', '#7fcac2', '#2f7a68', '#a9d86a', '#f0c46a', '#a58bc9'], z = Math.max(.72, Math.min(1.25, R.w > R.h ? Math.min(R.w / 1050, R.h / 330) : Math.min(R.w / 460, R.h / 640)));
  for (let i = 0; i < 9; i++) { const [x, y] = pontoMapa(R, i); c.globalAlpha = .85; pelo(c, x, y - 8 * z, 88 * z, 48 * z, 15, .16, cores[i]); c.globalAlpha = 1; }
  const r = acaso(11); for (let i = 0; i < 54; i++) { const x = R.x + R.w * (.05 + r() * .9), y = R.y + R.h * (.1 + r() * .85); let perto = 0; for (let k = 0; k <= 32; k++) { const [a, b] = pontoMapa(R, k / 4); if (Math.hypot((a - x) * .7, b - y) < 84 * z || Math.hypot(a - x, (b - 60 * z - y) * .8) < 78 * z) perto = 1; } if (!perto) { if (i % 6 === 5) { for (let k = 0; k < 5; k++) elipse(c, x + cosn(k * 1.256) * 5, y + sen(k * 1.256) * 5, 3.6, 3.6, ['#fff', '#ffd13b', '#ff8fb0'][i % 3]); elipse(c, x, y, 3, 3, '#b8650f'); } else arvore(c, acaso(i), x, y + 14, (.2 + (i % 4) * .035) * Math.max(.9, z), i % 5 === 1 ? 'palmeira' : 'copa', [i % 7 === 3 ? '#f7c62f' : i % 2 ? '#3f9a4a' : '#5fae48', '#6b4022']); } }
  { // o mar separa a França e a Itália da terra dos Tangarás
    const d = R.w > R.h; [[6, cores[6], '#5f9a4a'], [7, cores[7], '#6f9a3a'], [8, cores[8], '#3f7a4a']].forEach(([i, cor, arv]) => { const [ix, iy] = pontoMapa(R, i), e = d ? 1 : .86; pelo(c, ix, iy - 22 * z, 108 * z * e, 86 * z * e, 16, .1, '#35a9d6'); pelo(c, ix, iy - 14 * z, 94 * z * e, 64 * z * e, 15, .13, '#ffe2a0'); pelo(c, ix, iy - 14 * z, 86 * z * e, 56 * z * e, 15, .13, cor); cipreste(c, ix - 62 * z * e, iy + 16 * z, .28 * z, arv); if (i > 6) cipreste(c, ix + 66 * z * e, iy + 14 * z, .26 * z, arv); });
  }
  const trilha = (a, b, cor, l, tr) => { c.beginPath(); for (let k = 0; k <= 40; k++) { const [x, y] = pontoMapa(R, a + (b - a) * k / 40); c[k ? 'lineTo' : 'moveTo'](x, y); } c.setLineDash(tr || []); cheio(c, 0, cor, l); c.setLineDash([]); };
  trilha(0, 8, '#7a4a1c', 20); trilha(0, 8, '#f6dfae', 14); if (o.max) trilha(0, o.max, '#e5322d', 5, [2, 13]);
  for (let i = 0; i < 9; i++) { const [x, y] = pontoMapa(R, i); c.save(); c.translate(x, y - 26 * z); c.scale(z * .92, z * .92); MARCO[i](c, t); if (o.feitas[i]) { c.save(); c.translate(58, -72 + sen(t * 3 + i) * 3); c.rotate(.3); if (i === 7) chaveOuro(c, t); else pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); c.restore(); }
    if (i > o.max) { c.translate(50, -62); c.rotate(sen(t * 1.6 + i) * .08); c.beginPath(); c.arc(0, -9, 9, Math.PI, 0); c.lineTo(9, 2); c.moveTo(-9, -9); c.lineTo(-9, 2); cheio(c, 0, '#10204a', 9); cheio(c, 0, '#dfe6f2', 4.5); c.beginPath(); c.roundRect(-16, -4, 32, 27, 7); cheio(c, '#ffcb2e', '#10204a', 3); elipse(c, 0, 7, 4, 4, '#10204a'); c.fillStyle = '#10204a'; c.fillRect(-1.8, 8, 3.6, 8); } // cadeado: a fase ainda não abriu, mas dá para ver o lugar
    c.restore(); }
  { c.font = `900 ${Math.max(12, 15 * z)}px Grandstander, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#10204a'; c.fillStyle = '#fff'; for (const [s, i] of [['França', 6], ['Itália', 7], ['Sicília', 8]]) { const d = R.w > R.h, [ix, iy] = pontoMapa(R, i), x = ix, y = iy + (d ? 44 * z : 40); c.strokeText(s, x, y); c.fillText(s, x, y); } c.textAlign = 'left'; }
  const [x, y] = pontoMapa(R, o.s), e = .8 * z, f = o.dir; if (o.corre && o.s > 5.04 && o.s < 7 && Math.abs(o.s - 6) > .02) { c.save(); c.translate(x, y - 34 * z + sen(t * 4) * 3); c.scale(.62 * z * f, .62 * z); aviao(c, t, {}); c.restore(); } // para outro país, só de avião
  else if (o.corre && o.s > 7.02 && o.s < 7.98) { c.save(); c.translate(x, y - 6 * z + sen(t * 4) * 2); c.scale(.72 * z * f, .72 * z); c.translate(-55, 0); barco(c, 110, t, 1); c.restore(); } // até a Sicília, de barco
  else for (const [k, dx, dy, m] of [['benidict', -34, 2, .92], ['simon', 30, 8, 1.02]]) { c.save(); c.translate(x + dx * z * f, y + (58 + dy) * z); c.globalAlpha = .25; elipse(c, 0, 1, 25 * z, 5 * z, '#000'); c.globalAlpha = 1; c.scale(e * m * f, e * m); cao(c, k, { t: t + (k === 'simon' ? 1 : 0), fase: t * 13 + (k === 'simon' ? 1 : 0), corre: o.corre ? 1 : 0, pisca: t % 3.2 < .12 }); c.restore(); }
}
const desenhaCap = (c, k, t, o) => k === 'cannolo' ? (c.save(), c.scale(1.36, 1.36), cirneco(c, t, { chefe: 1, para: o.mira, corre: 0, ar: o.ar, tonto: o.tonto }), c.restore()) : (k === 'nico' ? nico : k === 'gemeos' ? gemeo : croissant)(c, t, o);

function pena(c, a, b, l) { forma(c, [0, 20, -13, 4, -8, -12, -4, -20, 3, -23, 11, -8, 7, 4, 4, 12, 0, 20], a, l); c.beginPath(); c.moveTo(-1, 25); c.quadraticCurveTo(0, 0, 3, -18); c.moveTo(0, 6); c.lineTo(-6, 0); c.moveTo(1, 0); c.lineTo(-5, -7); c.moveTo(0, 8); c.lineTo(6, 1); c.moveTo(1, 0); c.lineTo(7, -7); cheio(c, 0, b, 1.8); }
function osso(c) { c.beginPath(); c.arc(-8, -3.4, 4.2, 0, TAU); c.arc(-8, 3.4, 4.2, 0, TAU); c.arc(8, -3.4, 4.2, 0, TAU); c.arc(8, 3.4, 4.2, 0, TAU); c.rect(-8, -3, 16, 6); c.fillStyle = '#7a4a1c'; c.save(); c.scale(1.16, 1.3); c.fill(); c.restore(); c.fillStyle = '#fff3d6'; c.fill(); c.fillStyle = '#fff'; c.fillRect(-6, -2, 11, 1.6); }
function patinha(c, cor) { elipse(c, 0, 4, 9, 7.5, cor); for (const [x, y] of [[-10, -4], [-4, -10], [4, -10], [10, -4]]) elipse(c, x, y, 3.3, 4.4, cor); }

function barril(c, ouro) { // centro em 0,0 raio 21
  elipse(c, 0, 0, 21, 21, ouro ? '#ffc62b' : '#a9632c', ouro ? '#7d4d05' : '#4a230c'); c.lineWidth = 2; elipse(c, 0, 0, 15.5, 15.5, ouro ? '#ffe17c' : '#c98142', ouro ? '#a86f0c' : '#6b3614');
  c.beginPath(); for (const y of [-8, 0, 8]) { const x = Math.sqrt(15 * 15 - y * y); c.moveTo(-x, y); c.lineTo(x, y); } cheio(c, 0, ouro ? '#b57d14' : '#7d4319', 1.6);
  for (let i = 0; i < 6; i++) elipse(c, cosn(i * TAU / 6) * 18.3, sen(i * TAU / 6) * 18.3, 1.3, 1.3, ouro ? '#fff' : '#e3c7a0'); if (ouro) { c.save(); c.scale(.55, .55); patinha(c, '#a3260f'); c.restore(); }
}

function capivara(c, w, t, f) { // topo do lombo em y=0, largura w
  c.save(); c.translate(w / 2, 0); c.scale(f || 1, 1); const L = '#3f2312';
  forma(c, [-w / 2 + 2, 26, -w / 2 - 6, 1, -w / 2 + 20, 0, 6, -3, w / 2 - 10, 2, w / 2 + 2, 10, w / 2, 40, 0, 42, -w / 2 + 2, 26], '#9a6236', L, 2);
  forma(c, [-w / 2 + 4, 26, 0, 32, w / 2 - 2, 26, w / 2, 40, w / 4, 40, 0, 42, -w / 2 + 4, 26], '#7a4a26');
  c.translate(w / 2 - 6, 2); forma(c, [-8, -10, 4, -22, 20, -16, 34, -14, 32, 4, 30, 14, 8, 14, -8, 12, -8, -10], '#a86d3f', L, 2); elipse(c, 0, -15, 5, 5, '#6b3d1c', L);
  elipse(c, 28, -5, 4.5, 4, '#3f2312'); if (sen(t * .9) > .97) { c.beginPath(); c.moveTo(9, -8); c.lineTo(15, -8); cheio(c, 0, L, 2); } else { elipse(c, 12, -8, 2.6, 2.8, '#160b05'); elipse(c, 12.8, -9, .9, .9, '#fff'); } c.beginPath(); c.moveTo(30, 5); c.quadraticCurveTo(22, 9, 17, 5); cheio(c, 0, L, 1.6);
  c.save(); c.translate(4, -21); elipse(c, 0, 0, 8, 7, '#ff9d1e', '#a35205'); forma(c, [0, -6, 6, -14, 10, -9, 4, -5, 0, -6], '#4aa53a'); c.restore(); c.restore();
}
function jacare(c, w, t, afunda) {
  const L = '#1f3214'; c.save(); forma(c, [-26, 16, -8, 2, 10, 1, w * .5, -3, w - 34, 2, w - 20, -7, w - 8, 3, w + 26, 4, w + 30, 12, w + 26, 24, w * .5, 30, 4, 30, -26, 16], '#5d8a35', L, 2);
  forma(c, [-20, 17, w * .5, 22, w + 28, 14, w + 26, 25, w * .5, 30, 4, 30, -20, 17], '#a9bf62');
  for (let x = 6; x < w - 40; x += 15) forma(c, [x, 2, x + 4, -7, x + 6, -7, x + 11, -4, x + 13, 2], '#46702a', L, 1.2);
  elipse(c, w - 20, -3, 7, 7, '#e8dd6a', L); elipse(c, w - 18, -3, 1.8, 5.4, '#111'); if (afunda) { c.beginPath(); c.moveTo(w - 28, -9); c.lineTo(w - 12, -4); cheio(c, 0, L, 3); }
  c.fillStyle = '#fff'; for (let x = w - 6; x < w + 24; x += 7) { c.beginPath(); c.moveTo(x, 13); c.lineTo(x + 3, 19); c.lineTo(x + 6, 13); c.fill(); } elipse(c, w + 24, 5, 1.8, 1.4, L); c.restore();
}
function tuiuiu(c, w, t, f) {
  c.save(); c.translate(w / 2, 0); c.scale(f || 1, 1); const L = '#59617a', a = sen(t * 5) * .5;
  c.beginPath(); c.moveTo(-w / 2, 16); c.lineTo(-w / 2 - 38, 30); c.moveTo(-w / 2 + 4, 20); c.lineTo(-w / 2 - 34, 38); cheio(c, 0, '#23242c', 3);
  c.save(); c.translate(6, 14); c.scale(1, .35 + a); forma(c, [-34, 0, -20, 84, 4, 92, 18, 88, 30, 0], '#e8edf6', L, 2); c.restore();
  forma(c, [-w / 2 - 8, 12, -w / 2 + 8, -1, 0, 0, w / 2, -2, w / 2 + 4, 10, w / 4, 34, -w / 2 - 8, 12], '#fff', L, 2);
  forma(c, [w / 2 - 12, 4, w / 2 + 14, 2, w / 2 + 26, -22, w / 2 + 38, -18, w / 2 + 30, 6, w / 2 + 16, 20, w / 2 - 12, 4], '#17181d'); forma(c, [w / 2 + 1, 13, w / 2 + 10, 10, w / 2 + 16, -1, w / 2 + 24, 4, w / 2 + 10, 20, w / 2 + 4, 18, w / 2 + 1, 13], '#e5322d');
  elipse(c, w / 2 + 34, -24, 9, 8, '#17181d'); forma(c, [w / 2 + 40, -30, w / 2 + 64, -22, w / 2 + 84, -14, w / 2 + 60, -14, w / 2 + 39, -18], '#23242c', '#000', 1); elipse(c, w / 2 + 36, -26, 1.8, 1.8, '#fff'); c.restore();
}

function bicho(c, k, t, q, x0) {
  c.save(); c.scale(q.d < 0 ? -1 : 1, 1);
  if (k === 'rua') { c.scale(1.18, 1.18); gatoRua(c, t, { cor: Math.abs(Math.round((x0 || 0) / 48)), anda: !(q.son > 0) && !q.morto, tonto: q.son > 0 || q.morto }); }
  else if (k === 'sici') { c.scale(.94, .94); cirneco(c, t, { cor: Math.abs(Math.round((x0 || 0) / 48)), tonto: q.son > 0, para: q.c > .85 && !(q.son > 0), corre: q.son > 0 || q.c > .85 ? 0 : q.c > 0 ? 2 : 1 }); }
  else if (k === 'lamb') lambreta(c, t, { cor: Math.abs(Math.round((x0 || 0) / 48)), para: q.son > 0 });
  else if (k === 'guarda') { c.scale(1.05, 1.05); guardaGato(c, t, { anda: !(q.son > 0), para: q.son > 0 }); }
  else if (k === 'gaivota') gaivota(c, t, q.son > 0);
  else if (k === 'ourico') {
    c.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, a2 = a - Math.PI / 24; if (i) c.lineTo(cosn(a2) * 31, sen(a2) * 34 - 5); c.lineTo(cosn(a) * 21, sen(a) * 23 - 5); } c.closePath(); cheio(c, '#54351f', '#26150a', 2);
    forma(c, [-19, -5, 4, -16, 18, -13, 31, -8, 30, -5, 22, 0, 0, 0, -14, 0, -19, -5], '#e2b98a', '#26150a', 1.6); elipse(c, 30, -7, 3, 2.6, '#111'); elipse(c, 19, -10, 2, q.son > 0 ? .6 : 2.4, '#111'); for (const x of [-9, 11]) elipse(c, x + sen(t * 9 + x) * 2, -1, 5, 3, '#a3703f');
  } else if (k === 'tosa') {
    const v = q.son > 0 ? 0 : sen(t * 70) * 1.4; forma(c, [-26, -4, -30, -26, -10, -27, 8, -28, 14, -24, 16, -12, 12, -2, -6, 0, -26, -4], '#5b6bd6', '#1c2252', 2.4); elipse(c, -14, -15, 4, 4, '#e5322d', '#1c2252'); c.fillStyle = '#d6dce8'; c.strokeStyle = '#1c2252'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(13, -25 + v); for (let i = 0; i < 5; i++) { c.lineTo(32, -24 + i * 5 + v); c.lineTo(23, -21.5 + i * 5 + v); } c.lineTo(13, -2 + v); c.closePath(); c.fill(); c.stroke();
    elipse(c, 3, -18, 5, q.son > 0 ? 1.4 : 5, '#fff', '#1c2252'); if (!(q.son > 0)) elipse(c, 5, -18, 2.2, 2.8, '#111'); c.beginPath(); c.moveTo(-3, -25); c.lineTo(9, -22); c.moveTo(-28, -14); c.quadraticCurveTo(-42, -6, -46, -20); cheio(c, 0, '#1c2252', 2.6); for (const x of [-16, 6]) elipse(c, x, -1, 5, 5, '#2b2f45');
  } else if (k === 'sapo') {
    elipse(c, -13, -5, 9, 6, '#3f8a3a', '#17401b'); elipse(c, 13, -5, 9, 6, '#3f8a3a', '#17401b'); forma(c, [-20, -4, -20, -26, 0, -27, 20, -26, 20, -4, 0, 2, -20, -4], '#5cb04a', '#17401b', 2); forma(c, [-12, -3, 0, -18, 13, -3, 0, 1, -12, -3], '#e8e29a');
    for (const x of [-9, 11]) { elipse(c, x, -27, 7, 7, '#5cb04a', '#17401b'); if (q.son > 0) { c.beginPath(); c.moveTo(x - 4, -27); c.lineTo(x + 4, -27); cheio(c, 0, '#111', 2); } else { elipse(c, x, -28, 4.6, 4.6, '#fff'); elipse(c, x + 1, -28, 2, 3, '#111'); } } c.beginPath(); c.arc(1, -20, 9, .3, 2.8); cheio(c, 0, '#17401b', 2);
  } else if (k === 'vespa') {
    c.translate(0, -14); for (const s of [1, -1]) { c.save(); c.rotate(s * .5 + sen(t * 60) * .25); elipse(c, -3, -17, 7, 14, '#dff3ffcc', '#6b8ba0'); c.restore(); }
    forma(c, [-16, 0, -28, 3, -16, 6], '#222'); elipse(c, -3, 2, 17, 11, '#ffc52e', '#33200a'); c.save(); c.beginPath(); c.ellipse(-3, 2, 16, 10, 0, 0, TAU); c.clip(); c.fillStyle = '#2b1a0c'; c.fillRect(-12, -10, 5, 26); c.fillRect(-1, -10, 5, 26); c.restore(); elipse(c, 14, -1, 9, 9, '#ffd65e', '#33200a'); elipse(c, 17, -2, 2.6, q.son > 0 ? .7 : 3.4, '#111'); c.beginPath(); c.moveTo(12, -7); c.lineTo(20, -5); cheio(c, 0, '#33200a', 2);
  } else {
    c.translate(0, -16); c.rotate(q.d < 0 ? -1.2 : 1.2); forma(c, [-14, 0, -30, -12, -26, 0, -30, 12, -14, 0], '#c22a2a', '#48100f', 1.6); forma(c, [-18, 0, -4, -22, 14, -12, 24, -2, 14, 10, -4, 20, -18, 0], '#7f8fa3', '#25303d', 2); forma(c, [-14, 4, 4, 18, 18, 5, 4, 6, -14, 4], '#ec4a35'); elipse(c, 10, -5, 4, 4, '#fff'); elipse(c, 11, -5, 2, 2, '#111'); c.fillStyle = '#fff'; for (const y of [0, 4]) { c.beginPath(); c.moveTo(20 - y, y); c.lineTo(14 - y, y + 2); c.lineTo(18 - y, y + 5); c.fill(); }
  }
  if (q.son > 0) { c.scale(q.d < 0 ? -1 : 1, 1); c.fillStyle = '#fff'; c.font = '800 18px Grandstander'; c.fillText('z', 14, -40 - (t * 14 % 14)); c.font = '800 13px Grandstander'; c.fillText('z', 26, -50 - (t * 14 % 14)); }
  c.restore();
}

/* ---------- cenários ---------- */
const TEMAS = {
  ladeira: { ceu: ['#37b3d9', '#ffe3a1'], sol: ['#fff6cf', .74, .27, 46], longe: '#9ccbb4', meio: '#6fae6c', perto: '#3f8a4c', terra: '#b5472a', terra2: '#8e3220', pedra: '#cf6a45', grama: '#79c143', grama2: '#4e9a33', agua: '#2a8fb8' },
  bosque: { ceu: ['#8f8be6', '#ffd9e6'], sol: ['#fff3e6', .25, .24, 42], longe: '#c4b3e4', meio: '#e79ac4', perto: '#8a5a9a', terra: '#7c4a4a', terra2: '#5b3238', pedra: '#a06a62', grama: '#8fbf4f', grama2: '#5f963b', agua: '#5a78c9' },
  pantanal: { ceu: ['#f0683c', '#ffd67a'], sol: ['#fff2b0', .62, .5, 66], longe: '#d9824f', meio: '#8f5a4a', perto: '#4c4a35', terra: '#6d4a2c', terra2: '#4b311d', pedra: '#936a40', grama: '#a7b13a', grama2: '#73822a', agua: '#2f7d86' },
  cachoeira: { ceu: ['#5cc6dd', '#e4fbf6'], longe: '#8fd0cc', meio: '#4fa59f', perto: '#2a7a76', terra: '#476a6e', terra2: '#2f4c52', pedra: '#668b8d', grama: '#6cc06a', grama2: '#3e9150', agua: '#2a9fc2' },
  floresta: { ceu: ['#0b1a3c', '#235a6b'], sol: ['#f3f6dc', .78, .2, 34], longe: '#1c4a5c', meio: '#133a45', perto: '#0c2830', terra: '#3a2f3f', terra2: '#271f2d', pedra: '#554759', grama: '#2f8a68', grama2: '#1d6350', agua: '#16506b' },
  petshop: { ceu: ['#ffd3df', '#fff4ee'], longe: '#ffd3df', meio: '#f7b3c8', perto: '#8fd6d2', terra: '#58b8b9', terra2: '#3f9fa3', pedra: '#7fd0cf', grama: '#fffaf0', grama2: '#e58aa6', agua: '#63c5ea' },
  castelo: { ceu: ['#4a2160', '#f08a8a'], longe: '#6b3a78', meio: '#55306a', perto: '#3b2050', terra: '#6a5a86', terra2: '#4d4068', pedra: '#8677a4', grama: '#e0395a', grama2: '#a51f40', agua: '#4a2160' },
  franca: { ceu: ['#7fa8e8', '#ffdfe9'], sol: ['#fffbe8', .8, .2, 40], longe: '#b9c3ea', meio: '#8fb98a', perto: '#4f8a5a', terra: '#c9b48a', terra2: '#a58d62', pedra: '#e0d0a8', grama: '#7fc060', grama2: '#4f9440', agua: '#5a9fd0' },
  sicilia: { ceu: ['#2f9fe0', '#ffe9c0'], sol: ['#fff9d8', .16, .2, 50], longe: '#3f9fd0', meio: '#c9b27a', perto: '#7f9a4a', terra: '#d9a868', terra2: '#b98246', pedra: '#f0d3a0', grama: '#e8cf8a', grama2: '#b99a52', agua: '#1f86c0' },
  vinicola: { ceu: ['#f7a25a', '#ffeab5'], sol: ['#fff6cf', .2, .24, 48], longe: '#d9b56a', meio: '#a9b04a', perto: '#5d7a34', terra: '#8f4a2c', terra2: '#6d341f', pedra: '#b56c44', grama: '#9dbb3f', grama2: '#6f8f2a', agua: '#5a9fd0' }
};
/* cenários da Europa: cores das bandeiras em faixas verticais */
const ITALIA = ['#1f9a50', '#fff', '#d8322d'];
function bandeira(c, x, y, cores, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); cheio(c, 0, '#4a3324', 4); cores.forEach((q, i) => { const o = k => sen((t || 0) * 5 - k * .9) * 2; c.beginPath(); c.moveTo(i * 13, -46 + o(i)); c.lineTo(i * 13 + 13.5, -46 + o(i + 1)); c.lineTo(i * 13 + 13.5, -20 + o(i + 1)); c.lineTo(i * 13, -20 + o(i)); c.closePath(); cheio(c, q); }); c.restore(); }
function cipreste(c, x, y, s, cor) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#5b3a2c'; c.fillRect(-4, -20, 8, 22); forma(c, [0, -12, -22, -30, -17, -90, -8, -150, 0, -172, 8, -150, 17, -90, 22, -30, 0, -12], cor); c.restore(); }
function torrePisa(c, x, y, s, a, b) { c.save(); c.translate(x, y); c.rotate(.09); c.scale(s, s); for (let i = 0; i < 7; i++) { const l = i === 6 ? 24 : 32; c.fillStyle = a; c.fillRect(-l, -(i + 1) * 40, l * 2, 41); c.fillStyle = b; for (let k = 0; k < 5; k++) { c.beginPath(); c.roundRect(-l + 5 + k * (l * 2 - 8) / 5, -(i + 1) * 40 + 9, l * .24, 27, 4); c.fill(); } c.fillRect(-l - 4, -(i + 1) * 40 - 3, l * 2 + 8, 6); } c.restore(); }
function torreEiffel(c, x, y, s, cor) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-22, -90, -5, -290); c.lineTo(5, -290); c.quadraticCurveTo(22, -90, 70, 0); c.lineTo(44, 0); c.quadraticCurveTo(0, -78, -44, 0); c.closePath(); cheio(c, cor); c.fillRect(-46, -74, 92, 9); c.fillRect(-26, -142, 52, 8); c.fillRect(-2, -318, 4, 30); c.restore(); }
function oficina(c, x, y, s, t) { // oficina abandonada do Pavan, casa da gangue
  const L = '#4a3328', tij = '#c47a58', jun = '#a65f42'; c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.rect(-150, -112, 300, 112); cheio(c, tij, L, 2.8); c.beginPath(); for (let i = 0; i < 26; i++) { const X = -140 + i * 71 % 272, Y = -102 + i % 8 * 13; c.moveTo(X, Y); c.lineTo(X + 15, Y); } cheio(c, 0, jun, 3);
  c.beginPath(); c.moveTo(-164, -110); for (let i = 0; i < 4; i++) { c.lineTo(-164 + i * 82, -152); c.lineTo(-82 + i * 82, -110); } c.closePath(); cheio(c, '#8d8f97', L, 2.8); c.beginPath(); for (let i = 0; i < 4; i++) for (const k of [16, 32, 48]) { c.moveTo(-164 + i * 82 + k, -152 + k * .512 + 3); c.lineTo(-164 + i * 82 + k, -113); } cheio(c, 0, '#6f7079', 2); elipse(c, -70, -120, 9, 5, '#a9562f'); elipse(c, 92, -121, 11, 5, '#a9562f');
  c.beginPath(); c.rect(-62, -78, 112, 78); cheio(c, '#241d24', L, 2.6); for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(-62, -78 + i * 8, 112, 8); cheio(c, i % 2 ? '#9aa3ad' : '#b3bbc4', L, 1.6); } // porta de enrolar, meio aberta
  for (const [X, Y] of [[-34, -26], [-22, -26], [18, -18], [30, -18]]) if ((t + X) % 4 > .2) elipse(c, X, Y, 3, 3.6, '#e6f25a'); // olhos no escuro
  for (const X of [-118, 78]) { c.beginPath(); c.rect(X, -78, 46, 34); cheio(c, '#6f93a8', L, 2.4); c.beginPath(); c.moveTo(X + 23, -78); c.lineTo(X + 17, -62); c.lineTo(X + 27, -57); c.lineTo(X + 20, -44); c.moveTo(X + 17, -62); c.lineTo(X, -66); c.moveTo(X + 27, -57); c.lineTo(X + 46, -52); cheio(c, 0, '#e6f4fb', 1.8); } forma(c, [74, -70, 128, -58, 128, -50, 74, -62, 74, -70], '#a9713f', L, 1.6);
  c.save(); c.translate(-6, -96); c.rotate(-.05 + sen(t * 1.1) * .012); c.beginPath(); c.roundRect(-98, -15, 196, 30, 4); cheio(c, '#f3d98a', L, 2.6); c.fillStyle = '#7a2b1c'; c.font = '900 18px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('Oficina do Pavan', 0, 6.5); c.textAlign = 'left'; for (const X of [-91, 91]) elipse(c, X, 0, 2.4, 2.4, '#7a6a5a'); c.restore();
  for (const [X, Y] of [[-128, -13], [-104, -13], [-116, -35]]) { c.save(); c.translate(X, Y); pneu(c, 13); c.restore(); }
  c.beginPath(); c.roundRect(98, -38, 28, 38, 3); cheio(c, '#3f7f8a', L, 2.2); for (const Y of [-27, -11]) { c.beginPath(); c.moveTo(98, Y); c.lineTo(126, Y); cheio(c, 0, '#28545c', 2.4); }
  for (const [X, r] of [[-148, 13], [140, 16], [152, 10]]) pelo(c, X, -4, r, r * .8, 9, .25, '#6fa04a', '#3d6b2c'); c.restore();
}
function poste(c, x, y) { // lampião de rua, uns 120 de altura
  const L = '#1f3a3a'; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -92); cheio(c, 0, L, 7); forma(c, [-11, 0, -8, -10, 0, -14, 8, -10, 11, 0], L); c.beginPath(); c.moveTo(-13, -84); c.lineTo(13, -84); cheio(c, 0, L, 4); c.globalAlpha = .25; elipse(c, 0, -106, 26, 26, '#ffe48a'); c.globalAlpha = 1; c.beginPath(); c.moveTo(-7, -93); c.lineTo(-11, -116); c.lineTo(11, -116); c.lineTo(7, -93); c.closePath(); cheio(c, '#ffe9a0', L, 3); c.beginPath(); c.moveTo(-14, -116); c.lineTo(0, -128); c.lineTo(14, -116); c.closePath(); cheio(c, L, L, 2); c.restore();
}
/* mapa antigo com a rota: a linha vermelha avança e o aviãozinho vai na ponta. o: {rota 0|1, k 0..1}; ocupa V.w por h */
const TERRAS = [[-77, 8, -72, 12, -62, 10.5, -51, 4, -44, -2, -35, -6, -39, -14, -41, -22, -48, -26, -54, -34, -58, -38, -65, -43, -69, -52, -74, -52, -73, -38, -71, -20, -76, -14, -81, -5, -78, 2], [-6, 35, 10, 37, 20, 32, 32, 31, 36, 22, 43, 12, 51, 11, 41, -3, 40, -15, 33, -26, 20, -35, 15, -27, 12, -15, 9, 0, 5, 5, -8, 4, -17, 14, -17, 21, -10, 30],
  [-9, 37, -9, 43, -2, 43.5, -1, 46, -5, 48.5, -1.5, 49.5, 2, 51, 8, 54, 9, 57, 11, 54, 20, 55, 24, 60, 60, 66, 60, 45, 40, 43, 34, 46, 28, 42, 27, 37, 22, 36.5, 19, 42, 13.5, 45.5, 14, 42.5, 18.4, 40.2, 16.5, 39.5, 16, 38, 13, 41, 10.3, 43.5, 8.5, 44.4, 6, 43, 3, 43, 0, 39.5, -2, 36.7], [-5, 50, 1.4, 51.2, .5, 53, -2, 55.5, -3, 58.5, -6, 57, -3, 54, -5, 52], [-10, 52, -6, 52.3, -6, 55, -9.5, 54], [12.6, 38.1, 15.5, 38.2, 15, 36.7], [8.2, 41, 9.7, 41, 9.5, 39, 8.4, 39], [8.7, 42.8, 9.5, 42.8, 9.2, 41.5, 8.6, 41.8]];
const ROTAS = [[[-56, -18], [-35.5, -6.5], [-17.3, 14.7], [2.3, 48.8]], [[2.3, 48.8], [16.2, 38.9]]];
function mapaRota(c, V, h, t, o) {
  const P = ROTAS[o.rota], n = P.length - 1, lon = (x, y) => [(x + 85) * 7, (62 - y) * 7.6], G = o.rota ? 3.4 : 1, tinta = '#7a5430';
  const em = s => { const i = Math.min(n - 1, Math.floor(s * n)), f = s * n - i, [ax, ay] = lon(...P[i]), [bx, by] = lon(...P[i + 1]), mx = (ax + bx) / 2 - (by - ay) * .12, my = (ay + by) / 2 + (bx - ax) * -.16; return [(1 - f) ** 2 * ax + 2 * f * (1 - f) * mx + f * f * bx, (1 - f) ** 2 * ay + 2 * f * (1 - f) * my + f * f * by]; };
  const [px, py] = em(o.k), z = Math.max(V.w / 860, h / 600) * G;
  c.save(); c.beginPath(); c.rect(0, 0, V.w, h); c.clip(); c.fillStyle = '#e9cf9c'; c.fillRect(0, 0, V.w, h);
  c.save(); c.translate(V.w / 2, h * .54); c.scale(z, z); c.translate(-px - 14 / G, -py);
  c.beginPath(); for (let i = -6; i < 26; i++) { c.moveTo(i * 70 - 200, -300); c.lineTo(i * 70 - 200, 1100); c.moveTo(-400, i * 70 - 200); c.lineTo(1500, i * 70 - 200); } cheio(c, 0, '#c9a56a66', 1.2 / G);
  for (const q of TERRAS) { const cam = () => { c.beginPath(); for (let i = 0; i < q.length; i += 2) c[i ? 'lineTo' : 'moveTo'](...lon(q[i], q[i + 1])); c.closePath(); }; c.lineJoin = 'round'; cam(); cheio(c, 0, '#b98f5533', 16 / G); cam(); cheio(c, 0, '#b98f5555', 8 / G); cam(); cheio(c, '#f6e3b8', tinta, 2 / Math.sqrt(G)); }
  for (const [x, y] of [[-70, -15], [-70, -25], [-71, -35], [7, 46], [10, 46.6], [13, 47], [25, 0], [30, 5]]) { const [a, b] = lon(x, y), s = 1 / Math.sqrt(G); c.beginPath(); c.moveTo(a - 9 * s, b + 6 * s); c.lineTo(a, b - 8 * s); c.lineTo(a + 9 * s, b + 6 * s); cheio(c, '#d9b67c', tinta, 1.6 * s); } // serras
  // ondas do mar
  c.beginPath(); for (let i = 0; i < 22; i++) { const [a, b] = lon(-45 + i * 13 % 34, -30 + i * 17 % 72), s = 1 / G; c.moveTo(a, b); c.quadraticCurveTo(a + 5 * s, b - 5 * s, a + 10 * s, b); c.quadraticCurveTo(a + 15 * s, b + 5 * s, a + 20 * s, b); } cheio(c, 0, '#a77f48aa', 1.4 / G);
  // a rota em vermelho
  const traco = (cor, l) => { c.beginPath(); for (let i = 0; i <= 60; i++) c[i ? 'lineTo' : 'moveTo'](...em(o.k * i / 60)); c.lineCap = 'round'; cheio(c, 0, cor, l / G); }; traco('#7d120f55', 9); traco('#d3221c', 5.4);
  P.forEach((q, i) => { if (o.k >= i / n - .001) { const [a, b] = lon(...q); elipse(c, a, b, 6.5 / G, 6.5 / G, '#d3221c'); elipse(c, a, b, 2.6 / G, 2.6 / G, '#fff3d6'); } });
  const nome = (s, x, y, e) => { const [a, b] = lon(x, y); c.font = `900 ${e / G}px Grandstander, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#6b3f1c'; c.fillText(s, a, b); };
  nome('BRASIL', -52, -11, 30); if (!o.rota) { nome('OCEANO', -31, 24, 17); nome('ATLÂNTICO', -31, 20, 17); nome('ÁFRICA', 10, 14, 26); } nome('FRANÇA', o.rota ? 1.8 : 3, o.rota ? 46.2 : 45.6, o.rota ? 26 : 15); nome('ITÁLIA', o.rota ? 16.6 : 14.4, o.rota ? 43.6 : 41, o.rota ? 26 : 11); if (o.rota) nome('SICÍLIA', 13.2, 35.9, 17); c.textAlign = 'left';
  c.restore();
  // rosa dos ventos e papel envelhecido
  c.save(); c.translate(V.w - 56, h - 58); c.scale(.8, .8); elipse(c, 0, 0, 30, 30, '#f6e3b8', tinta); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); const r = i % 2 ? 22 : 42; c.beginPath(); c.moveTo(0, -r); c.lineTo(6, -6); c.lineTo(0, 0); c.closePath(); cheio(c, i ? tinta : '#d3221c'); c.beginPath(); c.moveTo(0, -r); c.lineTo(-6, -6); c.lineTo(0, 0); c.closePath(); cheio(c, '#fff3d6', tinta, 1); c.restore(); } c.restore();
  const g = c.createRadialGradient(V.w / 2, h / 2, Math.min(V.w, h) * .35, V.w / 2, h / 2, Math.max(V.w, h) * .72); g.addColorStop(0, '#8a5a2000'); g.addColorStop(1, '#6b3f1499'); c.fillStyle = g; c.fillRect(0, 0, V.w, h);
  // o avião na ponta da linha
  const [qx, qy] = em(Math.max(0, o.k - .01)), [rx, ry] = em(Math.min(1, o.k + .01)), a = Math.max(-.75, Math.min(.5, Math.atan2(ry - qy, rx - qx))), s = Math.min(V.w / 560, h / 390, 1.3), X = V.w / 2 - 14 * z / G, Y = h * .54;
  c.save(); c.translate(X, Y - 6 + sen(t * 3) * 3); c.rotate(a); c.save(); c.globalAlpha = .22; c.translate(12, 40 * s); c.scale(s, s); elipse(c, 0, 0, 110, 16, '#3b1f08'); c.restore(); c.scale(s, s); c.translate(18, -30); aviao(c, t, {}); c.restore(); c.restore();
}
function videira(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -24, 0, -48); cheio(c, 0, '#6b4022', 7); pelo(c, 0, -58, 40, 23, 12, .28, '#5f9a35', '#3d6b20'); pelo(c, -8, -66, 22, 10, 8, .28, '#86bd4a'); for (const a of [-24, 2, 26]) { for (const [i, j] of [[-5, 0], [5, 0], [0, 7], [-3, -6], [4, -7], [0, 14]]) elipse(c, a + i, -40 + j, 4.6, 4.6, '#7a3a94', '#4a1c60'); } c.restore(); }
function barrica(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); forma(c, [-24, 0, -34, -30, -24, -60, 0, -64, 24, -60, 34, -30, 24, 0, 0, 3, -24, 0], '#a9632c', '#5b2c0a', 3); for (const h of [-14, -46]) { c.beginPath(); c.moveTo(-29, h); c.quadraticCurveTo(0, h + 5, 29, h); cheio(c, 0, '#6d6d78', 5); } c.restore(); }
function pizza(c, x, y, s) { // fatia grande, ponta para baixo
  const L = '#7a3a12'; c.save(); c.translate(x, y); c.scale(s, s); forma(c, [-24, -20, -14, 6, 0, 26, 14, 6, 24, -20, 0, -27, -24, -20], '#ffd45a', L, 2.2); forma(c, [-27, -18, -30, -28, 0, -34, 30, -28, 27, -18, 0, -25, -27, -18], '#d9913f', L, 2.2); for (const [a, b] of [[-9, -13], [8, -10], [0, 5]]) elipse(c, a, b, 5.4, 5, '#d8392f', '#8f1c16'); for (const [a, b] of [[0, -17], [-4, -3], [6, 0]]) elipse(c, a, b, 3.4, 2, '#3f9a3a', 0, .6); c.restore(); }
const LARG_CAMADA = 1500, ALT_CAMADA = 720; let camadas = {}, ESC = 1;
function arvore(c, r, x, y, s, tipo, cor) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tipo === 'palmeira') { c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-1, -80, 2, -150); c.lineTo(9, -150); c.quadraticCurveTo(7, -70, 8, 0); cheio(c, cor[1]); for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33; c.save(); c.translate(5, -150); c.rotate(a + 1.57); forma(c, [0, 0, 10, -36, 0, -66, -10, -36, 0, 0], cor[0]); c.restore(); } }
  else if (tipo === 'gigante') { forma(c, [-34, 0, -16, -40, -17, -420, 17, -420, 17, -420, 16, -40, 40, 0], cor[1]); for (let i = 0; i < 4; i++) pelo(c, (r() - .5) * 190, -400 - r() * 100, 100, 62, 13, .22, cor[0]); }
  else { forma(c, [-9, 0, -3, -40, -14, -78, 0, -62, 16, -84, 5, -40, 12, 0], cor[1]); pelo(c, -24, -92, 36, 28, 11, .25, cor[0]); pelo(c, 26, -96, 36, 28, 11, .25, cor[0]); pelo(c, 0, -120, 42, 32, 12, .25, cor[0]); c.globalAlpha = .25; pelo(c, -8, -130, 28, 16, 10, .25, '#fff'); c.globalAlpha = 1; }
  c.restore();
}
function camada(nome, f, pinta) {
  const cv = document.createElement('canvas'), e = Math.min(2, ESC); cv.width = LARG_CAMADA * e; cv.height = ALT_CAMADA * e; const c = cv.getContext('2d'); c.scale(e, e); const W = LARG_CAMADA, H = ALT_CAMADA;
  const morro = (cor, base, a, n, s) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) { const u = x / W * TAU; c.lineTo(x, base - a * (sen(u * n + s) * .5 + sen(u * (n + 3) + s * 2) * .28 + sen(u * (n * 2 + 5) + s) * .1)); } c.lineTo(W, H); cheio(c, cor); };
  const repete = (x, larg, fn) => { fn(x); if (x + larg > W) fn(x - W); if (x - larg < 0) fn(x + W); };
  pinta(c, morro, repete, W, H); return { cv, f, nome };
}
function montaCamadas(tema) {
  if (camadas[tema]) return camadas[tema]; if (tema === 'petshop') return camadas[tema] = petshop(); if (tema === 'sicilia') return camadas[tema] = camadasSicilia(TEMAS.sicilia); const P = TEMAS[tema], r = acaso(tema.length * 31 + 5), out = [];
  const chapada = (c, x, y, w, h, cor, luz) => { forma(c, [x - w, y, x - w * .82, y - h * .5, x - w * .7, y - h, x, y - h * 1.05, x + w * .66, y - h, x + w * .85, y - h * .45, x + w, y], cor); c.globalAlpha = .3; for (let i = 1; i < 4; i++) { c.fillStyle = luz; c.fillRect(x - w * .72, y - h + i * h * .2, w * 1.4, 5); } c.globalAlpha = 1; };
  out.push(camada('longe', .12, (c, m, rep, W) => {
    if (tema === 'castelo') rep(420, 380, X => etna(c, X, 480, 1.1, '#5d3069', '#b58ab8'));
    if (tema === 'franca') for (const x of [230, 980]) rep(x, 80, X => torreEiffel(c, X, 470, 1.15, '#9aa6d6'));
    if (tema === 'ladeira' || tema === 'pantanal') { for (const [x, w, h] of tema === 'ladeira' ? [[260, 190, 170], [760, 260, 210], [1230, 170, 140]] : [[400, 260, 70], [1100, 330, 90]]) rep(x, w, X => chapada(c, X, 480, w, h, tema === 'ladeira' ? '#d98a62' : P.longe, '#fff')); }
    m(P.longe, tema === 'pantanal' ? 480 : 450, tema === 'pantanal' ? 20 : 90, 2, 1);
    if (tema === 'floresta' || tema === 'bosque') for (let i = 0; i < 9; i++) rep(i * 170 + r() * 60, 130, X => arvore(c, r, X, 520, .8, tema === 'floresta' ? 'gigante' : 'copa', [P.longe, P.longe]));
    if (tema === 'castelo') rep(1000, 300, X => { c.fillStyle = P.longe; for (const [a, b, h] of [[-160, 90, 260], [-60, 130, 340], [80, 90, 290]]) { c.fillRect(X + a, 480 - h, b, h + 200); forma(c, [X + a - 14, 480 - h, X + a + b * .4, 480 - h - 60, X + a + b / 2, 480 - h - 120, X + a + b * .6, 480 - h - 60, X + a + b + 14, 480 - h], '#e0395a'); c.fillStyle = '#ffd27a'; c.fillRect(X + a + b / 2 - 9, 520 - h, 18, 30); c.fillStyle = P.longe; } });
  }));
  out.push(camada('meio', .3, (c, m, rep, W) => {
    m(P.meio, 520, tema === 'pantanal' ? 14 : 60, 3, 2);
    const T2 = { ladeira: ['copa', ['#4f9a55', '#7a4a2c']], pantanal: ['palmeira', ['#6f4a3c', '#7d5140']], cachoeira: ['palmeira', ['#3a918a', '#3a7f78']], floresta: ['gigante', [P.meio, P.meio]] }[tema];
    if (tema === 'bosque') for (let i = 0; i < 11; i++) { const q = ['#f7c62f', '#f06fae', '#fff0f6', '#c85fd0'][i % 4]; rep(i * 137 + r() * 50, 110, X => arvore(c, r, X, 545, 1.05 + (i % 3) * .2, 'copa', [q, '#6a4352'])); }
    else if (T2) for (let i = 0; i < (T2[0] === 'gigante' ? 8 : 10); i++) { const X0 = i * 150 + r() * 70, s = .75 + r() * .45, cor = tema === 'ladeira' && i % 4 === 2 ? ['#f7c62f', '#7a4a2c'] : T2[1]; rep(X0, 200, X => arvore(c, acaso(i + 3), X, 540, s, T2[0], cor)); }
    if (tema === 'ladeira') for (const x of [330, 960]) rep(x, 80, X => casa(c, X, 535, .8, '#e0a45c'));
    if (tema === 'franca') for (let i = 0; i < 6; i++) rep(120 + i * 250, 130, X => { // prédios antigos de Paris
      const h = 200 + i * 37 % 60, q = ['#f3e4cb', '#eed8be', '#f6e9d6'][i % 3]; c.fillStyle = q; c.fillRect(X - 95, 540 - h, 190, h + 60); c.fillStyle = '#7c8bb0'; c.beginPath(); c.moveTo(X - 101, 540 - h); c.lineTo(X - 84, 492 - h); c.lineTo(X + 84, 492 - h); c.lineTo(X + 101, 540 - h); c.fill(); c.fillStyle = '#b5654a'; c.fillRect(X - 60, 470 - h, 22, 26); c.fillRect(X + 34, 470 - h, 22, 26);
      for (let a = 0; a < 4; a++) { c.fillStyle = '#fff3d0'; c.fillRect(X - 71 + a * 40, 502 - h, 16, 24); for (let b = 0; b < 3; b++) { c.fillStyle = '#9fb4d6'; c.fillRect(X - 74 + a * 40, 558 - h + b * 62, 24, 38); c.fillStyle = '#5b6580'; c.fillRect(X - 78 + a * 40, 588 - h + b * 62, 32, 9); } } });
    if (tema === 'franca') { for (let i = 0; i < 4; i++) rep([45, 795, 700, 1450][i], 60, X => { pelo(c, X, 520, 26, 26, 14, .12, '#5fa05a'); pelo(c, X, 484, 17, 17, 12, .12, '#6fb068'); }); }
    if (tema === 'vinicola') { for (const x of [300, 1050]) rep(x, 150, X => { c.fillStyle = '#f2d3a0'; c.fillRect(X - 90, 420, 180, 110); c.fillRect(X + 40, 350, 56, 180); c.fillStyle = '#c65a38'; c.beginPath(); c.moveTo(X - 106, 424); c.lineTo(X - 60, 378); c.lineTo(X + 44, 378); c.lineTo(X + 44, 424); c.fill(); c.beginPath(); c.moveTo(X + 30, 352); c.lineTo(X + 68, 318); c.lineTo(X + 106, 352); c.fill(); c.fillStyle = '#7a4a2c'; for (const a of [-66, -26, 60]) { c.beginPath(); c.roundRect(X + a, a > 0 ? 376 : 452, 18, 30, 9); c.fill(); } bandeira(c, X + 68, 322, ITALIA, .9, 0); }); for (let i = 0; i < 9; i++) if (i % 5 !== 1) rep(40 + i * 166, 30, X => cipreste(c, X, 540, .8 + (i % 3) * .14, '#4f7a3a')); }
    if (tema === 'pantanal') { c.fillStyle = '#e98f55'; c.fillRect(0, 548, W, 200); c.fillStyle = '#ffd67a88'; for (let i = 0; i < 40; i++) c.fillRect(r() * W, 556 + r() * 150, 40 + r() * 90, 3); }
    if (tema === 'castelo') for (let i = 0; i < 6; i++) rep(i * 250 + 60, 90, X => { c.fillStyle = P.perto; c.fillRect(X - 28, 120, 56, 600); c.fillRect(X - 40, 110, 80, 24); c.fillRect(X - 40, 500, 80, 24); for (let k = 0; k < 3; k++) { c.fillStyle = ITALIA[k]; c.beginPath(); c.moveTo(X + 68 + k * 22, 130); c.lineTo(X + 90 + k * 22, 130); c.lineTo(X + 90 + k * 22, k === 0 ? 316 : k === 1 ? 316 : 334); c.lineTo(X + 68 + k * 22, k === 0 ? 334 : k === 1 ? 316 : 316); c.fill(); } if (i % 2) cipreste(c, X + 175, 560, 1.5, '#33224d'); c.save(); c.translate(X + 100, 210); c.fillStyle = '#ffcb2e'; elipse(c, 0, 8, 12, 9, '#ffcb2e'); for (const [a, b] of [[-13, -6], [-5, -12], [5, -12], [13, -6]]) elipse(c, a, b, 4, 5, '#ffcb2e'); c.restore(); });
  }));
  out.push(camada('perto', .55, (c, m, rep, W) => {
    if (tema === 'castelo') return;
    if (tema === 'vinicola') { m(P.perto, 600, 10, 2, 1); for (let i = 0; i < 13; i++) rep(30 + i * 115, 60, X => videira(c, X, 604, 1.15)); return; }
    m(P.perto, 600, 26, 5, 4); for (let i = 0; i < 24; i++) rep(i * 63 + r() * 30, 70, X => pelo(c, X, 600 + (i % 3) * 6, 46, 30, 10, .25, i % 2 ? P.perto : P.meio === P.perto ? P.meio : mistura(P.perto, P.meio, .25)));
    if (tema === 'pantanal') for (let i = 0; i < 60; i++) { const X = i * 25 + r() * 14, h = 40 + r() * 50; c.beginPath(); c.moveTo(X, 600); c.quadraticCurveTo(X + 4, 600 - h * .6, X + 12, 600 - h); cheio(c, 0, '#5d5a35', 3); if (i % 5 === 0) elipse(c, X + 12, 600 - h, 3.4, 10, '#4a2c18'); }
  }));
  return camadas[tema] = out;
}
function petshop() { // paredes de azulejo, vitrine, prateleiras e varal de toalhas
  const cores = ['#e5322d', '#1b57b8', '#ffcb2e', '#27a19a', '#a565c9'];
  return [camada('parede', .22, (c, m, rep, W, H) => {
    c.fillStyle = '#ffe3ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd0dc'; for (let x = 0; x < W; x += 100) c.fillRect(x, 0, 50, H);
    for (const x of [120, 870]) { c.beginPath(); c.roundRect(x, 130, 420, 250, 22); cheio(c, '#8fdcf2', '#fff', 14); pelo(c, x + 120, 330, 90, 30, 11, .25, '#7ccf8a'); pelo(c, x + 300, 340, 110, 36, 11, .25, '#5fbf78'); pelo(c, x + 260, 190, 50, 13, 9, .3, '#fff'); c.fillStyle = '#ffffff66'; c.beginPath(); c.moveTo(x + 40, 370); c.lineTo(x + 170, 140); c.lineTo(x + 210, 140); c.lineTo(x + 80, 370); c.fill(); c.fillStyle = '#1b57b8'; c.font = '900 46px Grandstander, sans-serif'; c.textAlign = 'center'; c.fillText('Banho e tosa', x + 210, 275); }
    c.fillStyle = '#fff'; c.fillRect(0, 430, W, H); c.strokeStyle = '#bfe4e6'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 50) { c.moveTo(x, 430); c.lineTo(x, H); } for (let y = 430; y < H; y += 50) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.fillStyle = '#27a19a'; c.fillRect(0, 420, W, 16);
    for (const x of [650, 1380]) for (const y of [210, 330]) { for (let i = 0; i < 6; i++) { const X = x - 60 + i * 26, q = cores[(i + y) % 5]; if (i % 3 === 2) { elipse(c, X + 10, y - 16, 12, 15, q); elipse(c, X + 10, y - 32, 6, 4, '#fff'); } else { c.fillStyle = q; c.beginPath(); c.roundRect(X, y - 52, 20, 52, 6); c.fill(); c.fillStyle = '#fff'; c.fillRect(X + 3, y - 34, 14, 16); c.fillStyle = '#3a2c55'; c.fillRect(X + 5, y - 62, 10, 11); } } c.fillStyle = '#b8794a'; c.fillRect(x - 80, y, 200, 12); }
  }), camada('toalhas', .55, (c, m, rep, W) => {
    for (let i = 0; i < 3; i++) rep(i * 500 + 120, 260, X => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X, 520); c.lineTo(X + 230, 520); c.quadraticCurveTo(X + 226, 640, X + 180, 650); c.lineTo(X + 50, 650); c.quadraticCurveTo(X + 4, 640, X, 520); cheio(c, '#f3fbff', '#9cc7d8', 4); c.beginPath(); c.roundRect(X - 14, 506, 258, 20, 10); cheio(c, '#fff', '#9cc7d8', 4); for (let k = 0; k < 7; k++) elipse(c, X + 24 + k * 31, 500 - (k * 7 % 12), 19, 17, k % 2 ? '#e6f7ff' : '#fff', '#c5e4f1'); });
  })];
}
function azulejo(c, s, y1, cam, V) { // piso do petshop
  const h = Math.min(s.h, y1 - s.y); if (h <= 0) return; c.fillStyle = '#58b8b9'; c.fillRect(s.x, s.y, s.w, h); const a = Math.max(0, Math.floor((cam.x - s.x) / 48)), b = Math.min(Math.ceil(s.w / 48), a + Math.ceil(V.w / 48) + 2);
  for (let i = a; i < b; i++) for (let y = 0, j = 0; y < h; y += 48, j++) { const l = Math.min(48, s.w - i * 48) - 3; if (l > 0) { c.fillStyle = (i + j) % 2 ? '#7fd0cf' : '#48a9ab'; c.fillRect(s.x + i * 48 + 1.5, s.y + y + 1.5, l, 45); } }
  c.beginPath(); c.roundRect(s.x - 5, s.y - 1, s.w + 10, 15, 6); cheio(c, '#fffaf0', '#e58aa6', 3);
}
function bolhas(c, x, y, w, t, n, R) { for (let i = 0; i < n; i++) { const X = x + (i + .5) * w / n, r = R * (.7 + (i * 7 % 5) * .13); elipse(c, X, y + sen(t * 2 + i) * 2 - r * .3, r, r, i % 3 ? '#fff' : '#e3f6ff', '#b6dcec'); elipse(c, X - r * .3, y - r * .7, r * .22, r * .16, '#fff'); } }
function mistura(a, b, k) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
function casa(c, x, y, s, cor) { // casinha dos Tangarás: palha com porta de cachorro
  c.save(); c.translate(x, y); c.scale(s, s); forma(c, [-46, 0, -48, -30, -42, -54, 0, -62, 42, -54, 48, -30, 46, 0], cor || '#d98f4e', '#6b3614', 2.4);
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -22); c.arc(0, -22, 20, Math.PI, 0); c.lineTo(20, 0); cheio(c, '#43210f', '#6b3614', 3);
  forma(c, [-62, -44, -34, -92, 0, -112, 34, -92, 62, -44, 44, -50, 32, -42, 16, -50, 0, -42, -16, -50, -32, -42, -46, -50, -62, -44], '#e8bd58', '#7d5417', 2.4); c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(i * 4, -104); c.quadraticCurveTo(i * 11, -80, i * 15, -52); } cheio(c, 0, '#b98a2e', 2);
  c.save(); c.translate(0, -62); c.scale(.5, .5); pena(c, '#2a7de1', '#fff', '#0d1b36'); c.restore(); c.restore();
}

function fundo(c, tema, V, cam, t) {
  const P = TEMAS[tema], g = c.createLinearGradient(0, 0, 0, V.h * .85); g.addColorStop(0, P.ceu[0]); g.addColorStop(1, P.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
  if (tema === 'floresta' || tema === 'castelo') { const r = acaso(9); c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + .5 * Math.abs(sen(t + i)); c.fillRect(r() * V.w, r() * V.h * .5, 2, 2); } c.globalAlpha = 1; }
  if (P.sol) { const x = V.w * P.sol[1], y = V.h * P.sol[2]; c.globalAlpha = .22; elipse(c, x, y, P.sol[3] * 1.9, P.sol[3] * 1.9, P.sol[0]); elipse(c, x, y, P.sol[3] * 1.4, P.sol[3] * 1.4, P.sol[0]); c.globalAlpha = 1; elipse(c, x, y, P.sol[3], P.sol[3], P.sol[0]); }
  if (tema !== 'floresta' && tema !== 'castelo' && tema !== 'petshop') { c.fillStyle = '#ffffff'; c.globalAlpha = tema === 'pantanal' ? .3 : .75; for (let i = 0; i < 4; i++) { const x = ((i * 390 + t * 7 - cam.x * .06) % (V.w + 340) + V.w + 340) % (V.w + 340) - 170, y = V.h * (.1 + (i * .37 % .28)); pelo(c, x, y, 62, 13, 10, .3, '#fff'); pelo(c, x - 12, y - 13, 30, 17, 9, .3, '#fff'); pelo(c, x + 20, y - 8, 24, 14, 9, .3, '#fff'); } c.globalAlpha = 1; }
  const base = -cam.y; // onde está a altura zero na tela
  for (const k of montaCamadas(tema)) {
    const y = V.h * .8 + (base - V.h * .8) * Math.min(k.f, .35) - 600 * V.k + (k.f > .5 ? 40 : 0), W = LARG_CAMADA * V.k, H = ALT_CAMADA * V.k; let x = -((cam.x * k.f) % W); if (x > 0) x -= W;
    for (; x < V.w; x += W) c.drawImage(k.cv, x, y, W + .6, H);
    if (y + H < V.h) { c.fillStyle = k.f > .5 ? P.perto : k.f > .2 ? P.meio : P.longe; c.fillRect(0, y + H - 1, V.w, V.h); }
  }
}

function quedaDagua(c, w, V, cam) { // a grande cachoeira atrás das pedras
  const t = w.t, x0 = 6.4 * T, x1 = 19 * T, y0 = cam.y - 20, y1 = Math.min(cam.y + V.h + 20, 0), topo = -(w.fixo.F.alt - 3) * T;
  c.fillStyle = '#3a6468'; c.fillRect(3 * T, y0, 20 * T, y1 - y0); c.fillStyle = '#4b797b'; for (let y = Math.floor(y0 / 90) * 90; y < y1; y += 90) { const r = acaso(Math.abs(y) + 3); for (let i = 0; i < 7; i++) pelo(c, 3 * T + r() * 20 * T, y + r() * 90, 40 + r() * 40, 18 + r() * 16, 7, .1, i % 2 ? '#44706f' : '#325a60'); }
  const a = Math.max(y0, topo); if (a < y1) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#8ad8ea'); g.addColorStop(.5, '#d8f7fb'); g.addColorStop(1, '#7ccfe4'); c.fillStyle = g; c.fillRect(x0, a, x1 - x0, y1 - a);
    for (let i = 0; i < 26; i++) { const x = x0 + (i * 61 % (x1 - x0)), v = 260 + i * 37 % 200, H = 170, d = (t * v + i * 97) % (H * 1.6); c.fillStyle = i % 3 ? '#ffffffa0' : '#4bb4d066'; for (let y = Math.floor(a / (H * 1.6)) * H * 1.6 + d - H * 1.6; y < y1; y += H * 1.6) { const u = Math.max(y, a), z = Math.min(y + H, y1); if (z > u) c.fillRect(x, u, 5 + i % 4 * 3, z - u); } } }
  if (y1 >= -10) for (let i = 0; i < 12; i++) { c.globalAlpha = .7; pelo(c, x0 + i * 56, -6 + sen(t * 3 + i) * 5, 48, 24, 9, .2, '#fff'); } c.globalAlpha = 1;
}

function solo(c, s, P, y1) {
  const h = Math.min(s.h, y1 - s.y); if (h <= 0) return; c.fillStyle = P.terra; c.fillRect(s.x, s.y, s.w, h);
  c.fillStyle = P.terra2; const f = Math.min(h, 1400); for (let y = 84, k = 0; y < f; y += 74, k++) { c.globalAlpha = Math.min(1, .35 + k * .12); c.beginPath(); c.moveTo(s.x, s.y + y); for (let x = 0; x <= s.w; x += 24) c.lineTo(Math.min(s.x + x, s.x + s.w), s.y + y + sen((s.x + x) * .03 + k) * 9); c.lineTo(s.x + s.w, s.y + Math.min(h, y + 74 + 12)); c.lineTo(s.x, s.y + Math.min(h, y + 74 + 12)); c.fill(); } c.globalAlpha = 1;
  const r = acaso(Math.round(s.x) + 7), n = Math.min(90, s.w / 60); for (let i = 0; i < n; i++) { const x = s.x + 20 + r() * (s.w - 44), y = s.y + 34 + r() * 220, q = 6 + r() * 9; if (y < y1) { elipse(c, x, y, q, q * .7, P.pedra); elipse(c, x - q * .2, y - q * .2, q * .5, q * .26, '#ffffff2e'); } }
  // grama
  c.beginPath(); c.moveTo(s.x - 3, s.y + 12); for (let x = 0; x < s.w; x += 16) { const d = Math.min(x + 16, s.w); c.quadraticCurveTo(s.x + x + 8, s.y + 26 + sen(s.x + x) * 5, s.x + d, s.y + 11); } c.lineTo(s.x + s.w + 3, s.y + 12); c.lineTo(s.x + s.w + 3, s.y); c.lineTo(s.x - 3, s.y); c.closePath(); cheio(c, P.grama2); c.fillStyle = P.grama; c.beginPath(); c.roundRect(s.x - 4, s.y - 2, s.w + 8, 11, 5); c.fill();
}
function tufos(c, s, P, t, xa, xb) { c.strokeStyle = P.grama; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let x = s.x + 12, i = 0; x < s.x + s.w - 8; x += 37, i++) { if (x < xa || x > xb || i % 3 === 2) continue; const v = sen(t * 1.6 + x * .02) * 2; c.moveTo(x, s.y); c.lineTo(x - 4 + v, s.y - 9); c.moveTo(x + 3, s.y); c.lineTo(x + 4 + v, s.y - 12); c.moveTo(x + 6, s.y); c.lineTo(x + 11 + v, s.y - 8); } c.stroke(); for (let x = s.x + 60, i = 0; x < s.x + s.w - 20; x += 148, i++) if (x > xa && x < xb) { const q = P === TEMAS.floresta ? '#8fd3ff' : ['#fff', '#ffd13b', '#ff6f91'][i % 3]; for (let k = 0; k < 5; k++) elipse(c, x + cosn(k * 1.256) * 4, s.y - 13 + sen(k * 1.256) * 4, 3, 3, q); elipse(c, x, s.y - 13, 2.4, 2.4, '#b8650f'); } }

function plataforma(c, tipo, w, t, o) {
  if (plataformaSul(c, tipo, w, t, o)) return;
  if (tipo === 'capi') return capivara(c, w, t, o.f); if (tipo === 'jacare') return jacare(c, w, t, o.c >= 0); if (tipo === 'tuiuiu') return tuiuiu(c, w, t, o.f);
  if (tipo === 'pedra') { forma(c, [0, 2, 4, 26, 24, 30, w / 2, 44, w - 22, 28, w - 2, 24, w, 2], '#5d8487', '#24434a', 2.4); forma(c, [10, 12, w / 2, 22, w - 12, 12, w - 20, 22, w / 2, 32, 24, 24, 10, 12], '#46696d'); c.fillStyle = '#4e9a5a'; c.beginPath(); c.roundRect(-4, -3, w + 8, 13, 6); c.fill(); c.fillStyle = '#86cf6d'; c.beginPath(); c.roundRect(-4, -3, w + 8, 7, 4); c.fill(); return; }
  if (tipo === 'elevador') { const L = '#3a2f14'; c.beginPath(); c.rect(w / 2 - 9, 14, 18, 420); cheio(c, '#b9c1ce', '#4a5262', 2.4); c.fillStyle = '#e6ebf3'; c.fillRect(w / 2 - 5, 18, 4, 414); c.save(); c.beginPath(); c.roundRect(0, 0, w, 20, 4); cheio(c, '#ffcb2e'); c.clip(); c.fillStyle = '#2b2d36'; for (let x = -10; x < w + 10; x += 30) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 14, 0); c.lineTo(x + 28, 0); c.lineTo(x + 14, 20); c.fill(); } c.restore(); c.beginPath(); c.roundRect(0, 0, w, 20, 4); cheio(c, 0, L, 2.6); c.beginPath(); c.roundRect(-3, -3, w + 6, 7, 3); cheio(c, '#dfe5ee', L, 2); return; }
  if (tipo === 'tora' || tipo === 'balanco') { c.beginPath(); c.roundRect(0, 0, w, 22, 11); cheio(c, '#9a6236', '#432410', 2.4); c.fillStyle = '#b98050'; c.beginPath(); c.roundRect(10, 3, w - 24, 5, 3); c.fill(); elipse(c, w - 9, 11, 7, 9.5, '#e0b47c', '#432410'); elipse(c, w - 9, 11, 3, 4.4, 0, '#9a6236'); return; }
  if (tipo === 'folha') { const m = o.c >= 0 ? sen(t * 50) * 1.6 : 0; c.save(); c.translate(m, 0); forma(c, [-10, 6, w * .2, -8, w * .55, 0, w * .9, -4, w + 14, 8, w * .8, 26, w * .5, 22, w * .2, 24, -10, 6], o.c >= 0 ? '#d9a43a' : '#64b548', '#20481f', 2.4); c.beginPath(); c.moveTo(-6, 7); c.quadraticCurveTo(w / 2, 10, w + 10, 9); for (const k of [.25, .5, .75]) { c.moveTo(w * k, 9); c.lineTo(w * k + 12, 3); c.moveTo(w * k, 9); c.lineTo(w * k + 12, 18); } cheio(c, 0, '#ffffff66', 2); c.restore(); return; }
  if (tipo === 'pato') { const L2 = '#8a5a08'; c.save(); c.translate(0, o.c >= 0 ? sen(t * 40) : 0); forma(c, [-8, 6, 6, 0, w * .6, 1, w + 6, 0, w + 8, 14, w, 40, w / 2, 40, 0, 40, -8, 6], '#ffd23b', L2, 2.4); forma(c, [16, 14, w * .4, 6, w * .62, 14, w * .5, 30, 20, 26], '#ffbf1f', L2, 1.6); c.translate(w - 4, -14); elipse(c, 0, 0, 19, 18, '#ffd23b', L2); forma(c, [14, -2, 28, -6, 34, 2, 28, 10, 14, 8], '#ff7a1f', '#7a3205', 1.6); elipse(c, 6, -5, 3.4, 4.4, '#111'); elipse(c, 7, -7, 1.3, 1.3, '#fff'); c.restore(); return; }
  if (tipo === 'bolha') { const z = o.c >= 0 ? sen(t * 45) * 2 : 0; c.globalAlpha *= .85; elipse(c, w / 2 + z, 34, w / 2 + 6, 36, '#d8f3ffaa', '#5aa9cf'); c.globalAlpha = 1; elipse(c, w * .28, 18, 10, 6, '#fff', 0, -.6); elipse(c, w * .72, 52, 5, 3.5, '#ffffffcc', 0, -.6); c.beginPath(); c.arc(w / 2, 34, w / 2 - 4, .3, 1.3); cheio(c, 0, '#ffb3d1', 4); return; }
  if (tipo === 'vitoria') { forma(c, [-6, 0, -4, 18, w / 2, 18, w + 4, 18, w + 6, 0], '#3f8a3a', '#17401b', 2); elipse(c, w / 2, 2, w / 2 + 6, 5, '#86cf4d', '#17401b'); c.save(); c.translate(w - 8, -2); for (let i = 0; i < 5; i++) { c.save(); c.rotate((i - 2) * .45); forma(c, [0, 2, -5, -8, 0, -16, 5, -8, 0, 2], i % 2 ? '#ffc0d8' : '#fff', '#c76a94', 1); c.restore(); } c.restore(); return; }
  c.beginPath(); c.roundRect(0, 0, w, 18, 5); cheio(c, '#c98a4b', '#55300f', 2.4); c.fillStyle = '#e6b173'; c.fillRect(4, 3, w - 8, 4); c.beginPath(); for (let x = 48; x < w - 10; x += 48) { c.moveTo(x, 2); c.lineTo(x, 17); } cheio(c, 0, '#7d4a1c', 2); for (const x of [10, w - 10]) { c.beginPath(); c.moveTo(x, 18); c.lineTo(x, 27); cheio(c, 0, '#55300f', 5); }
}

function balao(c, nome, fala, x, y, V) {
  c.font = '600 17px Grandstander, sans-serif'; const larg = Math.min(330, V.w - 40), ls = []; let l = ''; for (const p of fala.split(' ')) { if (c.measureText(l + p).width > larg - 34) { ls.push(l.trim()); l = ''; } l += p + ' '; } ls.push(l.trim());
  const h = ls.length * 21 + 42; x = Math.max(16, Math.min(V.w - larg - 16, x - larg / 2)); y = Math.max(78, y - h); c.beginPath(); c.roundRect(x, y, larg, h, 16); cheio(c, '#fffdf4', '#10285a', 3); c.fillStyle = '#d3221f'; c.font = '800 17px Grandstander, sans-serif'; c.textAlign = 'left'; c.fillText(nome, x + 17, y + 26); c.fillStyle = '#14213f'; c.font = '600 17px Grandstander, sans-serif'; ls.forEach((s, i) => c.fillText(s, x + 17, y + 48 + i * 21));
}

function desenha(c, w, V, cam, fx) {
  const F = w.fixo.F, L = w.fixo.L, P = TEMAS[F.tema], t = w.t, p = w.p, xa = cam.x - 120, xb = cam.x + V.w + 120, ve = (x, l) => x + (l || 0) > xa && x < xb;
  fundo(c, F.tema, V, cam, t); c.save(); const tr = w.tr > 0 ? sen(w.tick * 2.3) * 7 * Math.min(1, w.tr * 5) : 0; c.translate(-cam.x + tr, -cam.y);
  if (F.vert) quedaDagua(c, w, V, cam);
  for (const g of L.galpao) if (ve(g.x, g.w)) galpao(c, g, V, cam, t);
  for (const d of L.deco) if (ve(d.x - (d.t === 'oficina' ? 300 : 180), d.t === 'oficina' ? 600 : 360)) { if (d.t === 'casa') casa(c, d.x, d.y + 3, d.s); else if (d.t === 'oficina') oficina(c, d.x, d.y + 2, d.s, t); else if (d.t === 'casarao') casarao(c, d.x, d.y + 3, Math.round(d.x / T), t); else if (d.t === 'limoeiro') limoeiro(c, d.x, d.y + 3, 1.15); else if (d.t === 'armadura') armadura(c, d.x, d.y); else if (d.t === 'paula' && F.tema === 'sicilia') { c.save(); c.translate(d.x - 60, d.y - 26); barco(c, 120, 0, 1); c.restore(); } else if (d.t === 'poste') poste(c, d.x, d.y + 2); else if (d.t === 'pneus') { for (const [a, b] of [[-19, -18], [19, -18], [0, -50]]) { c.save(); c.translate(d.x + a, d.y + b); pneu(c, 18); c.restore(); } } else if (d.t === 'paula' && F.tema === 'franca') { c.save(); c.translate(d.x - 40, d.y - 66); aviao(c, t, { pousado: 1 }); c.restore(); } else if (d.t === 'paula') { c.save(); c.translate(d.x, d.y + 2); casaPaula(c, t); c.restore(); } else if (d.t === 'ipe') arvore(c, acaso(3), d.x, d.y + 4, 1.5 * d.s, 'copa', [F.tema === 'pantanal' ? '#f7b52f' : d.x % 5 ? '#f06fae' : '#f7c62f', '#5b3a2c']); else if (d.t === 'pia') { c.save(); c.translate(d.x, d.y); c.beginPath(); c.roundRect(-40, -34, 80, 34, 6); cheio(c, '#f7b3c8', '#8c3452', 2.4); c.beginPath(); c.roundRect(-48, -44, 96, 14, 6); cheio(c, '#fff', '#8c3452', 2.4); for (const [x, q] of [[-28, '#1b57b8'], [-6, '#ffcb2e'], [16, '#e5322d']]) { c.beginPath(); c.roundRect(x, -76, 17, 32, 5); cheio(c, q, '#3a2c3a', 2); c.fillStyle = '#fff'; c.fillRect(x + 3, -64, 11, 9); c.fillStyle = '#3a2c3a'; c.fillRect(x + 5, -83, 7, 8); } c.restore(); }
    else if (d.t === 'banco') { c.fillStyle = '#7d4a1c'; for (const x of [-34, 26]) c.fillRect(d.x + x, d.y - 26, 7, 28); for (const y of [-54, -42, -28]) { c.beginPath(); c.roundRect(d.x - 46, d.y + y, 92, 8, 3); cheio(c, '#e5643b', '#7d2c12', 1.6); } } }
  for (const a of L.agua) if (ve(a.x, a.w)) { c.fillStyle = P.agua; c.globalAlpha = .55; c.fillRect(a.x, a.y, a.w, 1200); c.globalAlpha = 1; }
  // totens
  L.cp.forEach((q, i) => { if (!ve(q.x - 40, 80)) return; const on = i <= w.cp; c.save(); c.translate(q.x, q.y); c.beginPath(); c.roundRect(-9, -78, 18, 80, 5); cheio(c, on ? '#2a7de1' : '#8d7b6c', '#10204a', 2.4); c.fillStyle = on ? '#e5322d' : '#6b5c50'; c.fillRect(-8, -52, 16, 9); c.fillStyle = on ? '#fff' : '#a8978a'; c.fillRect(-8, -34, 16, 6); elipse(c, 0, -84, 14, 13, on ? '#ffcb2e' : '#a8978a', '#10204a'); elipse(c, 0, -80, 5, 4, '#10204a'); for (const [a, b] of [[-7, -86], [-2.5, -90], [2.5, -90], [7, -86]]) elipse(c, a, b, 2, 2.6, '#10204a'); c.restore(); });
  const dentro = s => L.galpao.some(g => s.x >= g.x - 20 && s.x < g.x + g.w);
  for (const s of L.sol) if (!s.cx && !s.pt && !s.cs && ve(s.x, s.w)) { if (F.tema === 'petshop') azulejo(c, s, cam.y + V.h + 20, cam, V); else if (F.tema === 'castelo') pisoCastelo(c, s, cam.y + V.h + 20); else if (dentro(s)) concreto(c, s, cam.y + V.h + 20); else solo(c, s, P, cam.y + V.h + 20); }
  for (const s of L.sol) if (F.tema !== 'petshop' && F.tema !== 'castelo' && !dentro(s) && !s.cx && !s.pt && !s.cs && ve(s.x, s.w)) tufos(c, s, P, t, xa, xb);
  for (const q of L.esteira) if (ve(q.x, q.w)) esteira(c, q, t);
  for (const q of L.prensa) if (ve(q.x - 10, q.w + 20)) prensa(c, q, t, F.tema === 'castelo');
  for (const q of L.sabao) if (ve(q.x, q.w) && F.tema === 'franca') { c.beginPath(); c.ellipse(q.x + q.w / 2, q.y + 5, q.w / 2, 8, 0, 0, TAU); cheio(c, '#2c2836', '#14121b'); for (const [a, k, h] of [['#8a5fd0', .3, 26], ['#3fa8a0', .52, 34], ['#e0a040', .74, 20]]) { c.globalAlpha = .55; elipse(c, q.x + q.w * k, q.y + 3.5, h, 2.6, a); } c.globalAlpha = 1; } // óleo
    else if (ve(q.x, q.w)) { c.beginPath(); c.ellipse(q.x + q.w / 2, q.y + 5, q.w / 2, 7, 0, 0, TAU); cheio(c, '#bfeaff', '#7cc4e2'); bolhas(c, q.x, q.y + 5, q.w, t, Math.round(q.w / 40), 7); }
  for (const v of L.vento) if (ve(v.x, v.w)) { const on = (t / v.per + v.ph) % 1 < .5, X = v.x + v.w, Y = v.y1 - 96; c.fillStyle = '#8b93a8'; c.fillRect(X + 30, Y + 20, 14, 78); forma(c, [X, Y - 26, X + 44, Y - 36, X + 84, Y - 22, X + 92, Y, X + 84, Y + 22, X + 44, Y + 36, X, Y + 26], on ? '#ff6f91' : '#d59bad', '#6d1732', 3); elipse(c, X + 2, Y, 9, 27, '#3a2c3a', '#6d1732'); if (on) { c.strokeStyle = '#ffffffcc'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 9; i++) { const k = (t * 1.4 + i / 9) % 1, x = X - k * v.w, y = v.y0 + 30 + (i * 83 % (v.y1 - v.y0 - 50)); c.moveTo(x, y); c.quadraticCurveTo(x - 24, y - 8, x - 50, y); } c.stroke(); } }
  for (const s of L.sol) if (s.cx && !w.quebra[s.cx] && ve(s.x, s.w)) for (let y = 0; y < s.h; y += T) { c.beginPath(); c.roundRect(s.x + 1, s.y + y + 1, T - 2, T - 2, 4); cheio(c, '#c78343', '#4a230c', 2.6); c.beginPath(); c.moveTo(s.x + 8, s.y + y + 8); c.lineTo(s.x + T - 8, s.y + y + T - 8); c.moveTo(s.x + T - 8, s.y + y + 8); c.lineTo(s.x + 8, s.y + y + T - 8); cheio(c, 0, '#8a4f1f', 6); c.strokeStyle = '#e5b071'; c.lineWidth = 2; c.strokeRect(s.x + 6, s.y + y + 6, T - 12, T - 12); }
  for (const s of L.sol) if (s.cs && ve(s.x, s.w)) { // caixa-surpresa de biscoito
    const u = w.usou[s.cs], d = u ? t - u : 9, y = s.y - (d < .2 ? sen(d / .2 * Math.PI) * 14 : 0); c.beginPath(); c.roundRect(s.x + 1, y + 1, T - 2, T - 2, 9); cheio(c, u ? '#b79a78' : '#ffb52e', '#5b2c0a', 3); c.beginPath(); c.roundRect(s.x + 6, y + 6, T - 12, 7, 3); cheio(c, u ? '#cdb596' : '#ffe08a'); c.save(); c.translate(s.x + T / 2, y + T / 2 + 3); if (!u) { const k = 1 + sen(t * 5 + s.x) * .07; c.scale(k, k); } patinha(c, u ? '#8f7452' : '#a3260f'); c.restore(); for (const [a, b] of [[8, 40], [40, 40]]) elipse(c, s.x + a, y + b, 2, 2, '#5b2c0a');
    if (d < .7) for (let i = 0; i < 3; i++) { c.save(); c.translate(s.x + T / 2 + (i - 1) * 24 * Math.min(1, d * 3), s.y - 14 - sen(d / .7 * Math.PI) * 60); c.rotate(t * 9 + i); osso(c); c.restore(); } }
  for (const s of L.pl) if (ve(s.x, s.w)) { c.save(); c.translate(s.x, s.y); plataforma(c, s.t, s.w, t, {}); c.restore(); }
  for (const b of L.bruma) { for (let i = 0; i < 26; i++) { const k = (t * .16 + i / 26) % 1, y = b.y1 + (b.y0 - b.y1) * k; if (y < cam.y - 40 || y > cam.y + V.h + 40) continue; c.globalAlpha = .5 * Math.min(1, (1 - k) * 5); pelo(c, b.x + b.w * (.5 + .42 * sen(i * 2.4 + t)), y, 34, 13, 9, .3, '#fff'); } c.globalAlpha = 1; c.strokeStyle = '#ffffffcc'; c.lineWidth = 4; for (let y = b.y0 + 160; y < b.y1; y += 220) { const Y = y - (t * 60 % 40), X = b.x + b.w / 2; c.beginPath(); c.moveTo(X - 18, Y + 12); c.lineTo(X, Y - 6); c.lineTo(X + 18, Y + 12); c.stroke(); } }
  L.mov.forEach((m, i) => { const s = w.mov[i]; if (!s.on || !ve(s.x - 60, m.w + 120)) return; if (m.m === 'bal') { c.beginPath(); for (const x of [10, m.w - 10]) { c.moveTo(m.x0 - m.w / 2 + x, m.y0); c.lineTo(s.x + x, s.y + 6); } cheio(c, 0, m.t === 'lustre' ? '#c99a2e' : F.tema === 'franca' || F.tema === 'sicilia' ? '#4a5262' : '#6b8a3a', 5); c.beginPath(); c.roundRect(m.x0 - m.w / 2 - 14, m.y0 - 14, m.w + 28, 18, 9); cheio(c, '#6b4022', '#2f190a', 2.4); } c.save(); c.translate(s.x, s.y); if (m.m === 'cai' && s.c > m.esp) c.globalAlpha = .6; plataforma(c, m.t, m.w, t + i, s); c.restore(); });
  L.tonel.forEach(q => { if (!ve(q.x - 80, 160)) return; c.save(); c.translate(q.x + 14, q.y); const k = 1 - (t / q.per % 1); c.scale(1 + k * .06, 1); forma(c, [-34, 0, -30, -70, 0, -72, 40, -70, 40, 0], '#5b4a7a', '#241a38', 3); elipse(c, -22, -34, 20, 25, '#1b1228', '#241a38'); for (const l of [-14, 22]) forma(c, [l - 11, -68, l - 6, -90, l, -96, l + 8, -88, l + 11, -68], '#5b4a7a', '#241a38', 2); elipse(c, 14, -42, 7, 7, '#ffcb2e'); elipse(c, 14, -42, 2, 6, '#111'); c.restore(); });
  L.it.forEach((q, i) => {
    if (!ve(q.x - 40, 80) || q.y < cam.y - 90 || q.y > cam.y + V.h + 90) return; const pg = w.pego[i];
    if (q.k === 'mola') { const u = w.mola[i] ? t - w.mola[i] : 9, k = u < .5 ? 1 + sen(u * 30) * .35 * (1 - u * 2) : 1; c.save(); c.translate(q.x, q.y); c.scale(2 - k, k); if (F.tema === 'franca') { c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-15, -2 - i * 6); c.lineTo(15, -5 - i * 6); } cheio(c, 0, '#b9c1ce', 4); c.beginPath(); c.roundRect(-33, -44, 66, 19, 9); cheio(c, '#2b2d36', '#101218', 2.4); c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(-27 + i * 6.8, -42); c.lineTo(-27 + i * 6.8, -27); } cheio(c, 0, '#565b6d', 2.4); elipse(c, 0, -44, 26, 4, '#4b4f5c', '#101218'); elipse(c, 0, -44, 13, 2, '#ffcb2e'); c.restore(); return; } forma(c, [-10, 0, -7, -14, -9, -24, 0, -20, 9, -24, 7, -14, 10, 0], '#fff0d2', '#6b3614', 2); forma(c, [-32, -20, -30, -46, 0, -47, 30, -46, 32, -20, 0, -13, -32, -20], '#e5322d', '#6d0f10', 2.4); elipse(c, -14, -30, 5, 4, '#fff'); elipse(c, 6, -36, 5.4, 4, '#fff'); elipse(c, 19, -26, 3.6, 3, '#fff'); c.restore(); return; }
    if (pg) return; c.save(); c.translate(q.x, q.y + sen(t * 3 + q.x) * 3);
    if (q.k === 'osso' && w.fixo.item === 'ima') { const dx = p.x - q.x, dy = p.y - 22 - q.y, d = Math.hypot(dx, dy); if (d < 190) { const f = Math.min(.45, (190 - d) / 190); c.translate(dx * f, dy * f); } }
    if (q.k === 'osso') { c.rotate(-.5 + sen(t * 2 + q.x) * .12); osso(c); } else if (q.k === 'racao') { c.scale(1.05, 1.05); racao(c, t); } else if (q.k === 'pet') { c.globalAlpha = .4; elipse(c, 0, 0, 25, 25, '#fff'); c.globalAlpha = 1; c.rotate(sen(t * 2.4 + q.x) * .15); petisco(c, q.tipo); } else if (q.k === 'pena') { c.globalAlpha = .3; elipse(c, 0, 0, 27 + sen(t * 4) * 2, 27 + sen(t * 4) * 2, '#bfe6ff'); c.globalAlpha = 1; c.rotate(.3); pena(c, '#2a8bf2', '#fff', '#0d2a5e'); } else if (q.k === 'vida') { c.globalAlpha = .55; elipse(c, 0, -2, 30, 30, '#fff'); c.globalAlpha = 1; c.beginPath(); c.arc(0, -2, 30, 0, TAU); cheio(c, 0, '#ff6f91', 3); cabecinha(c, w.p.who, 0, -2, 62, 1); }
    else { c.save(); c.translate(0, 1.7 * T - 3 - sen(t * 3 + q.x) * 3); c.beginPath(); c.roundRect(-34, -20, 68, 22, 5); cheio(c, '#e5322d', '#6d0f10', 2.4); c.beginPath(); c.roundRect(-24, -38, 48, 20, 5); cheio(c, '#2a7de1', '#0d2a5e', 2.4); c.restore(); c.fillStyle = '#ffe48a'; c.globalAlpha = .5; for (let k = 0; k < 8; k++) { c.save(); c.rotate(k * TAU / 8 + t * .5); c.beginPath(); c.moveTo(-5, 0); c.lineTo(0, -62); c.lineTo(5, 0); c.fill(); c.restore(); } c.globalAlpha = 1; c.scale(1.5, 1.5); c.rotate(.2); if (F.tema === 'sicilia') chaveOuro(c, t); else pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); }
    c.restore();
  });
  L.npc.forEach((q, i) => { if (ve(q.x - 50, 100)) { c.save(); c.translate(q.x, q.y); c.scale(p.x < q.x ? -1.15 : 1.15, 1.15); tangara(c, i, t); c.restore(); } });
  L.en.forEach((E, i) => { const q = w.en[i]; if (!ve(q.x - 40, 80)) return; if (q.morto || (E.so && !q.veio)) { return; } c.save(); c.translate(q.x, q.y); bicho(c, E.k, t, q, E.x0); c.restore(); });
  for (const q of w.bar) { c.save(); c.translate(q.x, q.y - 21); c.rotate(q.o === 2 ? 0 : q.a); if (q.o === 2) { c.globalAlpha = .35; elipse(c, 0, 0, 32 + sen(t * 8) * 4, 32 + sen(t * 8) * 4, '#ffe48a'); c.globalAlpha = q.v < 1.5 && sen(t * 24) > 0 ? .4 : 1; } if (F.tema === 'franca') pneu(c, 21); else if (F.tema === 'sicilia') limao(c, 21); else barril(c, q.o); c.restore(); }
  for (const s of L.sol) if (s.pt && ve(s.x, s.w)) { // grades da arena
    const alvo = s.pt === 'g' ? !!w.gato.on : s.pt === 's' ? w.cap.st !== 'fim' : w.cap.st !== 'espera' && w.cap.st !== 'fim'; w.gr = w.gr || {}; const k = w.gr[s.pt] = (w.gr[s.pt] === undefined ? +alvo : w.gr[s.pt]) + (alvo - (w.gr[s.pt] === undefined ? +alvo : w.gr[s.pt])) * .15; if (k < .02) continue;
    const h = 5 * T * k, y = s.y + s.h - h; c.strokeStyle = '#1d1728'; c.lineWidth = 7; c.beginPath(); for (const x of [4, 20]) { c.moveTo(s.x + x, y); c.lineTo(s.x + x, s.y + s.h); } for (let yy = y + 26; yy < s.y + s.h; yy += 46) { c.moveTo(s.x - 6, yy); c.lineTo(s.x + 30, yy); } c.stroke(); for (const x of [4, 20]) forma(c, [s.x + x - 7, y + 2, s.x + x - 5, y - 8, s.x + x, y - 18, s.x + x + 5, y - 8, s.x + x + 7, y + 2], '#ffcb2e', '#1d1728', 2); }
  if (w.cap && L.cap.k === 'croissant' && w.cap.st !== 'fim' && ve(L.cap.a, L.cap.b - L.cap.a)) { // a gangue assiste de cima, na prateleira
    const C = L.cap, X = (C.a + C.b) / 2, Y = C.y - (C.dur ? 268 : 226); if (!C.dur) for (const l of [-1, 1]) { c.beginPath(); c.moveTo(X + l * 130, Y + 4); c.lineTo(X + l * 130, Y - 400); cheio(c, 0, '#8a6a4a', 4); } for (let i = 0; i < 4; i++) { c.save(); c.translate(X - 114 + i * 76, Y); c.scale(i > 1 ? -1.05 : 1.05, 1.05); gatoRua(c, t + i, { cor: i, torce: w.cap.st === 'plano' || w.cap.st === 'fala' }); c.restore(); } c.beginPath(); c.roundRect(X - 158, Y - 2, 316, 13, 4); cheio(c, '#c98a4b', '#5b2c0a', 2.6);
  }
  if (w.cap) { const g = w.cap, C = L.cap; if (ve(g.x - 90, 180)) { c.save(); c.translate(g.x, g.y - g.pulo); c.globalAlpha = .22; elipse(c, 0, g.pulo + 1, 44, 5, '#000'); c.globalAlpha = 1; const f = g.st === 'fim' ? -1 : g.d; if (C.k === 'gemeos') { const f2 = g.st === 'volta' ? 1 : -1, X2 = C.a + C.b - 2 * g.x, og = { corre: g.st === 'corre' || g.st === 'volta', mira: g.st === 'mira' || g.st === 'joga', tonto: g.st === 'tonto', dor: g.st === 'dor' || g.st === 'fim' }; for (const [X, k] of [[0, 0], [X2, 1]]) { c.save(); c.translate(X, 0); c.globalAlpha = .22; elipse(c, 0, 1, 30, 5, '#000'); c.globalAlpha = 1; if (og.tonto) { c.globalAlpha = .3; elipse(c, 0, -46, 58, 64, '#ffe48a'); c.globalAlpha = 1; } c.scale((k ? -f2 : f2) * 1.12, 1.12); gemeo(c, t + k * .4, Object.assign({ cor: k }, og)); c.restore(); } c.restore(); }
    else { c.scale(f * (C.k === 'nico' ? 1.12 : 1.2), C.k === 'nico' ? 1.12 : 1.2); if (g.st === 'plano' || g.st === 'tonto') { c.globalAlpha = .3 + sen(t * 8) * .12; elipse(c, 0, -46, 74, 74, '#ffe48a'); c.globalAlpha = 1; } desenhaCap(c, C.k, t, { corre: g.st === 'corre', mira: g.st === 'mira', tonto: g.st === 'tonto' || g.st === 'dor' || g.st === 'fim', plano: g.st === 'plano', dor: g.st === 'dor' || g.st === 'fim', ar: g.st === 'salta' }); c.restore(); } } for (const q of w.pao) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); if (C.k === 'cannolo') limao(c, 15); else if (C.k === 'gemeos') novelo(c, 17, q.vx > 0 ? '#2a7de1' : '#e0395a'); else pneu(c, 17); c.restore(); } }
  if (w.gato && ve(w.gato.a * T, 26 * T)) { const g = w.gato, X0 = (g.a + 3) * T; c.fillStyle = '#3b2050'; c.fillRect(X0, g.y + 2, 20 * T, 16); c.fillStyle = '#ffcb2e'; c.fillRect(X0, g.y, 20 * T, 5); c.strokeStyle = '#ffcb2e'; c.lineWidth = 3; for (const x of [3.3, 22.7]) { c.beginPath(); c.moveTo((g.a + x) * T, g.y); c.lineTo((g.a + x) * T, g.y - 900); c.stroke(); } pelo(c, g.x, g.y - 4, 62, 13, 14, .12, '#e0395a', '#7c1030'); c.save(); c.translate(g.x, g.y - 8); maumiau(c, t, { dor: g.dor > 0 || w.venceu, braco: g.bra > 0 ? 1 - g.bra / .4 : 0 }); c.restore(); }
  // companheiro e herói
  const outro = p.who === 'simon' ? 'benidict' : 'simon', R = w.rastro[Math.min(21, 15)], R2 = w.rastro[19], cor = Math.hypot(R.x - R2.x, R.y - R2.y) > 2 && w.para < 2;
  const bicha = (k, x, y, f, o) => { c.save(); c.translate(x, y); if (o.on) { c.globalAlpha = .22; elipse(c, 0, 1, 26, 4, '#000'); c.globalAlpha = 1; } if (F.escuro) { c.shadowColor = '#bfe6ff'; c.shadowBlur = 0; } const z = k === 'simon' ? 1.04 : .92; c.scale(f * z, z); cao(c, k, o); c.restore(); };
  if (w.venceu) { const k = Math.abs(sen(w.venceu * 6)); bicha(outro, p.x - 46, p.y - (1 - k) * 26 * Math.min(1, w.venceu), 1, { t, feliz: 1, late: k > .7, on: 1 }); bicha(p.who, p.x, p.y - k * 30, 1, { t, feliz: 1, late: k < .3, on: 1 }); }
  else {
    bicha(outro, R.x + w.off, R.y, R.f, { t: t + 1, fase: p.anda - 1.2, corre: cor && R.on ? 1 : 0, ar: R.on ? 0 : Math.max(-1, Math.min(1, R.vy / 500)), on: R.on, feliz: p.al > 0, fala: w.fala === outro, late: p.lat > 0 && outro === 'benidict', senta: R.on && w.para > 90, rosna: p.rosna, voa: outro === 'benidict' && !R.on && R.vy < -40 && p.who === 'simon' && p.pl, pisca: (t + 1.3) % 3.4 < .12, plana: outro === 'simon' && !R.on && R.vy > 0 });
    if (!(p.inv > 0 && sen(t * 40) > .2)) bicha(p.who, p.x, p.y, p.f, { t, fase: p.anda, corre: p.on ? Math.min(1, Math.abs(p.vx) / 200) : 0, ar: p.on ? 0 : Math.max(-1, Math.min(1, p.vy / 500)), plana: p.pl, dash: p.dash > 0, voa: p.voa, rola: p.rola > 0 ? (.5 - p.rola) / .5 * TAU : 0, senta: p.on && (p.senta > 0 || w.para > 260), rosna: p.rosna, on: p.on, late: p.lat > 0 || (p.dash > 0 && p.who === 'benidict'), feliz: p.al > 0, fala: w.fala === p.who, pisca: t % 3.1 < .12 });
    if (p.rosna && p.lat <= 0) { c.font = '900 17px Grandstander, sans-serif'; c.lineWidth = 4; c.strokeStyle = '#10204a'; c.fillStyle = '#ffcb2e'; const X = p.x + p.f * 26 + sen(t * 50) * 1.5, Y = p.y - 66; c.textAlign = 'center'; c.strokeText('grrr', X, Y); c.fillText('grrr', X, Y); c.textAlign = 'left'; }
    if (p.who === 'benidict' && !p.on && p.voo < w.fixo.folego) { c.beginPath(); c.arc(p.x, p.y - 86, 10, 0, TAU); cheio(c, '#10204a99'); c.beginPath(); c.moveTo(p.x, p.y - 86); c.arc(p.x, p.y - 86, 8, -1.571, -1.571 + TAU * Math.max(0, p.voo) / w.fixo.folego); c.closePath(); cheio(c, p.voo > .35 ? '#8fdcf2' : '#ff6f59'); }
    if (p.senta > .3) { c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; c.globalAlpha = 1 - k; elipse(c, p.x + 20 + i * 5, p.y - 60 - k * 26, 3 + k * 3, 3 + k * 3, '#ffb3c8'); } c.globalAlpha = 1; }
    if (p.lat > 0) { c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.globalAlpha = p.lat * 2; c.beginPath(); c.arc(p.x, p.y - 30, (.4 - p.lat) * 520 + i * 18, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    if (p.dash > 0) { c.strokeStyle = '#ffffffb0'; c.lineWidth = 4; c.beginPath(); for (const y of [-46, -28, -10]) { c.moveTo(p.x - p.f * 34, p.y + y); c.lineTo(p.x - p.f * (74 - y), p.y + y); } c.stroke(); }
  }
  if (p.esc > 0 && !w.venceu && (p.esc > 1.5 || sen(t * 22) > 0)) { c.save(); c.globalAlpha = .28; elipse(c, p.x, p.y - 32, 47, 47, '#9fe6ff'); c.globalAlpha = .9; c.beginPath(); c.arc(p.x, p.y - 32, 47 + sen(t * 6) * 1.5, 0, TAU); cheio(c, 0, '#fff', 3); c.beginPath(); c.arc(p.x, p.y - 32, 38, 3.5, 4.4); cheio(c, 0, '#fff', 5); c.restore(); }
  if (w.ben.t) { const b = w.ben; c.save(); c.translate(b.x, b.y + sen(t * 3) * 5); c.rotate(b.t > 4.6 || b.t < .9 ? b.f * .12 : 0); c.scale(b.f, 1); menino(c, t, { pipa: 1, feliz: b.t > 1.2 && b.t < 2.4 }); c.restore();
    if (b.t > .7 && b.t < 1.2) { const k = (b.t - .7) / .5; cabecinha(c, p.who, b.x + (p.x - b.x) * k, b.y - 50 + (p.y - 30 - b.y + 50) * k - sen(k * Math.PI) * 60, 40, 1); } }
  for (const q of fx) { c.globalAlpha = Math.max(0, Math.min(1, q.v * 2)); c.save(); c.translate(q.x, q.y); c.rotate(q.a || 0); if (q.k === 'tab') { c.fillStyle = q.cor; c.fillRect(-9, -4, 18, 8); } else if (q.k === 'est') { c.fillStyle = q.cor; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 3 : 8; c.lineTo(cosn(a) * r, sen(a) * r); } c.fill(); } else pelo(c, 0, 0, q.r, q.r, 8, .2, q.cor); c.restore(); } c.globalAlpha = 1;
  const sul = F.tema === 'sicilia' || F.tema === 'franca'; if (sul) for (const j of L.jato) if (ve(j.x - 30, j.w + 60)) jatoSul(c, j, t, F.tema, cam, V);
  for (const j of L.jato) if (!sul && j.dano && ve(j.x, j.w)) { const X = j.x + j.w / 2, av = (t / j.per + j.ph) % 1 > .78; c.fillStyle = '#9aa7bd'; c.fillRect(X - 5, j.y0 - 700, 10, 690); forma(c, [X - 14, j.y0 - 22, X, j.y0 - 34, X + 14, j.y0 - 22, X + 44, j.y0 - 12, X + 44, j.y0, X, j.y0 + 8, X - 44, j.y0, X - 44, j.y0 - 12, X - 14, j.y0 - 22], av ? '#ff8a9e' : '#c9d3e4', '#47546b', 2.4); if (av) bolhas(c, X - 30, j.y0 + 12 + (t * 120 % 40), 60, t, 3, 4); }
  if (!sul) for (const j of L.jato) { const f = (t / j.per + j.ph) % 1, on = f < .42, av = f > .82; if (!on && !av) continue; const y0 = Math.max(j.y0, cam.y - 30), y1 = Math.min(j.y1, cam.y + V.h + 30); if (y1 < y0) continue; c.globalAlpha = on ? .72 : .2; c.fillStyle = '#e9fbff'; c.fillRect(j.x, y0, j.w, y1 - y0); c.fillStyle = '#58bfe0'; for (let i = 0; i < 4; i++) { const a = y0 + (t * 900 + i * 130) % 160; c.fillRect(j.x + 8 + i * j.w / 4, a, 6, Math.max(0, y1 - a)); } c.globalAlpha = 1; }
  for (const a of L.agua) if (ve(a.x, a.w)) { c.fillStyle = P.agua; c.globalAlpha = .6; c.beginPath(); c.moveTo(a.x, a.y + 14); for (let x = 0; x <= a.w; x += 16) c.lineTo(a.x + x, a.y + 12 + sen(x * .05 + t * 2.4) * 4); c.lineTo(a.x + a.w, a.y + 900); c.lineTo(a.x, a.y + 900); c.fill(); c.globalAlpha = .7; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); for (let x = 0; x <= a.w; x += 16) c[x ? 'lineTo' : 'moveTo'](a.x + x, a.y + 12 + sen(x * .05 + t * 2.4) * 4); c.stroke(); c.globalAlpha = 1; if (F.tema === 'petshop') bolhas(c, a.x, a.y + 16, a.w, t, Math.round(a.w / 26), 17); }
  c.restore();
  if (F.tema === 'bosque') { const r = acaso(4); for (let i = 0; i < 22; i++) { const x = ((r() * 1400 - cam.x * .8 + t * (20 + i)) % (V.w + 60) + V.w + 60) % (V.w + 60) - 30, y = (r() * V.h + t * (34 + i * 2)) % V.h; elipse(c, x, y, 6, 3.4, i % 2 ? '#ffd13b' : '#ff9ec9', 0, t + i); } }
  if (F.escuro) escuro(c, w, V, cam);
}
let veu; function escuro(c, w, V, cam) {
  if (!veu) veu = document.createElement('canvas'); const W = Math.ceil(V.w / 3), H = Math.ceil(V.h / 3); if (veu.width !== W || veu.height !== H) { veu.width = W; veu.height = H; } const v = veu.getContext('2d'); v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, W, H); v.fillStyle = 'rgba(4,10,30,.6)'; v.fillRect(0, 0, W, H); v.globalCompositeOperation = 'destination-out';
  const luz = (x, y, r) => { x = (x - cam.x) / 3; y = (y - cam.y) / 3; r /= 3; if (x < -r || x > W + r) return; const g = v.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); v.fillStyle = g; v.fillRect(x - r, y - r, r * 2, r * 2); }; luz(w.p.x, w.p.y - 30, 300);
  const vag = w.fixo.L.deco.filter(d => d.t === 'luz').map((d, i) => [d.x + sen(w.t * .9 + i) * 40, d.y + cosn(w.t * 1.2 + i * 2) * 26]); for (const [x, y] of vag) luz(x, y, 170); w.fixo.L.it.forEach((q, i) => { if (!w.pego[i] && q.k !== 'osso') luz(q.x, q.y, 110); }); if (w.cap) luz(w.cap.x, w.cap.y - 50, 260); w.fixo.L.cp.forEach((q, i) => { if (i <= w.cp) luz(q.x, q.y - 60, 170); });
  c.drawImage(veu, 0, 0, V.w, V.h); for (const [x, y] of vag) { const X = x - cam.x, Y = y - cam.y; if (X > -20 && X < V.w + 20) { c.globalAlpha = .35; elipse(c, X, Y, 11, 11, '#eaff8a'); c.globalAlpha = 1; elipse(c, X, Y, 4, 4, '#fbffd6'); } }
}
