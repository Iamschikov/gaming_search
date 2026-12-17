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

const searchInput = document.querySelector("#search-input");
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
const imageInput = document.querySelector("#input-image");
const imagePreview = document.querySelector("#image-preview");
const formErrorSummary = document.querySelector("#form-error-summary");

const statCount = document.querySelector("#stat-count");
const statHours = document.querySelector("#stat-hours");
const statAvg = document.querySelector("#stat-avg");
const statWish = document.querySelector("#stat-wish");

// Карусель
const carouselTrack = document.querySelector("#carousel-track");
const carouselDots = document.querySelector("#carousel-dots");
const btnPrev = document.querySelector(".carousel-prev");
const btnNext = document.querySelector(".carousel-next");
const timerBar = document.querySelector("#carousel-timer-bar");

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
  add: document.querySelector("#view-add"),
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
  });
});

// ===== ПРЕВЬЮ ИЗОБРАЖЕНИЯ =====

if (imageInput) {
  imageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        imagePreview.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
        imagePreview.classList.add("has-image");
      };
      reader.readAsDataURL(file);
    } else {
      imagePreview.innerHTML = "";
      imagePreview.classList.remove("has-image");
    }
  });
}

// ===== ВАЛИДАЦИЯ ФОРМЫ =====

function clearErrors() {
  document.querySelectorAll(".input-error").forEach(el => el.classList.remove("input-error"));
  document.querySelectorAll(".error-msg").forEach(el => {
    el.textContent = "";
    el.classList.remove("visible");
  });
  formErrorSummary.textContent = "";
}

function showFieldError(fieldId, message) {
  const field = document.querySelector("#" + fieldId);
  const errorEl = document.querySelector("#error-" + fieldId.replace("input-", ""));
  if (field) field.classList.add("input-error");
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add("visible");
  }
}

// ===== ФОРМА ДОБАВЛЕНИЯ =====

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearErrors();

  const titleInput = document.querySelector("#input-name");
  const genreInput = document.querySelector("#input-genre");
  const hoursInput = document.querySelector("#input-hours");
  const scoreInput = document.querySelector("#input-score");

  const title = titleInput.value.trim();
  const genre = genreInput.value;
  const hours = Number(hoursInput.value);
  const score = Number(scoreInput.value);

  let hasError = false;

  // Проверка названия
  if (title.length === 0) {
    showFieldError("input-name", "Введите название игры");
    hasError = true;
  } else if (title.length > 35) {
    showFieldError("input-name", "Максимум 35 символов");
    hasError = true;
  }

  // Проверка жанра
  if (!genre) {
    showFieldError("input-genre", "Выберите жанр");
    hasError = true;
  }

  // Проверка часов
  if (isNaN(hours) || hours < 0) {
    showFieldError("input-hours", "Укажите количество часов (0+)");
    hasError = true;
  }

  // Проверка оценки
  if (isNaN(score) || score < 1 || score > 10) {
    showFieldError("input-score", "Оценка от 1 до 10");
    hasError = true;
  }

  if (hasError) {
    formErrorSummary.textContent = "Исправьте ошибки выше ↑";
    return;
  }

  // Читаем изображение
  let imageData = null;
  if (imageInput.files && imageInput.files[0]) {
    try {
      imageData = await readFileAsDataURL(imageInput.files[0]);
    } catch (err) {
      console.error("Ошибка чтения файла:", err);
    }
  }

  const newGame = {
    id: Date.now().toString(),
    title: title,
    genre: genre,
    hours: hours,
    score: score,
    review: document.querySelector("#input-review").value.trim(),
    image: imageData,
    isFav: false
  };

  games.push(newGame);
  saveGames();
  renderLibrary();
  updateStats();
  renderCarousel();
  startCarousel();

  form.reset();
  imagePreview.innerHTML = "";
  imagePreview.classList.remove("has-image");
  titleInput.focus();
});

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ===== ПОИСК =====

if (searchInput) {
  searchInput.addEventListener("input", renderLibrary);
}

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
      renderCarousel();
      startCarousel();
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

  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const genreVal = filterGenre.value;
  const minScore = Number(filterRatingMin.value);
  const maxScore = Number(filterRatingMax.value);
  const favOnly = filterFav.checked;

  const filtered = games.filter(game => {
    // Поиск по названию
    if (searchTerm && !game.title.toLowerCase().includes(searchTerm)) return false;
    // Жанр
    if (genreVal !== "all" && game.genre !== genreVal) return false;
    // Оценка
    if (game.score < minScore || game.score > maxScore) return false;
    // Избранное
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

    const imgHtml = game.image
      ? `<img class="card-img" src="${game.image}" alt="${game.title}">`
      : "";

    const safeReview = game.review
      ? `<div class="card-review">"${game.review}"</div>`
      : "";

    li.innerHTML = `
      ${imgHtml}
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
        <button class="btn-action btn-delete" data-action="delete">🗑 Удалить</button>
      </div>
    `;

    const reviewEl = li.querySelector(".card-review");
    if (reviewEl) {
      reviewEl.addEventListener("click", (e) => {
        e.stopPropagation();
        reviewEl.classList.toggle("expanded");
      });
    }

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

// ===== КАРУСЕЛЬ ИГР =====

let carouselIndex = 0;
let carouselInterval = null;
let timerAnimation = null;
const CAROUSEL_INTERVAL_MS = 6500;

function renderCarousel() {
  if (games.length === 0) {
    carouselTrack.innerHTML = '<div class="carousel-empty">Добавьте игры, чтобы увидеть их здесь</div>';
    carouselDots.innerHTML = '';
    stopCarousel();
    return;
  }

  const slidesHtml = games.map((game, i) => {
    const bgContent = game.image
      ? `<img class="carousel-slide-bg" src="${game.image}" alt="${game.title}">`
      : `<div class="carousel-slide-placeholder">🎮</div>`;

    const isActive = i === carouselIndex;

    return `
      <div class="carousel-slide ${isActive ? 'active' : ''}" data-index="${i}">
        ${bgContent}
        <div class="carousel-slide-info">
          <h4 class="carousel-slide-name">${game.title}</h4>
          <div class="carousel-slide-meta">
            <span class="carousel-slide-genre">${game.genre}</span>
            <span class="carousel-slide-score">⭐ ${game.score}</span>
            <span>${game.hours}ч</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  carouselTrack.innerHTML = slidesHtml;

  const dotsHtml = games.map((_, i) =>
    `<button class="carousel-dot ${i === carouselIndex ? 'active' : ''}" data-index="${i}" aria-label="Перейти к игре ${i + 1}"></button>`
  ).join('');

  carouselDots.innerHTML = dotsHtml;
  
  scrollToActiveSlide();
  updateSlideVisibility();
}

function scrollToActiveSlide() {
  const slides = carouselTrack.querySelectorAll('.carousel-slide');
  if (slides.length === 0 || !slides[carouselIndex]) return;
  
  const activeSlide = slides[carouselIndex];
  const scrollLeft = activeSlide.offsetLeft 
    - (carouselTrack.offsetWidth / 2) 
    + (activeSlide.offsetWidth / 2);
  
  carouselTrack.scrollTo({
    left: Math.max(0, scrollLeft),
    behavior: 'smooth'
  });
}

function updateSlideVisibility() {
  const slides = carouselTrack.querySelectorAll('.carousel-slide');
  if (slides.length === 0) return;
  
  slides.forEach((slide, i) => {
    slide.classList.remove('active');
    if (i === carouselIndex) {
      slide.classList.add('active');
    }
  });
  
  const dots = carouselDots.querySelectorAll('.carousel-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === carouselIndex);
  });
}

function nextSlide() {
  carouselIndex = (carouselIndex + 1) % games.length;
  scrollToActiveSlide();
  setTimeout(updateSlideVisibility, 400);
  resetTimer();
}

function prevSlide() {
  carouselIndex = (carouselIndex - 1 + games.length) % games.length;
  scrollToActiveSlide();
  setTimeout(updateSlideVisibility, 400);
  resetTimer();
}

function resetTimer() {
  // Перезапуск анимации таймера
  timerBar.classList.remove('running');
  // Force reflow
  void timerBar.offsetWidth;
  timerBar.classList.add('running');
}

function startCarousel() {
  stopCarousel();
  if (games.length > 1) {
    resetTimer();
    carouselInterval = setInterval(nextSlide, CAROUSEL_INTERVAL_MS);
  }
}

function stopCarousel() {
  if (carouselInterval) {
    clearInterval(carouselInterval);
    carouselInterval = null;
  }
  timerBar.classList.remove('running');
}

// Обработчики кнопок
if (btnPrev) {
  btnPrev.addEventListener('click', () => {
    prevSlide();
    startCarousel();
  });
}

if (btnNext) {
  btnNext.addEventListener('click', () => {
    nextSlide();
    startCarousel();
  });
}

// Обработчик точек
if (carouselDots) {
  carouselDots.addEventListener('click', (e) => {
    const dot = e.target.closest('.carousel-dot');
    if (!dot) return;
    carouselIndex = Number(dot.dataset.index);
    scrollToActiveSlide();
    setTimeout(updateSlideVisibility, 400);
    startCarousel();
  });
}

// Пауза при наведении
if (carouselTrack) {
  carouselTrack.addEventListener('mouseenter', stopCarousel);
  carouselTrack.addEventListener('mouseleave', startCarousel);
}

// Обновление видимости при прокрутке
if (carouselTrack) {
  carouselTrack.addEventListener('scroll', () => {
    updateSlideVisibility();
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
}

// ===== СОХРАНЕНИЕ =====

function saveGames() { localStorage.setItem("pixelGames", JSON.stringify(games)); }
function saveWishlist() { localStorage.setItem("pixelWishlist", JSON.stringify(wishlist)); }

// ===== СТАРТ =====

renderLibrary();
renderWishlist();
renderDeals();
updateStats();
renderCarousel();
startCarousel();
