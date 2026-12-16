/*
  Tema de Ano Novo 2027 da TV.

  O que ele faz na TV:
  - troca o fundo por um céu noturno profundo (as bolhinhas coloridas somem)
  - fogos de artifício: foguetes sobem e estouram em cores aleatórias,
    às vezes em "baterias" (3 juntos)
  - "Feliz ano novo!" + "2027" brilhando embaixo da tela

  Para desligar depois das festas: troque a linha
  <script src="anov27.js"> do tv.html de volta para
  <script src="natal.js"> (ou apague a linha).
*/
(function () {
  "use strict";

  // ====================== Ajustes ======================
  var ESPERA_MIN_MS = 450;     // espera mínima entre foguetes (ms)
  var ESPERA_MAX_MS = 1300;    // espera máxima entre foguetes (ms)
  var CHANCE_BATERIA = 0.3;    // chance de vir uma "bateria" (3 juntos)
  var ESTRELAS_EXPLOSAO = 48;  // estilhaços por explosão
  var GRAVIDADE = 0.055;       // puxada para baixo (a cada quadro)
  var ATRITO = 0.975;         // "freio" dos estilhaços no ar
  var LIMITE_ESTRELAS = 1100;  // teto de estilhaços na tela (desempenho)
  var LIMITE_FOGUETES = 10;    // teto de foguetes a caminho
  // ======================================================

  // ---- Estilo: céu + texto ----
  var style = document.createElement("style");
  style.textContent =
    ".tv-page{background:#04040f linear-gradient(180deg,#04040f 0%,#141052 45%,#3d1a78 80%,#6d2492 100%) fixed}" +
    ".tv-page .tv-bg .bubble{display:none}" +
    "#anov27{position:fixed;left:0;right:0;bottom:0;z-index:9;pointer-events:none;text-align:center;" +
      "padding:20px 0 14px;background:linear-gradient(180deg,rgba(4,4,15,0) 0%,rgba(4,4,15,.6) 45%,rgba(4,4,15,.9) 100%)}" +
    ".anov-titulo{font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:700;letter-spacing:2px;" +
      "color:#ffe08a;font-size:clamp(18px,3vw,42px);animation:anov27-pulsa 2.4s ease-in-out infinite}" +
    ".anov-ano{font-weight:900;line-height:.9;margin-top:2px;letter-spacing:.08em;color:#ffd23f;" +
      "font-size:clamp(52px,8vw,130px);animation:anov27-pulsa 2.4s ease-in-out .3s infinite}" +
    "@supports (-webkit-background-clip:text)" +
    "{.anov-ano{background:linear-gradient(180deg,#fff6cf 0%,#ffd23f 45%,#ff7b2d 100%);" +
    "-webkit-background-clip:text;background-clip:text;color:transparent}}" +
    "@keyframes anov27-pulsa{0%,100%{transform:scale(1);filter:drop-shadow(0 0 12px rgba(255,200,80,.5))}" +
    "50%{transform:scale(1.05);filter:drop-shadow(0 0 28px rgba(255,200,80,.9))}}";
  document.head.appendChild(style);

  var capa = document.createElement("div");
  capa.id = "anov27";
  capa.setAttribute("aria-hidden", "true");

  var titulo = document.createElement("div");
  titulo.className = "anov-titulo";
  titulo.textContent = "Feliz ano novo!";

  var ano = document.createElement("div");
  ano.className = "anov-ano";
  ano.textContent = "2027";

  capa.appendChild(titulo);
  capa.appendChild(ano);
  document.body.appendChild(capa);

  // ---- Fogos de artifício (canvas) ----
  var tela = document.createElement("canvas");
  tela.id = "anov27-fogos";
  tela.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:8;pointer-events:none";
  document.body.appendChild(tela);
  var ctx = tela.getContext("2d");

  function dimensiona() {
    tela.width = window.innerWidth;
    tela.height = window.innerHeight;
  }
  window.addEventListener("resize", dimensiona, false);
  dimensiona();

  var foguetes = [];
  var estilhacos = [];
  var proximo = 0;
  var i, f, e, angulo, vel;

  function corDaExplosao(hue) {
    var h = Math.round((hue + Math.random() * 44 - 22 + 360) % 360);
    return "hsl(" + h + ", 95%, " + Math.round(55 + Math.random() * 25) + "%)";
  }

  function estoura(fogo) {
    for (i = 0; i < ESTRELAS_EXPLOSAO; i++) {
      angulo = Math.random() * Math.PI * 2;
      vel = (0.6 + Math.random() * 3.4) * (0.8 + Math.random() * 1.3);
      estilhacos.push({
        x: fogo.x,
        y: fogo.y,
        vx: Math.cos(angulo) * vel,
        vy: Math.sin(angulo) * vel,
        cor: corDaExplosao(fogo.hue),
        vida: 1,
        queda: 0.008 + Math.random() * 0.018,
        fase: Math.random() * 6.28
      });
    }
    // teto para a tela não engasgar em TVs antigas
    if (estilhacos.length > LIMITE_ESTRELAS) {
      estilhacos.splice(0, estilhacos.length - LIMITE_ESTRELAS);
    }
  }

  function foguete() {
    if (foguetes.length >= LIMITE_FOGUETES) return;
    var w = tela.width, h = tela.height;
    var inicio = h + 20;                          // sai debaixo da tela
    var alvo = h * (0.12 + Math.random() * 0.4);  // altura em que estoura
    var tempo = 42 + Math.random() * 34;          // quadros até estourar
    var velY = (alvo - inicio - 0.5 * GRAVIDADE * tempo * tempo) / tempo;
    var x0 = w * 0.06 + Math.random() * w * 0.88;
    foguetes.push({
      x: x0, y: inicio, px: x0, py: inicio,
      vx: (Math.random() - 0.5) * 1.2,
      vy: velY,
      alvo: alvo,
      hue: Math.floor(Math.random() * 360)
    });
  }

  function quadro(agora) {
    requestAnimationFrame(quadro);

    // dispara os próximos foguetes em intervalos aleatórios
    if (agora >= proximo) {
      foguete();
      if (Math.random() < CHANCE_BATERIA) {
        setTimeout(foguete, 180);
        setTimeout(foguete, 380);
      }
      proximo = agora + ESPERA_MIN_MS + Math.random() * (ESPERA_MAX_MS - ESPERA_MIN_MS);
    }

    // foguetes sobem; estouram na altura-alvo
    for (i = foguetes.length - 1; i >= 0; i--) {
      f = foguetes[i];
      f.px = f.x; f.py = f.y;
      f.x += f.vx;
      f.y += f.vy;
      f.vy += GRAVIDADE;
      if (f.y <= f.alvo) {
        estoura(f);
        foguetes.splice(i, 1);
      }
    }

    // estilhaços: caem, freiam, piscam e apagam
    for (i = estilhacos.length - 1; i >= 0; i--) {
      e = estilhacos[i];
      e.vx *= ATRITO;
      e.vy = e.vy * ATRITO + GRAVIDADE * 0.55;
      e.x += e.vx;
      e.y += e.vy;
      e.vida -= e.queda;
      if (e.vida <= 0) estilhacos.splice(i, 1);
    }

    // desenha
    ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.globalCompositeOperation = "lighter"; // brilha por cima do fundo

    for (i = 0; i < foguetes.length; i++) {
      f = foguetes[i];
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.px, f.py);
      ctx.lineTo(f.x, f.y);
      ctx.stroke();
      ctx.fillStyle = "hsl(" + f.hue + ", 95%, 70%)";
      ctx.beginPath();
      ctx.arc(f.x, f.y, 2, 0, 6.2832);
      ctx.fill();
    }

    for (i = 0; i < estilhacos.length; i++) {
      e = estilhacos[i];
      // o brilho oscila: cada estilhaço "pisca" enquanto some
      var brilho = e.vida * (0.65 + 0.35 * Math.sin(e.vida * 30 + e.fase));
      ctx.globalAlpha = brilho > 0 ? brilho : 0;
      ctx.fillStyle = e.cor;
      ctx.fillRect(e.x - 1.2, e.y - 1.2, 2.4, 2.4);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  proximo = performance.now() + 700;
  requestAnimationFrame(quadro);
})();
