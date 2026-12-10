// ===== ДАННЫЕ =====

let games = JSON.parse(localStorage.getItem("pixelGames")) || [];
let wishlist = JSON.parse(localStorage.getItem("pixelWishlist")) || [];
let deals = [];
let usdRate = 90; // фолбэк курса

const API_URL = "https://www.cheapshark.com/api/1.0/deals?pageSize=40";
const RATE_API = "https://open.er-api.com/v6/latest/USD";

// Список жанров для автоматического присвоения
const GENRES = ["RPG", "Action", "Strategy", "Indie", "Shooter", "Adventure", "Simulation", "Puzzle"];

// Простая хеш-функция для детерминированного выбора жанра по id
function pickGenre(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return GENRES[Math.abs(hash) % GENRES.length];
}

// ===== DOM =====

const listLib = document.querySelector("#list-library");
const listDeals = document.querySelector("#list-deals");
const listWish = document.querySelector("#list-wishlist");
const emptyMsg = document.querySelector("#empty-msg");
const emptyWish = document.querySelector("#empty-wish");

const filterGenre = document.querySelector("#filter-genre");
const filterRating = document.querySelector("#filter-rating");
const filterFav = document.querySelector("#filter-fav");
const filterDealsGenre = document.querySelector("#filter-deals-genre");
const filterWishGenre = document.querySelector("#filter-wish-genre");

const addFormContainer = document.querySelector("#add-form-container");
const btnAddMode = document.querySelector("#btn-add-mode");
const btnCancelAdd = document.querySelector("#btn-cancel-add");
const form = document.querySelector(".strict-form");

const tabs = document.querySelectorAll(".tab-btn");
const views = {
  library: document.querySelector("#view-library"),
  deals: document.querySelector("#view-deals"),
  wishlist: document.querySelector("#view-wishlist")
};

const statCount = document.querySelector("#stat-count");
const statHours = document.querySelector("#stat-hours");
const statAvg = document.querySelector("#stat-avg");
const statWish = document.querySelector("#stat-wish");
const wishCountBadge = document.querySelector("#wishlist-count");
const rateBadge = document.querySelector("#rate-badge");

const themeToggle = document.querySelector("#theme-toggle");

// ===== ЗАГРУЗКА КУРСА =====

async function loadRate() {
  try {
    const res = await fetch(RATE_API);
    if (!res.ok) throw new Error("Rate fail");
    const data = await res.json();
    if (data.rates && data.rates.RUB) {
      usdRate = data.rates.RUB;
    }
  } catch (e) {
    console.log("Курс не загрузился, используем фолбэк 90");
  }
  rateBadge.textContent = "Курс: " + usdRate.toFixed(2) + " ₽/$";
}

// ===== ТЕМА =====

if (localStorage.getItem("theme") === "dark" ||
    (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.body.classList.add("dark-theme");
  themeToggle.innerHTML = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  const isDark = document.body.classList.contains("dark-theme");
  themeToggle.innerHTML = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ===== ТАБЫ =====

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    Object.values(views).forEach(v => v.classList.add("hidden"));
    tab.classList.add("active");
    views[tab.dataset.tab].classList.remove("hidden");
  });
});

// ===== ФОРМА ДОБАВЛЕНИЯ =====

btnAddMode.addEventListener("click", () => {
  addFormContainer.classList.remove("hidden");
  btnAddMode.classList.add("hidden");
  document.querySelector("#input-name").focus();
});

btnCancelAdd.addEventListener("click", () => {
  addFormContainer.classList.add("hidden");
  btnAddMode.classList.remove("hidden");
  form.reset();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.querySelector("#input-name").value.trim();
  const genre = document.querySelector("#input-genre").value;
  const hours = Number(document.querySelector("#input-hours").value);
  const score = Number(document.querySelector("#input-score").value);
  const review = document.querySelector("#input-review").value.trim();

  games.push({
    id: Date.now().toString(),
    title, genre, hours, score, review,
    isFav: false
  });
  saveGames();
  renderLibrary();
  updateStats();
  form.reset();
  addFormContainer.classList.add("hidden");
  btnAddMode.classList.remove("hidden");
});

// ===== ФИЛЬТРЫ =====

[filterGenre, filterRating, filterFav].forEach(el => el.addEventListener("change", renderLibrary));
filterDealsGenre.addEventListener("change", renderDeals);
filterWishGenre.addEventListener("change", renderWishlist);

// ===== ДЕЙСТВИЯ В БИБЛИОТЕКЕ =====

listLib.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  const id = card.dataset.id;
  const action = btn.dataset.action;

  if (action === "delete") {
    if (confirm("Удалить игру из библиотеки?")) {
      games = games.filter(g => g.id !== id);
      saveGames();
      renderLibrary();
      updateStats();
    }
  } else if (action === "fav") {
    const game = games.find(g => g.id === id);
    if (game) {
      game.isFav = !game.isFav;
      saveGames();
      renderLibrary();
    }
  }
});

// ===== ДЕЙСТВИЯ В СКИДКАХ (ЖЕЛАЕМОЕ) =====

listDeals.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-wish");
  if (!btn) return;
  const card = btn.closest(".card");
  const id = card.dataset.id;
  toggleWishlist(id);
});

// ===== ДЕЙСТВИЯ В ЖЕЛАЕМОМ =====

listWish.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  const id = card.dataset.id;
  wishlist = wishlist.filter(w => w.id !== id);
  saveWishlist();
  renderWishlist();
  renderDeals(); // обновить кнопки в списке скидок
  updateStats();
});

function toggleWishlist(id) {
  const exists = wishlist.find(w => w.id === id);
  if (exists) {
    wishlist = wishlist.filter(w => w.id !== id);
  } else {
    const deal = deals.find(d => d.id === id);
    if (deal) wishlist.push(deal);
  }
  saveWishlist();
  renderWishlist();
  renderDeals();
  updateStats();
}

// ===== ЗАГРУЗКА СКИДОК =====

document.querySelector("#btn-load-deals").addEventListener("click", loadDeals);

async function loadDeals() {
  const stateBox = document.querySelector("#deals-state");
  const btn = document.querySelector("#btn-load-deals");
  btn.disabled = true;
  stateBox.dataset.state = "loading";

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    // Дедупликация по названию (одна игра — одна карточка)
    const seen = new Set();
    const unique = [];
    for (const item of data) {
      const key = item.title.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }

    deals = unique.map(item => ({
      id: item.dealID,
      title: item.title,
      priceUsd: parseFloat(item.salePrice),
      priceRub: (parseFloat(item.salePrice) * usdRate).toFixed(2),
      discount: Math.round(item.savings),
      thumb: item.thumb,
      genre: pickGenre(item.dealID)
    }));

    renderDeals();
    stateBox.dataset.state = "idle";
  } catch (err) {
    console.error(err);
    stateBox.dataset.state = "error";
  } finally {
    btn.disabled = false;
  }
}

// ===== ОТРИСОВКА БИБЛИОТЕКИ =====

function renderLibrary() {
  listLib.innerHTML = "";
  const genreVal = filterGenre.value;
  const ratingVal = Number(filterRating.value);
  const favOnly = filterFav.checked;

  const filtered = games.filter(g => {
    if (genreVal !== "all" && g.genre !== genreVal) return false;
    if (g.score < ratingVal) return false;
    if (favOnly && !g.isFav) return false;
    return true;
  });

  if (filtered.length === 0) {
    emptyMsg.classList.remove("hidden");
    return;
  }
  emptyMsg.classList.add("hidden");

  filtered.forEach(game => {
    const li = document.createElement("li");
    li.className = "card" + (game.isFav ? " is-fav" : "");
    li.dataset.id = game.id;

    const safeTitle = document.createElement("div");
    safeTitle.textContent = game.title;
    const safeReview = game.review ? `<div class="card-review">"${game.review}"</div>` : "";

    li.innerHTML = `
      <h3 title="${safeTitle.textContent}">${safeTitle.innerHTML}</h3>
      <div class="card-meta">
        <span class="genre-tag">${game.genre}</span>
        <span>⭐ ${game.score} · ${game.hours}ч</span>
      </div>
      ${safeReview}
      <div class="card-actions">
        <button class="btn-action btn-fav" data-action="fav">
          ${game.isFav ? "💔 Убрать" : "❤️ В избранное"}
        </button>
        <button class="btn-action btn-delete" data-action="delete">🗑 Удалить</button>
      </div>
    `;
    listLib.appendChild(li);
  });
}

// ===== ОТРИСОВКА СКИДОК =====

function renderDeals() {
  listDeals.innerHTML = "";
  const genreVal = filterDealsGenre.value;
  const filtered = deals.filter(d => genreVal === "all" || d.genre === genreVal);

  filtered.forEach(deal => {
    const li = document.createElement("li");
    li.className = "card";
    li.dataset.id = deal.id;
    const inWish = wishlist.some(w => w.id === deal.id);

    li.innerHTML = `
      <img src="${deal.thumb}" alt="" loading="lazy">
      <h3 title="${deal.title}">${deal.title}</h3>
      <div class="card-meta">
        <span class="genre-tag">${deal.genre}</span>
        <span>-${deal.discount}%</span>
      </div>
      <div class="price-block">
        <span>${deal.priceRub} ₽</span>
        <span style="color:var(--muted); font-weight:normal; font-size:0.8rem;">$${deal.priceUsd}</span>
      </div>
      <button class="btn-wish ${inWish ? "in-wish" : ""}" data-id="${deal.id}">
        ${inWish ? "✓ В желаемом" : "+ В желаемое"}
      </button>
    `;
    listDeals.appendChild(li);
  });
}

// ===== ОТРИСОВКА ЖЕЛАЕМОГО =====

function renderWishlist() {
  listWish.innerHTML = "";
  const genreVal = filterWishGenre.value;
  const filtered = wishlist.filter(w => genreVal === "all" || w.genre === genreVal);

  if (filtered.length === 0) {
    emptyWish.classList.remove("hidden");
  } else {
    emptyWish.classList.add("hidden");
  }

  filtered.forEach(deal => {
    const li = document.createElement("li");
    li.className = "card";
    li.dataset.id = deal.id;
    li.innerHTML = `
      <img src="${deal.thumb}" alt="" loading="lazy">
      <h3 title="${deal.title}">${deal.title}</h3>
      <div class="card-meta">
        <span class="genre-tag">${deal.genre}</span>
        <span>-${deal.discount}%</span>
      </div>
      <div class="price-block">
        <span>${deal.priceRub} ₽</span>
        <span style="color:var(--muted); font-weight:normal; font-size:0.8rem;">$${deal.priceUsd}</span>
      </div>
      <button class="btn-action btn-delete" style="margin-top:10px; opacity:1;" data-action="remove">🗑 Убрать из желаемого</button>
    `;
    listWish.appendChild(li);
  });
}

// ===== СТАТИСТИКА =====

function updateStats() {
  statCount.textContent = games.length;
  const totalHours = games.reduce((s, g) => s + g.hours, 0);
  statHours.textContent = totalHours;
  statAvg.textContent = games.length > 0
    ? (games.reduce((s, g) => s + g.score, 0) / games.length).toFixed(1)
    : "0.0";
  statWish.textContent = wishlist.length;
  wishCountBadge.textContent = wishlist.length;
}

// ===== СОХРАНЕНИЕ =====

function saveGames() { localStorage.setItem("pixelGames", JSON.stringify(games)); }
function saveWishlist() { localStorage.setItem("pixelWishlist", JSON.stringify(wishlist)); }

// ===== СТАРТ =====

(async function init() {
  await loadRate();
  renderLibrary();
  renderWishlist();
  updateStats();
})();
