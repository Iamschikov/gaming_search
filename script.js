// ===== ДАННЫЕ =====

let games = JSON.parse(localStorage.getItem("pixelGames")) || [];
let wishlist = JSON.parse(localStorage.getItem("pixelWishlist")) || [];
let deals = [];

const API_URL = "https://www.cheapshark.com/api/1.0/deals?pageSize=50";
const GENRES = ["RPG", "Action", "Strategy", "Indie", "Shooter", "Adventure", "Simulation", "Puzzle"];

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
const filterRatingMin = document.querySelector("#filter-rating-min");
const filterRatingMax = document.querySelector("#filter-rating-max");
const ratingMinVal = document.querySelector("#rating-min-val");
const ratingMaxVal = document.querySelector("#rating-max-val");
const filterFav = document.querySelector("#filter-fav");
const filterDealsGenre = document.querySelector("#filter-deals-genre");
const filterWishGenre = document.querySelector("#filter-wish-genre");

const form = document.querySelector("#main-add-form");
const themeToggle = document.querySelector("#theme-toggle");
const btnToggleForm = document.querySelector("#btn-toggle-form");
const addFormContainer = document.querySelector("#add-form-container");
const btnCancelAdd = document.querySelector("#btn-cancel-add");

const statCount = document.querySelector("#stat-count");
const statHours = document.querySelector("#stat-hours");
const statAvg = document.querySelector("#stat-avg");
const statWish = document.querySelector("#stat-wish");
const wishCountBadge = document.querySelector("#wishlist-count");

// ===== ТЕМА =====

function applyTheme() {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (saved === "dark" || (!saved && prefersDark)) {
    document.body.classList.add("dark-theme");
    themeToggle.textContent = "☀️";
  } else {
    document.body.classList.remove("dark-theme");
    themeToggle.textContent = "🌙";
  }
}

applyTheme();

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ===== ТАБЫ =====

const tabs = document.querySelectorAll(".tab-btn");
const views = {
  library: document.querySelector("#view-library"),
  deals: document.querySelector("#view-deals"),
  wishlist: document.querySelector("#view-wishlist")
};

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    Object.values(views).forEach(v => v.classList.remove("active"));
    tab.classList.add("active");
    views[tab.dataset.tab].classList.add("active");
    
    // Скрываем форму при переключении вкладок
    addFormContainer.classList.add("hidden");
    btnToggleForm.classList.remove("hidden");
  });
});

// ===== ПОКАЗАТЬ/СКРЫТЬ ФОРМУ =====

btnToggleForm.addEventListener("click", () => {
  addFormContainer.classList.remove("hidden");
  btnToggleForm.classList.add("hidden");
  document.querySelector("#input-name").focus();
});

btnCancelAdd.addEventListener("click", () => {
  addFormContainer.classList.add("hidden");
  btnToggleForm.classList.remove("hidden");
  form.reset();
});

// ===== ФОРМА ДОБАВЛЕНИЯ =====

form.addEventListener("submit", (e) => {
  e.preventDefault();
  
  const titleInput = document.querySelector("#input-name");
  const title = titleInput.value.trim();
  
  if (title.length === 0 || title.length > 35) {
    alert("Название должно быть от 1 до 35 символов");
    return;
  }

  const newGame = {
    id: Date.now().toString(),
    title: title,
    genre: document.querySelector("#input-genre").value,
    hours: Number(document.querySelector("#input-hours").value),
    score: Number(document.querySelector("#input-score").value),
    review: document.querySelector("#input-review").value.trim(),
    isFav: false
  };

  games.push(newGame);
  saveGames();
  renderLibrary();
  updateStats();
  
  form.reset();
  addFormContainer.classList.add("hidden");
  btnToggleForm.classList.remove("hidden");
  titleInput.focus();
});

// ===== ФИЛЬТРЫ =====

filterGenre.addEventListener("change", renderLibrary);

filterRatingMin.addEventListener("input", () => {
  if (Number(filterRatingMin.value) > Number(filterRatingMax.value)) {
    filterRatingMin.value = filterRatingMax.value;
  }
  ratingMinVal.textContent = filterRatingMin.value;
  renderLibrary();
});

filterRatingMax.addEventListener("input", () => {
  if (Number(filterRatingMax.value) < Number(filterRatingMin.value)) {
    filterRatingMax.value = filterRatingMin.value;
  }
  ratingMaxVal.textContent = filterRatingMax.value;
  renderLibrary();
});

filterFav.addEventListener("change", renderLibrary);

filterDealsGenre.addEventListener("change", renderDeals);
filterWishGenre.addEventListener("change", renderWishlist);

// ===== ДЕЙСТВИЯ В БИБЛИОТЕКЕ =====

listLib.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  if (!card) return;
  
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

// ===== ДЕЙСТВИЯ В СКИДКАХ =====

listDeals.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-wish");
  if (!btn) return;
  toggleWishlist(btn.dataset.id);
});

// ===== ДЕЙСТВИЯ В ЖЕЛАЕМОМ =====

listWish.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const card = btn.closest(".card");
  if (!card) return;
  
  wishlist = wishlist.filter(w => w.id !== card.dataset.id);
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

    const seenTitles = new Set();
    const uniqueDeals = [];
    for (const item of data) {
      const key = item.title.toLowerCase().trim();
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        uniqueDeals.push(item);
      }
    }

    const RUB_RATE = 92.5;

    deals = uniqueDeals.map(item => ({
      id: item.dealID,
      title: item.title,
      priceUsd: parseFloat(item.salePrice),
      priceRub: Math.round(parseFloat(item.salePrice) * RUB_RATE),
      discount: Math.round(item.savings),
      thumb: item.thumb,
      genre: pickGenre(item.dealID)
    }));

    renderDeals();
    stateBox.dataset.state = "idle";
  } catch (err) {
    console.error("Ошибка загрузки:", err);
    stateBox.dataset.state = "error";
  } finally {
    btn.disabled = false;
  }
}

// ===== ОТРИСОВКА БИБЛИОТЕКИ =====

function renderLibrary() {
  listLib.innerHTML = "";
  
  const genreVal = filterGenre.value;
  const minScore = Number(filterRatingMin.value);
  const maxScore = Number(filterRatingMax.value);
  const favOnly = filterFav.checked;

  const filtered = games.filter(game => {
    if (genreVal !== "all" && game.genre !== genreVal) return false;
    if (game.score < minScore || game.score > maxScore) return false;
    if (favOnly && !game.isFav) return false;
    return true;
  });

  if (filtered.length === 0) {
    emptyMsg.style.display = "block";
    return;
  }
  emptyMsg.style.display = "none";

  filtered.forEach(game => {
    const li = document.createElement("li");
    li.className = "card" + (game.isFav ? " is-fav" : "");
    li.dataset.id = game.id;
    
    const safeTitle = document.createElement("div");
    safeTitle.textContent = game.title;
    
    const safeReview = game.review 
      ? `<div class="card-review" title="Нажми, чтобы раскрыть">"${game.review}"</div>` 
      : "";

    li.innerHTML = `
      <h3 title="${safeTitle.textContent}">${safeTitle.innerHTML}</h3>
      <div class="card-meta">
        <span class="genre-tag">${game.genre}</span>
        <span>⭐ ${game.score} · ${game.hours}ч</span>
      </div>
      ${safeReview}
      <div class="card-actions">
        <button class="btn-action btn-fav" data-action="fav">
          ${game.isFav ? "★ В избранном" : "☆ В избранное"}
        </button>
        <button class="btn-action btn-delete" data-action="delete">🗑 Удалить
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
        <span style="color:var(--danger)">-${deal.discount}%</span>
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
    emptyWish.style.display = "block";
    return;
  }
  emptyWish.style.display = "none";

  filtered.forEach(deal => {
    const li = document.createElement("li");
    li.className = "card";
    li.dataset.id = deal.id;
    
    li.innerHTML = `
      <img src="${deal.thumb}" alt="" loading="lazy">
      <h3 title="${deal.title}">${deal.title}</h3>
      <div class="card-meta">
        <span class="genre-tag">${deal.genre}</span>
        <span style="color:var(--danger)">-${deal.discount}%</span>
      </div>
      <div class="price-block">
        <span>${deal.priceRub} ₽</span>
        <span style="color:var(--muted); font-weight:normal; font-size:0.8rem;">$${deal.priceUsd}</span>
      </div>
      <button class="btn-action btn-delete" style="margin-top:10px; opacity:1;" data-action="remove">🗑 Убрать</button>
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

renderLibrary();
renderWishlist();
renderDeals();
updateStats();
