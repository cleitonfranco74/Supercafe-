/* Telas, controles, câmera, placar e progresso salvo. */
{
const $ = i => document.getElementById(i), cv = $('tela'), c = cv.getContext('2d'), CH = 'tangaras-1';
let sv = { max: 0, penas: {}, ossos: {}, tempo: {}, facil: false, mudo: false, viu: false };
try { sv = Object.assign(sv, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) {}
const salva = () => { try { localStorage.setItem(CH, JSON.stringify(sv)); } catch (e) {} };
const toque = matchMedia('(hover:none),(pointer:coarse)').matches, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let V = { w: 960, h: 540, k: 1 }, esc = 1, cam = { x: 0, y: 0 }, w = null, modo = 'capa', sel = Math.min(sv.max, FASES.length - 1), tt = 0, fx = [], faixa = 0, cenaI = 0, cena = null, falou = {}, fila = [], falaT = 0;

function mede() {
  const W = innerWidth || 800, H = innerHeight || 600, a = W / H, d = Math.min(2, devicePixelRatio || 1);
  if (a >= 1) { V.h = 560; V.w = V.h * a; if (V.w > 1240) { V.w = 1240; V.h = V.w / a; } } else { V.w = 540; V.h = V.w / a; if (V.h > 1150) { V.h = 1150; V.w = V.h * a; } }
  V.k = Math.max(1, V.h / 720); cv.width = Math.round(W * d); cv.height = Math.round(H * d); esc = cv.width / V.w; const e = Math.min(2, esc); if (Math.abs(e - ESC) > .3) { ESC = e; camadas = {}; }
}
addEventListener('resize', () => { mede(); if (modo === 'mapa') medeMapa(); }); mede();

/* ---- controles ---- */
const K = { l: 0, r: 0, j: 0, a: 0, b: 0 }, novo = { j: 0, a: 0, c: 0, b: 0 };
const MAPA = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'j', arrowdown: 'b', s: 'b', w: 'j', ' ': 'j', x: 'a', j: 'a', c: 'c', k: 'c', shift: 'c' };
const aperta = (q, v) => { if (v && !K[q] && q in novo) novo[q] = 1; K[q] = v; };
addEventListener('keydown', e => {
  Som.liga(); const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (modo === 'jogo') { if (k === 'p' || k === 'escape') { e.preventDefault(); return pausa(); } if (MAPA[k]) { e.preventDefault(); if (!e.repeat) aperta(MAPA[k], 1); } }
  else if (k === 'escape') { if (!$('como').hidden) fechaAjuda(); else if (modo === 'pausa') retoma(); else if (modo === 'cena') acabaCena(); else if (modo === 'mapa') capa(); }
  else if (modo === 'mapa' && (k === 'arrowright' || k === 'arrowleft')) { const n = sel + (k === 'arrowright' ? 1 : -1); if (n >= 0 && n <= sv.max) { $('pontos').children[n].click(); $('ir').focus({ preventScroll: true }); } }
  else if (modo === 'pausa' && k === 'p') retoma();
});
addEventListener('keyup', e => { const q = MAPA[e.key.toLowerCase()]; if (q) K[q] = 0; });
const solta = () => { for (const q in K) K[q] = 0; for (const q in novo) novo[q] = 0; for (const b of document.querySelectorAll('.pad button')) b.classList.remove('on'); };
addEventListener('blur', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) { solta(); Som.dorme(); if (modo === 'jogo') pausa(); } else if (modo !== 'capa') Som.liga(); });
addEventListener('pointerdown', () => Som.liga()); addEventListener('contextmenu', e => e.preventDefault());
// deslizar o polegar entre os botões também funciona
const ALVO = { E: 'l', D: 'r', J: 'j', A: 'a', C: 'c', B: 'b' }, dedos = new Map();
const poe = (id, bt) => { const a = dedos.get(id); if (a === bt) return; if (a) { a.classList.remove('on'); dedos.delete(id); if (![...dedos.values()].includes(a)) K[ALVO[a.id]] = 0; } if (bt) { dedos.set(id, bt); bt.classList.add('on'); aperta(ALVO[bt.id], 1); } };
for (const pad of document.querySelectorAll('.pad')) {
  const acha = e => { const q = document.elementFromPoint(e.clientX, e.clientY); return q && q.closest('.pad button'); };
  pad.addEventListener('pointerdown', e => { const q = e.target.closest('button'); if (!q) return; e.preventDefault(); try { q.setPointerCapture(e.pointerId); } catch (_) {} poe(e.pointerId, q); });
  pad.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (!a) return; const q = acha(e); if (q && q !== a && q.parentNode === a.parentNode) poe(e.pointerId, q); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, e => poe(e.pointerId, null));
}

/* ---- telas ---- */
const TELAS = ['capa', 'mapa', 'janta', 'cena', 'como', 'pausa', 'fim'];
function mostra(m) { modo = m; for (const t of TELAS) $(t).hidden = t !== m; const j = m === 'jogo'; $('topo').hidden = !(j || m === 'pausa'); for (const p of ['pe', 'pd']) $(p).hidden = !j; solta(); }
function pintaCapa() {
  $('jogar').textContent = sv.viu ? 'Continuar a aventura' : 'Jogar';
  $('nivel').textContent = sv.facil ? 'Modo tranquilo' : 'Modo aventura'; $('onda').style.display = sv.mudo ? 'none' : ''; Som.muda(sv.mudo);
}
/* mapa: a trilha liga as fases e os dois caminham até a escolhida */
let mp = { s: sel, corre: 0, dir: 1, R: { x: 0, y: 0, w: 1, h: 1 } };
function medeMapa() { const k = V.h / innerHeight, a = $('mapa').firstElementChild.getBoundingClientRect().bottom * k, b = $('mapa').lastElementChild.getBoundingClientRect().top * k, m = 22; mp.R = { x: m, y: a + 8, w: V.w - 2 * m, h: Math.max(120, b - a - 26) }; FASES.forEach((_, i) => { const [x, y] = pontoMapa(mp.R, i), q = $('pontos').children[i]; if (q) { q.style.left = x / k + 'px'; q.style.top = y / k + 'px'; } }); }
function pintaMapa() {
  $('pontos').replaceChildren(...FASES.map((F, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.disabled = i > sv.max; b.setAttribute('aria-pressed', i === sel); b.setAttribute('aria-label', 'Fase ' + (i + 1) + ', ' + F.nome); b.onclick = () => { sel = i; [...$('pontos').children].forEach((q, k) => q.setAttribute('aria-pressed', k === i)); info(); }; return b; }));
  const info = () => { const F = FASES[sel], n = (sv.penas[sel] || []).filter(Boolean).length; $('mNome').textContent = sel + 1 + '. ' + F.nome; $('mTxt').textContent = CONVITE[sel] + (F.chefe ? '' : ' Penas azuis: ' + n + ' de 3.'); }; info(); medeMapa();
}
const CONVITE = ['Barris rolando morro abaixo! Quem deixou isso solto?', 'Sabão, espuma e um tosador muito suspeito.', 'Ipês floridos, folhas que caem e vespas mal-humoradas.', 'Pegue carona com a capivara e não demore no jacaré.', 'Para cima, sempre para cima. De preferência, sem se molhar.', 'Escuro, vaga-lumes e um grandalhão chamado Nico.', 'Do outro lado do mar, em seu castelo, o Don espera vocês. E ele não gosta de esperar.'];
function abreMapa(de) { w = null; mp.s = de === undefined ? sel : de; mostra('mapa'); pintaMapa(); Som.toca('capa'); $('ir').focus({ preventScroll: true }); }
/* jantar na casa da Tia Paula: cada mordida esvazia as tigelas */
let jt = null; const MORDIDAS = 8;
function abreJanta(pets, fim) { jt = { n: MORDIDAS, pets, fim, b: 0, f: 0 }; w = null; mostra('janta'); Som.toca('bosque'); $('jTxt').textContent = pets.length ? ['Tia Paula: ', 'Que bom que chegaram! Já coloquei na tigela ' + (pets.length === 1 ? 'o petisco' : 'os ' + pets.length + ' petiscos') + ' que vocês trouxeram. Podem comer!'].join('') : 'Tia Paula: Chegaram com fome, meus amores? A ração está fresquinha. Podem comer!'; $('nhac').textContent = 'Nhac!'; $('nhac').focus({ preventScroll: true }); }
$('nhac').onclick = () => { if (!jt) return; if (jt.n > 0) { jt.n--; jt.b = .28; Som.ef('nhac'); if (!jt.n) { Som.ef('vida'); $('jTxt').textContent = 'Tia Paula: Limparam tudo! Agora, barriga cheia e pé na estrada.'; $('nhac').textContent = 'Obrigado, Tia Paula!'; } } else { const f = jt.fim; jt = null; f(); } };
function capa() { w = null; mostra('capa'); pintaCapa(); Som.toca('capa'); }
function comeca(n, ponto) { sel = n; w = criaMundo(n, sv.facil, ponto); if (NOMES[sv.quem]) w.p.who = sv.quem; w.antes = (sv.penas[n] || []).slice(); fx = []; faixa = 3.2; falou = {}; fila = []; falaT = 0; if (ponto >= 0) w.fixo.L.falas.forEach((f, i) => { if (f.y === null ? w.p.x > f.x : w.p.y < f.y) falou[i] = 1; }); mostra('jogo'); camera(1); Som.toca(FASES[n].tema); botao(); }
function pausa() { if (modo === 'jogo') { mostra('pausa'); $('volta').focus(); } }
function retoma() { mostra('jogo'); }
let deOnde = 'capa'; function ajuda() { deOnde = modo; mostra('como'); $('fecha').focus(); } function fechaAjuda() { mostra(deOnde); }
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
let nAtual = 0;
function ganhou() {
  const n = w.fixo.n, tot = w.fixo.L.it.filter(i => i.k === 'osso').length + w.fixo.L.sol.filter(q => q.cs).length * 3, P = (sv.penas[n] || [0, 0, 0]).map((a, i) => a || w.penas[i] ? 1 : 0);
  sv.penas[n] = P; sv.ossos[n] = Math.max(sv.ossos[n] || 0, w.ossos); sv.tempo[n] = Math.min(sv.tempo[n] || 1e9, w.t); sv.max = Math.max(sv.max, Math.min(n + 1, FASES.length - 1)); salva();
  const pets = w.fixo.L.it.filter((q, i) => q.k === 'pet' && w.pego[i]).map(q => q.tipo), chefe = w.fixo.F.chefe; nAtual = n;
  $('fimT').textContent = FASES[n].nome; $('fimP').textContent = ['', 'Uma pena dourada recuperada! Faltam cinco.', 'Duas penas douradas e dois heróis bem cheirosos! Faltam quatro.', 'Três penas douradas! Metade do caminho.', 'Quatro penas douradas! Faltam duas.', 'Cinco penas douradas! Só falta uma.', 'As seis penas estão com vocês. Agora é hora de acertar as contas com o Mau-Miau.'][n + 1];
  $('nO').textContent = w.ossos + '/' + tot; $('nP').textContent = P.filter(Boolean).length + '/3'; $('nT').textContent = mmss(w.t); $('nC').textContent = w.pet + '/' + w.fixo.pets; $('prox').textContent = 'Seguir viagem';
  abreJanta(pets, chefe ? () => abreCena('final', capa) : () => { mostra('fim'); $('prox').focus(); });
}
const CENAS = {
  inicio: [['ladeira', '', 'Todo amanhecer, na Terra dos Tangarás, um povo de cachorros azuis dança em fila para acordar a mata.', 'danca'], ['castelo', '', 'Mas, em um castelo na Itália, vive um chefão: o Gato Mau-Miau, um angorá grandão que fala baixo e manda alto. Por ordem dele, as seis penas douradas da dança desapareceram.', 'gato'], ['castelo', 'Mau-Miau', 'Nico, largue essa pizza. Croissant, saia desse museu. Ninguém dança sem beijar a minha pata. Cuidem disso.', 'bando'], ['ladeira', 'Benidict', 'Um gato fez isso? Cadê ele? Eu resolvo agora!', 'duo', 'b'], ['ladeira', 'Simon', 'Você puxou a mim na coragem, filho. Falta puxar no juízo. Pegue o seu osso, porque eu tenho um plano.', 'duo', 's']],
  quem: [
    ['ladeira', 'Simon', 'O pai. É mais velho, marrento e estrategista: pensa antes de agir. Plana com as orelhas e, com o latido de mestre, faz os bichos dormirem.', 'um', 'simon'],
    ['ladeira', 'Benidict', 'O filho. É brigão e encrenqueiro, mas tem um coração enorme. Voa por alguns instantes girando a cauda e, com a cabeçada, quebra caixas e devolve barris.', 'um', 'benidict'],
    ['bosque', 'Os Tangarás', 'O povo de cachorros azuis que vive na mata. Acordam a floresta com sua dança e dão conselhos pelo caminho. Pare perto deles para ouvi-los.', 'danca'],
    ['pantanal', 'Benício', 'O melhor amigo dos dois. Chega voando em sua pipa quando a situação aperta: traz uma vida, um escudo e faz os bichos dormirem.', 'um', 'benicio'],
    ['ladeira', 'Tia Paula', 'A dona da melhor cozinha da região. Ao fim de cada fase, serve na tigela os petiscos que vocês juntaram pelo caminho.', 'um', 'paula'],
    ['castelo', 'Don Mau-Miau', 'O chefão. É um gato angorá enorme, de fala mansa, chapéu e rosa na lapela. Mandou roubar as penas douradas e espera vocês em seu castelo, na Itália.', 'um', 'maumiau'],
    ['franca', 'Monsieur Croissant', 'O capanga que se acha um gênio. É um Chartreux e vive no Museu do Louvre, na França. Quando ele parar para explicar um de seus planos, ataque!', 'um', 'croissant'],
    ['vinicola', 'Nico', 'O capanga casca-grossa. Este cane corso branco vive em uma vinícola na Itália e adora pizza. Pule por cima quando ele correr: ao bater na grade, ele fica tonto.', 'um', 'nico']
  ],
  final: [['castelo', 'Mau-Miau', 'Vocês me venceram com respeito. Vou contar um segredo de família: peguei as penas porque ninguém nunca me chamou para dançar.', 'gato', 'dor'], ['castelo', 'Croissant', 'Eu sabia o tempo todo! Quer dizer... sabia o quê, mesmo?', 'bando', 'c'], ['castelo', 'Nico', 'Eu danço na vinícola, Don. Desde filhote. Posso levar pizza para a festa?', 'bando', 'n'], ['castelo', 'Benidict', 'Era só isso? Eu estava pronto para brigar!', 'duo', 'b'], ['castelo', 'Simon', 'Às vezes, filho, a melhor estratégia é um convite. Venha conosco, Don. Mas a música, quem escolhe são eles.', 'duo', 's'], ['ladeira', '', 'Naquele amanhecer, a mata acordou com a maior dança que a Terra dos Tangarás já viu. E o Mau-Miau, pela primeira vez, ronronou no ritmo.', 'festa']]
};
let depois = null;
function abreCena(n, fim) { cena = CENAS[n]; cenaI = 0; depois = fim; w = null; mostra('cena'); pintaCena(); Som.toca(n === 'final' ? 'festa' : 'capa'); }
function pintaCena() { const q = cena[cenaI]; $('texto').replaceChildren(); if (q[1]) { const b = document.createElement('b'); b.textContent = q[1] + ': '; $('texto').append(b); } $('texto').append(q[2]); $('antes').disabled = !cenaI; $('conta').textContent = cenaI + 1 + ' de ' + cena.length; $('segue').textContent = cenaI === cena.length - 1 ? (depois === capa && cena === CENAS.final ? 'Fim' : (depois === capa ? 'Pronto' : 'Vamos!')) : 'Continuar'; $('segue').focus({ preventScroll: true }); }
function segueCena() { if (++cenaI >= cena.length) acabaCena(); else pintaCena(); } function acabaCena() { const f = depois; cena = null; sv.viu = true; salva(); f(); }
$('jogar').onclick = () => { if (sel === 0 && !sv.viu) abreCena('inicio', () => abreCena('quem', () => abreMapa(0))); else abreMapa(); };
$('hist').onclick = () => abreCena('inicio', capa); $('quem').onclick = () => abreCena('quem', capa); $('antes').onclick = e => { e.stopPropagation(); if (cenaI) { cenaI--; pintaCena(); } }; $('segue').onclick = e => { e.stopPropagation(); segueCena(); }; $('pula').onclick = e => { e.stopPropagation(); acabaCena(); }; $('cena').onclick = segueCena;
$('nivel').onclick = () => { sv.facil = !sv.facil; salva(); pintaCapa(); }; $('ajuda').onclick = $('ajuda2').onclick = ajuda; $('fecha').onclick = fechaAjuda;
$('volta').onclick = retoma; $('reco').onclick = () => comeca(w.fixo.n); $('sai').onclick = $('sai2').onclick = () => abreMapa(); $('prox').onclick = () => { sel = nAtual + 1; abreMapa(nAtual); }; $('ir').onclick = () => comeca(sel); $('mVolta').onclick = capa; $('bp').onclick = pausa;
$('som').onclick = () => { sv.mudo = !sv.mudo; salva(); Som.muda(sv.mudo); $('onda').style.display = sv.mudo ? 'none' : ''; $('som').blur(); };
function botao() { $('A').textContent = w.p.who === 'simon' ? 'Latido' : 'Cabeçada'; }

/* ---- câmera e partículas ---- */
function camera(ja) {
  const p = w.p, F = w.fixo.F, larg = F.larg * T, chao = toque ? (V.h > V.w ? 250 : 120) : 96; let x = p.x - V.w * (F.vert || F.chefe ? .5 : .42) + p.f * 40, y = p.y - V.h * .62; if (F.chefe) y = -V.h + chao;
  x = larg <= V.w ? (larg - V.w) / 2 : Math.max(0, Math.min(larg - V.w, x)); y = Math.min(y, chao - V.h + (F.vert ? 0 : 0)); if (F.vert) y = Math.max(y, -55 * T);
  const k = ja ? 1 : .11; cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * (ja ? 1 : p.y > cam.y + V.h * .8 ? .25 : .08); if (p.y < cam.y + 120) cam.y += (p.y - 120 - cam.y) * .2;
}
const solta1 = (k, n, x, y, cor, f) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = f * (.4 + Math.random()); fx.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .5, v: .4 + Math.random() * .5, a, r: 4 + Math.random() * 7, cor: Array.isArray(cor) ? cor[i % cor.length] : cor }); } if (fx.length > 160) fx.splice(0, fx.length - 160); };
const PLANOS = ['Primeiro eu venço, depois eu luto. Não, espera...', 'Segundo os meus cálculos, dois mais dois é peixe!', 'Agora vocês estão cercados por mim, de um lado só!', 'O truque é que nem eu sei qual é o truque!']; let iPlano = 0;
const AJUDA = ['Cheguei! Tomem uma vida e um escudo. Agora, vamos juntos!', 'Aguentem firme! Com este escudo, ninguém encosta em vocês.', 'Eu vi tudo lá de cima! Respirem fundo e tentem de novo.', 'Simon, Benidict, estou aqui! Os bichos vão tirar uma soneca.'];
const diz = ls => { fila = ls.slice(); falaT = 1.6 + fila[0][1].length * .042; };
function evento(e) {
  const p = w.p; if (e === 'fim') Som.para(); Som.ef(e); if (e === 'capanga') { diz(w.fixo.L.cap.ls); Som.toca('duelo'); }
  if (e === 'plano') diz([['c', PLANOS[iPlano++ % PLANOS.length]]]);
  if (e === 'capfim') { Som.toca(w.fixo.F.tema); Som.ef('fim'); diz(w.fixo.L.cap.k === 'nico' ? [['n', 'Está bem, está bem... Podem passar. Mas o Don não vai gostar.'], ['b', 'Boa briga, grandão!']] : [['c', 'Perdi de propósito! Era a parte dois do plano!'], ['s', 'Claro que era.']]); }
  const y = p.y - 22, est = ['#ffcb2e', '#fff', '#8fd3ff'];
  if (e === 'quebra') solta1('tab', 12, p.x + p.f * 34, y, ['#a9632c', '#c98142', '#6b3614'], 330); else if (e === 'poof') { solta1('nu', 8, p.x + p.f * 14, p.y, '#fff', 170); solta1('est', 4, p.x, p.y, est, 260); } else if (e === 'osso' || e === 'pet' || e === 'surpresa') solta1('est', 3, p.x, y, est, 130); else if (e === 'pena' || e === 'cp' || e === 'vida' || e === 'fim') solta1('est', 18, p.x, y, est, 300); else if (e === 'pousa' || e === 'pulo') solta1('nu', 3, p.x, p.y, '#ffffffcc', 60); else if (e === 'splash') { solta1('nu', 14, w.seg.x, w.seg.y - 20, '#bfeaff', 220); } else if (e === 'dash' || e === 'rola') solta1('nu', 5, p.x - p.f * 20, y, '#ffffffcc', 120); else if (e === 'troca') { solta1('est', 6, p.x, y, est, 180); botao(); sv.quem = p.who; } else if (e === 'soco') { solta1('est', 14, w.cap.x, w.cap.y - 50, est, 380); solta1('nu', 8, w.cap.x, w.cap.y - 40, '#fff', 240); } else if (e === 'miau') { solta1('nu', 14, w.gato.x, w.gato.y - 50, '#fff', 300); solta1('est', 10, w.gato.x, w.gato.y - 50, est, 380); }
}

/* ---- placar ---- */
function placar() {
  const p = w.p, L = w.fixo.L; c.save(); c.textBaseline = 'alphabetic';
  c.beginPath(); c.arc(44, 46, 32, 0, 7); cheio(c, p.who === 'simon' ? '#27a19a' : '#e5322d', '#10204a', 4); c.save(); c.beginPath(); c.arc(44, 46, 30, 0, 7); c.clip(); c.translate(30, 98); c.scale(1.12, 1.12); cao(c, p.who, { t: w.t }); c.restore();
  for (let i = 0; i < w.fixo.maxHp; i++) cabecinha(c, p.who, 102 + i * 35, 30, 44, i < p.hp);
  const txt = (s, x, y, t) => { c.font = `900 ${t}px Grandstander, sans-serif`; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#10204a'; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
  c.textAlign = 'left'; if (w.gato) { const W = Math.min(300, V.w * .4), x = V.w / 2 - W / 2, y = V.w < 800 ? 96 : 26; c.beginPath(); c.roundRect(x, y, W, 20, 10); cheio(c, '#10204a', '#10204a', 5); c.beginPath(); c.roundRect(x, y, Math.max(1, W * w.gato.hp / 4), 20, 10); cheio(c, '#ffcb2e'); c.textAlign = 'center'; txt('Don Mau-Miau', V.w / 2, y - 7 + 48, 19); }
  else if (w.cap && w.cap.st !== 'espera' && w.cap.st !== 'fim') { txt(w.fixo.L.cap.k === 'nico' ? 'Nico' : 'Croissant', 90, 76, 19); for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(200 + i * 34, 61, 28, 15, 7); cheio(c, i < w.cap.hp ? '#ffcb2e' : '#10204a66', '#10204a', 3); } }
  else { c.save(); c.translate(100, 67); c.rotate(-.5); osso(c); c.restore(); txt(String(w.ossos), 118, 75, 21); for (let i = 0; i < 3; i++) { c.save(); c.translate(174 + i * 25, 66); c.scale(.62, .62); c.rotate(.25); const tem = w.penas[i] || w.antes[i]; c.globalAlpha = tem ? 1 : .45; pena(c, w.penas[i] ? '#2a8bf2' : tem ? '#8db9e8' : '#10204a', '#fff', '#10204a'); c.restore(); } c.save(); c.translate(262, 66); c.scale(.72, .72); petisco(c, 'biscoito'); c.restore(); txt(w.pet + '/' + w.fixo.pets, 280, 75, 21); }
  if (faixa > 0) { c.globalAlpha = Math.min(1, faixa); c.textAlign = 'center'; const F = w.fixo.F; let tam = 46; c.font = `900 ${tam}px Grandstander`; while (c.measureText(F.nome).width > V.w - 40 && tam > 20) { tam -= 2; c.font = `900 ${tam}px Grandstander`; } txt(F.nome, V.w / 2, V.h * .3, tam); let td = 22; c.font = `900 ${td}px Grandstander`; while (c.measureText(F.dica).width > V.w - 36 && td > 13) { td--; c.font = `900 ${td}px Grandstander`; } txt(F.dica, V.w / 2, V.h * .3 + 34, td); c.globalAlpha = 1; }
  // conversa: falas dos dois ou de quem está por perto
  let q = null; if (fila.length) { const [k, s] = fila[0], me = k === 's' ? 'simon' : 'benidict', at = p.who === me, r = w.rastro[15], g = w.gato || w.cap;
    if ('mcn'.includes(k)) q = [{ m: 'Don Mau-Miau', c: 'Monsieur Croissant', n: 'Nico' }[k], s, g.x, w.gato ? g.y + 190 : g.y - 128]; else q = [NOMES[me], s, at ? p.x : r.x, (at ? p.y : r.y) - 84]; }
  else for (const n of L.npc) if (Math.abs(n.x - p.x) < 150 && Math.abs(n.y - p.y) < 130) q = [n.nome, n.fala, n.x, n.y - 92];
  const bn = w.ben; if (bn.t > .5 && bn.t < 4.4) q = ['Benício', AJUDA[(bn.vezes - 1 + w.fixo.n) % AJUDA.length], bn.x + bn.f * 205, bn.y - 66];
  if (q && !w.venceu) balao(c, q[0], q[1], q[2] - cam.x, q[3] - cam.y, V); c.restore();
}

/* ---- capa e cenas ---- */
function palco(tema) { const P = TEMAS[tema], h = V.h * .2; cam0.x += calmo ? 0 : .4; cam0.y = -V.h + h; fundo(c, tema, V, cam0, tt); return P; }
const cam0 = { x: 0, y: 0 };
function chaoCena(P, y) { c.save(); solo(c, { x: -40, y, w: V.w + 80, h: 900 }, P, V.h + 20); tufos(c, { x: -40, y, w: V.w + 80 }, P, tt, -40, V.w + 40); c.restore(); }
const ator = (k, x, y, s, o) => { c.save(); c.translate(x, y); c.scale(s, Math.abs(s)); cao(c, k, Object.assign({ t: tt, pisca: (tt + (k === 'simon' ? 1 : 0)) % 3.3 < .12 }, o)); c.restore(); };
function desenhaCapa() {
  const P = palco('ladeira'), lado = innerWidth / innerHeight >= 1.3 || (innerWidth > innerHeight && innerHeight <= 620), sec = document.querySelector('#capa section').getBoundingClientRect(), k = V.h / innerHeight;
  const y = lado ? V.h * .84 : Math.max(V.h * .4, sec.top * k - 26), s = lado ? Math.min(V.h / 175, V.w * .54 / 190) : Math.min(V.w / 178, (y - 110) / 95), cx = lado ? V.w * .735 : V.w / 2;
  if (lado) casa(c, V.w * .95, y + 4, 2.1); else { casa(c, V.w * .06, y + 4, 1.7); casa(c, V.w * .96, y + 4, 1.9); }
  for (let i = 0; i < 3; i++) { const a = lado ? cx - V.w * .19 + i * V.w * .17 : V.w * (.2 + i * .3); c.save(); c.translate(a, y); c.scale(i > 1 ? -1.3 : 1.3, 1.3); tangara(c, i, tt, calmo ? 0 : tt * 3 - i * .8 + 9); c.restore(); }
  chaoCena(P, y); ator('simon', cx - 50 * s, y + 20, s, {}); ator('benidict', cx + 44 * s, y + 26, -s * .88, { late: Math.sin(tt * 1.3) > .82 });
}
function desenhaCena() {
  const q = cena[cenaI], P = palco(q[0]), k = V.h / innerHeight, y = $('cena').firstElementChild.getBoundingClientRect().top * k - 46, cx = V.w / 2, s = Math.min(V.w / 230, y / 120); 
  if (q[3] === 'danca' || q[3] === 'festa') { casa(c, V.w * .1, y + 4, 1.8); casa(c, V.w * .9, y + 4, 1.8); if (q[3] === 'festa') { c.save(); c.translate(cx, y + 2); const z = Math.min(1.9, y / 190); c.scale(z, z); c.translate(0, -Math.abs(Math.sin(tt * 4)) * 8); maumiau(c, tt, { dor: 0, braco: .5 + Math.sin(tt * 8) * .3 }); c.restore(); } }
  chaoCena(P, y);
  if (q[3] === 'um') { const k = q[4], z = Math.min(k === 'maumiau' || k === 'paula' ? y / 165 : k === 'benicio' ? y / 250 : y / 125, V.w / (k === 'maumiau' ? 210 : k === 'nico' ? 235 : k === 'croissant' ? 270 : 170), 4.2); c.save(); c.globalAlpha = .28; for (let i = 0; i < 12; i++) { c.save(); c.translate(cx, y * .62); c.rotate(i * Math.PI / 6 + tt * .12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-V.h * .13, -V.h); c.lineTo(V.h * .13, -V.h); c.closePath(); cheio(c, '#fff'); c.restore(); } c.restore(); chaoCena(P, y);
    c.save(); c.translate(cx - (k === 'nico' ? 14 * z : k === 'croissant' ? 48 * z : 0), y + 10); if (k === 'simon' || k === 'benidict') { c.restore(); ator(k, cx, y + 12, z * .98, { late: Math.sin(tt * 1.6) > .75 }); } else { c.scale(z, z); if (k === 'maumiau') maumiau(c, tt, { dor: 0, braco: 0 }); else if (k === 'benicio') { c.translate(0, -6 + Math.sin(tt * 2) * 4); menino(c, tt, { pipa: 1, feliz: Math.sin(tt * 1.3) > .6 }); } else if (k === 'paula') tiaPaula(c, tt, {}); else if (k === 'nico') { for (const X of [-190, -118, 128, 200]) videira(c, X, 0, 1.05); barrica(c, -82, 2, .7); nico(c, tt, {}); pizza(c, 84, -28 + Math.sin(tt * 2.4) * 4, .85); } else { louvre(c, 98, 0, .95, tt); croissant(c, tt, { plano: Math.sin(tt) > .2 }); } c.restore(); } }
  else if (q[3] === 'bando') { const z = Math.min(1.9, y / 210, V.w / 330); for (const [f, x, e] of [[() => maumiau(c, tt, { dor: 0, braco: 0 }), 0, 1.15], [() => nico(c, tt, {}), -104, 1], [() => croissant(c, tt, { plano: q[4] === 'c' }), 104, -1.1]]) { c.save(); c.translate(cx + x * z, y + 6); c.scale(e * z, Math.abs(e) * z); f(); c.restore(); } }
  else if (q[3] === 'danca') for (let i = 0; i < 6; i++) { c.save(); c.translate(V.w * (.12 + i * .15), y + 6); const z = Math.min(2, V.w / 380); c.scale(z, z); tangara(c, i, tt, tt * 4 - i * .7 + 20); c.restore(); }
  else if (q[3] === 'gato') { c.save(); c.translate(cx, y + 6); const z = Math.min(3, y / 170, V.w / 190); c.scale(z, z); maumiau(c, tt, { dor: 0, braco: 0 }); c.restore(); for (let i = 0; i < 6 && !q[4]; i++) { c.save(); c.translate(cx + Math.cos(tt * .7 + i * 1.047) * V.w * .38, y * .5 + Math.sin(tt * .7 + i * 1.047) * y * .3); c.scale(1.5, 1.5); c.rotate(.3); pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); c.restore(); } }
  else if (q[3] === 'duo') { ator('simon', cx - 48 * s, y + 10, s, { late: q[4] === 's' && Math.sin(tt * 9) > .1 }); ator('benidict', cx + 46 * s, y + 14, -s * .88, { late: q[4] === 'b' && Math.sin(tt * 11) > 0 }); }
  else { for (let i = 0; i < 4; i++) { c.save(); c.translate(V.w * [.03, .17, .83, .97][i], y + 4); c.scale(1.35, 1.35); tangara(c, i, tt, tt * 4 - i * .7 + 20); c.restore(); } const z = Math.min(1.9, V.w / 380); ator('simon', cx - 62 * z, y + 20 - Math.abs(Math.sin(tt * 4 + 1)) * 26, z, { late: 1 }); ator('benidict', cx + 62 * z, y + 24 - Math.abs(Math.sin(tt * 4)) * 34, -z * .9, { late: 1 }); }
}

function desenhaMapaTela(d) { const v = sel - mp.s, a = Math.abs(v); mp.corre = a > .01; if (mp.corre) { mp.dir = (pontoMapa(mp.R, sel)[0] - pontoMapa(mp.R, mp.s)[0]) < 0 ? -1 : 1; mp.s += Math.sign(v) * Math.min(a, d * Math.max(.8, a * 1.1)); if (Math.floor(tt * 7) !== Math.floor((tt - d) * 7)) Som.ef('passo'); } else mp.s = sel; desenhaMapa(c, V, mp.R, { max: sv.max, s: mp.s, corre: mp.corre, dir: mp.dir, feitas: FASES.map((_, i) => i < 6 && !!sv.tempo[i]) }, tt); }
function desenhaJanta(d) {
  const P = palco('ladeira'), k = V.h / innerHeight, y = $('janta').firstElementChild.getBoundingClientRect().top * k - 40, cx = V.w / 2, s = Math.min(V.w / 270, y / 150, 3.2); if (jt.b > 0) jt.b -= d;
  c.save(); c.translate(cx - (V.w > V.h ? V.w * .24 : V.w * .2), y - 6); const h = Math.min(y / 230, V.w / 330); c.scale(h, h); casaPaula(c, tt); c.restore(); chaoCena(P, y);
  c.save(); c.translate(cx + (V.w > V.h ? 0 : V.w * .06), y + 2); const p = Math.min(y / 190, V.w / 230); c.scale(p, p); tiaPaula(c, tt, { feliz: !jt.n }); c.restore();
  const q = jt.n / MORDIDAS, come = jt.b > 0, z = s * .8; for (const [k2, l] of [['simon', -1], ['benidict', 1]]) { c.save(); c.translate(cx + l * 82 * z, y + 26); if (come) c.rotate(-l * -.0 + (l < 0 ? .13 : -.13)); if (!jt.n) c.translate(0, -Math.abs(Math.sin(tt * 5 + l)) * 12); c.scale(-l * z * (l < 0 ? 1 : .9), z * (l < 0 ? 1 : .9)); cao(c, k2, { t: tt, late: come || (jt.n > 0 && Math.sin(tt * 2 + l) > .9), pisca: !jt.n || tt % 3 < .1 }); c.restore(); }
  [['#27a19a', -1], ['#e5322d', 1]].forEach(([cor, l]) => { c.save(); c.translate(cx + l * 27 * z, y + 40); c.scale(z * .72, z * .72); tigela(c, q, cor, jt.pets.filter((_, i) => (i % 2 ? 1 : -1) === l)); c.restore(); });
  if (come) for (let i = 0; i < 6; i++) { const e = 1 - jt.b / .28; c.globalAlpha = 1 - e; elipse(c, cx + (i % 2 ? 1 : -1) * (27 + e * 20 + i * 3) * z, y + 10 - e * 40 - i * 6, 4, 3.4, '#a9632c'); } c.globalAlpha = 1;
}
/* ---- laço ---- */
let ult = 0, acum = 0;
function quadro(ts) {
  requestAnimationFrame(quadro); const d = Math.min(.1, (ts - ult) / 1000 || 0); ult = ts; tt += d;
  if (modo === 'jogo') { acum += d; let n = 0; while (acum >= DT && n++ < 6) { acum -= DT;
    passo(w, { l: K.l, r: K.r, segura: K.j, baixo: K.b, rola: novo.b, pulo: novo.j, acao: novo.a, troca: novo.c }); novo.j = novo.a = novo.c = novo.b = 0; w.ev.slice().forEach(evento); camera();
    if (faixa > 0) faixa -= DT; if (falaT > 0 && (falaT -= DT) <= 0) { fila.shift(); if (fila.length) falaT = 1.6 + fila[0][1].length * .042; }
    w.fixo.L.falas.forEach((f, i) => { if (!falou[i] && w.t > .8 && !fila.length && (f.y === null ? w.p.x > f.x && (f.x < 0 || w.p.x < f.x + 700) : w.p.y < f.y)) { falou[i] = 1; fila = f.ls.slice(); falaT = 1.6 + fila[0][1].length * .042; } });
    for (const q of fx) { q.v -= DT; q.x += q.vx * DT; q.y += q.vy * DT; if (q.k !== 'nu') q.vy += 700 * DT; q.a += DT * 5; } fx = fx.filter(q => q.v > 0);
    if (w.venceu > 2.4) { ganhou(); break; } } if (n >= 6) acum = 0; }
  c.setTransform(esc, 0, 0, esc, 0, 0); c.lineJoin = 'round';
  if (w) { desenha(c, w, V, cam, fx); placar(); } else if (cena) desenhaCena(); else if (jt) desenhaJanta(d); else if (modo === 'mapa') desenhaMapaTela(d); else desenhaCapa();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => w && !w.venceu ? { n: w.fixo.n, cp: w.cp } : {});
const inicia = d => { capa(); if (d && d.n >= 0 && FASES[d.n]) { comeca(d.n, d.cp); pausa(); } requestAnimationFrame(quadro); };
if (hot && hot.ready) hot.ready(inicia); else inicia((hot && hot.data) || {});
window.__jogo = { abreMapa, sv, temas: Som.temas, get w() { return w; }, comeca, abreCena, cenaN(i) { cenaI = i; pintaCena(); }, camera, cam };
}
