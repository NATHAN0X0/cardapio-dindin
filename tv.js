/*
  TV do cardápio.
  Usa a API REST do Firebase para continuar funcionando em TVs/Androids antigos.
  Não precisa de login: a TV apenas lê /flavors.
*/

window.__TV_APP_STARTED__ = true;

const DATABASE_URL = "https://cardapio-dindin-default-rtdb.firebaseio.com";
const FLAVORS = [
  ["chocolate", "Chocolate", "🍫"],
  ["buriti", "Buriti", '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="35" rx="19" ry="25" fill="#9b3d1e"/><path d="M22 24l20 22M42 24L22 46" stroke="#d9772f" stroke-width="3"/></svg>'],
  ["maracuja", "Maracujá", "🥭"],
  ["abacate", "Abacate", "🥑"],
  ["acai", "Açaí", '<svg viewBox="0 0 64 64"><circle cx="22" cy="38" r="13" fill="#3b1450"/><circle cx="43" cy="40" r="13" fill="#52206e"/><circle cx="33" cy="22" r="13" fill="#66308a"/></svg>'],
  ["coco", "Coco", "🥥"],
  ["uva", "Uva", "🍇"],
  ["morango", "Morango", "🍓"],
  ["abacaxi", "Abacaxi", "🍍"],
  ["pudim", "Pudim", "🍮"],
  ["salada-fruta", "Salada de fruta", '<svg viewBox="0 0 64 64"><circle cx="22" cy="28" r="11" fill="#e5383b"/><circle cx="42" cy="28" r="11" fill="#f9a825"/><circle cx="32" cy="20" r="11" fill="#6abf40"/><path d="M6 32h52c0 16-12 26-26 26S6 48 6 32z" fill="#38a3d1"/></svg>'],
  ["tapioca", "Tapioca", '<svg viewBox="0 0 64 64"><circle cx="22" cy="40" r="13" fill="#d8d3c4"/><circle cx="42" cy="40" r="13" fill="#e8e3d5"/><circle cx="32" cy="23" r="13" fill="#cfc9b8"/></svg>'],
  ["graviola", "Graviola", "🍈"],
  ["brigadeiro", "Brigadeiro", '<svg viewBox="0 0 64 64"><path d="M12 40h40l-6 18H18z" fill="#e31b23"/><circle cx="32" cy="30" r="21" fill="#4a2412"/><path d="M22 22l5 3M37 18l3 5M42 32l5-2M28 34l4 4" stroke="#d99a5b" stroke-width="3"/></svg>'],
  ["banana", "Banana", "🍌"],
  ["amendoim", "Amendoim", "🥜"],
  ["cupuacu", "Cupuaçu", '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="27" ry="19" fill="#8a5a2b"/><path d="M32 15V7" stroke="#4f7a28" stroke-width="5"/></svg>']
];

const defaultState = Object.fromEntries(FLAVORS.map(([id]) => [id, true]));
const menuEl = document.getElementById("menu");
const connectionEl = document.getElementById("connection");
const updatedEl = document.getElementById("updated");

let lastGoodState = { ...defaultState };
let requestTimer = null;
let lastHtml = "";

function setConnection(type, text) {
  if (!connectionEl) return;
  connectionEl.classList.remove("demo", "live", "error");
  connectionEl.classList.add(type);
  connectionEl.textContent = text;
}

function renderTV(state) {
  if (!menuEl) return;

  const html = FLAVORS.map(([id, name, icon]) => {
    const available = state[id] !== false;
    return `
      <article class="flavor-card ${available ? "" : "sold-out"}">
        <div class="flavor-icon">${icon}</div>
        <div class="flavor-name">${name}</div>
        <div class="flavor-price">R$ 2,00</div>
        ${available ? "" : `
          <div class="sold-overlay">
            <span class="x">✕</span>
            <span>ESGOTADO</span>
          </div>
        `}
      </article>
    `;
  }).join("");

  if (html !== lastHtml) {
    menuEl.innerHTML = html;
    lastHtml = html;
  }
}

function updateTime() {
  if (updatedEl) {
    updatedEl.textContent = "Atualizado: " + new Date().toLocaleTimeString("pt-BR");
  }
}

function readFirebase() {
  const xhr = new XMLHttpRequest();
  xhr.open("GET", DATABASE_URL + "/flavors.json", true);
  xhr.timeout = 10000;
  xhr.setRequestHeader("Accept", "application/json");

  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4) return;

    if (xhr.status >= 200 && xhr.status < 300) {
      try {
        const remoteState = JSON.parse(xhr.responseText || "{}") || {};
        lastGoodState = { ...defaultState, ...remoteState };
        renderTV(lastGoodState);
        updateTime();
        setConnection("live", "● CONECTADO • sincronização pela internet");
      } catch (error) {
        console.error("Resposta inválida do Firebase:", error);
        renderTV(lastGoodState);
        setConnection("error", "Firebase respondeu com dados inválidos • tentando novamente...");
      }
      scheduleNextRead(5000);
      return;
    }

    console.error("Firebase HTTP", xhr.status, xhr.statusText);
    renderTV(lastGoodState);
    setConnection("error", "Sem conexão com o Firebase • tentando novamente...");
    scheduleNextRead(5000);
  };

  xhr.onerror = function () {
    console.error("Falha de rede ao acessar o Firebase");
    renderTV(lastGoodState);
    setConnection("error", "Sem conexão com o Firebase • tentando novamente...");
    scheduleNextRead(5000);
  };

  xhr.ontimeout = function () {
    console.error("Tempo esgotado ao acessar o Firebase");
    renderTV(lastGoodState);
    setConnection("error", "Firebase demorou para responder • tentando novamente...");
    scheduleNextRead(5000);
  };

  try {
    xhr.send();
  } catch (error) {
    console.error("Não foi possível iniciar a requisição:", error);
    renderTV(lastGoodState);
    setConnection("error", "Não foi possível acessar o Firebase • tentando novamente...");
    scheduleNextRead(5000);
  }
}

function scheduleNextRead(delay) {
  if (requestTimer) clearTimeout(requestTimer);
  requestTimer = setTimeout(readFirebase, delay);
}

function start() {
  renderTV(lastGoodState);
  setConnection("demo", "Conectando ao Firebase...");
  readFirebase();
}

start();
