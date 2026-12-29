# Super Café Universe

O gibi **Super Café Universe** em movimento, feito a partir das páginas desenhadas à mão por **Benício**.

- `public/index.html`: Parte 1, desenho animado com vozes e gibi para folhear
- `public/parte2.html`: Parte 2, os dois contra o doutor e a história do templo
- `public/original/`: páginas originais do gibi, digitalizadas
- `public/quadros/`: recortes das páginas originais, usados nos quadros da casa no jogo
- `public/jogo.html`: jogo de plataforma em 8 fases (casa, templo de treinamento, Imperátropolis, coffee shop, navio fantasma, templo no campo, estação espacial e castelo), com 6 chefes, puzzles, 3 dificuldades, vidas e cenas animadas. Também tem os modos The Final Cup, Missão dos Amigos, Super Chá - Memórias (4 fases) e A versão do Dr. Octupu (6 fases)
- `public/vozes.js`, `public/vozes2.js`, `public/vozes-jogo.js` e `public/vozes-zoa.js`: as falas gravadas

É tudo HTML, CSS e JavaScript puros, sem instalação. Para ver no computador:

```bash
npx serve public
```

## Publicar na Cloudflare

```bash
npx wrangler deploy
```

## Créditos

- História, personagens e design: Benício (design by author)
- Voz do Super Café: Benício (algumas falas da Parte 2 ainda usam voz sintética)
- Músicas do jogo: trilhas originais, tocadas por código no navegador
- Outras vozes: geradas com [Chatterbox](https://github.com/resemble-ai/chatterbox) (MIT), a partir de vozes sintéticas do [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0)
- Fontes: Londrina Solid e Patrick Hand, do Google Fonts

## Direitos autorais

Copyright © 2026 Benício. Todos os direitos reservados.

A voz do Benício faz parte da obra e não pode ser copiada, reutilizada nem usada para treinar ou imitar vozes. As ferramentas de voz e as fontes citadas acima seguem as próprias licenças.
