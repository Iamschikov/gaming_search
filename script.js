let games = JSON.parse(localStorage.getItem("pixelGames")) || [];
let wishlist = JSON.parse(localStorage.getItem("pixelWishlist")) || [];
let deals = [];
let usdRate = 90;

const API_URL = "https://www.cheapshark.com/api/1.0/deals?pageSize=40";
const RATE_API = "https://open.er-api.com/v6/latest/USD";

const GENRES = ["RPG", "Action", "Strategy", "Indie", "Shooter", "Adventure", "Simulation", "Puzzle"];

function pickGenre(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return GENRES[Math.abs(hash) % GENRES.length];
}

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

const form = document.querySelector(".strict-form");

const tabs = document.querySelectorAll(".tab-btn");
const views = {
  add: document.querySelector("#view-add"),
  library: document.querySelector("#view-library"),
  deals: document.querySelector("#view-deals"),
  wishlist: document.querySelector("#view-wishlist")
};

const statCount = document.querySelector("#stat-count");
const statHours = document.querySelector("#stat-hours");
const statAvg = document.querySelector("#stat-avg");
const statWish = document.querySelector("#stat-wish");
const wishCountBadge = document.querySelector("#wishlist-count");

const themeToggle = document.querySelector("#theme-toggle");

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
}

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

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    Object.values(views).forEach(v => v.classList.add("hidden"));
    tab.classList.add("active");
    views[tab.dataset.tab].classList.remove("hidden");
  });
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
  
  // Переключаемся на вкладку библиотеки
  tabs.forEach(t => t.classList.remove("active"));
  Object.values(views).forEach(v => v.classList.add("hidden"));
  document.querySelector('[data-tab="library"]').classList.add("active");
  views.library.classList.remove("hidden");
});

[filterGenre, filterRating, filterFav].forEach(el => el.addEventListener("change", renderLibrary));
filterDealsGenre.addEventListener("change", renderDeals);
filterWishGenre.addEventListener("change", renderWishlist);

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
  } else if (action === "edit") {
    editGame(id);
  }
});

function editGame(id) {
  const game = games.find(g => g.id === id);
  if (!game) return;

  const newScore = prompt("Новая оценка (1-10):", game.score);
  if (newScore === null) return;
  
  const scoreNum = Number(newScore);
  if (scoreNum >= 1 && scoreNum <= 10) {
    game.score = scoreNum;
  }

  const newReview = prompt("Новый отзыв:", game.review);
  if (newReview !== null) {
    game.review = newReview.trim();
  }

  saveGames();
  renderLibrary();
}

listDeals.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-wish");
  if (!btn) return;
  const card = btn.closest(".card");
  const id = card.dataset.id;
  toggleWishlist(id);
});

listWish.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  const id = card.dataset.id;
  wishlist = wishlist.filter(w => w.id !== id);
  saveWishlist();
  renderWishlist();
  renderDeals();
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
          ${game.isFav ? "☆ Убрать" : "⭐ В избранное"}
        </button>
        <button class="btn-action" data-action="edit">✏️ Изменить</button>
        <button class="btn-action btn-delete" data-action="delete">🗑 Удалить</button>
      </div>
    `;
    listLib.appendChild(li);
  });
}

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
      </div>
      <button class="btn-wish ${inWish ? "in-wish" : ""}">
        ${inWish ? "✓ В желаемом" : "+ В желаемое"}
      </button>
    `;
    listDeals.appendChild(li);
  });
}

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
      </div>
      <button class="btn-action btn-delete" style="margin-top:10px; opacity:1;" data-action="remove">🗑 Убрать из желаемого</button>
    `;
    listWish.appendChild(li);
  });
}

function updateStats() {
  statCount
