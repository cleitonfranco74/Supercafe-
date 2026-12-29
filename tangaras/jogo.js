/* Telas, controles, câmera, placar e progresso salvo. */
{
const $ = i => document.getElementById(i), cv = $('tela'), c = cv.getContext('2d'), CH = 'tangaras-1';
let sv = { max: 0, penas: {}, ossos: {}, tempo: {}, facil: false, mudo: false, viu: false };
try { sv = Object.assign(sv, JSON.parse(localStorage.getItem(CH) || '{}')); } catch (e) {}
if (sv.saldo === undefined) sv.saldo = Object.values(sv.ossos).reduce((a, b) => a + (b || 0), 0); sv.tem = sv.tem || {}; // ossinhos para gastar no ateliê
if (!sv.v) { sv.v = 2; for (const k of ['penas', 'ossos', 'tempo']) if (sv[k][6] !== undefined) { sv[k][7] = sv[k][6]; delete sv[k][6]; } if (sv.tempo[7]) sv.max = 7; } // a oficina entrou antes do castelo: o progresso antigo muda de lugar
if (sv.v < 3) { sv.v = 3; for (const k of ['penas', 'ossos', 'tempo']) if (sv[k][7] !== undefined) { sv[k][8] = sv[k][7]; delete sv[k][7]; } if (sv.tempo[8]) sv.max = 8; } // e o porto entrou antes do castelo
const salva = () => { try { localStorage.setItem(CH, JSON.stringify(sv)); } catch (e) {} };
const toque = matchMedia('(hover:none),(pointer:coarse)').matches, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let V = { w: 960, h: 540, k: 1 }, esc = 1, cam = { x: 0, y: 0 }, w = null, modo = 'capa', sel = Math.min(sv.max, FASES.length - 1), tt = 0, fx = [], faixa = 0, cenaI = 0, cena = null, falou = {}, fila = [], falaT = 0, dicaT = 0, dito = { k: '', u: '', t: 0 };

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
  else if (modo === 'abre' || modo === 'creditos') { if (k === 'escape') capa(); }
  else if (k === 'escape') { if (!$('como').hidden) fechaAjuda(); else if (modo === 'pausa') retoma(); else if (modo === 'cena') acabaCena(); else if (modo === 'mapa') capa(); else if (modo === 'loja') abreMapa(); }
  else if (modo === 'mapa' && (k === 'arrowright' || k === 'arrowleft')) { const n = sel + (k === 'arrowright' ? 1 : -1); if (n >= 0 && n <= sv.max) { $('pontos').children[n].click(); $('ir').focus({ preventScroll: true }); } }
  else if (modo === 'pausa' && k === 'p') retoma();
});
addEventListener('keyup', e => { const q = MAPA[e.key.toLowerCase()]; if (q) K[q] = 0; });
const solta = () => { for (const q in K) K[q] = 0; for (const q in novo) novo[q] = 0; for (const b of document.querySelectorAll('.pad button')) b.classList.remove('on'); };
addEventListener('blur', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) { solta(); Som.dorme(); if (modo === 'jogo') pausa(); } else if (modo !== 'capa') Som.liga(); });
addEventListener('pointerdown', () => { Som.liga(); if (!sv.mudo && !sv.semVoz) Voz.acorda(); }); addEventListener('contextmenu', e => e.preventDefault());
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
const TELAS = ['abre', 'capa', 'mapa', 'loja', 'janta', 'cena', 'como', 'pausa', 'fim', 'perdeu', 'creditos'];
function mostra(m) { modo = m; Voz.cala(); if (dito) dito.k = ''; for (const t of TELAS) $(t).hidden = t !== m; const j = m === 'jogo'; $('topo').hidden = !(j || m === 'pausa'); for (const p of ['pe', 'pd']) $(p).hidden = !j; solta(); }
function pintaCapa() {
  $('jogar').textContent = sv.viu ? 'Continuar a aventura' : 'Jogar';
  $('nivel').textContent = sv.facil ? 'Modo tranquilo' : 'Modo aventura'; $('onda').style.display = sv.mudo ? 'none' : ''; Som.muda(sv.mudo);
}
/* mapa: a trilha liga as fases e os dois caminham até a escolhida */
let mp = { s: sel, corre: 0, dir: 1, R: { x: 0, y: 0, w: 1, h: 1 } };
function medeMapa() { const k = V.h / innerHeight, a = $('mapa').firstElementChild.getBoundingClientRect().bottom * k, b = $('mapa').lastElementChild.getBoundingClientRect().top * k, m = 22, e = V.h > V.w ? 34 : 8; mp.R = { x: m, y: a + e, w: V.w - 2 * m, h: Math.max(120, b - a - e - 18) }; FASES.forEach((_, i) => { const [x, y] = pontoMapa(mp.R, i), q = $('pontos').children[i]; if (q) { q.style.left = x / k + 'px'; q.style.top = y / k + 'px'; } }); }
function pintaMapa() {
  $('pontos').replaceChildren(...FASES.map((F, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.disabled = i > sv.max; b.setAttribute('aria-pressed', i === sel); b.setAttribute('aria-label', 'Fase ' + (i + 1) + ', ' + F.nome); b.onclick = () => { sel = i; [...$('pontos').children].forEach((q, k) => q.setAttribute('aria-pressed', k === i)); info(); }; return b; }));
  const info = () => { const F = FASES[sel], n = (sv.penas[sel] || []).filter(Boolean).length; $('mNome').textContent = sel + 1 + '. ' + F.nome; $('mTxt').textContent = CONVITE[sel] + (F.chefe ? '' : ' Penas azuis: ' + n + ' de 3.'); }; info(); medeMapa();
}
const CONVITE = ['Barris rolando morro abaixo! Quem deixou isso solto?', 'Sabão, espuma e uma gangue de gatos no petshop.', 'Ipês floridos, folhas que caem e vespas mal-humoradas.', 'Pegue carona com a capivara e não demore no jacaré.', 'Para cima, sempre para cima. De preferência, sem se molhar.', 'Escuro, vaga-lumes e um grandalhão chamado Nico.', 'França! A oficina abandonada é enorme: prensas, esteiras, guindastes e a gangue do Croissant.', 'Sul da Itália! Barcos, varais, limões e os cães da gangue dos Sicilianos.', 'Na Sicília, em seu castelo, o Don espera vocês. E ele não gosta de esperar.'];
function abreMapa(de) { w = null; ESTILO = sv.uso || ''; mp.s = de === undefined ? sel : de; mostra('mapa'); pintaMapa(); Som.toca('capa'); $('ir').focus({ preventScroll: true }); }
/* Ateliê da Gigi: ossinhos viram acessórios com poder. Um em uso por vez */
const ITENS = [['morango', 'Laço de Morango', 30, 'Laço de Morango: vocês ganham uma vida a mais em cada fase.'], ['ima', 'Medalha Ímã', 45, 'Medalha Ímã: os ossinhos vêm voando até vocês.'], ['vento', 'Capa de Vento', 60, 'Capa de Vento: o Simon plana mais longe, e o Benny voa por mais tempo.'], ['estrela', 'Medalha Estrela', 75, 'Medalha Estrela: cada totem dá um escudo por alguns segundos.']];
const GIGI = { oi: ['Oi! Eu sou a Gigi. Aqui, os ossinhos viram laços e capas com superpoderes!', 'Simon! Benny! Que saudade! Venham ver as novidades.'], fez: 'Ficou perfeito! Costurei com todo o carinho.', usa: 'Prontinho! Vocês estão lindos.', tira: 'Tudo bem! Guardo aqui para quando vocês quiserem.', falta: 'Ainda faltam ossinhos. Juntem mais alguns e voltem, que eu guardo para vocês!' };
let li = 0, lf = 0, lh = 0; const gDiz = t => { $('lTxt').textContent = 'Gigi: ' + t; Voz.fala('Gigi', t); lf = 1.2 + t.length * .06; };
function pintaLoja() {
  $('lSaldo').textContent = sv.saldo + (sv.saldo === 1 ? ' ossinho' : ' ossinhos'); const [k, , pr] = ITENS[li];
  $('lItens').replaceChildren(...ITENS.map(([id, nome, preco], i) => { const b = document.createElement('button'), e = document.createElement('small'); b.textContent = nome; e.textContent = sv.uso === id ? 'em uso' : sv.tem[id] ? 'guardado' : preco + ' ossinhos'; b.append(e); b.setAttribute('aria-pressed', i === li); b.onclick = () => { li = i; pintaLoja(); gDiz(ITENS[i][3]); $('lItens').children[i].focus({ preventScroll: true }); }; return b; }));
  $('lPega').textContent = sv.uso === k ? 'Tirar' : sv.tem[k] ? 'Usar' : 'Trocar por ' + pr + ' ossinhos'; ESTILO = k;
}
function abreLoja() { w = null; li = Math.max(0, ITENS.findIndex(q => q[0] === sv.uso)); mostra('loja'); pintaLoja(); gDiz(GIGI.oi[sv.gigi ? 1 : 0]); sv.gigi = 1; salva(); Som.toca('bosque'); $('lPega').focus({ preventScroll: true }); }
$('loja0').onclick = abreLoja; $('lVolta').onclick = () => abreMapa();
$('lPega').onclick = () => { const [k, , pr] = ITENS[li]; if (sv.uso === k) { sv.uso = ''; gDiz(GIGI.tira); Som.ef('troca'); } else if (sv.tem[k]) { sv.uso = k; gDiz(GIGI.usa); lh = 1.6; Som.ef('troca'); } else if (sv.saldo >= pr) { sv.saldo -= pr; sv.tem[k] = 1; sv.uso = k; gDiz(GIGI.fez); lh = 2.6; Som.ef('pena'); } else { gDiz(GIGI.falta); Som.ef('passo'); } salva(); pintaLoja(); };
function desenhaLoja(d) {
  const P = palco('bosque'), k = V.h / innerHeight, y = $('loja').firstElementChild.getBoundingClientRect().top * k - 40, topo = 64, dt = V.w > V.h, s = Math.min((y - topo) / 215, V.w / (dt ? 430 : 300), 2.4), cx = V.w / 2; if (lf > 0) lf -= d; if (lh > 0) lh -= d;
  c.save(); c.translate(cx - (dt ? 70 : 34) * s, y + 2); c.scale(s, s); atelie(c, tt); c.restore(); chaoCena(P, y);
  c.save(); c.translate(cx - (dt ? 70 : 34) * s, y + 6); c.scale(s * 1.02, s * 1.02); gigi(c, tt, { feliz: lh > 0, fala: lf > 0 }); c.restore();
  const z = s * (dt ? 1.12 : .86); ator('simon', cx + (dt ? 78 : 72) * s, y + 22, -z, { feliz: lh > 0, senta: lh <= 0 }); ator('benidict', cx + (dt ? 152 : 122) * s, y + 26 - (lh > 0 ? Math.abs(Math.sin(tt * 8)) * 16 * s : 0), -z * .9, { feliz: lh > 0 });
}
/* jantar na casa da Paula: cada mordida esvazia as tigelas */
let jt = null; const MORDIDAS = 8, TCHAU = ['Limparam tudo! Agora, barriga cheia e pé na estrada.', 'Que cheirinho bom de banho! Venham cá ganhar um abraço.', 'Tem uma flor de ipê no seu lacinho, Benny. Ficou lindo!', 'Capivara? Jacaré? Vocês vão me contar tudo na volta!', 'Estão encharcados! Vou buscar a toalha mais fofinha.', 'A última pena foi para a França? Então, vou fazer as malas. Eu levo vocês!', 'Croissant bom é o da padaria! Agora, vamos para a Itália.', 'Limonada fresquinha para todos! Depois, atravessamos o mar até a Sicília.', 'Meus heróis! Hoje tem carinho dobrado.'], falaPaula = () => Voz.fala('Paula', $('jTxt').textContent.replace('Paula: ', ''));
function abreJanta(pets, fim) { jt = { n: MORDIDAS, pets, fim, b: 0, f: 0 }; w = null; mostra('janta'); Som.toca('bosque'); $('jTxt').textContent = pets.length ? ['Paula: ', 'Que bom que chegaram! Já coloquei na tigela ' + (pets.length === 1 ? 'o petisco' : 'os ' + pets.length + ' petiscos') + ' que vocês trouxeram. Podem comer!'].join('') : 'Paula: Chegaram com fome, meus amores? A ração está fresquinha. Podem comer!'; falaPaula(); $('nhac').textContent = 'Nhac!'; $('nhac').focus({ preventScroll: true }); }
$('nhac').onclick = () => { if (!jt) return; if (jt.n > 0) { jt.n--; jt.b = .28; Som.ef('nhac'); if (!jt.n) { Som.ef('vida'); $('jTxt').textContent = 'Paula: ' + TCHAU[nAtual % TCHAU.length]; falaPaula(); $('nhac').textContent = 'Obrigado, mamãe!'; } } else { const f = jt.fim; jt = null; f(); } };
function capa() { w = null; ESTILO = sv.uso || ''; mostra('capa'); pintaCapa(); Som.toca('capa'); }
function comeca(n, ponto) { sel = n; cena = jt = null; w = criaMundo(n, sv.facil, ponto, sv.uso); ESTILO = sv.uso || ''; if (NOMES[sv.quem]) w.p.who = sv.quem; w.antes = (sv.penas[n] || []).slice(); fx = []; faixa = 3.2; dicaT = 0; falou = {}; fila = []; falaT = 0; if (ponto >= 0) w.fixo.L.falas.forEach((f, i) => { if (f.y === null ? w.p.x > f.x : w.p.y < f.y) falou[i] = 1; }); mostra('jogo'); camera(1); Som.toca(FASES[n].tema); botao(); }
function pausa() { if (modo === 'jogo') { mostra('pausa'); $('volta').focus(); } }
function retoma() { mostra('jogo'); }
let deOnde = 'capa'; function ajuda() { deOnde = modo; mostra('como'); $('fecha').focus(); } function fechaAjuda() { mostra(deOnde); }
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
let nAtual = 0;
function ganhou() {
  const n = w.fixo.n, tot = w.fixo.L.it.filter(i => i.k === 'osso').length + w.fixo.L.sol.filter(q => q.cs).length * 3, P = (sv.penas[n] || [0, 0, 0]).map((a, i) => a || w.penas[i] ? 1 : 0);
  sv.penas[n] = P; sv.ossos[n] = Math.max(sv.ossos[n] || 0, w.ossos); sv.saldo += w.ossos; sv.tempo[n] = Math.min(sv.tempo[n] || 1e9, w.t); sv.max = Math.max(sv.max, Math.min(n + 1, FASES.length - 1)); salva();
  const pets = w.fixo.L.it.filter((q, i) => q.k === 'pet' && w.pego[i]).map(q => q.tipo), chefe = w.fixo.F.chefe; nAtual = n;
  $('fimT').textContent = FASES[n].nome; $('fimP').textContent = ['', 'Uma pena dourada recuperada! Faltam seis.', 'Duas penas douradas e dois heróis bem cheirosos! Faltam cinco.', 'Três penas douradas! Faltam quatro.', 'Quatro penas douradas! Vocês já passaram da metade.', 'Cinco penas douradas! Faltam duas.', 'Seis penas douradas! Só falta uma, e ela está na França.', 'As sete penas estão com vocês. Agora é hora de acertar as contas com o Mau-Miau.', 'A chave do castelo é de vocês! Agora, só falta encontrar o Don.'][n + 1];
  $('nO').textContent = w.ossos + '/' + tot; $('nP').textContent = P.filter(Boolean).length + '/3'; $('nT').textContent = mmss(w.t); $('nC').textContent = w.pet + '/' + w.fixo.pets; $('prox').textContent = 'Seguir viagem';
  abreJanta(pets, chefe ? () => abreCena('final', abreCreditos) : () => { mostra('fim'); $('prox').focus(); });
}
const CENAS = {
  inicio: [['ladeira', '', 'Todo amanhecer, na Terra dos Tangarás, um povo de passarinhos azuis dança em fila para acordar a mata.', 'danca'], ['castelo', '', 'Mas, em um castelo na Sicília, vive um chefão: o Gato Mau-Miau, um angorá grandão que fala baixo e manda alto. Por ordem dele, as sete penas douradas da dança desapareceram.', 'gato'], ['castelo', 'Mau-Miau', 'Nico, largue essa pizza. Croissant, reúna os Gatos do Pavan. Ninguém dança sem beijar a minha pata. Cuidem disso.', 'bando'], ['ladeira', 'Benny', 'Um gato fez isso? Cadê ele? Eu resolvo agora!', 'duo', 'b'], ['ladeira', 'Simon', 'Você puxou a mim na coragem, filho. Falta puxar no juízo. Pegue o seu osso, porque eu tenho um plano.', 'duo', 's']],
  quem: [
    ['ladeira', 'Simon', 'O pai. É mais velho, marrento e estrategista: pensa antes de agir. Plana com as orelhas e, com o latido de mestre, faz os bichos dormirem.', 'um', 'simon'],
    ['ladeira', 'Benny', 'O filho. É brigão e encrenqueiro, mas tem um coração enorme. Voa por alguns instantes girando a cauda e, com a cabeçada, quebra caixas e devolve barris.', 'um', 'benidict'],
    ['bosque', 'Os Tangarás', 'O povo de passarinhos azuis de topete vermelho que vive na mata. Acordam a floresta com sua dança e dão conselhos pelo caminho. Pare perto deles para ouvi-los.', 'danca'],
    ['pantanal', 'Benício', 'O melhor amigo dos dois. Chega voando em sua pipa quando a situação aperta: traz uma vida, um escudo e faz os bichos dormirem.', 'um', 'benicio'],
    ['bosque', 'Gigi', 'A amiga que tem mãos de fada. No Ateliê da Gigi, que fica no mapa, ela troca os seus ossinhos por laços, medalhas e capas com superpoderes.', 'um', 'gigi'],
    ['ladeira', 'Paula', 'A dona de Simon e Benny, e quem mais ama essa dupla. Adora viajar: quando o desafio fica em outro país, é ela quem leva os dois. E, ao fim de cada fase, a tigela está sempre cheia.', 'um', 'paula'],
    ['castelo', 'Don Mau-Miau', 'O chefão. É um gato angorá enorme, de fala mansa, chapéu e rosa na lapela. Mandou roubar as penas douradas e espera vocês em seu castelo, na Sicília.', 'um', 'maumiau'],
    ['franca', 'Croissant', 'O chefe da rua. É um Chartreux e vive na França, em uma oficina abandonada. Comanda os Gatos do Pavan, gangue que herdou o nome do antigo dono da oficina. Quando ele parar para dar ordens, ataque!', 'um', 'croissant'],
    ['vinicola', 'Nico', 'O capanga casca-grossa. Este cane corso branco vive em uma vinícola na Itália e adora pizza. Pule por cima quando ele correr: ao bater na grade, ele fica tonto.', 'um', 'nico'],
    ['sicilia', 'Cannolo', 'O chefe dos Sicilianos, a gangue de cães do sul da Itália. É um cirneco do Etna, ágil e bigodudo, que guarda a chave do castelo. Ele pula alto, mas cansa no terceiro salto. É a hora de atacar!', 'um', 'cannolo'],
    ['castelo', 'Ravióli e Rigatoni', 'Os guarda-costas do Don. São siameses, gêmeos e muito elegantes, mas nunca combinam nada direito. Pule quando eles correrem: os dois acabam batendo a cabeça.', 'um', 'gemeos']
  ],
  viagem: [['ladeira', 'Paula', 'França? Eu adoro viajar! As malas já estão prontas, e o avião também. Subam, meus amores!', 'malas'], ['ladeira', 'Benny', 'Eu fico na janela! Pai, olhe: as casas parecem petiscos!', 'voo'], ['ladeira', 'Simon', 'Aperte o cinto, filho. E nada de morder o passaporte.', 'voo'], ['franca', 'Paula', 'Chegamos à França! A oficina do Croissant fica no fim da rua. Eu espero vocês aqui.', 'malas']],
  viagem2: [['franca', 'Paula', 'Próxima parada: Itália! Segurem as orelhas, que vamos decolar.', 'malas'], ['ladeira', 'Benny', 'Pai, será que lá tem pizza para cachorro?', 'voo'], ['ladeira', 'Simon', 'Primeiro, o castelo. Depois, a pizza.', 'voo'], ['sicilia', 'Paula', 'Chegamos ao sul da Itália! O castelo fica do outro lado do mar. Cuidem um do outro, que eu espero vocês aqui.', 'malas']],
  viagem3: [['sicilia', 'Paula', 'O castelo do Don fica na Sicília, logo depois do mar. Arrumei um barco para nós!', 'barco'], ['sicilia', 'Benny', 'Eu sou o capitão! E você, pai, é a âncora.', 'barco'], ['castelo', 'Simon', 'Chegamos. Cabeça fria e cauda firme, filho.', 'duo', 's']],
  final: [['castelo', 'Mau-Miau', 'Vocês me venceram com respeito. Vou contar um segredo de família: peguei as penas porque ninguém nunca me chamou para dançar.', 'gato', 'dor'], ['castelo', 'Croissant', 'A gangue também sabe dançar, Don. Nós ensaiamos escondidos, lá na oficina.', 'bando', 'c'], ['castelo', 'Nico', 'Eu danço na vinícola, Don. Desde filhote. Posso levar pizza para a festa?', 'bando', 'n'], ['castelo', 'Cannolo', 'Os Sicilianos levam os limões e a sanfona. Festa sem sanfona não é festa!', 'bando2'], ['castelo', 'Benny', 'Era só isso? Eu estava pronto para brigar!', 'duo', 'b'], ['castelo', 'Simon', 'Às vezes, filho, a melhor estratégia é um convite. Venha conosco, Don. Mas a música, quem escolhe são eles.', 'duo', 's'], ['ladeira', '', 'Naquele amanhecer, a mata acordou com a maior dança que a Terra dos Tangarás já viu. E o Mau-Miau, pela primeira vez, ronronou no ritmo.', 'festa']]
};
let depois = null, cenaT = 0;
/* créditos: sobem devagar; aparecem no fim da história e pelo botão da capa */
const CREDITOS = [['As Aventuras de', 30], ['Simon e Benny', 58, '#ffcb2e'], ['na Terra dos Tangarás', 26], 0, ['uma criação', 22], ['Benícios Produções', 50, '#ffcb2e'], 0,
  ['Os heróis', 24, '#8fdcf2'], ['Simon', 34], ['Benny', 34], 0, ['Os amigos', 24, '#8fdcf2'], ['Paula', 34], ['Benício', 34], ['Gigi', 34], ['O povo Tangará', 34], 0,
  ['Os encrenqueiros', 24, '#8fdcf2'], ['Don Mau-Miau', 34], ['Croissant e os Gatos do Pavan', 34], ['Nico', 34], ['Cannolo e os Sicilianos', 34], ['Ravióli e Rigatoni', 34], 0,
  ['Vozes', 24, '#8fdcf2'], ['Vozes sintéticas, criadas com Qwen3-TTS', 24], ['Latidos e miados', 24, '#8fdcf2'], ['Gravações livres (CC0) do Freesound', 24], 0,
  ['Nenhum gato foi molhado', 24], ['durante as gravações', 24], 0, ['Obrigado por jogar!', 44, '#ffcb2e'], 0, ['Benícios Produções', 40]];
let credY = 0; function abreCreditos() { w = null; cena = jt = null; credY = 0; mostra('creditos'); Som.toca('festa'); setTimeout(() => $('cFim').focus({ preventScroll: true }), 60); }
$('cred').onclick = abreCreditos; $('cFim').onclick = () => capa();
function desenhaCreditos(d) {
  const P = palco('floresta'), y = V.h * .84, z = Math.min(V.w / 420, V.h / 300, 1.7); c.save(); c.globalAlpha = .35; c.fillStyle = '#10204a'; c.fillRect(0, 0, V.w, V.h); c.restore(); credY += d * 58; let Y = V.h * .8 - credY;
  c.save(); c.beginPath(); c.rect(0, 0, V.w, y - 70 * z); c.clip(); for (const q of CREDITOS) { const a = q ? q[1] : 34; Y += a * 1.32; if (q && Y > -20 && Y < V.h + 60) letreiro(q[0], V.w / 2, Y, a, q[2]); } c.restore(); if (Y < V.h * .1) credY = 0;
  chaoCena(P, y); const e = (k, i) => { c.save(); c.translate(V.w / 2 + i * 62 * z, y + 8); c.scale(z * .92, z * .92); k(); c.restore(); }, m = V.w > V.h, L = Math.min(4.4, V.w / 124 / z - .8); if (m) { e(() => tiaPaula(c, tt, { feliz: 1 }), -L); e(() => { c.scale(1, 1); menino(c, tt, { feliz: 1 }); }, L); } for (const i of m ? [-3, 3] : [-2.6, 2.6]) e(() => { c.scale(i > 0 ? -1.2 : 1.2, 1.2); tangara(c, i > 0 ? 1 : 0, tt, tt * 4 + i); }, i);
  ator('simon', V.w / 2 - 52 * z, y + 16, z * 1.05, { corre: 1, fase: tt * 11, feliz: 1 }); ator('benidict', V.w / 2 + 48 * z, y + 18, z * .96, { corre: 1, fase: tt * 13, feliz: 1 });
}
/* fim de jogo: acabaram as vidas */
const RISO = ['Já vão embora? Mas a festa mal começou.', 'Fim de jogo, filhotes. Voltem quando crescerem.', 'Eu avisei: ninguém mexe com o Don.']; let iRiso = 0, perdT = 0;
function gameOver() { fila = []; falaT = 0; perdT = tt; mostra('perdeu'); Som.para(); Som.ef('fimjogo'); const r = RISO[iRiso++ % RISO.length]; $('pTxt').textContent = 'Don Mau-Miau: ' + r; $('pCont').textContent = w.cp >= 0 ? 'Continuar do último totem' : 'Tentar de novo'; for (const b of ['pCont', 'pReco', 'pMapa']) $(b).disabled = true; setTimeout(() => { if (modo === 'perdeu') Voz.fala('Don Mau-Miau', r); }, 1100); setTimeout(() => { for (const b of ['pCont', 'pReco', 'pMapa']) $(b).disabled = false; if (modo === 'perdeu') $('pCont').focus({ preventScroll: true }); }, 900); }
$('pCont').onclick = () => { mostra('jogo'); acum = 0; camera(1); Som.toca(w.fixo.F.tema); papoT = 0; papo('caiu'); }; $('pReco').onclick = () => comeca(w.fixo.n); $('pMapa').onclick = () => abreMapa();
function desenhaPerdeu() {
  const P = palco(w.fixo.F.tema === 'petshop' ? 'ladeira' : w.fixo.F.tema), k = V.h / innerHeight, y = $('perdeu').firstElementChild.getBoundingClientRect().top * k - 34, u = tt - perdT, z = Math.min(y / 235, V.w / 330, 1.9); c.fillStyle = '#10204acc'; c.fillRect(0, 0, V.w, V.h);
  c.save(); c.globalAlpha = .9; c.translate(V.w / 2, y * .66); c.scale(1, .9); elipse(c, 0, 0, 150 * z, 105 * z, '#ffffff14'); c.restore(); chaoCena(P, y); c.fillStyle = '#10204a66'; c.fillRect(0, y - 14, V.w, V.h);
  const em = V.w < 700, g = Math.min(1, Math.max(0, (u - .7) / .5)); c.save(); c.translate(V.w / 2 + (em ? 104 : 190) * z, y + 6 + (1 - g) * 220 * z); c.scale(-z * (em ? .74 : .95), z * (em ? .74 : .95)); maumiau(c, tt, { dor: 0, braco: .4 + sen(tt * 7) * .2 }); c.restore();
  ator('simon', V.w / 2 - (em ? 100 : 70) * z, y + 14, z * 1.02, { senta: 1, triste: 1, pisca: tt % 2.6 < .9 }); ator('benidict', V.w / 2 - (em ? 14 : -28) * z, y + 16, -z * .92, { senta: 1, triste: 1, pisca: tt % 2.2 < .7 });
  const T1 = Math.min(em ? 92 : 104, y * .3); let n = 0; const S = 'GAME OVER'; c.font = `900 ${T1}px Grandstander, sans-serif`; const f = Math.min(1, (V.w - 40) / c.measureText(S).width), a = T1 * f; c.font = `900 ${a}px Grandstander, sans-serif`; let x = V.w / 2 - c.measureText(S).width / 2; for (const l of S) { c.font = `900 ${a}px Grandstander, sans-serif`; const q = c.measureText(l).width, e = mola((u - n++ * .07) / .5); if (e > 0 && l !== ' ') letreiro(l, x + q / 2, y * (em ? .26 : .3) - (1 - e) * V.h * .4 + sen(tt * 3 + n) * 3, a, '#ff5a4d', 999); x += q; }
}
function abreCena(n, fim) { cena = CENAS[n]; cenaI = 0; depois = fim; w = null; mostra('cena'); pintaCena(); cenaT = tt; Som.toca(n === 'final' ? 'festa' : n.startsWith('viagem') ? 'viagem' : 'capa'); }
function pintaCena() { const q = cena[cenaI]; cenaT = tt; $('texto').replaceChildren(); if (q[1]) { const b = document.createElement('b'); b.textContent = q[1] + ': '; $('texto').append(b); } $('texto').append(q[2]); $('antes').disabled = !cenaI; Voz.fala(q[1] === 'Os Tangarás' ? '' : cena === CENAS.quem ? '' : q[1], cena === CENAS.quem ? q[1] + '. ' + q[2] : q[2]); $('conta').textContent = cenaI + 1 + ' de ' + cena.length; $('segue').textContent = cenaI === cena.length - 1 ? (cena === CENAS.final ? 'Créditos' : (depois === capa ? 'Pronto' : 'Vamos!')) : 'Continuar'; $('segue').focus({ preventScroll: true }); }
function segueCena() { if (++cenaI >= cena.length) acabaCena(); else pintaCena(); } function acabaCena() { const f = depois; cena = null; sv.viu = true; salva(); f(); }
$('jogar').onclick = () => { if (sel === 0 && !sv.viu) abreCena('inicio', () => abreCena('quem', () => abreMapa(0))); else abreMapa(); };
$('hist').onclick = () => abreCena('inicio', capa); $('quem').onclick = () => abreCena('quem', capa); $('antes').onclick = e => { e.stopPropagation(); if (cenaI) { cenaI--; pintaCena(); } }; $('segue').onclick = e => { e.stopPropagation(); segueCena(); }; $('pula').onclick = e => { e.stopPropagation(); acabaCena(); }; $('cena').onclick = segueCena;
$('nivel').onclick = () => { sv.facil = !sv.facil; salva(); pintaCapa(); }; $('ajuda').onclick = $('ajuda2').onclick = ajuda; $('fecha').onclick = fechaAjuda;
$('volta').onclick = retoma; $('reco').onclick = () => comeca(w.fixo.n); const pintaVoz = () => { $('vozes').textContent = sv.semVoz ? 'Vozes: desligadas' : 'Vozes: ligadas'; Voz.liga(!sv.semVoz); }; pintaVoz(); $('vozes').onclick = () => { sv.semVoz = !sv.semVoz; salva(); pintaVoz(); if (!sv.semVoz) Voz.acorda(); };
$('sai').onclick = $('sai2').onclick = () => abreMapa(); $('prox').onclick = () => { sel = nAtual + 1; abreMapa(nAtual); }; $('ir').onclick = () => { const v = { 6: 'viagem', 7: 'viagem2', 8: 'viagem3' }[sel], n = sel; if (v && !(sv.foi = sv.foi || {})[v]) { sv.foi[v] = 1; abreCena(v, () => comeca(n)); } else comeca(sel); }; $('mVolta').onclick = capa; $('bp').onclick = pausa;
$('som').onclick = () => { sv.mudo = !sv.mudo; salva(); Som.muda(sv.mudo); $('onda').style.display = sv.mudo ? 'none' : ''; $('som').blur(); };
function botao() { $('A').textContent = w.p.who === 'simon' ? 'Latido' : 'Cabeçada'; }

/* ---- câmera e partículas ---- */
function camera(ja) {
  const p = w.p, F = w.fixo.F, larg = F.larg * T, arena = w.gato && w.gato.on, chao = toque ? (V.h > V.w ? 250 : 120) : 96; let x = p.x - V.w * (F.vert || arena ? .5 : .42) + p.f * 40, y = p.y - V.h * .62; if (arena) y = -V.h + chao;
  x = larg <= V.w ? (larg - V.w) / 2 : Math.max(arena ? w.gato.a * T : 0, Math.min(larg - V.w, x)); y = Math.min(y, chao - V.h + (F.vert ? 0 : 0)); if (F.vert) y = Math.max(y, -(F.alt + 1) * T);
  const k = ja ? 1 : .11; cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * (ja ? 1 : p.y > cam.y + V.h * .8 ? .25 : .08); if (p.y < cam.y + 120) cam.y += (p.y - 120 - cam.y) * .2;
}
const solta1 = (k, n, x, y, cor, f) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = f * (.4 + Math.random()); fx.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .5, v: .4 + Math.random() * .5, a, r: 4 + Math.random() * 7, cor: Array.isArray(cor) ? cor[i % cor.length] : cor }); } if (fx.length > 160) fx.splice(0, fx.length - 160); };
const PLANOS = ['Gangue, cerquem os dois! Ei, cadê todo mundo?', 'Pela esquerda! Não, a outra esquerda!', 'Na minha oficina, tudo se resolve no aperto!', 'Quem trouxer um lacinho ganha uma sardinha inteira!']; let iPlano = 0;
const AJUDA = ['Cheguei! Tomem uma vida e um escudo. Agora, vamos juntos!', 'Aguentem firme! Com este escudo, ninguém encosta em vocês.', 'Eu vi tudo lá de cima! Respirem fundo e tentem de novo.', 'Simon, Benny, estou aqui! Os bichos vão tirar uma soneca.'];
const QUEM = { s: 'Simon', b: 'Benny', m: 'Don Mau-Miau', c: 'Croissant', n: 'Nico', k: 'Cannolo', r: 'Ravióli', g: 'Rigatoni' }, dura = f => Math.max(1.6 + f[1].length * .042, Voz.segundos(QUEM[f[0]], f[1]) + .45); // com voz, dá tempo de ouvir até o fim
const diz = ls => { fila = ls.slice(); falaT = dura(fila[0]); };
/* conversa de caminho: sorteada, sem repetir, e só quando ninguém está falando */
const PAPO = {
  pena: [[['b', 'Uma pena azul! Fui eu que vi primeiro!'], ['s', 'Viu, sim. Muito bem, filho.']], [['s', 'Pena azul. Bem onde eu calculei.'], ['b', 'Calculou nada, pai!']], [['b', 'Essa fica linda no meu lacinho!']]],
  racao: [[['b', 'Ração! Barriga cheia, cauda ligeira!']], [['s', 'Agora, sim. Um herói precisa se alimentar.']]],
  pet: [[['b', 'Esse petisco é meu!'], ['s', 'É nosso. Vai para a tigela da mamãe.']], [['s', 'Petisco guardado para o jantar.']], [['b', 'Só uma mordidinha, pai?'], ['s', 'No jantar, Benny.']]],
  surpresa: [[['b', 'Bati a cabeça e ganhei ossinhos. Que dia bom!']], [['s', 'Usar a cabeça sempre compensa.']]],
  dor: [[['b', 'Ai! Isso não vai ficar assim!']], [['s', 'Foi só um arranhão. Atenção, filho.']], [['b', 'Você está bem, pai?'], ['s', 'Já passei por coisa pior. Banho, por exemplo.']]],
  cp: [[['s', 'Bom ponto para recuperar o fôlego.']], [['b', 'Mais um totem! Estamos indo bem, pai!'], ['s', 'Estamos, filho.']]],
  poof: [[['b', 'Tchau! Volte sempre!']], [['s', 'Com licença. Obrigado.']]],
  quebra: [[['b', 'Cabeça dura também serve para isso!'], ['s', 'Puxou à família da sua mãe.']], [['b', 'Pronto, pai. Caminho livre!']]],
  mola: [[['b', 'Uhuuu! De novo, de novo!']]],
  rola: [[['b', 'Quem chegar por último é um gato!']]],
  caiu: [[['s', 'Quem cai se levanta e tenta outra vez.'], ['b', 'Agora, com mais força!']], [['b', 'Eu escorreguei de propósito.'], ['s', 'Claro. Vamos de novo.']]],
  parado: [[['b', 'Pai, vamos logo! Minha cauda está dormindo.']], [['s', 'Descansar também é estratégia.'], ['b', 'Então você é o maior estrategista que existe.']], [['b', 'Pai, sabia que eu gosto muito de você?'], ['s', 'Eu também gosto de você, filho.']]]
}, iPapo = {}; let papoT = 0;
function papo(k) { const L = PAPO[k]; if (!L || fila.length || papoT > 0 || w.venceu || (w.gato && w.gato.on) || (w.cap && !['espera', 'fim'].includes(w.cap.st)) || w.ben.t || w.fixo.L.npc.some(n => Math.abs(n.x - w.p.x) < 260)) return; if (iPapo[k] === undefined) iPapo[k] = Math.floor(Math.random() * L.length); diz(L[iPapo[k]++ % L.length]); papoT = 13; }
const DOR = { nico: ['Ai, a minha cabeça! Quem colocou esta parede aqui?', 'Você bate forte, baixinho. Quer trabalhar na vinícola?'], croissant: ['Ei! Cuidado com a jaqueta!', 'Gangue! Era para vocês me protegerem!'], oficina: ['De novo essa cabeça dura?', 'Cuidado com as minhas ferramentas!'], cannolo: ['Ai! Cuidado com a minha boina!', 'Você cabeceia bem, pequeno. Quer entrar para a gangue?'], gemeos: ['Rigatoni, você bateu em mim!', 'Foi você que bateu em mim, Ravióli!'], gato: ['Cuidado com o meu pelo! Escovei hoje de manhã.', 'Isso não foi nada educado, filhote.', 'Nico! Croissant! Onde vocês estão quando eu preciso?'] };
const VENC = { cannolo: [['k', 'Vocês lutam com honra. Tomem, a chave do castelo é de vocês!'], ['b', 'E a boina? Também posso levar?']], gemeos: [['r', 'O Don vai ficar furioso!'], ['g', 'Eu avisei, Ravióli. Eu avisei.']] };
function evento(e) {
  const p = w.p; if (e === 'fim') Som.para(); Som.ef(e); if (e === 'capanga') { diz(w.fixo.L.cap.ls); Som.toca('duelo'); }
  if (e === 'soco' && w.cap.hp > 0) diz([[{ nico: 'n', croissant: 'c', cannolo: 'k', gemeos: w.cap.hp > 1 ? 'r' : 'g' }[w.fixo.L.cap.k], DOR[w.fixo.L.cap.dur ? 'oficina' : w.fixo.L.cap.k][2 - w.cap.hp]]]); if (e === 'miau' && w.gato.hp > 0) diz([['m', DOR.gato[3 - w.gato.hp]]]); if (e === 'caiu') return gameOver(); papo(e);
  if (e === 'plano') diz([['c', PLANOS[iPlano++ % PLANOS.length]]]);
  if (e === 'capfim') { Som.toca(w.fixo.F.tema); Som.ef('fim'); diz(VENC[w.fixo.L.cap.k] || (w.fixo.L.cap.k === 'nico' ? [['n', 'Está bem, está bem... Podem passar. Mas o Don não vai gostar.'], ['b', 'Boa briga, grandão!']] : w.fixo.L.cap.dur ? [['c', 'Está bem, vocês venceram! Levem a pena. A gangue sabe perder com estilo.'], ['b', 'E pode ficar com os pneus!']] : [['c', 'Recuar, gangue! Todo mundo de volta para a oficina!'], ['s', 'Boa viagem, rapazes.']])); }
  const y = p.y - 22, est = ['#ffcb2e', '#fff', '#8fd3ff'];
  if (e === 'quebra') solta1('tab', 12, p.x + p.f * 34, y, ['#a9632c', '#c98142', '#6b3614'], 330); else if (e === 'poof') { solta1('nu', 8, p.x + p.f * 14, p.y, '#fff', 170); solta1('est', 4, p.x, p.y, est, 260); } else if (e === 'osso' || e === 'pet' || e === 'surpresa') solta1('est', 3, p.x, y, est, 130); else if (e === 'pena' || e === 'cp' || e === 'vida' || e === 'racao' || e === 'fim') solta1('est', 18, p.x, y, est, 300); else if (e === 'pousa' || e === 'pulo') solta1('nu', 3, p.x, p.y, '#ffffffcc', 60); else if (e === 'splash') { solta1('nu', 14, w.seg.x, w.seg.y - 20, '#bfeaff', 220); } else if (e === 'dash' || e === 'rola') solta1('nu', 5, p.x - p.f * 20, y, '#ffffffcc', 120); else if (e === 'troca') { solta1('est', 6, p.x, y, est, 180); botao(); sv.quem = p.who; } else if (e === 'soco') { solta1('est', 14, w.cap.x, w.cap.y - 50, est, 380); solta1('nu', 8, w.cap.x, w.cap.y - 40, '#fff', 240); } else if (e === 'miau') { solta1('nu', 14, w.gato.x, w.gato.y - 50, '#fff', 300); solta1('est', 10, w.gato.x, w.gato.y - 50, est, 380); }
}

/* ---- placar ---- */
function placar() {
  const p = w.p, L = w.fixo.L; c.save(); c.textBaseline = 'alphabetic';
  c.beginPath(); c.arc(44, 46, 32, 0, 7); cheio(c, p.who === 'simon' ? '#27a19a' : '#e5322d', '#10204a', 4); c.save(); c.beginPath(); c.arc(44, 46, 30, 0, 7); c.clip(); c.translate(30, 98); c.scale(1.12, 1.12); cao(c, p.who, { t: w.t }); c.restore();
  for (let i = 0; i < w.fixo.maxHp; i++) cabecinha(c, p.who, 104 + i * 42, 30, 42, i < p.hp);
  const txt = (s, x, y, t) => { c.font = `900 ${t}px Grandstander, sans-serif`; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#10204a'; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); };
  c.textAlign = 'left'; if (w.gato && w.gato.on) { const W = Math.min(300, V.w * .4), x = V.w / 2 - W / 2, y = V.w < 800 ? 96 : 26; c.beginPath(); c.roundRect(x, y, W, 20, 10); cheio(c, '#10204a', '#10204a', 5); c.beginPath(); c.roundRect(x, y, Math.max(1, W * w.gato.hp / 4), 20, 10); cheio(c, '#ffcb2e'); c.textAlign = 'center'; txt('Don Mau-Miau', V.w / 2, y - 7 + 48, 19); }
  else if (w.cap && w.cap.st !== 'espera' && w.cap.st !== 'fim') { const nc = { nico: 'Nico', croissant: 'Croissant', cannolo: 'Cannolo', gemeos: 'Ravióli e Rigatoni' }[w.fixo.L.cap.k]; txt(nc, 90, 76, 19); const xc = Math.max(200, 104 + c.measureText(nc).width); for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(xc + i * 34, 61, 28, 15, 7); cheio(c, i < w.cap.hp ? '#ffcb2e' : '#10204a66', '#10204a', 3); } }
  else { c.save(); c.translate(100, 67); c.rotate(-.5); osso(c); c.restore(); txt(String(w.ossos), 118, 75, 21); for (let i = 0; i < 3; i++) { c.save(); c.translate(174 + i * 25, 66); c.scale(.62, .62); c.rotate(.25); const tem = w.penas[i] || w.antes[i]; c.globalAlpha = tem ? 1 : .45; pena(c, w.penas[i] ? '#2a8bf2' : tem ? '#8db9e8' : '#10204a', '#fff', '#10204a'); c.restore(); } c.save(); c.translate(262, 66); c.scale(.72, .72); petisco(c, 'biscoito'); c.restore(); txt(w.pet + '/' + w.fixo.pets, 280, 75, 21); }
  if (faixa > 0) { c.globalAlpha = Math.min(1, faixa); c.textAlign = 'center'; const F = w.fixo.F; let tam = 46; c.font = `900 ${tam}px Grandstander`; while (c.measureText(F.nome).width > V.w - 40 && tam > 20) { tam -= 2; c.font = `900 ${tam}px Grandstander`; } txt(F.nome, V.w / 2, V.h * .3, tam); let td = 22; c.font = `900 ${td}px Grandstander`; while (c.measureText(F.dica).width > V.w - 36 && td > 13) { td--; c.font = `900 ${td}px Grandstander`; } txt(F.dica, V.w / 2, V.h * .3 + 34, td); c.globalAlpha = 1; }
  // conversa: falas dos dois ou de quem está por perto
  let q = null; if (fila.length) { const [k, s] = fila[0], me = k === 's' ? 'simon' : 'benidict', at = p.who === me, r = { x: w.rastro[15].x + w.off, y: w.rastro[15].y }, g = k === 'm' ? w.gato : w.cap;
    if ('mcnkrg'.includes(k)) q = [QUEM[k], s, k === 'g' ? w.fixo.L.cap.a + w.fixo.L.cap.b - g.x : g.x, k === 'm' ? g.y + 190 : g.y - 128]; else q = [NOMES[me], s, at ? p.x : r.x, (at ? p.y : r.y) - 84]; }
  else for (const n of L.npc) if (Math.abs(n.x - p.x) < 150 && Math.abs(n.y - p.y) < 130) q = [n.nome, n.fala, n.x, n.y - 92];
  const bn = w.ben; if (bn.t > .5 && bn.t < 4.4) q = ['Benício', AJUDA[(bn.vezes - 1 + w.fixo.n) % AJUDA.length], bn.x + bn.f * 205, bn.y - 66];
  if (p.emp > .35) dicaT = 2.6; const si = p.who === 'simon', mostraD = dicaT > 0 && !w.venceu; $('C').classList.toggle('chama', mostraD && si); $('A').classList.toggle('chama', mostraD && !si);
  if (mostraD) { const r = w.rastro[15]; q = si ? ['Benny', toque ? 'Deixe comigo, pai! Toque em Troca, e eu derrubo essas caixas.' : 'Deixe comigo, pai! Aperte C para trocar, e eu derrubo essas caixas.', r.x + w.off, r.y - 84] : ['Simon', toque ? 'Agora toque em Cabeçada, filho!' : 'Agora aperte X para dar a cabeçada, filho!', r.x + w.off, r.y - 84]; }
  const kf = q && !w.venceu ? q[0] + q[1] : ''; if (kf && kf !== dito.k && !(kf === dito.u && w.t - dito.t < 9 && w.t >= dito.t)) { Voz.fala(q[0], q[1]); dito.u = kf; dito.t = w.t; } dito.k = kf;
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
  chaoCena(P, y); ator('simon', cx - 50 * s, y + 20, s, { late: Math.sin(tt * 1.3 + 2) > .9, feliz: Math.sin(tt * .8) > .75 }); ator('benidict', cx + 44 * s, y + 26, -s * .88, { late: Math.sin(tt * 1.3) > .82, feliz: Math.sin(tt * .8 + 2.4) > .6 });
}
function desenhaCena() {
  const q = cena[cenaI], P = palco(q[0]), k = V.h / innerHeight, y = $('cena').firstElementChild.getBoundingClientRect().top * k - 46, cx = V.w / 2, s = Math.min(V.w / 230, y / 120); 
  if (q[3] === 'danca' || q[3] === 'festa') { casa(c, V.w * .1, y + 4, 1.8); casa(c, V.w * .9, y + 4, 1.8); if (q[3] === 'festa') { c.save(); c.translate(cx, y + 2); const z = Math.min(1.9, y / 190); c.scale(z, z); c.translate(0, -Math.abs(Math.sin(tt * 4)) * 8); maumiau(c, tt, { dor: 0, braco: .5 + Math.sin(tt * 8) * .3 }); c.restore(); } }
  if (q[3] === 'barco') { // a travessia até a Sicília
    const z = Math.min(y / 200, V.w / 330) * .95, b = Math.sin(tt * 1.6), x = cx + (cenaI ? 0 : -1) * Math.max(0, 1 - (tt - cenaT) * .8) * V.w * .5; c.fillStyle = '#1f86c0'; c.fillRect(0, y - 24, V.w, V.h); c.save(); c.translate(x, y - 14 + b * 5); c.rotate(b * .03); c.scale(z, z); c.save(); c.scale(1.55, 1.3); c.translate(-85, 0); barco(c, 170, tt, 1); c.restore(); c.save(); c.translate(-88, 2); c.scale(.82, .82); tiaPaula(c, tt, { feliz: 1 }); c.restore(); c.restore();
    const na = (k, X, e, o) => ator(k, x + X * z, y - 12 + b * 5 + X * z * b * .03, e, o); na('simon', -26, z * .84, { feliz: !cenaI }); na('benidict', 96, z * .8, { fala: cenaI === 1, feliz: 1 });
    for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-10, V.h); for (let X = -10; X <= V.w + 20; X += 14) c.lineTo(X, y + 6 + j * 16 + Math.sin(X * .022 + tt * (2 - j * .4) + j * 2) * 5); c.lineTo(V.w + 20, V.h); cheio(c, ['#2f9fd4', '#2790c6', '#1f7fb4'][j]); } return;
  }
  if (q[3] === 'voo') { // mapa antigo: a linha vermelha avança uma metade em cada quadro
    const m = cenaI - 1, f = Math.min(1, Math.max(0, (tt - cenaT - .3) / 4.6)); mapaRota(c, V, y + 60, tt, { rota: cena === CENAS.viagem2 ? 1 : 0, k: (m + f * f * (3 - 2 * f)) / 2 }); return;
  }
  chaoCena(P, y);
  if (q[3] === 'malas') { const z = Math.min(y / 190, V.w / 330), dt = V.w > V.h * 1.2; c.save(); c.translate(cx + (dt ? 150 : 48) * z, y - 58 * z * (dt ? 1.1 : .8)); c.scale(z * (dt ? 1.1 : .8), z * (dt ? 1.1 : .8)); aviao(c, tt, { pousado: 1 }); c.restore(); c.save(); c.translate(cx - (dt ? 70 : 84) * z, y + 6); c.scale(z * 1.05, z * 1.05); tiaPaula(c, tt, { feliz: Math.sin(tt * 1.3) > .5 }); c.translate(-52, 2); mala(c, '#27a19a'); c.restore(); c.save(); c.translate(cx + (dt ? -8 : -26) * z, y + 14); c.scale(z * .8, z * .8); mala(c, '#ff9d3c'); c.restore(); ator('simon', cx + (dt ? 62 : 38) * z, y + 22, -z * .8, { feliz: 1 }); ator('benidict', cx + (dt ? 128 : 104) * z, y + 26 - Math.abs(Math.sin(tt * 6)) * 12 * z, -z * .74, { feliz: 1 }); return; }
  if (q[3] === 'um') { const k = q[4], z = Math.min(k === 'paula' ? y / 200 : k === 'maumiau' || k === 'gigi' ? y / 165 : k === 'benicio' ? y / 250 : y / 125, V.w / (k === 'maumiau' ? 210 : k === 'nico' ? 235 : k === 'croissant' ? 270 : k === 'cannolo' ? 250 : k === 'gemeos' ? 190 : 170), 4.2); c.save(); c.globalAlpha = .28; for (let i = 0; i < 12; i++) { c.save(); c.translate(cx, y * .62); c.rotate(i * Math.PI / 6 + tt * .12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-V.h * .13, -V.h); c.lineTo(V.h * .13, -V.h); c.closePath(); cheio(c, '#fff'); c.restore(); } c.restore(); chaoCena(P, y);
    c.save(); c.translate(cx - (k === 'nico' ? 14 * z : k === 'croissant' ? 48 * z : 0), y + 10); if (k === 'simon' || k === 'benidict') { c.restore(); ator(k, cx, y + 12, z * .98, { late: Math.sin(tt * 1.6) > .85, feliz: Math.sin(tt * 1.6) < -.4 }); } else { c.scale(z, z); if (k === 'maumiau') maumiau(c, tt, { dor: 0, braco: 0 }); else if (k === 'benicio') { c.translate(0, -6 + Math.sin(tt * 2) * 4); menino(c, tt, { pipa: 1, feliz: Math.sin(tt * 1.3) > .6 }); } else if (k === 'paula') tiaPaula(c, tt, {}); else if (k === 'gigi') gigi(c, tt, { feliz: Math.sin(tt * 1.3) > .6 }); else if (k === 'cannolo') { limoeiro(c, -104, 0, .92); limoeiro(c, 116, 0, .8); for (const [X, e, i] of [[-72, .8, 1], [80, -.8, 2]]) { c.save(); c.translate(X, 4); c.scale(e, .8); cirneco(c, tt + i, { cor: i, para: Math.sin(tt * 1.3 + i) > .7 }); c.restore(); } desenhaCap(c, 'cannolo', tt, { mira: Math.sin(tt * 1.6) > .8 }); } else if (k === 'gemeos') { armadura(c, -96, 0); armadura(c, 96, 0); gemeos(c, tt, { mira: Math.sin(tt * 1.6) > .85 }); } else if (k === 'nico') { for (const X of [-190, -118, 128, 200]) videira(c, X, 0, 1.05); barrica(c, -82, 2, .7); nico(c, tt, {}); pizza(c, 84, -28 + Math.sin(tt * 2.4) * 4, .85); } else { oficina(c, 98, 0, .8, tt); for (const [X, i] of [[-72, 0], [92, 1], [140, 2]]) { c.save(); c.translate(X, 5); c.scale(X > 0 ? -.8 : .8, .8); gatoRua(c, tt + i, { cor: i }); c.restore(); } croissant(c, tt, { plano: Math.sin(tt) > .2 }); } c.restore(); } }
  else if (q[3] === 'bando') { const z = Math.min(1.9, y / 210, V.w / 330); for (const [f, x, e] of [[() => maumiau(c, tt, { dor: 0, braco: 0 }), 0, 1.15], [() => nico(c, tt, {}), -104, 1], [() => croissant(c, tt, { plano: q[4] === 'c' }), 104, -1.1]]) { c.save(); c.translate(cx + x * z, y + 6); c.scale(e * z, Math.abs(e) * z); f(); c.restore(); } }
  else if (q[3] === 'bando2') { const z = Math.min(1.9, y / 200, V.w / 330); for (const [f, x, e] of [[() => desenhaCap(c, 'cannolo', tt, {}), -92, 1], [() => gemeos(c, tt, {}), 66, 1]]) { c.save(); c.translate(cx + x * z, y + 6); c.scale(e * z, z); f(); c.restore(); } }
  else if (q[3] === 'danca') for (let i = 0; i < 6; i++) { c.save(); c.translate(V.w * (.12 + i * .15), y + 6); const z = Math.min(2, V.w / 380); c.scale(z, z); tangara(c, i, tt, tt * 4 - i * .7 + 20); c.restore(); }
  else if (q[3] === 'gato') { c.save(); c.translate(cx, y + 6); const z = Math.min(3, y / 170, V.w / 190); c.scale(z, z); maumiau(c, tt, { dor: 0, braco: 0 }); c.restore(); for (let i = 0; i < 6 && !q[4]; i++) { c.save(); c.translate(cx + Math.cos(tt * .7 + i * 1.047) * V.w * .38, y * .5 + Math.sin(tt * .7 + i * 1.047) * y * .3); c.scale(1.5, 1.5); c.rotate(.3); pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); c.restore(); } }
  else if (q[3] === 'duo') { ator('simon', cx - 48 * s, y + 10, s, { fala: q[4] === 's' }); ator('benidict', cx + 46 * s, y + 14, -s * .88, { fala: q[4] === 'b' }); }
  else { for (let i = 0; i < 4; i++) { c.save(); c.translate(V.w * [.03, .17, .83, .97][i], y + 4); c.scale(1.35, 1.35); tangara(c, i, tt, tt * 4 - i * .7 + 20); c.restore(); } const z = Math.min(1.9, V.w / 380); ator('simon', cx - 62 * z, y + 20 - Math.abs(Math.sin(tt * 4 + 1)) * 26, z, { feliz: 1 }); ator('benidict', cx + 62 * z, y + 24 - Math.abs(Math.sin(tt * 4)) * 34, -z * .9, { feliz: 1 }); }
}

function desenhaMapaTela(d) { const v = sel - mp.s, a = Math.abs(v); mp.corre = a > .01; if (mp.corre) { mp.dir = (pontoMapa(mp.R, sel)[0] - pontoMapa(mp.R, mp.s)[0]) < 0 ? -1 : 1; mp.s += Math.sign(v) * Math.min(a, d * Math.max(.8, a * 1.1)); if (Math.floor(tt * 7) !== Math.floor((tt - d) * 7)) Som.ef('passo'); } else mp.s = sel; desenhaMapa(c, V, mp.R, { max: sv.max, s: mp.s, corre: mp.corre, dir: mp.dir, feitas: FASES.map((_, i) => i < 8 && !!sv.tempo[i]) }, tt); }
function desenhaJanta(d) {
  const fora = nAtual > 5, P = palco(nAtual === 6 ? 'franca' : fora ? 'sicilia' : 'ladeira'), k = V.h / innerHeight, y = $('janta').firstElementChild.getBoundingClientRect().top * k - 40, cx = V.w / 2, s = Math.min(V.w / 270, y / 150, 3.2); if (jt.b > 0) jt.b -= d;
  c.save(); c.translate(cx - (V.w > V.h ? V.w * .24 : V.w * .2), y - 6); const h = Math.min(y / 230, V.w / 330); c.scale(h, h); if (nAtual > 6) { c.translate(-80, -10); barco(c, 130, tt, 1); } else if (fora) { c.translate(-10, -56); aviao(c, tt, { pousado: 1 }); } else casaPaula(c, tt); c.restore(); chaoCena(P, y);
  c.save(); c.translate(cx + (V.w > V.h ? 0 : V.w * .06), y + 2); const p = Math.min(y / 190, V.w / 230); c.scale(p, p); tiaPaula(c, tt, { feliz: !jt.n }); c.restore();
  const q = jt.n / MORDIDAS, come = jt.b > 0, z = s * .8; for (const [k2, l] of [['simon', -1], ['benidict', 1]]) { c.save(); c.translate(cx + l * 82 * z, y + 26); if (come) c.rotate(-l * -.0 + (l < 0 ? .13 : -.13)); if (!jt.n) c.translate(0, -Math.abs(Math.sin(tt * 5 + l)) * 12); c.scale(-l * z * (l < 0 ? 1 : .9), z * (l < 0 ? 1 : .9)); cao(c, k2, { t: tt, late: come, feliz: !jt.n || come, pisca: tt % 3 < .1 }); c.restore(); }
  [['#27a19a', -1], ['#e5322d', 1]].forEach(([cor, l]) => { c.save(); c.translate(cx + l * 27 * z, y + 40); c.scale(z * .72, z * .72); tigela(c, q, cor, jt.pets.filter((_, i) => (i % 2 ? 1 : -1) === l)); c.restore(); });
  if (come) for (let i = 0; i < 6; i++) { const e = 1 - jt.b / .28; c.globalAlpha = 1 - e; elipse(c, cx + (i % 2 ? 1 : -1) * (27 + e * 20 + i * 3) * z, y + 10 - e * 40 - i * 6, 4, 3.4, '#a9632c'); } c.globalAlpha = 1;
}
/* ---- abertura: seis quadros de 2,4 s, dois compassos cada, no tempo da música ---- */
let ab = -1; const QA = 2.4;
function abertura() { ab = -1; w = null; mostra('abre'); $('inicioA').hidden = false; $('inicioA').focus({ preventScroll: true }); }
$('inicioA').onclick = () => { Som.liga(); Som.para(); Som.toca('abertura'); ab = 0; $('inicioA').hidden = true; }; $('pulaA').onclick = capa;
function letreiro(s, x, y, t, cor, larg) { c.font = `900 ${t}px Grandstander, sans-serif`; const m = c.measureText(s).width, L = larg || V.w - 40; if (m > L) { t *= L / m; c.font = `900 ${t}px Grandstander, sans-serif`; } c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = t * .24; c.strokeStyle = '#10204a'; c.strokeText(s, x, y); c.fillStyle = cor || '#fff'; c.fillText(s, x, y); c.textAlign = 'left'; }
const mola = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 9); // entra com um pequeno ressalto
const pousa = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s, Math.abs(s)); f(); c.restore(); };
function desenhaAbertura(d) {
  if (ab >= 0) { ab += d; if (ab > QA * 6 + .9) return capa(); }
  const q = ab < 0 ? 0 : Math.min(5, Math.floor(ab / QA)), u = ab < 0 ? .9 : ab - q * QA, y = V.h * .8, em = V.h > V.w, X = f => V.w * f, ent = (a, z) => mola((u - a) / (z || .5)), W = V.w, topo = V.h * (em ? .2 : .19), T1 = em ? 62 : 58;
  const nome = (s, x, a, larg, cor) => { const k = ent(a); if (k > 0) letreiro(s, x, topo + (1 - k) * -140, T1, cor, larg); };
  if (q === 0) { // o amanhecer e a dança
    const P = palco('bosque'), s = Math.min(W / 330, V.h / 250); chaoCena(P, y);
    for (let i = 0; i < 5; i++) { const b = Math.abs(Math.sin(tt * 5.2 + i * .7)), px = X(.5) + (i - 2) * 62 * s; pousa(px, y - b * 24 * s, s * .95, () => tangara(c, i, tt, 1)); }
    for (let i = 0; i < 7; i++) { const a = tt * .8 + i * .8976; pousa(X(.5) + Math.cos(a) * W * .3, y - 120 * s + Math.sin(a) * 26 * s, s * .8, () => { c.rotate(.3 + Math.sin(tt * 2 + i) * .2); pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); }); }
    if (ab >= 0) nome('Uma terra que dança...', X(.5), .25); else { const yt = V.h * (em ? .195 : .16); letreiro('Benícios Produções apresenta', X(.5), yt - (em ? 66 : 54), em ? 27 : 25, '#8fdcf2'); letreiro('As Aventuras de', X(.5), yt, em ? 54 : 46); letreiro('Simon e Benny', X(.5), yt + (em ? 88 : 82), em ? 92 : 88, '#ffcb2e'); }
  } else if (q === 1) { // o Don leva as penas
    const P = palco('castelo'), s = Math.min(W / 230, V.h / 250); chaoCena(P, y);
    pousa(X(.5), y + 6 + (1 - ent(0, .6)) * 260 * s, s * 1.05, () => maumiau(c, tt, { dor: 0, braco: u > 1.3 ? 1 : 0 }));
    for (let i = 0; i < 7; i++) { const k = Math.max(0, Math.min(1, (u - .4 - i * .12) / .8)), a = i * .8976 + 4; if (k < 1) pousa(X(.5) + Math.cos(a) * W * .6 * (1 - k), y - 90 * s + Math.sin(a) * V.h * .55 * (1 - k), s * (.9 - k * .5), () => { c.rotate(k * 8 + i); pena(c, '#ffc62b', '#fff6cc', '#8a5a08'); }); }
    nome('Um chefão que não foi convidado...', X(.5), .3);
  } else if (q === 2) { // pai e filho em ação
    cam0.x += d * 420; const P = palco('ladeira'), s = Math.min(W / 230, V.h / 185); chaoCena(P, y);
    for (let i = 0; i < 2; i++) { const bx = W * 1.25 - ((u * .62 + i * .75) % 1.5) * W; pousa(bx, y - 20 * s, s * .85, () => { c.rotate(-tt * 9); barril(c, i); }); }
    const pu = (a) => Math.max(0, Math.sin((u * 1.25 + a) * Math.PI)); for (const [k, fx2, a, z] of [['benidict', .3, .1, 1.05], ['simon', .68, .55, 1.15]]) { const h = pu(a); ator(k, X(fx2) - (1 - ent(0, .6)) * W * .8, y - h * 46 * s, s * z, { corre: h < .05 ? 1 : 0, fase: tt * 15, ar: h > .05 ? -.4 : 0, feliz: h > .45 }); }
    nome('Benny', X(em ? .27 : .29), .3, W * .42, '#ffcb2e'); nome('Simon', X(em ? .72 : .69), .6, W * .42, '#7fe0d8');
  } else if (q === 3) { // os capangas, cada um em sua casa
    const s = Math.min(W / 330, V.h / 190), meio = (f, tema, pinta) => { c.save(); c.beginPath(); if (f) { c.moveTo(X(.54), 0); c.lineTo(W, 0); c.lineTo(W, V.h); c.lineTo(X(.46), V.h); } else { c.moveTo(0, 0); c.lineTo(X(.54), 0); c.lineTo(X(.46), V.h); c.lineTo(0, V.h); } c.clip(); const P = palco(tema); chaoCena(P, y); pinta(); c.restore(); };
    meio(0, 'franca', () => { const x = X(.25) - (1 - ent(0)) * W * .6; pousa(x + 20 * s, y, s * .62, () => oficina(c, 0, 0, 1.2, tt)); pousa(x, y + 8, s * 1.02, () => croissant(c, tt, { plano: u > 1.2 })); });
    meio(1, 'vinicola', () => { const x = X(.75) + (1 - ent(.15)) * W * .6; for (const a of [-70, 60]) videira(c, x + a * s, y, s * .9); pousa(x, y + 8, -s * .82, () => nico(c, tt, {})); pizza(c, x - 66 * s, y - 24 * s + Math.sin(tt * 3) * 5, s * .75); });
    c.beginPath(); c.moveTo(X(.54), 0); c.lineTo(X(.46), V.h); cheio(c, 0, '#10204a', 14); c.beginPath(); c.moveTo(X(.54), 0); c.lineTo(X(.46), V.h); cheio(c, 0, '#fff', 6);
    nome('Croissant', X(.26), .3, W * .4); nome('Nico', X(.76), .55, W * .4);
  } else if (q === 4) { // os amigos
    const P = palco('pantanal'), s = Math.min(W / 330, V.h / 270); pousa(X(.8), y, s * .95, () => casaPaula(c, tt)); chaoCena(P, y);
    pousa(X(.66) + (1 - ent(.2)) * W * .7, y + 4, s * 1.05, () => tiaPaula(c, tt, { feliz: u > 1.1 }));
    const k = ent(0, 1); pousa(X(.26) - (1 - k) * W * .5, y - 26 * s - (1 - k) * V.h * .4 + Math.sin(tt * 2.4) * 8, s * 1.12, () => menino(c, tt, { pipa: 1, feliz: u > 1 }));
    nome('Benício', X(.27), .35, W * .42, '#ffcb2e'); nome('Paula', X(.72), .6, W * .42);
  } else { // o título
    const P = palco('ladeira'), s = Math.min(W / 230, V.h / 235); casa(c, X(.06), y + 4, s * .8); casa(c, X(.95), y + 4, s * .9); chaoCena(P, y);
    ator('simon', X(.5) - 46 * s, y + 6 - Math.max(0, Math.sin(tt * 5)) * 10 * s, s * 1.15, { feliz: u > 1.3 }); ator('benidict', X(.5) + 46 * s, y + 6 - Math.max(0, Math.sin(tt * 5 + 2)) * 12 * s, -s * 1.05, { feliz: u > 1.1 });
    const ls = ['As Aventuras de', 'Simon e Benny'], y0 = V.h * (em ? .15 : .13), h2 = em ? 96 : 92; let n = 0; ls.forEach((l, j) => { let t = j ? h2 : h2 * .62; c.font = `900 ${t}px Grandstander, sans-serif`; const m = c.measureText(l).width; t = Math.min(t, t * (W - 50) / m); c.font = `900 ${t}px Grandstander, sans-serif`; let x = W / 2 - c.measureText(l).width / 2; for (const g of l) { const a = c.measureText(g).width, k = ent(.05 + n++ * .055, .5); if (k > 0 && g !== ' ') { const gy = y0 + j * h2 * .98 - (1 - k) * V.h * .5; letreiro(g, x + a / 2, gy + Math.sin(tt * 4 + n * .6) * 3, t, j ? '#ffcb2e' : '#fff', 999); } x += a; } });
    const ks = ent(1.55); if (ks > 0) { c.globalAlpha = Math.min(1, ks); letreiro('na Terra dos Tangarás', W / 2, y0 + h2 * 1.5, em ? 36 : 32); c.globalAlpha = 1; }
    if (u > 1.25) for (let i = 0; i < 26; i++) { const k = (u - 1.25) * .8, a = i * 2.4; c.globalAlpha = Math.max(0, 1 - k * .8); pousa(W / 2 + Math.cos(a) * k * W * (.25 + i % 5 * .08), V.h * .3 + Math.sin(a) * k * V.h * .3 + k * k * 160, .55, () => { c.rotate(a + tt * 3); pena(c, i % 3 ? '#ffc62b' : '#2a8bf2', '#fff', '#10204a'); }); } c.globalAlpha = 1;
  }
  // íris entre os quadros
  if (ab >= 0) { const R = Math.hypot(W, V.h) / 2, k = Math.min(q ? u / .3 : 1, q < 5 ? (QA - u) / .22 : (QA + .9 - u) / .25, 1); if (k < 1) { c.beginPath(); c.rect(-5, -5, W + 10, V.h + 10); c.arc(W / 2, V.h * .55, Math.max(0, k) * R * 1.1, 0, Math.PI * 2, true); cheio(c, '#10204a'); } }
}
/* ---- laço ---- */
let ult = 0, acum = 0;
function quadro(ts) {
  requestAnimationFrame(quadro); const d = Math.min(.1, (ts - ult) / 1000 || 0); ult = ts; tt += d;
  if (modo === 'jogo') { acum += d; let n = 0; while (acum >= DT && n++ < 6) { acum -= DT;
    passo(w, { l: K.l, r: K.r, segura: K.j, baixo: K.b, rola: novo.b, pulo: novo.j, acao: novo.a, troca: novo.c }); novo.j = novo.a = novo.c = novo.b = 0; w.ev.slice().forEach(evento); if (modo !== 'jogo') { acum = 0; break; } camera();
    if (faixa > 0) faixa -= DT; if (dicaT > 0) dicaT = w.ev.includes('quebra') ? 0 : dicaT - DT; if (falaT > 0 && (falaT -= DT) <= 0) { fila.shift(); if (fila.length) falaT = dura(fila[0]); } if (papoT > 0) papoT -= DT; if (w.para === 420) papo('parado');
    w.fixo.L.falas.forEach((f, i) => { if (!falou[i] && w.t > .8 && !fila.length && (f.y === null ? w.p.x > f.x && (f.x < 0 || w.p.x < f.x + 700) : w.p.y < f.y)) { falou[i] = 1; diz(f.ls); papoT = Math.max(papoT, 8); } });
    for (const q of fx) { q.v -= DT; q.x += q.vx * DT; q.y += q.vy * DT; if (q.k !== 'nu') q.vy += 700 * DT; q.a += DT * 5; } fx = fx.filter(q => q.v > 0);
    if (w.venceu > 2.4) { ganhou(); break; } } if (n >= 6) acum = 0; }
  c.setTransform(esc, 0, 0, esc, 0, 0); c.lineJoin = 'round';
  if (modo === 'abre') desenhaAbertura(d); else if (modo === 'creditos') desenhaCreditos(d); else if (modo === 'perdeu') desenhaPerdeu(); else if (w) { w.fala = fila.length ? { s: 'simon', b: 'benidict' }[fila[0][0]] || 0 : 0; desenha(c, w, V, cam, fx); placar(); } else if (cena) desenhaCena(); else if (jt) desenhaJanta(d); else if (modo === 'mapa') desenhaMapaTela(d); else if (modo === 'loja') desenhaLoja(d); else desenhaCapa();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => w && !w.venceu ? { n: w.fixo.n, cp: w.cp } : {});
const inicia = d => { pintaCapa(); if (d && d.n >= 0 && FASES[d.n]) { capa(); comeca(d.n, d.cp); pausa(); } else if (calmo) capa(); else abertura(); requestAnimationFrame(quadro); };
if (hot && hot.ready) hot.ready(inicia); else inicia((hot && hot.data) || {});
window.__jogo = { abreLoja, textos: { ITENS, GIGI, CENAS, PAPO, DOR, PLANOS, AJUDA, TCHAU, VENC, RISO }, set abre(t) { ab = t; }, get abre() { return ab; }, abreMapa, sv, temas: Som.temas, get w() { return w; }, comeca, abreCena, abreCreditos, cenaN(i) { cenaI = i; pintaCena(); }, camera, cam };
}
