/*
  Tema de Natal da TV.
  Para desligar depois das festas, apague a linha do natal.js no tv.html.
*/
(function () {
  // Ajustes
  var TAMANHO = 0.75;      // largura do trenó em relação à tela
  var DURACAO = 7;         // segundos para atravessar a tela
  var PAUSA_MIN = 3;       // espera mínima entre passagens (segundos)
  var PAUSA_MAX = 8;       // espera máxima entre passagens (segundos)
  var FLOCOS = 35;         // quantidade de neve

  var style = document.createElement("style");
  style.textContent =
    ".tv-page{background:#06152f linear-gradient(180deg,#06152f 0%,#0d3b4f 55%,#0f4d2e 100%) fixed}" +
    ".natal-neve{position:fixed;top:-12px;border-radius:50%;background:#fff;pointer-events:none;z-index:8;animation:natal-cai linear infinite}" +
    "@keyframes natal-cai{from{transform:translate(0,0)}to{transform:translate(40px,105vh)}}" +
    "#noel{position:fixed;top:0;left:0;pointer-events:none;z-index:10;visibility:hidden}" +
    "#noel svg{display:block;width:100%;height:auto}";
  document.head.appendChild(style);

  var i, floco, tam;
  for (i = 0; i < FLOCOS; i++) {
    floco = document.createElement("div");
    floco.className = "natal-neve";
    tam = 3 + Math.random() * 5;
    floco.style.width = floco.style.height = tam + "px";
    floco.style.left = Math.random() * 100 + "%";
    floco.style.opacity = 0.5 + Math.random() * 0.4;
    floco.style.animationDuration = 9 + Math.random() * 10 + "s";
    floco.style.animationDelay = "-" + Math.random() * 19 + "s";
    document.body.appendChild(floco);
  }

  function circ(x, y, r, cor) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + cor + '"/>';
  }
  function linha(d, cor, w) {
    return '<path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function forma(d, cor) {
    return '<path d="' + d + '" fill="' + cor + '"/>';
  }
  function presente(x, y, w, h, cor, fita) {
    var m = x + w / 2;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + cor + '" stroke="#fff" stroke-width="1"/>' +
      '<rect x="' + (m - 3) + '" y="' + y + '" width="6" height="' + h + '" fill="' + fita + '"/>' +
      linha("M" + m + " " + y + "c-14 -14 -16 4 0 0c16 4 14 -14 0 0", fita, 3);
  }
  // Cervo virado para a direita; as patas alternam para parecer que corre
  function cervo(x, y, narizVermelho) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<g class="pata-a">' + linha("M18 34L4 56M52 34L68 52", "#6b3f1d", 6) + '</g>' +
      '<g class="pata-b">' + linha("M24 36L28 60M46 36L40 60", "#8a5428", 6) + '</g>' +
      '<ellipse cx="35" cy="28" rx="27" ry="14" fill="#a9682f"/>' +
      forma("M9 24L0 16L12 19Z", "#f3dfc4") +
      linha("M52 24L66 6", "#a9682f", 12) +
      linha("M64 -2L56 -22M60 -12L50 -14M70 -2L76 -22M73 -12L83 -17", "#e0b77a", 3) +
      '<ellipse cx="72" cy="5" rx="14" ry="10" fill="#a9682f"/>' +
      circ(72, 2, 2, "#1b0f08") +
      circ(86, 7, narizVermelho ? 5 : 3, narizVermelho ? "#ff2b2b" : "#2a170c") +
      linha("M50 20L58 36", "#d62828", 5) + circ(56, 34, 3, "#ffd23f") +
      '</g>';
  }

  var desenho =
    '<svg viewBox="0 0 520 170" xmlns="http://www.w3.org/2000/svg">' +
    // rédeas
    linha("M130 88Q200 112 262 86L352 82L442 78", "#ffd23f", 3) +
    // saco e presentes
    forma("M30 104C14 66 34 44 52 48L48 34L70 36L66 48C92 54 96 84 84 104Z", "#7b4a22") +
    presente(22, 74, 30, 30, "#2a9d46", "#ffd23f") +
    presente(52, 62, 26, 42, "#2f6fe0", "#fff") +
    presente(74, 80, 24, 24, "#b43bd1", "#ffd23f") +
    presente(36, 54, 22, 20, "#ff8a1f", "#fff") +
    // Papai Noel
    forma("M96 108C94 72 106 62 120 62C136 62 146 80 144 108Z", "#d62828") +
    linha("M126 78L142 92", "#d62828", 11) + circ(144, 93, 6, "#1d6b34") +
    circ(121, 48, 15, "#f4c19a") +
    forma("M106 50C108 80 134 84 140 52C130 60 118 60 106 50Z", "#fff") +
    circ(127, 45, 2.5, "#222") + circ(136, 51, 4, "#e8896b") +
    forma("M105 38C110 14 132 14 137 36C120 26 112 30 94 46Z", "#d62828") +
    linha("M106 38Q122 30 137 37", "#fff", 7) + circ(93, 47, 7, "#fff") +
    // trenó
    forma("M12 90C30 108 60 98 96 100L150 96C152 82 166 78 172 86C162 88 164 100 160 114C154 134 136 136 120 136L48 136C22 136 10 116 12 90Z", "#c1121f") +
    linha("M18 104C34 118 60 112 98 112L156 108", "#ffd23f", 5) +
    linha("M48 136L44 150M120 136L124 150", "#ffd23f", 5) +
    linha("M18 150L148 150C172 150 180 130 166 124", "#ffd23f", 6) +
    // cervos
    cervo(220, 74, false) + cervo(310, 68, false) + cervo(400, 62, true) +
    "</svg>";

  style.textContent +=
    ".pata-a,.pata-b{transform-origin:35px 34px;animation:natal-corre .45s ease-in-out infinite alternate}" +
    ".pata-b{animation-direction:alternate-reverse}" +
    "@keyframes natal-corre{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}";

  var noel = document.createElement("div");
  noel.id = "noel";
  noel.setAttribute("aria-hidden", "true");
  noel.innerHTML = desenho;
  document.body.appendChild(noel);

  // Cada passagem sorteia o lado de entrada, a altura de entrada e a de saída
  function voar() {
    var telaL = window.innerWidth;
    var telaA = window.innerHeight;
    var largura = telaL * TAMANHO;
    var altura = largura * 170 / 520;
    var paraDireita = Math.random() < 0.5;
    var x0 = paraDireita ? -largura - 40 : telaL + 40;
    var x1 = paraDireita ? telaL + 40 : -largura - 40;
    var y0 = Math.random() * (telaA - altura);
    var y1 = Math.random() * (telaA - altura);
    var angulo = Math.atan2(y1 - y0, Math.abs(x1 - x0)) * 180 / Math.PI * (paraDireita ? 1 : -1);
    var inicio = null;

    noel.style.width = largura + "px";

    function quadro(agora) {
      if (inicio === null) inicio = agora;
      var t = Math.min((agora - inicio) / (DURACAO * 1000), 1);
      var x = x0 + (x1 - x0) * t;
      var y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 6) * 14;
      noel.style.transform = "translate(" + x + "px," + y + "px) rotate(" + angulo + "deg) scaleX(" + (paraDireita ? 1 : -1) + ")";
      noel.style.visibility = "visible";
      if (t < 1) {
        requestAnimationFrame(quadro);
      } else {
        noel.style.visibility = "hidden";
        setTimeout(voar, (PAUSA_MIN + Math.random() * (PAUSA_MAX - PAUSA_MIN)) * 1000);
      }
    }
    requestAnimationFrame(quadro);
  }

  setTimeout(voar, 1500);
})();
