// ===== ДАННЫЕ =====

// Массив игр — единственный источник истины для библиотеки
const games = [
  { id: "g1", title: "Северная экспедиция", hours: 12, score: 8 },
  { id: "g2", title: "Космический рейнджер", hours: 45, score: 9 },
  { id: "g3", title: "Подземелье теней", hours: 7, score: 6 }
];

// Массив скидок (заполняется после загрузки)
let deals = [];

// Адрес API скидок (реальный сервис CheapShark)
const API_URL = "https://www.cheapshark.com/api/1.0/deals?pageSize=10";

// Запасные данные на случай сбоя сети или ошибки API
const FALLBACK_DEALS = [
  { id: "f1", title: "Копия: Кибер-воин", discount: 50, thumb: "" },
  { id: "f2", title: "Копия: Гонка будущего", discount: 30, thumb: "" }
];

// ===== СЕЛЕКТОРЫ =====

const list = document.querySelector("#list");
const list2 = document.querySelector("#list2");
const form = document.querySelector(".game-form");
const errorBox = document.querySelector("#input-error");
const dealsState = document.querySelector("#deals-state");
const btnLoad = document.querySelector("#btn-load");

// ===== НОРМАЛИЗАЦИЯ =====

// Превращаем ответ CheapShark в наши короткие имена полей
function normalizeDeal(raw) {
  return {
    id: raw.dealID, // Используем dealID как уникальный ключ
    title: raw.title,
    discount: Math.round(raw.savings), // Округляем проценты скидки
    thumb: raw.thumb // Ссылка на картинку
  };
}

// ===== ОТРИСОВКА БИБЛИОТЕКИ =====

function renderLibrary() {
  // Если массив пустой, показываем сообщение и выходим
  if (games.length === 0) {
    list.innerHTML = '<li class="empty">Библиотека пуста. Добавь первую игру.</li>';
    updateStats();
    return;
  }

  // Собираем HTML из массива одним присваиванием
  const html = games.map(game => {
    // Защита от XSS: пользовательский текст через textContent
    const safeTitle = document.createElement("span");
    safeTitle.textContent = game.title;

    return `
      <li class="card" data-id="${game.id}">
        <h3>${safeTitle.innerHTML}</h3>
        <p>Часы: ${game.hours}</p>
        <p>Оценка: ${game.score} из 10</p>
      </li>
    `;
  }).join("");

  list.innerHTML = html;
  updateStats();
}

// ===== ОТРИСОВКА СКИДОК =====

function renderDeals() {
  // Если скидок нет, показываем состояние «пусто»
  if (deals.length === 0) {
    dealsState.dataset.state = "empty";
    list2.innerHTML = "";
    return;
  }

  // Показываем список, скрывая все состояния
  dealsState.dataset.state = "idle";

  const html = deals.map(deal => {
    const safeTitle = document.createElement("span");
    safeTitle.textContent = deal.title;

    // Картинка может отсутствовать, поэтому проверка
    const imgHtml = deal.thumb 
      ? `<img src="${deal.thumb}" alt="" style="width:100%; border-radius:4px; margin-bottom:8px;">` 
      : "";

    return `
      <li class="card" data-id="${deal.id}">
        ${imgHtml}
        <h3>${safeTitle.innerHTML}</h3>
        <p>Скидка: ${deal.discount}%</p>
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
    statHours.textContent = "0";
    statScore.textContent = "0";
    return;
  }

  let totalHours = 0;
  let totalScore = 0;
  for (const game of games) {
    totalHours = totalHours + game.hours;
    totalScore = totalScore + game.score;
  }

  statGames.textContent = String(games.length);
  statHours.textContent = String(totalHours);
  statScore.textContent = String(Math.round(totalScore / games.length));
}

// ===== ЗАГРУЗКА СКИДОК ИЗ API =====

async function loadDeals() {
  // Блокируем кнопку на время запроса
  btnLoad.disabled = true;
  dealsState.dataset.state = "loading";

  try {
    // Делаем запрос к API
    const response = await fetch(API_URL);

    // Проверяем код ответа отдельно от сбоя сети
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    // Нормализуем чужие данные в наш формат
    deals = data.map(normalizeDeal);

    renderDeals();
  } catch (error) {
    // Сбой сети или ошибка API — показываем фолбэк
    console.log("Ошибка загрузки:", error.message);
    deals = FALLBACK_DEALS.slice();
    dealsState.dataset.state = "error";
    renderDeals();
  } finally {
    // Возвращаем кнопку в рабочее состояние в любом случае
    btnLoad.disabled = false;
  }
}

// ===== ОБРАБОТЧИК ФОРМЫ =====

form.addEventListener("submit", function(event) {
  // Отменяем стандартную перезагрузку страницы
  event.preventDefault();

  // Очищаем предыдущее сообщение об ошибке
  errorBox.textContent = "";

  // Находим поля ввода
  const titleInput = document.querySelector("#input-name");
  const hoursInput = document.querySelector("#input-hours");
  const scoreInput = document.querySelector("#input-score");

  // Читаем название и убираем пробелы по краям
  const title = titleInput.value.trim();

  // Проверка: если название пустое, показываем подсказку
  if (title === "") {
    errorBox.textContent = "Введите название игры, чтобы добавить её в список.";
    return;
  }

  // Преобразуем строки в числа
  const hours = Number(hoursInput.value);
  const score = Number(scoreInput.value);

  // Создаём новый объект с уникальным id
  const newGame = {
    id: String(Date.now()),
    title: title,
    hours: hours,
    score: score
  };

  // Добавляем игру в массив
  games.push(newGame);

  // Перерисовываем список целиком
  renderLibrary();

  // Очищаем форму
  form.reset();

  // Возвращаем фокус в первое поле
  titleInput.focus();
});

// ===== ОБРАБОТЧИК УДАЛЕНИЯ (ДЕЛЕГИРОВАНИЕ) =====

list.addEventListener("click", function(event) {
  // Ищем ближайшую карточку от места клика
  const card = event.target.closest(".card");

  // Если кликнули мимо карточки, выходим
  if (!card) return;

  // Получаем id из атрибута data-id
  const gameId = card.dataset.id;

  // Подтверждение перед удалением
  const isConfirmed = confirm("Удалить эту игру из библиотеки?");
  if (!isConfirmed) return;

  // Находим игру в массиве
  const gameToDelete = games.find(game => game.id === gameId);
  if (!gameToDelete) return;

  // Фильтруем массив, оставляя все игры кроме удаляемой
  games = games.filter(game => game.id !== gameId);

  // Перерисовываем список
  renderLibrary();
});

// ===== ОБРАБОТЧИК КНОПКИ ЗАГРУЗКИ =====

btnLoad.addEventListener("click", loadDeals);

// ===== ПЕРВИЧНАЯ ОТРИСОВКА =====

renderLibrary();
