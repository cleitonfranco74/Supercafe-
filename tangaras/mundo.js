/* Regras do jogo e desenho das fases. Não toca na tela: dá para testar no Node.
   Medidas das fases em blocos (T = 48). Altura h cresce para cima; y do mundo cresce para baixo. */
const T = 48, DT = 1 / 60;
const NOMES = { simon: 'Simon', benidict: 'Benny' };

function construtor() {
  const L = { sol: [], pl: [], mov: [], en: [], it: [], cp: [], npc: [], tonel: [], jato: [], cap: null, sabao: [], vento: [], bruma: [], falas: [], agua: [], deco: [], esteira: [], prensa: [], galpao: [] };
  const Y = h => -h * T; let mais = 0;
  const b = {
    L,
    g: (x, w, h) => L.sol.push({ x: x * T, y: Y(h), w: w * T, h: 2600 + h * T }),
    k: (x, h, n) => L.sol.push({ x: x * T, y: Y(h + n), w: T, h: n * T, cx: L.sol.length + 1 }),
    caixa: (h, ...xs) => xs.forEach(x => L.sol.push({ x: (x + mais) * T, y: Y(h + 1), w: T, h: T, cs: L.sol.length + 1 })), // caixa-surpresa: base na altura h
    p: (x, w, h, t) => L.pl.push({ x: x * T, y: Y(h), w: w * T, t: t || 'tabua' }),
    lin: (x, h, w, dx, dy, per, ph, t) => L.mov.push({ m: 'lin', x0: x * T, y0: Y(h), w: w * T, dx: dx * T, dy: -dy * T, per, ph: ph || 0, t: t || 'tabua' }),
    bal: (x, h, R, w, per, ph, t) => L.mov.push({ m: 'bal', x0: x * T, y0: Y(h), R: R * T, w: w * T, per, ph: ph || 0, t: t || 'balanco' }),
    tora: (x, h1, h2, w, v, ph) => L.mov.push({ m: 'tora', x0: x * T, y0: Y(h1), L: (h1 - h2) * T, w: w * T, v, ph, t: 'tora' }),
    cai: (x, h, w, t, esp, volta) => L.mov.push({ m: 'cai', x0: x * T, y0: Y(h), w: w * T, t: t || 'folha', esp: esp || .7, volta: volta || 2.4, c: -1 }),
    mola: (x, h) => L.it.push({ k: 'mola', x: (x + .5) * T, y: Y(h) }),
    o: (x, h, n, arco) => { for (let i = 0; i < (n || 1); i++) L.it.push({ k: 'osso', x: (x + i * .9 + .5) * T, y: Y(h + .7 + (arco ? Math.sin((i + .5) / n * Math.PI) * arco : 0)) }) },
    f: (x, h) => L.it.push({ k: 'pena', x: (x + .5) * T, y: Y(h + .8) }),
    v: (x, h) => L.it.push({ k: 'vida', x: (x + .5) * T, y: Y(h + .7) }),
    pet: (x, h, tipo) => L.it.push({ k: 'pet', tipo, x: (x + .5) * T, y: Y(h + .8) }), // petiscos: biscoito, bife, cenoura, melancia, queijo
    fim: (x, h) => L.it.push({ k: 'fim', x: (x + .5) * T, y: Y(h + 1.7) }),
    cp: (x, h) => L.cp.push({ x: (x + .5) * T, y: Y(h) }),
    npc: (x, h, nome, fala) => L.npc.push({ x: (x + .5) * T, y: Y(h), nome, fala }),
    e: (k, x, h, r, so) => L.en.push({ k, x0: (x + .5) * T, y0: Y(h), r: (r === undefined ? 2 : r) * T, so }), // so: só aparece quando o Don tiver esse tanto de vida
    rac: (x, h) => L.it.push({ k: 'racao', x: (x + .5) * T, y: Y(h + .55) }),
    esteira: (x, w, h, v) => L.esteira.push({ x: x * T, w: w * T, y: Y(h), v }),
    prensa: (x, w, h, alto, per, ph) => L.prensa.push({ x: x * T, w: w * T, y0: Y(h + alto), y1: Y(h), per, ph: ph || 0 }),
    galpao: (x, w, h) => L.galpao.push({ x: x * T, w: w * T, y: Y(h) }),
    porta: (x, h) => L.sol.push({ x: x * T, y: Y(h + 9), w: T / 2, h: 9 * T, pt: 'g' }),
    tonel: (x, h, per, alc) => L.tonel.push({ x: x * T, y: Y(h), per, alc: (alc || 24) * T }),
    sabao: (x, w, h) => L.sabao.push({ x: x * T, w: w * T, y: Y(h) }),
    vento: (x, w, h0, h1, f, per, ph) => L.vento.push({ x: x * T, w: w * T, y0: Y(h1), y1: Y(h0), f, per, ph: ph || 0 }),
    chuva: (x, w, h0, h1, per, ph) => L.jato.push({ dano: 1, x: x * T, w: w * T, y0: Y(h1), y1: Y(h0), per, ph: ph || 0 }),
    jato: (x, w, h0, h1, per, ph) => L.jato.push({ x: x * T, w: w * T, y0: Y(h1), y1: Y(h0), per, ph: ph || 0 }),
    bruma: (x, w, h0, h1) => L.bruma.push({ x: x * T, w: w * T, y0: Y(h1), y1: Y(h0) }),
    ag: (x, w, h) => L.agua.push({ x: x * T, w: w * T, y: Y(h === undefined ? -.5 : h) }),
    // arena de capanga: porta da esquerda fecha na luta, a da direita só abre com a vitória
    cap: (k, x, w, h, ...ls) => { L.cap = { k, a: x * T, b: (x + w) * T, y: Y(h), ls }; for (const [q, X] of [['e', x - .5], ['s', x + w]]) L.sol.push({ x: X * T, y: Y(h + 9), w: T / 2, h: 9 * T, pt: q }); },
    fala: (x, h, ...ls) => L.falas.push({ x: x * T, y: h === null ? null : Y(h), ls }),
    d: (t, x, h, s) => L.deco.push({ t, x: x * T, y: Y(h), s: s || 1 })
  };
  // b.mais(n): empurra tudo o que vier depois n blocos para a direita, para emendar trechos
  const segundo = ['e', 'd', 'cap'];
  for (const k in b) if (k !== 'caixa' && typeof b[k] === 'function') { const f = b[k]; b[k] = (...a) => { a[segundo.includes(k) ? 1 : 0] += mais; return f(...a); }; }
  b.mais = n => { mais += n; };
  // b.abre(X, n): abre um vão de n blocos em X; tudo o que já existe dali em diante anda para a direita
  b.abre = (X, n) => { const v = X * T - 1; for (const k in L) if (Array.isArray(L[k])) for (const o of L[k]) for (const c of ['x', 'x0']) if (o[c] >= v) o[c] += n * T; if (L.cap && L.cap.a >= v) { L.cap.a += n * T; L.cap.b += n * T; } };
  return b;
}

const FASES = [
{ nome: 'Ladeira dos Barris', tema: 'ladeira', larg: 195, dica: 'Pule os barris e suba até o alto da aldeia',
  faz(b) {
    b.g(0, 18, 1); b.g(18, 10, 2); b.g(28, 10, 3); b.g(41, 12, 3); b.g(53, 8, 4); b.g(61, 15, 5);
    b.npc(5, 1, 'Vó Jatobá', 'Bem-vindos à Terra dos Tangarás! O Gato Mau-Miau levou nossas sete penas douradas. A primeira está no alto da ladeira.');
    b.o(9, 1, 4); b.npc(14, 1, 'Pequi', 'Lá vêm os barris! Pule sobre eles ou caia bem em cima para quebrá-los.');
    b.pet(16, 1, 'biscoito'); b.pet(35, 3, 'bife'); b.pet(58, 4, 'cenoura'); b.pet(97, 3, 'melancia'); b.pet(117, 5, 'queijo');
    b.o(20, 2, 3, 1); b.caixa(4.6, 21); b.caixa(5.6, 45, 46); b.caixa(5.6, 94, 95); b.p(24, 3, 4.6); b.o(24, 4.6, 3); b.p(30, 3, 5.4); b.p(34, 2.5, 7.6); b.f(34.7, 7.6);
    b.o(38, 4, 3, 1); b.cp(43, 3); b.o(46, 3, 4, 1); b.p(49, 3, 5.6); b.v(50, 5.6);
    b.o(55, 4, 3); b.tonel(66, 5, 2.3, 40);
    b.npc(68.5, 5, 'Pequi', 'Só a cabeçada do Benny derruba esta pilha de caixas. Hoje, a fama de encrenqueiro será útil!');
    b.k(73, 5, 5); b.g(76, 8, 3); b.cp(77, 3);
    b.npc(80, 3, 'Vó Jatobá', 'Um abismo largo pede cabeça fria. Chame o Simon, pule e mantenha o botão pressionado: as orelhas viram asas.');
    b.o(84.5, 4.6, 7, 1); b.g(91, 14, 3); b.e('rua', 97, 3, 2); b.o(94, 3, 3);
    b.p(97, 2, 5.4); b.p(100, 2, 7.6); b.f(100.5, 7.6);
    b.g(105, 8, 4); b.g(113, 8, 5); b.g(121, 18, 6); b.cp(106, 4); b.o(108, 4, 3); b.o(115, 5, 3); b.tonel(122.8, 6, 1.9, 24);
    b.k(127, 6, 5); b.k(120, 5, 2); b.p(110, 2, 6.4); b.p(113.5, 2, 8.6); b.p(117.5, 2, 10.6); b.f(118, 10.6);
    b.fim(134.6, 6);
    for (const [x, h, s] of [[2, 1, 1.1], [7.5, 1, .9], [46, 3, 1], [79, 3, .9], [95, 3, 1]]) b.d('casa', x, h, s);
    b.fala(8, null, ['b', 'Um gato de chapéu? Deixe comigo, que eu o mordo!'], ['s', 'Calma, filho. Primeiro nós pensamos. Depois você morde.']); b.fala(70, null, ['b', 'Uma caixa no meu caminho? Saia da frente, pai!']); b.fala(24, null, ['s', 'Sinto cheiro de barril. E barril não costuma andar sozinho.'], ['b', 'Se vier rolando, eu pulo em cima dele!']); b.fala(92, null, ['s', 'Atenção: um dos Gatos do Pavan. É a gangue do Croissant.'], ['b', 'Uma gangue? Agora ficou divertido!']); b.fala(108, null, ['b', 'Hum... Estou sentindo cheiro de ração!'], ['s', 'É a casa da mamãe. Falta pouco, filho.']);
    b.fala(82, null, ['b', 'Eu giro a cauda e atravesso voando!'], ['s', 'Você voa, mas logo perde o fôlego, filho. Eu plano até o outro lado.']);
    // o vale do rio
    b.abre(105, 56);
    b.g(105, 6, 3); b.o(107, 3, 3); b.ag(111, 12); for (const [x, h] of [[112, 3], [115.4, 3.6], [118.8, 4.2]]) { b.cai(x, h, 2.2, 'tabua', .8, 2); b.o(x + .2, h + 1, 2); }
    b.g(123, 12, 4); b.cp(124, 4); b.caixa(6.6, 127, 128); b.e('rua', 131, 4, 2); b.d('casa', 133, 4, .9);
    b.lin(136.4, 4.4, 2.6, 0, 2.4, 4.4); b.o(136.8, 7.6, 2); b.g(140.5, 10, 6.5); b.p(142, 3, 9.1); b.o(142, 9.1, 3); b.tonel(149, 6.5, 2.3, 12); b.rac(145, 6.5);
    b.ag(150.5, 7); b.bal(153.6, 12, 5, 2.4, 4); b.o(153, 8.4, 2, .4); b.g(157, 4, 5); b.d('casa', 159, 5, .8);
    b.fala(108, null, ['b', 'As tábuas da ponte estão soltas. Que divertido!'], ['s', 'Pise e pule. Nada de sentar no meio.']);
    b.fala(138, null, ['s', 'Lá embaixo passa o rio que vai até o Pantanal.'], ['b', 'Então, um dia, a gente chega lá!']);
  } },
{ nome: 'Dia do Banho', tema: 'petshop', larg: 210, dica: 'Fuja dos chuveiros e não escorregue no sabão',
  faz(b) {
    b.g(0, 30, 1); b.npc(5, 1, 'Jasmim', 'A pena caiu dentro do petshop! Os chuveiros ligam e desligam: espere a água parar e corra.');
    b.fala(8, null, ['b', 'Banho não! Tudo, menos banho!'], ['s', 'Herói cheiroso também é herói. E cuidado com o sabão: nele, ninguém consegue frear.']);
    b.pet(20, 1, 'biscoito'); b.pet(51.5, 2, 'cenoura'); b.pet(61, 2, 'queijo'); b.pet(89.8, 3, 'bife'); b.pet(129, 3, 'melancia');
    b.o(9, 1, 3); b.caixa(3.6, 10, 11); b.caixa(4.6, 49); b.caixa(5.6, 87, 88); b.sabao(13, 14, 1); b.chuva(16, 1.8, 1, 7.5, 3.2, 0); b.chuva(22, 1.8, 1, 7.5, 3.2, .5); b.o(18.4, 1, 3); b.o(25, 1, 3); b.cp(28, 1);
    b.ag(30, 15, .2); for (const x of [31, 35, 39]) b.cai(x, .7, 2.4, 'pato', 1, 2); b.p(42.6, 1.6, 1.8); b.o(31.3, 1.6, 2); b.o(35.3, 1.6, 2); b.o(39.3, 1.6, 2); b.f(37, 4);
    b.g(45, 14, 2); b.e('tosa', 50, 2, 2.4); b.npc(47.3, 2, 'Jasmim', 'Máquina de tosa! O latido do Simon a desliga, e a cabeçada do Benny a desmonta.'); b.cp(53.5, 2);
    b.bruma(55.5, 2.6, 2, 9.4); b.o(56, 4, 1); b.o(56, 6, 1); b.o(56, 8, 1); b.p(59.4, 5, 8); b.o(59.6, 8, 3); b.f(63, 8); b.k(58, 2, 5);
    b.g(59, 7, 2); b.fala(31, null, ['b', 'Patinho, não se mexa. Eu só quero passar.'], ['s', 'Ele é de borracha, Benny.']); b.fala(117, null, ['s', 'Três chuveiros seguidos. Um de cada vez, com calma.'], ['b', 'Vou sair daqui cheirando a lavanda!']); b.fala(54, null, ['s', 'Secador ligado para cima? É uma carona para quem tem orelhas como as minhas.']);
    b.cai(67, 3, 2, 'bolha', .6, 1.8); b.cai(70.6, 4, 2, 'bolha', .6, 1.8); b.cai(74.2, 5, 2, 'bolha', .6, 1.8); b.cai(77.8, 4.4, 2, 'bolha', .6, 1.8); b.ag(66, 15, 0); b.o(67, 4, 2); b.o(70.6, 5, 2); b.o(74.2, 6, 2); b.o(77.8, 5.4, 2);
    b.g(81, 18, 3); b.cp(82, 3); b.vento(84, 9, 3, 8, -170, 3.6); b.o(85, 3, 6); b.e('rua', 91, 3, 1.6); b.v(95, 3); b.k(97.5, 3, 5);
    b.fala(83, null, ['b', 'Esse vento quer briga comigo!'], ['s', 'Ele liga e desliga, filho. Avance quando ele parar.']);
    b.ag(99, 17, 0); b.bal(102.4, 8.4, 5, 2.4, 4, 0); b.bal(109, 8.4, 5, 2.4, 4, .5); b.p(113, 2, 4); b.o(101.4, 4.6, 3, .4); b.o(107.6, 4.6, 3, .4);
    b.g(116, 44, 3); b.sabao(117, 11, 3); b.chuva(119, 1.6, 3, 9.5, 2.8, 0); b.chuva(123, 1.6, 3, 9.5, 2.8, .33); b.chuva(127, 1.6, 3, 9.5, 2.8, .66); b.p(115.6, 2, 5.6); b.f(116, 7); b.o(121, 3, 2); b.o(125, 3, 2); b.cp(130.5, 3); b.v(132, 3);
    b.cap('croissant', 134, 15, 3, ['c', 'Este petshop agora é dos Gatos do Pavan! E quem manda na gangue sou eu, Croissant.'], ['b', 'Pai, é o chefe dos gatos de rua!'], ['s', 'Quando ele parar para dar ordens à gangue, ataque. O meu latido também o atrapalha.']);
    b.fim(156.4, 3);
    for (const [t, x, h] of [['pia', 11, 1], ['pia', 46, 2], ['pia', 63.5, 2], ['pia', 88, 3]]) b.d(t, x, h, 1);
    // a sala das banheiras
    b.abre(81, 50);
    b.g(81, 10, 3); b.cp(82, 3); b.e('tosa', 87, 3, 2); b.o(84, 3, 3); b.d('pia', 89.5, 3);
    b.ag(91, 13, 1.9); for (const x of [92, 96, 100]) { b.cai(x, 2.4, 2.4, 'pato', 1, 2); b.o(x + .3, 3.4, 2); }
    b.g(104, 12, 3); b.sabao(105, 9, 3); b.chuva(107, 1.6, 3, 9.5, 3, 0); b.chuva(111.4, 1.6, 3, 9.5, 3, .5); b.o(109.2, 3, 2); b.k(114.6, 3, 5);
    b.ag(116, 11.4, 0); for (const [x, h] of [[117, 4], [120.4, 5], [123.8, 5.8]]) { b.cai(x, h, 2, 'bolha', .7, 1.8); b.o(x, h + 1, 2); } b.g(127.4, 3.6, 5); b.rac(128.6, 5);
    b.fala(90, null, ['b', 'Três patinhos na lagoa! Quem chega primeiro?'], ['s', 'Quem chega seco, filho.']);
  } },
{ nome: 'Bosque dos Ipês', tema: 'bosque', larg: 196, dica: 'As folhas caem logo depois que você pisa',
  faz(b) {
    b.g(0, 13, 1); b.npc(5, 1, 'Aroeira', 'Neste bosque, as folhas grandes aguentam só um instante. Pisou? Pule logo!');
    b.pet(11, 1, 'melancia'); b.pet(32.8, 3, 'biscoito'); b.pet(63, 1, 'bife'); b.pet(87, 2, 'cenoura'); b.pet(115.3, 5, 'queijo');
    b.o(7, 1, 4); b.caixa(5.6, 27, 28); b.caixa(3.6, 47, 48); b.caixa(6.6, 134, 135); b.cai(14, 1.6, 2); b.cai(17.5, 2.4, 2); b.cai(21, 3.2, 2); b.o(14, 2.6, 2); b.o(17.5, 3.4, 2); b.o(21, 4.2, 2);
    b.g(24, 12, 3); b.e('rua', 30, 3, 1.2); b.o(31, 3, 3); b.mola(34, 3); b.p(36, 3, 8); b.o(36, 8, 3); b.cai(40.5, 9, 2); b.f(41, 9);
    b.g(36, 8, 1); b.e('sapo', 41, 1, 2); b.cp(37, 1); b.k(43, 1, 6); b.g(44, 8, 1); b.v(46, 1);
    b.o(52.5, 2.5, 7, 1); b.g(60, 7, 1); b.cp(61, 1); b.e('vespa', 56, 2.6, 1.6);
    b.p(65, 3, 3.4); b.p(69, 3, 5.6); b.p(73, 3, 7.8); b.o(69, 5.6, 3); b.e('vespa', 71.5, 7.4, 1); b.p(78, 5, 7.8); b.o(78, 7.8, 5); b.f(81.8, 7.8);
    b.g(70, 6, 1); b.e('ourico', 73, 1, 1.6); b.g(79, 11, 2); b.mola(83, 2); b.k(89, 2, 6); b.g(90, 7, 2); b.cp(91, 2);
    b.cai(98, 2.6, 1.8); b.cai(101.4, 3.6, 1.8); b.cai(104.8, 4.6, 1.8); b.cai(108.2, 5.2, 1.8); b.e('vespa', 103.5, 6.4, 1); b.o(98, 3.6, 2); b.o(104.8, 5.6, 2);
    b.g(111, 10, 5); b.cp(112, 5); b.npc(113.6, 5, 'Aroeira', 'Plane com o Simon e troque para o Benny ainda no ar: a cabeçada também leva longe!');
    b.k(119, 5, 5); b.e('ourico', 117, 5, 1); b.o(121.5, 6, 6, 1); b.g(129, 17, 4); b.e('rua', 133, 4, 1.6); b.p(130, 2, 6.4); b.p(126.5, 2, 8); b.f(127, 8); b.fim(143, 4);
    for (const [x, h] of [[2, 1], [26, 3], [48, 1], [63, 1], [86, 2], [116, 5], [134, 4]]) b.d('ipe', x, h, 1);
    b.fala(8, null, ['s', 'As folhas caem em menos de um segundo. Não pare no meio.'], ['b', 'Parar? Eu nem sei o que é isso.']); b.fala(37, null, ['b', 'Um sapo! Posso brigar com ele?'], ['s', 'Deixe que eu lato. Ele dorme, e ninguém se machuca.']); b.fala(61, null, ['s', 'Os ipês floridos são a coisa mais bonita desta mata.'], ['b', 'E as folhas são as mais traiçoeiras!']); b.fala(130, null, ['b', 'Olhe a casa da mamãe! Chegamos!'], ['s', 'Limpe as patas antes de entrar.']); b.fala(92, null, ['b', 'Pai, aquela vespa me encarou.'], ['s', 'Ela tem ferrão, filho. Você tem um lacinho.']);
    // a clareira dos cogumelos
    b.abre(97, 50);
    b.cai(98.2, 2.8, 2); b.p(101.6, 2.4, 3.8); b.o(101.8, 3.8, 2); b.g(105, 9, 3); b.cp(106, 3); b.e('ourico', 109.4, 3, 1.4); b.mola(112.4, 3);
    b.p(114.6, 4, 8.2); b.o(114.8, 8.2, 4); b.cai(119.8, 7.8, 2); b.cai(123.2, 6.8, 2); b.cai(126.4, 5.6, 2); b.e('vespa', 121.5, 10, 1.2); b.o(119.8, 8.8, 2); b.o(126.4, 6.6, 2);
    b.g(116, 10.4, 1); b.e('sapo', 121, 1, 2); b.caixa(3.6, 118, 119); b.mola(125, 1);
    b.g(129.6, 10, 4); b.cp(131, 4); b.e('rua', 135, 4, 2); b.caixa(6.6, 133, 134); b.rac(138, 4); b.bal(142.2, 9.6, 5, 2.4, 4); b.o(141.4, 5.6, 2, .4); b.g(145, 2, 3);
    for (const [x, h] of [[107.6, 3], [118, 1], [132, 4]]) b.d('ipe', x, h, 1);
    b.fala(107, null, ['b', 'Um cogumelo gigante! Posso pular nele?'], ['s', 'Pode. E mire nas folhas lá do alto.']);
  } },
{ nome: 'Pantanal das Capivaras', tema: 'pantanal', larg: 252, dica: 'Capivara dá carona. Jacaré também, mas mergulha',
  faz(b) {
    b.g(0, 15, 1); b.npc(5, 1, 'Buriti', 'As capivaras adoram dar carona. Suba nas costas delas para cruzar a lagoa!');
    b.fala(8, null, ['b', 'O que você está olhando, capivara?'], ['s', 'Benny, não arrume briga com o nosso transporte.']);
    b.o(7, 1, 3); b.mola(11, 1); b.p(12, 4, 6.4); b.o(12, 6.4, 3); b.f(14.6, 6.4);
    b.ag(15, 11); b.lin(18.8, .35, 2.3, 3.4, 0, 6, 0, 'capi'); b.o(18, 2.4, 5, .6);
    b.g(26, 12, 1); b.e('sapo', 31, 1, 2); b.o(28, 1, 3); b.p(33, 3, 3.4); b.o(33, 3.4, 3); b.g(38, 6, 3); b.cp(39, 3);
    b.fala(37, null, ['s', 'Conte o tempo do balanço e pule na volta. Simples.'], ['b', 'Eu só pulei e deu certo.']);
    b.bal(47.5, 8.5, 5, 2.4, 4.2); b.bal(54, 8.5, 5, 2.4, 4.2, .5); b.ag(44, 14); b.o(46, 4, 3, .5); b.o(52.5, 4, 3, .5);
    b.d('ipe', 2, 1, .9); b.d('ipe', 29, 1, 1); b.d('ipe', 41, 3, .8);
    b.caixa(3.6, 28, 29); b.pet(9.6, 1, 'cenoura'); b.pet(41, 3, 'biscoito');
    b.mais(58);
    b.pet(66.4, 2, 'bife'); b.pet(97.5, 1, 'melancia'); b.pet(128, 2, 'queijo');
    b.caixa(3.6, 32, 33); b.caixa(4.6, 62, 63); b.caixa(3.6, 98, 99);
    b.g(0, 13, 1); b.cp(1.5, 1); b.npc(5, 1, 'Piúva', 'No Pantanal, um jacaré boiando serve de ponte. Pule logo, porque ele mergulha! E cuidado: as piranhas saltam da água.');
    b.o(7, 1, 4); b.ag(13, 17); b.cai(14, .45, 2.8, 'jacare', 1, 2); b.cai(18.4, .45, 2.8, 'jacare', 1, 2); b.cai(22.8, .45, 2.8, 'jacare', 1, 2); b.p(26.8, 1.6, 1.6, 'vitoria');
    b.o(14.4, 1.4, 2); b.o(18.8, 1.4, 2); b.o(23.2, 1.4, 2);
    b.g(30, 10, 1); b.e('sapo', 34, 1, 2); b.cp(31, 1); b.p(35, 2.5, 3.4); b.p(38.5, 2.5, 5.4); b.o(35, 3.4, 2); b.lin(43, 7, 2.4, 2, .5, 5, 0, 'tuiuiu'); b.lin(49.5, 7.6, 2.4, 2, .5, 5, .5, 'tuiuiu'); b.f(46, 9.4); b.o(50, 9, 2);
    b.ag(40, 16); b.p(41.4, 1.7, .8, 'vitoria'); b.p(45, 1.7, .8, 'vitoria'); b.p(48.6, 1.7, .8, 'vitoria'); b.p(52.4, 1.7, .8, 'vitoria');
    b.e('piranha', 43.5, 0, 0); b.e('piranha', 47.2, 0, 0); b.e('piranha', 50.8, 0, 0);
    b.g(56, 13, 2); b.cp(57, 2); b.npc(59.3, 2, 'Piúva', 'O tuiuiú é a maior ave voadora daqui. Pegue carona nas costas dele!'); b.k(68, 2, 5); b.v(65, 2); b.e('ourico', 63.5, 2, 1);
    b.ag(69, 25); b.lin(72, 2.6, 2.6, 2, .4, 5.2, 0, 'tuiuiu'); b.lin(79, 3.2, 2.6, 2, .4, 5.2, .5, 'tuiuiu'); b.p(83.4, 2, 2, 'vitoria'); b.cai(87, .6, 2.8, 'jacare', 1, 2); b.p(91, 1.8, 1.2, 'vitoria');
    b.e('vespa', 75.5, 5.8, 1); b.e('piranha', 86, 0, 0); b.o(72, 4, 3, .5); b.o(78.4, 4.4, 3, .5);
    b.g(94, 9, 1); b.cp(95, 1); b.e('rua', 99, 1, 2); b.o(96, 1, 3); b.mola(101, 1); b.p(103, 3, 6); b.v(104, 6);
    b.ag(103, 21); b.lin(105.8, .4, 2.3, 1.6, 0, 5, 0, 'capi'); b.cai(110.6, .5, 2.8, 'jacare', .9, 2); b.e('piranha', 114.3, 0, 0); b.cai(115.2, .5, 2.8, 'jacare', .9, 2); b.p(119.6, 1.8, 1.2, 'vitoria'); b.e('vespa', 113, 3.6, 1.5); b.o(111, 1.5, 2); b.o(115.6, 1.5, 2);
    b.g(124, 7, 2); b.cp(125, 2); b.o(131, 3.4, 7, 1); b.ag(131, 8); b.e('piranha', 133, 0, 0); b.e('piranha', 136.5, 0, 0); b.p(126.5, 2, 4.4); b.p(130, 1.6, 6.6); b.f(130.3, 6.6); b.g(139, 11, 2); b.fim(145.5, 2);
    for (const [x, h] of [[2, 1], [32, 1], [66, 2], [97, 1], [127, 2], [148, 2]]) b.d('ipe', x, h, .9);
    b.fala(8, null, ['b', 'Um jacaré! Vou enfrentá-lo!'], ['s', 'Você vai apenas pisar nas costas dele, com educação e bem depressa.']); b.fala(57, null, ['b', 'Aquele pássaro é maior do que eu!'], ['s', 'É um tuiuiú. Seja gentil, e ele nos leva.']); b.fala(125, null, ['s', 'Olho nas piranhas: elas saltam sempre no mesmo ritmo.'], ['b', 'Eu é que não vou nadar aqui!']); b.fala(96, null, ['s', 'Capivara, jacaré e vitória-régia: já tracei a nossa rota.'], ['b', 'E eu já estou com fome.']);
    // a baía das capivaras
    b.mais(-58); b.abre(58, 44);
    b.g(58, 9, 1); b.cp(59.5, 1); b.e('sapo', 64, 1, 1.4); b.o(60.5, 1, 3); b.ag(67, 16); b.lin(71, .35, 2.4, 2.2, 0, 6, 0, 'capi'); b.lin(78, .35, 2.4, 2.2, 0, 6, .5, 'capi'); b.e('piranha', 75.2, 0, 0); b.o(70, 2.4, 3, .5); b.o(77, 2.4, 3, .5);
    b.g(83, 8, 1); b.caixa(3.6, 85, 86); b.mola(89, 1); b.d('ipe', 87.6, 1, .9); b.ag(91, 11); b.lin(93.6, 6.4, 2.4, 2, .5, 5, 0, 'tuiuiu'); b.o(93, 7.6, 3, .5);
    b.p(92, 1.8, 1, 'vitoria'); b.p(95.6, 1.8, 1, 'vitoria'); b.p(99.2, 1.8, 1, 'vitoria'); b.e('piranha', 94.4, 0, 0); b.o(98.6, 5, 2);
    b.fala(66, null, ['b', 'Duas capivaras! Uma para cada um!'], ['s', 'Elas vão em sentidos contrários, filho. Pule quando se encontrarem.']);
  } },
{ nome: 'Cachoeira do Véu', tema: 'cachoeira', larg: 26, alt: 85, vert: true, dica: 'Suba até o topo da queda-d\'água',
  faz(b) {
    b.g(0, 26, 0); b.g(0, 3, 93); b.g(23, 3, 93);
    b.npc(5, 0, 'Ingá', 'A pena está lá no topo! Subam pelas pedras. Se caírem de muito alto, a bruma os levará de volta ao último totem.');
    b.p(9, 4, 2, 'pedra'); b.p(15, 4, 4, 'pedra'); b.p(19.4, 3.6, 6, 'pedra'); b.p(13, 3, 7.6, 'pedra'); b.p(7.5, 3, 9, 'pedra'); b.p(3, 3.4, 11, 'pedra');
    b.pet(16.5, 4, 'biscoito'); b.pet(8.5, 9, 'cenoura'); b.pet(17.6, 20, 'bife'); b.pet(6.6, 32.6, 'queijo'); b.pet(10, 46.4, 'melancia');
    b.o(9.5, 2, 3); b.o(15.5, 4, 3); b.o(13, 7.6, 3); b.f(21.5, 6); b.cp(3.6, 11); b.e('sapo', 17, 4, .8);
    b.npc(5.2, 11, 'Ingá', 'Toras descem com a água. Pule de uma para a outra, mais rápido do que elas caem!');
    for (let i = 0; i < 4; i++) { b.tora(8.4, 23, 9, 2.4, 62, i * 3.5); b.tora(12.8, 23, 9, 2.4, 62, i * 3.5 + 1.7); }
    b.p(17.5, 5.5, 20, 'pedra'); b.o(8.8, 14, 2); b.o(13.2, 17, 2); b.cp(21, 20);
    b.npc(19.6, 20, 'Ingá', 'A bruma sobe forte ali à esquerda. Com o Simon planando dentro dela, vocês sobem juntos!');
    b.bruma(9, 5, 14, 34.5); b.o(10, 23, 3); b.o(10, 27, 3); b.o(10, 31, 3); b.e('vespa', 11, 25.5, 2); b.f(15.5, 28); b.p(3, 4.6, 32.6, 'pedra'); b.cp(3.6, 32.6); b.v(5.6, 32.6);
    b.p(9.5, 3, 34.6, 'pedra'); b.p(15, 3, 36.4, 'pedra'); b.p(19.4, 3.6, 38.6, 'pedra'); b.cp(21.6, 38.6); b.p(14, 3, 40.6, 'pedra'); b.p(8.4, 3, 42.6, 'pedra'); b.p(3, 3.6, 44.6, 'pedra'); b.p(9, 3, 46.4, 'pedra');
    b.jato(12.6, 2.2, 34, 44, 3.4, 0); b.jato(6.5, 1.8, 41, 50, 3.4, .5); b.o(15.3, 36.4, 2); b.o(14.3, 40.6, 2); b.o(8.7, 42.6, 2); b.e('vespa', 13, 43.5, 1.5); b.f(4, 47.4);
    b.p(13.5, 9.5, 48.4, 'pedra'); b.cp(21, 48.4); b.rac(17, 48.4);
    // o véu de cima
    b.lin(11, 50.4, 3, 2.6, 0, 5, 0, 'pedra'); b.p(3.4, 3.8, 52.4, 'pedra'); b.o(3.8, 52.4, 3); b.lin(11, 54.4, 3, 2.6, 0, 5, .5, 'pedra'); b.p(18.4, 4.4, 56.4, 'pedra'); b.cp(21.4, 56.4); b.o(10.8, 55.4, 3); b.e('sapo', 5, 52.4, .7);
    b.cai(14.6, 58.2, 2.6, 'folha', .8, 2); b.cai(10.6, 60, 2.6, 'folha', .8, 2); b.cai(6.8, 61.8, 2.6, 'folha', .8, 2); b.o(14.8, 59.2, 2); b.o(10.8, 61, 2); b.p(3, 3.4, 63.6, 'pedra'); b.cp(3.8, 63.6);
    b.bruma(8.4, 4.6, 62, 74); b.o(9.6, 66, 3); b.o(9.6, 70, 3); b.e('vespa', 10.5, 68, 1.8); b.p(14.4, 3, 71.8, 'pedra'); b.p(19.2, 3.8, 73.6, 'pedra'); b.cp(21.4, 73.6); b.v(20, 73.6);
    b.p(13.5, 3, 75.4, 'pedra'); b.p(7.4, 3, 77.2, 'pedra'); b.o(13.8, 75.4, 2); b.o(7.6, 77.2, 2); b.jato(12.2, 2, 72, 82, 3.6, .2); b.p(13.5, 9.5, 79, 'pedra'); b.fim(20, 79);
    b.fala(0, 1.5, ['b', 'É bem alto! Ficou com medo, velho?'], ['s', 'Velho é o seu osso. Acompanhe-me.']); b.fala(0, 11.5, ['b', 'As toras descem, e nós subimos. Adoro!'], ['s', 'Pule para a próxima antes que esta chegue lá embaixo.']); b.fala(0, 20.5, ['s', 'Minhas orelhas foram feitas para esta bruma.'], ['b', 'Exibido!']); b.fala(0, 49, ['b', 'Chegamos ao topo!'], ['s', 'Este é o topo de baixo. O de cima fica lá em cima.']); b.fala(0, 76.5, ['b', 'Já estou vendo a casa da mamãe!'], ['s', 'Respire, filho. Falta só mais um pulo.']); b.fala(0, 33, ['s', 'O jato vem, para e volta. Espere ele parar.'], ['b', 'Esperar é a sua parte, não é?']);
  } },
{ nome: 'Floresta da Noite', tema: 'floresta', larg: 234, escuro: true, dica: 'Siga os vaga-lumes',
  faz(b) {
    b.g(0, 14, 1); b.npc(5, 1, 'Copaíba', 'O Mau-Miau vive num castelo na Sicília. O caminho até o mar passa por aqui: sigam os vaga-lumes e fiquem juntos!');
    b.pet(12.6, 1, 'queijo'); b.pet(31.4, 3, 'bife'); b.pet(75.6, 3, 'biscoito'); b.pet(123, 1, 'melancia'); b.pet(146.4, 3, 'cenoura');
    b.o(7, 1, 3); b.caixa(5.6, 28, 29); b.caixa(4.6, 100, 101); b.caixa(5.6, 143, 144); b.e('ourico', 11, 1, 1.6); b.p(15, 2, 2); b.cai(18.4, 3, 2); b.p(22, 2, 4); b.e('vespa', 20, 5.6, 1.4); b.g(25, 12, 3);
    b.tonel(34, 3, 2.1, 12); b.o(27, 3, 4, 1); b.k(36.5, 3, 5); b.cp(38, 3); b.g(37, 6, 3);
    b.o(43.5, 4.4, 7, 1); b.e('vespa', 47, 3.4, 1.5); b.g(51, 6, 3); b.p(53, 2, 5.4); b.p(56.5, 2, 7.6); b.cai(60, 9.4, 2); b.f(60.5, 9.4);
    b.bal(60.5, 8, 5, 2.2, 3.8); b.bal(67, 8, 5, 2.2, 3.8, .5); b.g(71, 11, 3); b.cp(72, 3); b.e('rua', 76.5, 3, 1.4); b.k(79.6, 3, 5); b.v(81, 3);
    b.npc(74, 3, 'Copaíba', 'Já ouço o ronronar dele. Coragem, está perto!');
    b.cai(83, 3.4, 1.8); b.cai(86.4, 4.2, 1.8); b.cai(89.8, 5, 1.8); b.p(93, 3, 5.6); b.e('vespa', 91.5, 7.4, 1); b.o(83.3, 4.4, 2); b.o(89.8, 6, 2); b.f(94, 7.6);
    b.g(97, 9, 2); b.cp(98, 2); b.e('rua', 102, 2, 1.6); b.mola(104.5, 2); b.p(106.5, 3, 7.4); b.o(106.7, 7.4, 3); b.p(111, 3, 7.4); b.p(115.5, 3, 7); b.f(116.5, 7); b.g(109, 11, 1); b.e('ourico', 113, 1, 2); b.k(119, 1, 5);
    b.g(120, 6, 1); b.cp(121, 1); b.g(126, 5, 3); b.o(131.5, 4.4, 7, 1); b.g(139, 47, 3); b.tonel(149.8, 3, 1.8, 13); b.k(152.6, 3, 5); b.o(142, 3, 4, 1); b.cp(155.5, 3); b.v(157, 3); b.fim(182.6, 3);
    b.cap('nico', 160, 15, 3, ['n', 'Eu sou o Nico. O Don mandou um recado: daqui, ninguém passa.'], ['b', 'Finalmente, alguém do meu tamanho!'], ['s', 'Do seu tamanho? Pule por cima e deixe a parede bater nele.']);
    for (let i = 0; i < 36; i++) b.d('luz', 6 + i * 4.2, 3.5 + (i * 7 % 5) * .8, 1);
    b.fala(8, null, ['b', 'Eu não estou com medo do escuro. Quem está é você!'], ['s', 'Claro, filho. Fique perto de mim mesmo assim.']); b.fala(44, null, ['b', 'Esses vaga-lumes estão piscando para mim.'], ['s', 'Estão mostrando o caminho. Vá atrás deles.']); b.fala(98, null, ['s', 'Silêncio. Há alguém grande lá na frente.'], ['b', 'Maior do que a minha coragem? Duvido!']); b.fala(122, null, ['b', 'Senti cheiro de gato. É agora!'], ['s', 'É agora. E é com estratégia.']);
    // o brejo dos vaga-lumes
    b.abre(97, 48);
    b.g(97, 8, 2); b.cp(98, 2); b.e('ourico', 102, 2, 1.4); b.ag(105, 12); b.lin(107.6, 3, 2.4, 1.4, 0, 4.4); b.lin(112.8, 3.8, 2.4, 1.4, 0, 4.4, .5); b.o(107, 4.4, 3, .4); b.o(112.4, 5.2, 3, .4);
    b.g(117, 9, 4); b.tonel(124.6, 4, 2.2, 9); b.o(118, 4, 3, 1); b.g(126, 7, 2); b.rac(127, 2); b.e('vespa', 129.4, 5, 1.4); b.mola(131.4, 2); b.p(133.6, 3, 7.6); b.o(133.8, 7.6, 3); b.cai(137.8, 7, 2); b.cai(141.2, 5.8, 2); b.o(137.8, 8, 2);
    b.g(133, 12, 1); b.e('rua', 138, 1, 2); b.caixa(3.6, 135, 136); for (let i = 0; i < 12; i++) b.d('luz', 98 + i * 4, 4 + (i * 5 % 4) * .9, 1);
    b.fala(104, null, ['b', 'Pai, o chão está fazendo glub-glub.'], ['s', 'É o brejo. Fique nas tábuas, e o brejo não fica em você.']);
  } },
{ nome: 'Oficina do Pavan', tema: 'franca', larg: 292, dica: 'Elevadores, esteiras e prensas: a oficina é enorme',
  faz(b) {
    b.g(0, 22, 1); b.npc(5, 1, 'Ingá', 'Vim escondido na mala da tia Paula! Bem-vindos à França. A oficina do Pavan fica no fim desta rua.');
    b.pet(20, 1, 'queijo'); b.pet(48.5, 3, 'biscoito'); b.pet(85, 3, 'cenoura'); b.pet(108, 3, 'bife'); b.pet(146, 3, 'melancia');
    b.o(9, 1, 4); b.caixa(4.6, 12, 13); b.e('rua', 16.5, 1, 1.8);
    b.lin(23.6, 1.4, 3, 0, 3, 4, 0, 'elevador'); b.o(24, 5.4, 2); b.g(28, 11.5, 4); b.cp(29, 4); b.sabao(31, 5, 4); b.e('rua', 35, 4, 1.6);
    b.p(40.2, 2.4, 4.6); b.o(40.4, 4.6, 2); b.g(43.5, 19, 3); b.cp(44.5, 3); b.o(46, 3, 3, 1); b.p(48, 3, 5.6); b.p(52, 2.5, 7.8); b.f(52.7, 7.8);
    b.tonel(56, 3, 2.1, 12); b.k(58.5, 3, 5); b.cp(60.5, 3);
    b.bal(68, 9, 5, 2.4, 3.8); b.bal(74, 9, 5, 2.4, 3.8, .5); b.o(67.4, 4.8, 2); b.o(73.4, 4.8, 2);
    b.g(78, 12, 3); b.cp(79, 3); b.caixa(5.6, 82, 83); b.e('rua', 84, 3, 1.8); b.v(88, 3);
    b.o(90.6, 4.4, 7, 1); b.g(98, 13.4, 3); b.cp(99, 3); b.p(100.6, 2, 5.6); b.p(103.6, 2, 7.8); b.f(104.1, 7.8); b.e('rua', 107, 3, 1.8);
    b.lin(113, 2.4, 3, 0, 3.6, 4, 0, 'elevador'); b.lin(118, 3.4, 3, 0, 3.6, 4, .5, 'elevador'); b.o(113.4, 7.4, 2); b.f(119, 8.8);
    b.g(122.4, 11, 6); b.cp(123.5, 6); b.e('rua', 128.5, 6, 1.8); b.o(126, 6, 4, 1);
    b.g(133.4, 15.6, 3); b.g(149, 36.4, 3); b.sabao(136.5, 7, 3); b.caixa(5.6, 138, 139); b.e('rua', 142, 3, 1.6); b.cp(149.5, 3); b.v(151, 3);
    b.cap('croissant', 155, 16, 3, ['c', 'Bem-vindos à minha oficina. Daqui, vocês só saem de guincho!'], ['b', 'Eu desmonto você em dois minutos!'], ['s', 'Pule os pneus que rolarem, filho. E espere ele dar ordens.']); b.L.cap.dur = 1;
    b.fim(178.6, 3); for (const x of [7.5, 31, 62, 80.5, 109, 125, 135]) b.d('poste', x, x < 22 ? 1 : x < 40 ? 4 : x > 122 && x < 133 ? 6 : 3, 1); for (const [x, h] of [[19, 1], [38, 4], [87, 3], [101.5, 3], [131.5, 6], [147.5, 3]]) b.d('pneus', x, h, 1);
    b.fala(8, null, ['b', 'Que cheiro de pão quentinho!'], ['s', 'Foco, filho. Primeiro, a oficina. Depois, a padaria.']); b.fala(20.6, null, ['s', 'Um elevador de carros. Espere ele descer.'], ['b', 'Esperar é com você. Eu pulo!']); b.fala(62, null, ['b', 'Posso balançar aí para sempre?'], ['s', 'Pode, se a mamãe esperar.']); b.fala(89, null, ['s', 'Planando daqui, dá até para ver a torre.'], ['b', 'Ela é maior do que o meu osso!']); b.fala(134.5, null, ['b', 'Estou ouvindo miados. Muitos miados.'], ['s', 'É a gangue inteira. Fique ao meu lado.']);
    // dentro da oficina: elevadores, linha de montagem, guindastes, solda e depósito de pneus
    b.abre(149, 110); b.d('oficina', 144.6, 3, 1.35); b.galpao(148.4, 135, 19);
    b.g(149, 12, 3); b.cp(152, 3); b.o(153.4, 3, 3); b.caixa(5.6, 155, 156); b.e('rua', 157.4, 3, 1.6); b.npc(151, 3, 'Ingá', 'Que lugar enorme! Cuidado com as prensas: elas tremem antes de descer. E a esteira empurra para trás!');
    b.lin(162.4, 3.8, 3, 0, 2.4, 4.2, 0, 'elevador'); b.lin(167, 5.2, 3, 0, 2.4, 4.2, .5, 'elevador'); b.o(162.8, 7.4, 2); b.o(167.4, 8.8, 2);
    b.g(171, 13, 6.5); b.esteira(172, 11, 6.5, -95); b.prensa(174.6, 2, 6.5, 5, 3, 0); b.prensa(179.4, 2, 6.5, 5, 3, .5); b.o(177.2, 6.5, 2); b.o(182, 6.5, 2);
    b.g(184, 13, 3); b.cp(185.4, 3); b.rac(187, 3); b.e('rua', 190.4, 3, 2); b.caixa(5.6, 189, 190); b.mola(195, 3); b.p(197.4, 3, 8.4); b.o(197.6, 8.4, 3);
    b.lin(203, 7.6, 2.6, 1.8, 0, 4.6, 0, 'gancho'); b.lin(209.4, 7.6, 2.6, 1.8, 0, 4.6, .5, 'gancho'); b.o(202.6, 9, 3, .4); b.o(209, 9, 3, .4); b.g(197, 16, 1); b.sabao(199, 6, 1); b.e('rua', 207, 1, 2); b.mola(211.4, 1);
    b.g(213, 16, 6); b.cp(214.5, 6); b.chuva(218, 1.5, 6, 11.5, 2.9, 0); b.chuva(222.4, 1.5, 6, 11.5, 2.9, .5); b.o(220, 6, 2); b.k(226.4, 6, 5); b.d('pneus', 216.4, 6);
    b.g(229, 15, 3); b.esteira(230, 13, 3, 95); b.prensa(233, 2, 3, 5.5, 2.8, 0); b.prensa(238, 2, 3, 5.5, 2.8, .4); b.o(235.6, 3, 2);
    b.g(247, 12, 3); b.cp(248, 3); b.tonel(256.4, 3, 2, 9); b.k(258, 3, 5); b.o(250, 3, 3, 1); b.d('pneus', 254, 3);
    b.fala(150, null, ['b', 'Por dentro é ainda maior!'], ['s', 'E mais perigosa. Ande com calma, e olhe para cima.']);
    b.fala(170, null, ['b', 'O chão está andando para trás!'], ['s', 'É uma esteira. Passe quando a prensa subir.']);
    b.fala(196.4, null, ['s', 'Guindastes. Pule de gancho em gancho.'], ['b', 'Estou me sentindo um macaco!']);
    b.fala(228.6, null, ['b', 'Essa agora empurra para a frente. Obrigado!'], ['s', 'Para a frente e para dentro da prensa. Atenção!']);
  } },
{ nome: 'Porto dos Sicilianos', tema: 'sicilia', larg: 236, dica: 'Eles rosnam antes de correr. Pule na hora certa',
  faz(b) {
    b.g(0, 16, 1); b.npc(5, 1, 'Ingá', 'Bem-vindos ao sul da Itália! Aqui manda a gangue dos Sicilianos, os cães do Cannolo. Quando um deles parar e rosnar, prepare o pulo!');
    b.pet(15, 1, 'queijo'); b.pet(48.6, 2, 'bife'); b.pet(104, 3, 'cenoura'); b.pet(134.4, 3, 'biscoito'); b.pet(170, 4, 'melancia');
    b.o(8, 1, 3); b.caixa(3.6, 10, 11); b.e('sici', 13, 1, 2.2); b.g(16, 7, 2); b.p(17.6, 3, 4.6, 'varal'); b.p(21.4, 3, 6.6, 'varal'); b.o(17.8, 4.6, 3); b.f(22.4, 6.6);
    b.ag(23, 21, .2); b.lin(26, .7, 3.2, 1.7, 0, 5, 0, 'barco'); b.lin(33, .7, 3.2, 1.7, 0, 5, .5, 'barco'); b.p(39, 2.6, 1.6); b.o(26.2, 2.4, 3, .5); b.o(33.2, 2.4, 3, .5); b.e('gaivota', 36, 4.6, 1.6);
    b.g(44, 14, 2); b.cp(45, 2); b.caixa(4.6, 51, 52); b.e('lamb', 53, 2, 3.4); b.o(49.6, 2, 3, 1); b.d('limoeiro', 47, 2);
    b.g(60, 6, 4); b.g(68, 6, 5.5); b.g(76, 6, 7); b.o(61, 4, 3); b.e('sici', 71, 5.5, 1.8); b.o(77, 7, 3); b.p(82.6, 3, 8.8, 'varal'); b.p(86.8, 3, 10.4, 'varal'); b.o(82.8, 8.8, 3); b.f(87.8, 10.4);
    b.g(84, 16, 3); b.cp(85, 3); b.rac(87, 3); b.o(89, 3, 4, 1); b.tonel(97.2, 3, 2.2, 11); b.k(99, 3, 5); b.d('casarao', 91, 3);
    b.g(100, 6, 3); b.cp(101.5, 3); b.ag(106, 14, .2); b.bal(109.2, 9, 5, 2.4, 4); b.bal(115.6, 9, 5, 2.4, 4, .5); b.o(108.4, 5, 3, .4); b.o(114.8, 5, 3, .4);
    b.g(120, 16, 3); b.caixa(5.6, 123, 124); b.e('sici', 125, 3, 2.4); b.e('lamb', 131.4, 3, 2.6); b.p(126.6, 3, 5.6, 'varal'); b.o(126.8, 5.6, 3); b.d('limoeiro', 121.6, 3);
    b.g(138, 20, 4); b.cp(139, 4); b.npc(140.6, 4, 'Ingá', 'O vulcão Etna fica do outro lado do mar, mas o calor chega até aqui. Espere o vapor baixar e corra!');
    b.chuva(144, 1.6, 4, 9.5, 3, 0); b.chuva(148.4, 1.6, 4, 9.5, 3, .33); b.chuva(152.8, 1.6, 4, 9.5, 3, .66); b.o(146, 4, 2); b.o(150.4, 4, 2); b.v(155.6, 4);
    b.o(158.6, 5.4, 7, 1); b.g(165, 10, 4); b.cp(166, 4); b.rac(168, 4); b.k(173.4, 4, 5); b.cai(176, 4.8, 2, 'telha', .7, 2); b.cai(179.4, 5.8, 2, 'telha', .7, 2); b.cai(182.8, 6.6, 2, 'telha', .7, 2); b.o(176, 5.8, 2); b.o(182.8, 7.6, 2); b.f(179.9, 8.4); b.e('gaivota', 183, 9.4, 1.2);
    b.g(186.4, 50, 4); b.e('sici', 191, 4, 2.4); b.e('lamb', 195.6, 4, 1.8); b.cp(199, 4); b.v(201, 4); b.d('casarao', 188.6, 4); b.d('limoeiro', 202, 4); b.d('limoeiro', 224.4, 4);
    b.cap('cannolo', 204, 17, 4, ['k', 'Alto lá! Eu sou o Cannolo, chefe dos Sicilianos. A chave do castelo está comigo!'], ['b', 'Uma gangue de cachorros? Podíamos ser amigos!'], ['s', 'Primeiro, a chave. Quando ele cansar de pular, será a nossa vez.']);
    b.fim(231, 4);
    b.fala(8, null, ['b', 'Pai, aqueles cachorros usam boina!'], ['s', 'São os Sicilianos. Educação, filho, e olho vivo.']);
    b.fala(24, null, ['s', 'Os barcos vão e voltam com a maré.'], ['b', 'E eu vou de primeira classe!']);
    b.fala(47, null, ['b', 'Um cachorro de lambreta! Eu também quero uma!'], ['s', 'Quando você tiver idade. Agora, pule.']);
    b.fala(61, null, ['s', 'Telhados, varais e cheiro de limão. Que lugar bonito.'], ['b', 'E ninguém recolheu a roupa!']);
    b.fala(159, null, ['s', 'Do outro lado do mar fica a Sicília. E o castelo.'], ['b', 'Então, falta só um pulo!']);
  } },
{ nome: 'Castelo na Sicília', tema: 'castelo', larg: 166, chefe: true, arena: 140, dica: 'Os guardas têm sombrinha: use a cabeçada ou o latido',
  faz(b) {
    b.g(0, 14, 1); b.npc(5, 1, 'Ingá', 'É aqui! Os guardas do Don usam sombrinhas, e pular em cima não adianta. Use a cabeçada do Benny ou o latido do Simon!');
    b.pet(27, 4, 'biscoito'); b.pet(57, 4, 'cenoura'); b.pet(79.6, 6, 'queijo'); b.pet(113, 3, 'bife'); b.pet(152.5, 1, 'melancia');
    b.e('guarda', 10.6, 1, 1.8); b.o(7, 1, 3); b.g(14, 6, 2.5); b.g(20, 9, 4); b.caixa(6.6, 23, 24); b.e('guarda', 25, 4, 1.8); b.o(15, 2.5, 3); b.d('armadura', 21.4, 4);
    b.bal(32, 10.4, 5, 2.4, 4, 0, 'lustre'); b.bal(38.4, 10.4, 5, 2.4, 4, .5, 'lustre'); b.o(31.2, 6.4, 3, .4); b.o(37.6, 6.4, 3, .4);
    b.g(42, 12, 4); b.cp(43, 4); b.o(45, 4, 4, 1); b.tonel(51.4, 4, 2.1, 10); b.k(53, 4, 5); b.g(54, 5, 4); b.d('armadura', 55.4, 4);
    b.cai(60.2, 4.8, 2.2, 'livro', .7, 2); b.cai(63.7, 5.8, 2.2, 'livro', .7, 2); b.cai(67.2, 6.6, 2.2, 'livro', .7, 2); b.o(60.4, 5.8, 2); b.o(63.9, 6.8, 2); b.o(67.4, 7.6, 2);
    b.g(70.6, 11, 6); b.cp(71.6, 6); b.prensa(74, 1.8, 6, 5, 2.8, 0); b.prensa(77.6, 1.8, 6, 5, 2.8, .45); b.rac(72.8, 6);
    b.lin(84.6, 7, 3, 1.6, .8, 5, 0, 'tapete'); b.lin(91.4, 7.8, 3, 1.6, .8, 5, .5, 'tapete'); b.o(84.6, 8.8, 3, .4); b.o(91.4, 9.6, 3, .4);
    b.g(96.4, 13, 6); b.cp(97.4, 6); b.e('guarda', 101, 6, 1.8); b.e('guarda', 105.4, 6, 1.6); b.caixa(8.6, 102, 103); b.v(107.6, 6); b.d('armadura', 99, 6);
    b.g(109.4, 30.6, 3); b.cp(111, 3); b.rac(114.6, 3);
    b.cap('gemeos', 117, 16, 3, ['r', 'Eu sou o Ravióli!'], ['g', 'E eu, o Rigatoni! Guarda-costas do Don.'], ['s', 'Eles atacam juntos. Pule, e deixe que um bata no outro.']);
    b.cp(135.6, 3); b.v(137.6, 3); b.porta(139.5, 3);
    const A = 140; b.g(A, 26, 1); b.g(A + 25.4, 3, 30); b.p(A + 4, 3.4, 3.6); b.p(A + 18.6, 3.4, 3.6); b.cp(A + 3, 1); b.v(A + 5, 3.6); b.rac(A + 23, 1); b.e('guarda', A + 6, 1, 2.4, 3); b.e('guarda', A + 19, 1, 2.4, 1);
    b.fala(8, null, ['b', 'Que castelo grande! E que tapete fofinho!'], ['s', 'Não se deite nele, filho. É uma armadilha para cachorros.']);
    b.fala(30, null, ['s', 'Os lustres balançam no mesmo ritmo. Conte e pule.'], ['b', 'Um, dois e... já!']);
    b.fala(83, null, ['b', 'Um tapete que voa! Sem precisar de cauda!'], ['s', 'Segure as orelhas, e não olhe para baixo.']);
    b.fala(134.6, null, ['s', 'Atrás daquela porta está o Don.'], ['b', 'Juntos, pai?'], ['s', 'Sempre juntos, filho.']);
    b.fala(A + 1.4, null, ['m', 'Vocês entram na minha casa e não trazem nem um peixinho... Isso me entristece.'], ['b', 'Desça daí, bola de pelo!'], ['s', 'Deixe ele jogar. Quando o barril dourado parar no chão, será a sua vez, filho.']);
  } }
];

// a ração entra pela posição final, na segunda e na última parte de cada fase
const RACAO = [[[64, 5], [165, 4]], [[56, 2], [171.4, 3]], [[48, 1], [95, 2]], [[111, 1], [163.3, 2], [201, 1]], [[20, 38.6]], [[54, 3], [147.9, 2], [191, 3]], [[61.6, 3], [124.8, 6], [261, 3]], [], []];
// item: acessório do Ateliê da Gigi (morango: +1 vida; vento: mais fôlego e planeio; ima: atrai ossinhos; estrela: escudo nos totens)
function criaMundo(n, facil, ponto, item) {
  const F = FASES[n], b = construtor(); F.faz(b);
  for (const [x, h] of RACAO[n]) b.L.it.push({ k: 'racao', x: (x + .5) * T, y: -(h + .55) * T });
  b.L.cp.sort((p, q) => F.vert ? q.y - p.y : p.x - q.x);
  const L = b.L, w = { fixo: { n, F, L, cxs: L.sol.filter(s => s.cx), maxHp: (facil ? 5 : 3) + (item === 'morango' ? 1 : 0), facil, item, folego: item === 'vento' ? 1.75 : 1.1 } };
  w.t = 0; w.tick = 0; w.ossos = 0; w.penas = [0, 0, 0]; w.quedas = 0; w.cp = -1; w.venceu = 0; w.tr = 0;
  w.quebra = {}; w.usou = {}; w.pego = {}; w.bar = []; w.ev = [];
  w.mov = L.mov.map(m => ({ x: m.x0, y: m.y0, c: -1, on: 1 }));
  w.en = L.en.map(e => ({ x: e.x0, y: e.y0, d: 1, son: 0, morto: 0, vy: 0, c: 0 }));
  w.mola = L.it.map(() => 0);
  w.p = { x: 3 * T, y: L.sol[0].y - (F.chefe ? 0 : 0), vx: 0, vy: 0, f: 1, on: 1, who: 'simon', coy: 0, buf: 0, dash: 0, cd: 0, ar: 1, inv: 0, hp: w.fixo.maxHp, pl: 0, lat: 0, anda: 0, m: -1, kj: 0, rola: 0, senta: 0, corr: 0, voo: 0, voa: 0, rosna: 0, desc: 0, esc: 0, al: 0, emp: 0 };
  w.ben = { t: 0, x: 0, y: 0, f: 1, de: 0, prox: 0, vezes: 0, q: 0 }; // Benício
  for (const q of L.it) if (q.k === 'fim') L.deco.push({ t: 'paula', x: q.x - 190, y: q.y + 1.7 * T, s: 1 });
  w.off = 0; w.pet = 0; w.fixo.pets = L.it.filter(q => q.k === 'pet').length;
  let np = 0; L.it.forEach(i => { if (i.k === 'pena') i.i = np++; });
  if (F.chefe) w.gato = { a: F.arena, on: 0, x: (F.arena + 13) * T, y: -5.9 * T, hp: 4, t: 0, prox: 2.2, i: 0, dor: 0, bra: 0 };
  if (L.cap) w.cap = capNovo(L.cap); w.pao = [];
  if (ponto >= 0 && L.cp[ponto]) { w.cp = ponto; w.p.x = L.cp[ponto].x; w.p.y = L.cp[ponto].y; }
  w.seg = { x: w.p.x, y: w.p.y };
  w.rastro = Array.from({ length: 22 }, (_, i) => ({ x: w.p.x - i * 2, y: w.p.y, f: 1, on: 1, a: 0, vy: 0 }));
  for (let i = 0; i < L.mov.length; i++) poeMov(w, i);
  return w;
}

/* Benício chega de pipa quando resta uma vida só, ou a cada duas derrotas na fase.
   t: 0 fora; até 1.2 chega; até 4.6 acompanha; até 6 vai embora. Depois descansa 35 s. */
function benicio(w) {
  const b = w.ben, p = w.p;
  if (!b.t) {
    if (w.venceu || w.t < b.prox || p.inv > .8 || !(p.hp === 1 || w.quedas >= b.q + 2)) return;
    b.t = DT; b.de = -p.f; b.f = p.f; b.x = p.x + b.de * 620; b.y = p.y - 420; b.q = w.quedas; b.vezes++; w.ev.push('benchega'); return;
  }
  const a = b.t; b.t += DT;
  if (b.t < 4.6) { const k = b.t < 1.2 ? .075 : .1; b.x += (p.x + b.de * 78 - b.x) * k; b.y += (p.y - 52 - b.y) * k; b.f = -b.de; }
  else { b.f = b.de; b.x += b.de * 330 * DT; b.y -= 300 * DT; }
  if (a < 1.2 && b.t >= 1.2) { if (p.hp < w.fixo.maxHp) p.hp++; p.esc = 6; w.en.forEach(q => { if (!q.morto && Math.abs(q.x - p.x) < 520 && Math.abs(q.y - p.y) < 320) q.son = Math.max(q.son, 6); }); w.ev.push('benajuda'); }
  if (b.t > 6) { b.t = 0; b.prox = w.t + 35; }
}

const FESTA = { osso: .35, surpresa: .6, pet: 1.1, vida: 1.2, racao: 1.6, pena: 1.6, cp: 1.2, benajuda: 1.6, capfim: 2, miau: 1 };
const capNovo = C => ({ x: C.b - 2.4 * T, y: C.y, hp: 3, st: 'espera', t: 0, d: -1, n: 0, pulo: 0 });

function poeMov(w, i) {
  const m = w.fixo.L.mov[i], s = w.mov[i], t = w.t;
  if (m.m === 'lin') { const a = (t / m.per + m.ph) * 6.28318; s.x = m.x0 + Math.sin(a) * m.dx; s.y = m.y0 + Math.cos(a) * m.dy; s.f = Math.cos(a) >= 0 ? 1 : -1; }
  else if (m.m === 'bal') { const a = Math.sin((t / m.per + m.ph) * 6.28318) * .5; s.a = a; s.x = m.x0 + Math.sin(a) * m.R - m.w / 2; s.y = m.y0 + Math.cos(a) * m.R; }
  else if (m.m === 'tora') { s.y = m.y0 + ((t * m.v + m.ph * T) % m.L); s.x = m.x0; }
  else { // cai: espera, afunda e volta
    if (s.c >= 0) { s.c += DT; if (s.c > m.esp + m.volta) { s.c = -1; s.on = 1; s.y = m.y0; } else if (s.c > m.esp) { const d = s.c - m.esp; s.y = m.y0 + d * d * 500; if (d > .22) s.on = 0; } else s.y = m.y0 + (m.t === 'jacare' ? s.c * 7 : 0); }
    else s.y = m.y0;
  }
}

function fere(w, dx) {
  const p = w.p; if (p.inv > 0 || p.esc > 0 || w.venceu) return;
  p.hp--; p.inv = 1.5; p.vy = -420; p.vx = dx * 260; p.kj = .22; p.dash = 0; w.ev.push('dor'); w.tr = .25;
  if (p.hp <= 0) volta(w, 1);
}
function volta(w, cheio) {
  const p = w.p, c = w.cp >= 0 ? w.fixo.L.cp[w.cp] : null;
  if (cheio) { p.hp = w.fixo.maxHp; w.quedas++; w.ev.push('caiu'); if (w.gato) { w.gato.prox = 2.5; } w.bar.length = 0; w.pao.length = 0; if (w.cap && w.cap.st !== 'fim') w.cap = capNovo(w.fixo.L.cap); }
  p.x = c ? c.x : 3 * T; p.y = c ? c.y : w.fixo.L.sol[0].y; p.vx = p.vy = 0; p.inv = 1.6; p.dash = p.kj = 0; p.m = -1; if (w.gato) w.gato.on = p.x > w.gato.a * T ? 1 : 0; w.seg = { x: p.x, y: p.y }; refaz(w);
}
function refaz(w) { for (const r of w.rastro) { r.x = w.p.x; r.y = w.p.y; r.on = 1; r.vy = 0; } w.off = 0; }
// há chão firme e livre em x, na altura do herói?
function firme(w, x) {
  const L = w.fixo.L, p = w.p, em = (s, l) => x > s.x + 8 && x < s.x + l - 8;
  if (L.sol.some(s => vivo(w, s) && x + 16 > s.x && x - 16 < s.x + s.w && p.y > s.y + 1 && p.y - 42 < s.y + s.h)) return false;
  return p.m >= 0 ? em(w.mov[p.m], L.mov[p.m].w) : chao(w, x, p.y - 2, p.y + 2) !== null || L.pl.some(s => Math.abs(s.y - p.y) < 2 && em(s, s.w));
}
const vivo = (w, s) => s.pt === 'g' ? !!w.gato.on : s.pt ? (s.pt === 's' ? w.cap.st !== 'fim' : w.cap.st !== 'espera' && w.cap.st !== 'fim') : !s.cx || !w.quebra[s.cx];
function chao(w, x, y0, y1) { // topo mais alto sob x entre y0 e y1
  let m = null; for (const s of w.fixo.L.sol) if (vivo(w, s) && x > s.x && x < s.x + s.w && s.y >= y0 && s.y <= y1 && (m === null || s.y < m)) m = s.y;
  return m;
}

// prensa: 0 lá em cima, 1 no chão. Treme antes de descer
const prensaK = (q, t) => { const f = (t / q.per + q.ph) % 1; return f < .55 ? 0 : f < .62 ? (f - .55) / .07 : f < .75 ? 1 : 1 - (f - .75) / .25; };
/* Cannolo pula em cima de vocês, espalha limões e se cansa no terceiro pulo.
   Ravióli e Rigatoni (um é o espelho do outro) correm para o meio e trombam. */
function capangaSul(w, g, C, muda) {
  const p = w.p, meio = (C.a + C.b) / 2;
  if (C.k === 'cannolo') {
    if (g.st === 'mira') { g.d = p.x < g.x ? -1 : 1; if (g.t <= 0) { g.x0 = g.x; g.x1 = Math.max(C.a + 60, Math.min(C.b - 60, p.x)); muda('salta', .85); w.ev.push('mola'); } }
    else if (g.st === 'salta') { const u = Math.min(1, 1 - g.t / .85); g.x = g.x0 + (g.x1 - g.x0) * u; g.pulo = Math.sin(u * Math.PI) * 200; if (g.t <= 0) { g.pulo = 0; g.n++; w.ev.push('quebra'); w.tr = .22; if (g.n >= 3) { g.n = 0; muda('tonto', 2.7); } else { for (const l of [-1, 1]) w.pao.push({ x: g.x + l * 40, y: C.y - 17, vx: l * (210 + (3 - g.hp) * 30), vy: 0, a: 0, rola: 1 }); muda('mira', .95 - (3 - g.hp) * .12); } } }
    else if (g.t <= 0) muda('mira', .8);
    return;
  }
  if (g.st === 'joga') { g.d = -1; if (g.t <= 0) muda('mira', .8); }
  else if (g.st === 'mira') { if (g.t <= 0) { muda('corre', 9); w.ev.push('dash'); } }
  else if (g.st === 'corre') { g.x -= (350 + (3 - g.hp) * 45) * DT; if (g.x < meio + 34) { g.x = meio + 34; muda('tonto', 2.6); w.ev.push('quebra'); w.tr = .35; } }
  else if (g.st === 'volta') { g.d = 1; g.x += 420 * DT; if (g.x > C.b - 50) { muda('joga', 1.5); for (const l of [-1, 1]) w.pao.push({ x: l < 0 ? C.b - 90 : C.a + 90, y: C.y - 17, vx: l * (200 + (3 - g.hp) * 25), vy: 0, a: 0, rola: 1 }); w.ev.push('joga'); } }
  else if (g.t <= 0) muda('volta', 3);
}

/* Croissant joga pneus e se distrai dando ordens à gangue. Nico investe até bater na parede. */
function capanga(w, e, y0) {
  const g = w.cap, C = w.fixo.L.cap, p = w.p, nico = C.k === 'nico', sul = C.k === 'cannolo' || C.k === 'gemeos', dois = C.k === 'gemeos', inicio = dois ? 'volta' : sul || nico ? 'mira' : 'anda', muda = (st, t) => { g.st = st; g.t = t; };
  if (g.st === 'fim') return;
  if (g.st === 'espera') { if (p.x > C.a + 60 && p.x < C.b && p.y > C.y - 9 * T) { muda('fala', 3.4); w.ev.push('capanga'); } return; }
  g.t -= DT; const mole = g.st === 'tonto' || g.st === 'plano', bravo = dois ? g.st === 'corre' : ['anda', 'mira', 'corre', 'salta'].includes(g.st);
  if (g.st === 'fala') { g.d = dois || p.x < g.x ? -1 : 1; if (g.t <= 0) muda(inicio, nico || sul ? .9 : 1.2); }
  else if (g.st === 'dor') { g.x += g.fuga * DT; g.pulo = Math.max(0, Math.sin((1 - g.t) * Math.PI)) * 120; if (g.t <= 0) { g.pulo = 0; g.n = 0; if (g.hp <= 0) { muda('fim', 0); w.pao.length = 0; w.ev.push('capfim'); } else muda(inicio, .9); } }
  else if (sul) capangaSul(w, g, C, muda);
  else if (nico) {
    if (g.st === 'mira') { g.d = p.x < g.x ? -1 : 1; if (g.t <= 0) { muda('corre', 9); w.ev.push('dash'); } }
    else if (g.st === 'corre') { g.x += g.d * (430 + (3 - g.hp) * 60) * DT; if (g.x < C.a + 46 || g.x > C.b - 46) { muda('tonto', 2.3); w.ev.push('quebra'); w.tr = .35; } }
    else if (g.t <= 0) muda('mira', .75);
  } else if (g.st === 'anda') {
    const dx = p.x - g.x; g.d = dx < 0 ? -1 : 1; const longe = Math.abs(dx); if (longe < 230) g.x -= g.d * 80 * DT; else if (longe > 330) g.x += g.d * 80 * DT;
    if (p.lat > .36 && longe < 300) { muda('plano', 2.8); w.ev.push('plano'); }
    else if (g.t <= 0) { if (g.n >= 3) { muda('plano', 2.8); w.ev.push('plano'); } else { g.n++; g.t = (C.dur ? 1 : 1.15) - (3 - g.hp) * .15; if (C.dur && g.n % 2) w.pao.push({ x: g.x + g.d * 26, y: C.y - 17, vx: g.d * (300 + (3 - g.hp) * 35), vy: 0, a: 0, rola: 1 }); else w.pao.push({ x: g.x + g.d * 20, y: g.y - 60, vx: Math.max(-420, Math.min(420, dx / .95)), vy: -560, a: 0 }); w.ev.push('joga'); } }
  } else if (g.t <= 0) { g.n = 0; muda('anda', .6); }
  g.x = Math.max(C.a + 44, Math.min(C.b - 44, g.x));
  const larg = nico ? 58 : dois ? 34 : sul ? 50 : 40, alt = nico ? 74 : sul ? 80 : 66, gy = g.y - g.pulo;
  if (g.st !== 'dor' && g.st !== 'fim' && g.st !== 'fala' && g.st !== 'volta') for (const X of dois ? [g.x, C.a + C.b - g.x] : [g.x]) if (Math.abs(X - p.x) < larg && p.y > gy - alt && p.y - 42 < gy) {
    const pisa = p.vy > 60 && y0 < gy - alt + 26;
    if (mole && (p.dash > 0 || pisa)) { g.hp--; muda('dor', 1); g.fuga = dois ? 330 : g.x < (C.a + C.b) / 2 ? 260 : -260; p.vy = -560; p.vx = -p.f * 200; p.kj = .2; p.dash = 0; p.on = 0; p.inv = Math.max(p.inv, .8); w.ev.push('soco'); w.tr = .3; }
    else if (bravo) { if (pisa) { p.vy = -620; p.on = 0; w.ev.push('mola'); } else fere(w, p.x < X ? -1 : 1); }
    break;
  }
  for (const q of w.pao) { if (!q.rola) q.vy += 1250 * DT; else if (q.x < C.a + 20 || q.x > C.b - 20) q.fora = 1; q.x += q.vx * DT; q.y += q.vy * DT; q.a += (q.rola ? q.vx / 17 : 9) * DT; if (Math.abs(q.x - p.x) < 32 && q.y > p.y - (p.rola > 0 ? 20 : 48) && q.y < p.y + 6) { if (p.dash > 0) { q.fora = 1; w.ev.push('quebra'); } else { q.fora = 1; fere(w, q.vx < 0 ? -1 : 1); } } if (q.y > C.y) q.fora = 1; }
  if (w.pao.length) w.pao = w.pao.filter(q => !q.fora);
}

/* e = {l, r, baixo, pulo (apertou agora), segura, acao, troca, rola (apertou baixo agora)} */
function passo(w, e) {
  const L = w.fixo.L, F = w.fixo.F, p = w.p, H = 42, W = 16;
  w.ev.length = 0; w.t += DT; w.tick++; if (w.tr > 0) w.tr -= DT;
  if (w.venceu) { w.venceu += DT; e = {}; }
  for (const c of ['coy', 'buf', 'cd', 'inv', 'lat', 'kj', 'esc', 'al']) if (p[c] > 0) p[c] -= DT;
  // plataformas que andam levam quem está em cima
  for (let i = 0; i < L.mov.length; i++) { const s = w.mov[i], ox = s.x, oy = s.y; poeMov(w, i); if (p.m === i && p.on) { if (!s.on || Math.abs(s.y - oy) > 40) { p.on = 0; p.m = -1; } else { p.x += s.x - ox; p.y = s.y; } } }
  if (e.troca) { p.who = p.who === 'simon' ? 'benidict' : 'simon'; p.dash = 0; w.ev.push('troca'); }
  const dir = (e.r ? 1 : 0) - (e.l ? 1 : 0);
  // rolar, sentar e correr
  if (e.rola && p.on && p.dash <= 0 && p.rola <= 0 && Math.abs(p.vx) > 90) { p.rola = .5; w.ev.push('rola'); }
  if (p.rola > 0) { p.rola -= DT; if (!p.on && p.vy < 0) p.rola = 0; }
  p.senta = e.baixo && !dir && p.on && p.rola <= 0 && p.dash <= 0 && Math.abs(p.vx) < 60 ? p.senta + DT : 0;
  if (p.senta > 2 && p.desc !== w.cp + 2 && p.hp < w.fixo.maxHp) { p.desc = w.cp + 2; p.hp++; w.ev.push('vida'); } // descanso: uma vida por totem
  if (!dir || dir * p.vx < 0) p.corr = 0; else if (p.on) p.corr += DT;
  if (p.kj <= 0) { if (dir) p.f = dir; const alvo = p.rola > 0 ? p.f * 430 : dir * (p.corr > .7 ? 335 : 275), ac = (p.on ? (L.sabao.some(q => p.x > q.x && p.x < q.x + q.w && Math.abs(p.y - q.y) < 4) ? 420 : 2600) : 1900) * DT; p.vx += Math.max(-ac, Math.min(ac, alvo - p.vx)); }
  if (e.pulo) p.buf = .12;
  if (p.on) { p.coy = .1; p.ar = 1; p.voo = w.fixo.folego; p.voa = 0; }
  // Benny: apertar o pulo de novo no ar gira a cauda e ele voa enquanto tiver fôlego
  if (e.pulo && !p.on && p.coy <= 0 && p.who === 'benidict' && p.voo > 0) { p.voa = 1; p.sobe = 0; w.ev.push('voo'); }
  if (p.buf > 0 && p.coy > 0) { p.vy = -830; p.on = 0; p.coy = p.buf = 0; p.m = -1; p.dash = 0; p.sobe = 1; w.ev.push('pulo'); }
  if (p.sobe && p.vy < -250 && !e.segura) { p.vy = -250; p.sobe = 0; } if (p.vy >= 0) p.sobe = 0;
  if (e.acao && p.cd <= 0) {
    if (p.who === 'benidict') { if (p.on || p.ar) { p.dash = .24; p.cd = .5; if (!p.on) p.ar = 0; w.ev.push('dash'); } }
    else { p.lat = .4; p.cd = .7; w.ev.push('au'); for (const [i, q] of w.en.entries()) if (!q.morto && L.en[i].k !== 'piranha' && Math.abs(q.x - p.x) < 230 && Math.abs(q.y - p.y) < 150) q.son = 5; }
  }
  if (p.dash > 0) { p.dash -= DT; p.vx = p.f * 660; p.vy = 0; if (p.dash <= 0) p.vx = p.f * 275; }
  else p.vy = Math.min(p.vy + 2200 * DT, 900);
  if (p.voa) { if (e.segura && p.who === 'benidict' && p.voo > 0 && p.dash <= 0) { p.voo -= DT; p.vy += (-205 - p.vy) * Math.min(1, 14 * DT); } else p.voa = 0; }
  // planar, bruma e jatos
  p.pl = p.who === 'simon' && e.segura && !p.on && p.vy > 0 && p.dash <= 0 ? 1 : 0;
  if (p.pl) p.vy = Math.min(p.vy, w.fixo.item === 'vento' ? 76 : 105);
  if (p.who === 'simon' && e.segura && !p.on) for (const b of L.bruma) if (p.x > b.x && p.x < b.x + b.w && p.y > b.y0 && p.y < b.y1) { p.vy = Math.max(p.vy - 3000 * DT, Math.min(p.vy, -290)); p.pl = 1; }
  for (const j of L.jato) if ((w.t / j.per + j.ph) % 1 < .42 && p.x > j.x - 8 && p.x < j.x + j.w + 8 && p.y > j.y0 && p.y - H < j.y1) { if (j.dano) { if (p.inv <= 0) w.ev.push('splash'); fere(w, p.x < j.x + j.w / 2 ? -1 : 1); } else p.vy = Math.min(p.vy + 3400 * DT, 700); }
  for (const v of L.vento) if ((w.t / v.per + v.ph) % 1 < .5 && p.dash <= 0 && p.x > v.x && p.x < v.x + v.w && p.y > v.y0 && p.y - H < v.y1) p.x += v.f * (p.pl ? 1.5 : 1) * DT;
  for (const q of L.esteira) if (p.on && p.x > q.x && p.x < q.x + q.w && Math.abs(p.y - q.y) < 4) p.x += q.v * DT;
  for (const q of L.prensa) if (p.x + 12 > q.x && p.x - 12 < q.x + q.w && p.y > q.y0 && p.y < q.y1 + 9) { const f = (w.t / q.per + q.ph) % 1; if (f > .57 && f < .76 && p.y - H < q.y0 + (q.y1 - q.y0) * prensaK(q, w.t)) fere(w, p.x < q.x + q.w / 2 ? -1 : 1); }
  // horizontal
  p.x += p.vx * DT; let emp = 0;
  for (const s of L.sol) if (vivo(w, s) && p.x + W > s.x && p.x - W < s.x + s.w && p.y > s.y + 1 && p.y - H < s.y + s.h) {
    if (s.cx && p.dash > 0) { w.quebra[s.cx] = w.t; w.ev.push('quebra'); w.tr = .2; continue; }
    if (s.cx && dir && dir === (p.x < s.x + s.w / 2 ? 1 : -1)) emp = 1;
    if (p.x < s.x + s.w / 2) p.x = s.x - W; else p.x = s.x + s.w + W; if (p.dash > 0) p.dash = 0; p.vx = 0;
  }
  p.emp = emp ? p.emp + DT : 0;
  if (p.x < W) p.x = W; if (p.x > F.larg * T - W) p.x = F.larg * T - W;
  // vertical
  const y0 = p.y, foi = p.on; p.y += p.vy * DT; p.on = 0; const m0 = p.m; p.m = -1;
  for (const s of L.sol) if (vivo(w, s) && p.x + W > s.x && p.x - W < s.x + s.w && p.y >= s.y && p.y - H < s.y + s.h) {
    if (p.vy >= 0 && y0 <= s.y + 2) { p.y = s.y; p.vy = 0; p.on = 1; } else if (p.vy < 0 && y0 - H >= s.y + s.h - 2) { p.y = s.y + s.h + H; p.vy = 60; if (s.cs && !w.usou[s.cs]) { w.usou[s.cs] = w.t; w.ossos += 3; w.ev.push('surpresa'); } }
  }
  if (p.vy >= 0 && !p.on) {
    for (const s of L.pl) if (p.x + W > s.x && p.x - W < s.x + s.w && p.y >= s.y && y0 <= s.y + 3) { p.y = s.y; p.vy = 0; p.on = 1; break; }
    if (!p.on) for (let i = 0; i < L.mov.length; i++) { const s = w.mov[i], M = L.mov[i]; if (s.on && p.x + W > s.x && p.x - W < s.x + M.w && p.y >= s.y - (m0 === i ? 6 : 0) && y0 <= s.y + 9) { p.y = s.y; p.vy = 0; p.on = 1; p.m = i; if (M.m === 'cai' && s.c < 0) { s.c = 0; w.ev.push('racha'); } break; } }
  }
  if (p.on && !foi) w.ev.push('pousa');
  if (p.on && p.m < 0 && p.vx !== 0 && w.tick % 6 === 0 && chao(w, p.x - 44, p.y - 2, p.y + 2) !== null && chao(w, p.x + 44, p.y - 2, p.y + 2) !== null) { w.seg.x = p.x; w.seg.y = p.y; }
  // queda na água ou no abismo
  if (F.vert) { const cy = w.cp >= 0 ? L.cp[w.cp].y : 0; if (w.cp >= 0 && p.y > cy + 9 * T) { volta(w, 0); w.ev.push('bruma'); } }
  else if (p.y > 1.4 * T) {
    w.ev.push('splash'); p.hp--; w.tr = .2;
    if (p.hp <= 0) volta(w, 1); else { p.x = w.seg.x; p.y = w.seg.y; p.vx = p.vy = 0; p.inv = 1.6; p.dash = 0; refaz(w); }
  }
  // itens
  for (let i = 0; i < L.it.length; i++) {
    const q = L.it[i]; if (w.pego[i]) continue; const dx = q.x - p.x, dy = q.y - (p.y - 22);
    if (q.k === 'mola') { if (Math.abs(dx) < 34 && p.vy > 0 && p.y > q.y - 26 && y0 <= q.y - 10) { p.vy = -1130; p.on = 0; p.ar = 1; p.sobe = 0; p.dash = 0; w.mola[i] = w.t; w.ev.push('mola'); } else if (Math.abs(dx) < 26 && p.on && Math.abs(p.y - q.y) < 4 && p.dash <= 0) { p.vy = -1130; p.on = 0; p.sobe = 0; w.mola[i] = w.t; w.ev.push('mola'); } continue; }
    if (Math.abs(dx) < (q.k === 'fim' ? 44 : 34) && Math.abs(dy) < (q.k === 'fim' ? 80 : 38) || (q.k === 'osso' && w.fixo.item === 'ima' && Math.hypot(dx, dy) < 115)) {
      if ((q.k === 'vida' || q.k === 'racao') && p.hp >= w.fixo.maxHp) continue;
      w.pego[i] = w.t; if (q.k === 'osso') { w.ossos++; w.ev.push('osso'); } else if (q.k === 'pena') { w.penas[q.i] = 1; w.ev.push('pena'); } else if (q.k === 'pet') { w.pet++; w.ev.push('pet'); } else if (q.k === 'racao') { p.hp = w.fixo.maxHp; p.voo = w.fixo.folego; w.ev.push('racao'); } else if (q.k === 'vida') { p.hp++; w.ev.push('vida'); } else { w.venceu = DT; p.vx = 0; w.ev.push('fim'); }
    }
  }
  for (let i = 0; i < L.cp.length; i++) if (i > w.cp && Math.abs(L.cp[i].x - p.x) < 40 && Math.abs(L.cp[i].y - p.y) < 70) { w.cp = i; p.hp = Math.min(w.fixo.maxHp, p.hp + 1); if (w.fixo.item === 'estrela') p.esc = 7; w.ev.push('cp'); }
  // bichos
  for (let i = 0; i < w.en.length; i++) {
    const q = w.en[i], E = L.en[i]; if (q.morto || (E.so && w.gato.hp > E.so)) continue; if (Math.abs(q.x - p.x) > 1400) continue;
    if (E.so && !q.veio) { q.veio = 1; q.y = E.y0 - 620; } if (E.so && q.y < E.y0) q.y = Math.min(E.y0, q.y + 520 * DT); // guarda que cai do teto para ajudar o Don
    if (q.son > 0) { q.son -= DT; }
    else if (E.k === 'ourico' || E.k === 'tosa' || E.k === 'rua' || E.k === 'guarda' || E.k === 'lamb') { q.x += q.d * ({ tosa: 74, rua: 62, guarda: 56, lamb: 165 }[E.k] || 46) * DT; if (Math.abs(q.x - E.x0) > E.r) { q.d = q.x > E.x0 ? -1 : 1; } }
    else if (E.k === 'sapo') { const c = (w.t + i * .37) % 1.5; if (c < .62) { q.x += q.d * 95 * DT; q.y = E.y0 - Math.sin(c / .62 * Math.PI) * 62; } else { q.y = E.y0; if (Math.abs(q.x - E.x0) > E.r - 20) q.d = q.x > E.x0 ? -1 : 1; } }
    else if (E.k === 'sici') { // passeia; se vê alguém por perto, para, rosna e corre
      q.c -= DT; const dx = p.x - q.x;
      if (q.c < -1.1 && Math.abs(dx) < 270 && Math.abs(p.y - q.y) < 90) { q.c = 1.35; q.d = dx < 0 ? -1 : 1; }
      if (q.c > .85) {} else if (q.c > 0) q.x += q.d * 235 * DT; else q.x += q.d * 52 * DT;
      if (Math.abs(q.x - E.x0) > E.r) { q.x = E.x0 + Math.sign(q.x - E.x0) * E.r; if (q.c > 0 && q.c <= .85) q.c = 0; if (q.c <= 0) q.d = q.x > E.x0 ? -1 : 1; }
    }
    else if (E.k === 'vespa' || E.k === 'gaivota') { const ox = q.x; q.x = E.x0 + Math.sin(w.t * 1.5 + i) * E.r; q.y = E.y0 + Math.sin(w.t * 3 + i) * 18; q.d = q.x > ox ? 1 : -1; }
    else if (E.k === 'piranha') { const c = (w.t + i * .8) % 2.6; q.y = c < 1.1 ? 30 - Math.sin(c / 1.1 * Math.PI) * 190 : 200; q.d = c < .55 ? -1 : 1; }
    const alt = { guarda: 58, lamb: 50, sici: 42 }[E.k] || 34;
    if (Math.abs(q.x - p.x) < 34 && q.y > p.y - 58 && q.y - alt < p.y) {
      if ((p.dash > 0 && E.k !== 'piranha') || (p.rola > 0 && E.k === 'sapo')) { q.morto = w.t; w.ev.push('poof'); w.tr = .1; }
      else if (q.son > 0 || (p.rola > 0 && (E.k === 'vespa' || E.k === 'gaivota'))) {}
      else if (p.vy > 60 && y0 < q.y - 14 && E.k === 'guarda') { p.vy = -560; p.on = 0; p.ar = 1; w.ev.push('mola'); } // a sombrinha devolve o pulo
      else if (p.vy > 60 && y0 < q.y - 14 && E.k !== 'ourico' && E.k !== 'tosa') { q.morto = w.t; p.vy = e.segura ? -760 : -520; p.on = 0; p.ar = 1; w.ev.push('poof'); if (E.k === 'piranha') q.morto = 0; }
      else fere(w, p.x < q.x ? -1 : 1);
    }
  }
  // barris
  for (const [i, c] of L.tonel.entries()) if (p.x < c.x && c.x - p.x < c.alc && Math.abs(c.y - p.y) < 420) { if (Math.floor(w.t / c.per) !== Math.floor((w.t - DT) / c.per)) w.bar.push({ x: c.x - 10, y: c.y - 30, vx: -175, vy: -160, a: 0, o: 0, v: 9, de: i }); }
  for (const q of w.bar) {
    q.v -= DT; q.vy += 1700 * DT; const oy = q.y; q.y += q.vy * DT; q.x += q.vx * DT; q.a += q.vx * DT / 20;
    if (q.voa) { const g = w.gato, dx = g.x - q.x, dy = g.y - 40 - q.y, d = Math.hypot(dx, dy) || 1; q.x += dx / d * 15; q.y += dy / d * 15; q.vy = 0; q.vx = 0; q.a += .4; if (d < 46) { q.v = 0; g.hp--; g.dor = 1.3; g.prox = 2.4; w.ev.push('miau'); w.tr = .4; if (g.hp <= 0) { w.venceu = DT; w.bar.forEach(z => z.v = 0); w.ev.push('fim'); } } continue; }
    for (const s of L.sol) if (vivo(w, s) && q.x > s.x && q.x < s.x + s.w && q.y >= s.y && oy <= s.y + 30) { q.y = s.y; if (q.vy > 300 && !q.o) q.vy *= -.28; else q.vy = 0; if (q.o === 1) { q.o = 2; q.v = 6; q.vx = 0; w.ev.push('pousa'); } }
    for (const s of L.sol) if (vivo(w, s) && q.vx && q.y > s.y + 34 && Math.abs(q.x - (s.x + s.w / 2)) < s.w / 2 + 18 && q.y - 36 < s.y + s.h) q.v = 0;
    if (q.v <= 0 || q.y > 300) { q.v = 0; continue; }
    if (Math.abs(q.x - p.x) < 36 && q.y > p.y - 40 && q.y - 40 < p.y) {
      if (p.dash > 0) { if (q.o) { q.voa = 1; q.v = 9; w.ev.push('quebra'); } else { q.v = 0; w.ev.push('quebra'); } }
      else if (q.o === 2) {}
      else if (p.vy > 60 && y0 < q.y - 18) { q.v = 0; p.vy = e.segura ? -760 : -520; p.on = 0; p.ar = 1; w.ev.push('quebra'); }
      else { q.v = 0; fere(w, p.x < q.x ? -1 : 1); }
    }
  }
  if (w.bar.length) w.bar = w.bar.filter(q => q.v > 0);
  if (w.cap) capanga(w, e, y0);
  if (w.gato && !w.gato.on && p.x > (w.gato.a + .9) * T) w.gato.on = 1;
  if (w.gato && w.gato.on && !w.venceu) {
    const g = w.gato, raiva = 4 - g.hp; g.t += DT; if (g.dor > 0) g.dor -= DT; else g.x = (g.a + 13 + Math.sin(g.t * (.55 + raiva * .12)) * 7.5) * T;
    if (g.bra > 0) g.bra -= DT; g.prox -= DT;
    if (g.prox <= 0 && g.dor <= 0) { const o = g.i % 3 === 2 ? 1 : 0; g.i++; g.prox = (w.fixo.facil ? 1.9 : 1.6) - raiva * .16; g.bra = .4; w.bar.push({ x: g.x, y: g.y + 60, vx: o ? (p.x > g.x ? 40 : -40) : (p.x > g.x ? 175 : -175) * (1 + raiva * .1), vy: 0, a: 0, o, v: 8 }); w.ev.push('joga'); }
  }
  // perigo por perto faz os dois rosnarem
  if (w.tick % 10 === 0) { const pt = q => Math.abs(q.x - p.x) < 260 && Math.abs(q.y - p.y) < 150, g = w.cap, antes = p.rosna; p.rosna = !w.venceu && (w.en.some((q, i) => !q.morto && !(L.en[i].so && !q.veio) && q.son <= 0 && L.en[i].k !== 'piranha' && pt(q)) || w.bar.some(q => q.o !== 2 && !q.voa && pt(q)) || (g && ['anda', 'mira', 'corre', 'salta', 'joga'].includes(g.st) && pt(g))) ? 1 : 0; if (p.rosna && !antes && w.t - (w.grr || -9) > 2.5) { w.grr = w.t; w.ev.push('grr'); } }
  benicio(w);
  // o companheiro segue o rastro
  const r0 = w.rastro[0]; if (Math.abs(r0.x - p.x) + Math.abs(r0.y - p.y) > .6) { const u = w.rastro.pop(); u.x = p.x; u.y = p.y; u.f = p.f; u.on = p.on; u.vy = p.vy; w.rastro.unshift(u); w.para = 0; } else { w.para = (w.para || 0) + 1; if (p.on && !w.rastro[15].on) w.rastro.unshift(Object.assign(w.rastro.pop(), { x: p.x, y: p.y, f: p.f, on: 1, vy: 0 })); } // herói parou: o companheiro termina o pulo
  { // e, no chão, fica ao lado em vez de em cima
    const R = w.rastro[15], d = R.x - p.x; let alvo = 0; if (p.on && R.on && w.para > 0 && Math.abs(R.y - p.y) < 4 && Math.abs(d) < 48) { const l = Math.abs(d) > 4 ? Math.sign(d) : -p.f; for (const q of [l, -l]) if (firme(w, p.x + q * 48)) { alvo = q * 48 - d; break; } } w.off += (alvo - w.off) * .14; }
  for (const e of w.ev) if (FESTA[e]) p.al = Math.max(p.al, FESTA[e]); else if (e === 'dor') p.al = 0; // alegria: segundos de sorriso
  if (p.on && Math.abs(p.vx) > 20) p.anda += Math.abs(p.vx) * DT / 15;
}
if (typeof module !== 'undefined') module.exports = { T, DT, FASES, criaMundo, passo, prensaK };
