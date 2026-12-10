// ===== ДАННЫЕ =====

const games = [
  { id: "g1", title: "Северная экспедиция", hours: 12, score: 8 },
  { id: "g2", title: "Космический рейнджер", hours: 45, score: 9 },
  { id: "g3", title: "Подземелье теней", hours: 7, score: 6 }
];

let deals = [];

// API CheapShark
const API_URL = "https://www.cheapshark.com/api/1.0/deals?pageSize=12";

const FALLBACK_DEALS = [
  { id: "f1", title: "Cyberpunk 2077", discount: 50, salePrice: "29.99", thumb: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/capsule_231x87.jpg" },
  { id: "f2", title: "The Witcher 3", discount: 80, salePrice: "9.99", thumb: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/capsule_231x87.jpg" }
];

// ===== СЕЛЕКТОРЫ =====

const list = document.querySelector("#list");
const list2 = document.querySelector("#list2");
const form = document.querySelector(".game-form");
const errorBox = document.querySelector("#input-error");
const dealsState = document.querySelector("#deals-state");
const btnLoad = document.querySelector("#btn-load");
const themeToggle = document.querySelector("#theme-toggle");

// ===== ТЕМЫ =====

// Проверяем сохраненную тему или настройки системы
const savedTheme = localStorage.getItem("theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (savedTheme === "dark" || (!savedTheme && systemDark)) {
  document.body.classList.add("dark-theme");
  themeToggle.textContent = "☀️ Светлая тема";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  const isDark = document.body.classList.contains("dark-theme");
  themeToggle.textContent = isDark ? "☀️ Светлая тема" : "🌙 Тёмная тема";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ===== НОРМАЛИЗАЦИЯ =====

function normalizeDeal(raw) {
  return {
    id: raw.dealID,
    title: raw.title,
    discount: Math.round(raw.savings),
    salePrice: raw.salePrice, // Цена со скидкой
    thumb: raw.thumb
  };
}

// ===== ОТРИСОВКА БИБЛИОТЕКИ =====

function renderLibrary() {
  if (games.length === 0) {
    list.innerHTML = '<li class="empty" style="grid-column: 1/-1; text-align:center; padding: 20px;">Библиотека пуста. Добавь первую игру.</li>';
    updateStats();
    return;
  }

  const html = games.map(game => {
    const safeTitle = document.createElement("span");
    safeTitle.textContent = game.title;

    return `
      <li class="card" data-id="${game.id}">
        <h3>${safeTitle.innerHTML}</h3>
        <p>⏱ Часы: ${game.hours}</p>
        <p>⭐ Оценка: ${game.score}/10</p>
      </li>
    `;
  }).join("");

  list.innerHTML = html;
  updateStats();
}

// ===== ОТРИСОВКА СКИДОК =====

function renderDeals() {
  if (deals.length === 0) {
    dealsState.dataset.state = "empty";
    list2.innerHTML = "";
    return;
  }

  dealsState.dataset.state = "idle";

  const html = deals.map(deal => {
    const safeTitle = document.createElement("span");
    safeTitle.textContent = deal.title;

    // Если картинки нет, ставим заглушку цветом
    const imgSrc = deal.thumb ? deal.thumb : "";
    const imgHtml = imgSrc 
      ? `<img src="${imgSrc}" alt="" loading="lazy">` 
      : `<div style="height:140px; background:var(--border); border-radius:6px; margin-bottom:12px;"></div>`;

    return `
      <li class="card" data-id="${deal.id}">
        ${imgHtml}
        <h3>${safeTitle.innerHTML}</h3>
        <div class="price-tag">
          <span style="color: #48bb78;">-${deal.discount}%</span>
          <span>$${deal.salePrice}</span>
        </div>
      </li>
    `;
  }).join("");

  list2.innerHTML = html;
}

// ===== ОБНОВЛЕНИЕ СВОДКИ =====

function updateStats() {
  const statGames = document.querySelector("#stat-games");
  const statHours = document.querySelector("#stat-hours");
  const statScore = document.querySelector("#stat-score");

  if (games.length === 0) {
    statGames.textContent = "0";
    statHours.textContent = "0 ч.";
    statScore.textContent = "0/10";
    return;
  }

  let totalHours = 0;
  let totalScore = 0;
  for (const game of games) {
    totalHours += game.hours;
    totalScore += game.score;
  }

  statGames.textContent = games.length;
  statHours.textContent = totalHours + " ч.";
  statScore.textContent = (totalScore / games.length).toFixed(1) + "/10";
}

// ===== ЗАГРУЗКА СКИДОК =====

async function loadDeals() {
  btnLoad.disabled = true;
  dealsState.dataset.state = "loading";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    
    const data = await response.json();
    deals = data.map(normalizeDeal);
    renderDeals();
  } catch (error) {
    console.log("Ошибка:", error.message);
    deals = FALLBACK_DEALS.slice();
    dealsState.dataset.state = "error";
    renderDeals();
  } finally {
    btnLoad.disabled = false;
  }
}

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====

form.addEventListener("submit", function(event) {
  event.preventDefault();
  errorBox.textContent = "";

  const titleInput = document.querySelector("#input-name");
  const hoursInput = document.querySelector("#input-hours");
  const scoreInput = document.querySelector("#input-score");

  const title = titleInput.value.trim();

  if (title === "") {
    errorBox.textContent = "Введите название игры.";
    return;
  }

  const newGame = {
    id: String(Date.now()),
    title: title,
    hours: Number(hoursInput.value),
    score: Number(scoreInput.value)
  };

  games.push(newGame);
  renderLibrary();
  form.reset();
  titleInput.focus();
});

list.addEventListener("click", function(event) {
  const card = event.target.closest(".card");
  if (!card) return;

  const gameId = card.dataset.id;
  if (confirm("Удалить эту игру?")) {
    // Фильтруем массив
    const index = games.findIndex(g => g.id === gameId);
    if (index !== -1) {
      games.splice(index, 1);
      renderLibrary();
    }
  }
});

btnLoad.addEventListener("click", loadDeals);

// Запуск
renderLibrary();
