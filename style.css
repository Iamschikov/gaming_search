/* === ПЕРЕМЕННЫЕ И ТЕМЫ === */
:root {
  --bg: #f8f9fa;
  --surface: #ffffff;
  --ink: #212529;
  --muted: #6c757d;
  --border: #dee2e6;
  --accent: #0d6efd;
  --accent-hover: #0b5ed7;
  --danger: #dc3545;
  --success: #198754;
  --radius: 6px;
  --gap: 16px;
  --shadow: 0 2px 4px rgba(0,0,0,0.05);
  --transition: all 0.2s ease;
}

body.dark-theme {
  --bg: #121212;
  --surface: #1e1e1e;
  --ink: #e0e0e0;
  --muted: #a0a0a0;
  --border: #333333;
  --accent: #3d8bfd;
  --accent-hover: #5a9bff;
  --shadow: 0 2px 4px rgba(0,0,0,0.3);
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: 'Segoe UI', system-ui, sans-serif;
  background-color: var(--bg);
  color: var(--ink);
  line-height: 1.5;
  transition: background-color 0.3s, color 0.3s;
}

/* === ШАПКА === */
.site-header {
  background-color: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 0 var(--gap);
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.site-header h1 { font-size: 1.25rem; margin: 0; font-weight: 700; letter-spacing: -0.5px; }
.header-right { display: flex; align-items: center; gap: 12px; }

.rate-badge {
  font-size: 0.85rem;
  color: var(--muted);
  padding: 4px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.btn-icon {
  background: none;
  border: 1px solid transparent;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 8px;
  border-radius: var(--radius);
  transition: var(--transition);
}
.btn-icon:hover {
  background-color: var(--bg);
  border-color: var(--border);
  transform: scale(1.1);
}

/* === ОСНОВНОЙ КОНТЕЙНЕР === */
.main-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--gap);
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--gap);
}

@media (min-width: 900px) {
  .main-container {
    grid-template-columns: 3fr 1fr;
  }
  .stats-sidebar { grid-column: 2; grid-row: 1 / span 2; }
}

/* === ТАБЫ === */
.tabs-nav {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}
.tab-btn {
  background: var(--surface);
  border: 1px solid var(--border);
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 600;
  color: var(--muted);
  border-radius: var(--radius);
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 8px;
}
.tab-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
.tab-btn:hover:not(.active) { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }

.badge {
  background: var(--danger);
  color: white;
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 700;
}

.tab-content { display: none; grid-column: 1; }
.tab-content.active { display: block; }

/* === ПАНЕЛЬ УПРАВЛЕНИЯ === */
.controls-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: var(--gap);
  background: var(--surface);
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.filters { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
select, input, textarea {
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--ink);
  font-family: inherit;
  transition: var(--transition);
}
select:hover, input:hover { border-color: var(--accent); }
select:focus, input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(13,110,253,0.15); }

.checkbox-label { display: flex; align-items: center; gap: 5px; font-size: 0.9rem; cursor: pointer; }

/* === ФОРМА === */
.hidden { display: none !important; }
.strict-form {
  background: var(--surface);
  border: 1px solid var(--accent);
  padding: 20px;
  border-radius: var(--radius);
  margin-bottom: var(--gap);
  animation: fadeIn 0.3s;
}
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px; }
.full-width { grid-column: 1 / -1; }
.form-actions { display: flex; gap: 10px; }

/* === КНОПКИ === */
.btn-primary {
  background: var(--accent);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: var(--radius);
  cursor: pointer;
  font-weight: 600;
  transition: var(--transition);
}
.btn-primary:hover { background: var(--accent-hover); transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

.btn-secondary {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--ink);
  padding: 8px 16px;
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
}
.btn-secondary:hover { background: var(--bg); border-color: var(--accent); }

/* === КАРТОЧКИ === */
.grid-list {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--gap);
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 15px;
  position: relative;
  transition: var(--transition);
  display: flex;
  flex-direction: column;
}
.card:hover {
  transform: scale(1.02);
  border-color: var(--accent);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
  z-index: 2;
}

.card h3 {
  margin: 0 0 10px 0;
  font-size: 1.05rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-meta {
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.genre-tag {
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent);
}

.card-review {
  font-size: 0.9rem;
  font-style: italic;
  color: var(--ink);
  background: var(--bg);
  padding: 8px;
  border-radius: 4px;
  margin-top: auto;
  margin-bottom: 10px;
}

.card-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.2s;
  margin-top: 10px;
}
.card:hover .card-actions { opacity: 1; }

.btn-action {
  flex: 1;
  padding: 6px;
  font-size: 0.8rem;
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
  border-radius: 4px;
  transition: var(--transition);
  color: var(--ink);
}
.btn-action:hover { background: var(--bg); border-color: var(--accent); transform: scale(1.03); }
.btn-delete:hover { border-color: var(--danger); color: var(--danger); }
.is-fav .btn-fav { color: var(--danger); border-color: var(--danger); }

/* === СКИДКИ И ЖЕЛАЕМОЕ === */
.deals-grid .card img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
  background: var(--border);
}
.price-block {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  color: var(--success);
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}

.btn-wish {
  width: 100%;
  margin-top: 8px;
  padding: 8px;
  background: transparent;
  border: 1px solid var(--accent);
  color: var(--accent);
  border-radius: var(--radius);
  cursor: pointer;
  font-weight: 600;
  transition: var(--transition);
}
.btn-wish:hover { background: var(--accent); color: white; transform: scale(1.02); }
.btn-wish.in-wish { background: var(--accent); color: white; }
.btn-wish.in-wish:hover { background: var(--danger); border-color: var(--danger); }

/* === САЙДБАР === */
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  position: sticky;
  top: var(--gap);
}
.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}
.stat-row:last-child { border-bottom: none; }

/* === СОСТОЯНИЯ === */
.empty-state { text-align: center; color: var(--muted); padding: 40px 20px; font-style: italic; }
.state-loading, .state-error { display: none; color: var(--muted); font-style: italic; padding: 10px; }
.deals-state[data-state="loading"] .state-loading { display: block; }
.deals-state[data-state="error"] .state-error { display: block; }
.deals-state[data-state="idle"] .state-idle { display: block; }
.state-idle { color: var(--muted); font-style: italic; padding: 10px; }

/* === ФУТЕР === */
.site-footer {
  text-align: center;
  padding: 20px;
  color: var(--muted);
  font-size: 0.85rem;
  border-top: 1px solid var(--border);
  margin-top: 40px;
  background: var(--surface);
}

@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
