"use strict";

let allReviews = [];

// Безопасное экранирование текста для вставки в HTML
function esc(s) {
    return String(s)
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function stars(n) {
    return "★".repeat(n) + "☆".repeat(5 - n);
}

// ---------- Рендер таблицы отзывов с фильтрами ----------
function renderReviews() {
    const fRating   = document.getElementById("filterRating").value;
    const fCategory = document.getElementById("filterCategory").value;

    const filtered = allReviews.filter(r => {
        if (fRating && String(r.rating) !== fRating) return false;
        if (fCategory && r.category !== fCategory) return false;
        return true;
    });

    const box = document.getElementById("reviewsBlock");
    if (filtered.length === 0) {
        box.innerHTML = "<p>Нет отзывов по выбранному фильтру.</p>";
        return;
    }

    let html = `<table>
        <thead><tr>
            <th>ID</th><th>Дата</th><th>Автор</th>
            <th>Категория</th><th>Оценка</th><th>Текст</th>
        </tr></thead><tbody>`;

    for (const r of filtered) {
        const critical = r.rating <= 2 ? ' class="critical"' : '';
        html += `<tr${critical}>
            <td>${r.id}</td>
            <td>${esc(r.date)}</td>
            <td>${esc(r.author)}</td>
            <td>${esc(r.category)}</td>
            <td><span class="stars">${stars(r.rating)}</span> ${r.rating}</td>
            <td>${esc(r.text)}</td>
        </tr>`;
    }
    html += "</tbody></table>";
    box.innerHTML = html;
}

// ---------- Рендер карточек статистики ----------
function renderStats(data) {
    const grid = document.getElementById("statsGrid");
    let html = `<div class="stat-card">
        <div class="value">${data.average}</div>
        <div class="label">Средняя оценка (всего ${data.total} отзывов)</div>
    </div>`;

    for (const [cat, avg] of Object.entries(data.byCategory)) {
        html += `<div class="stat-card">
            <div class="value">${avg}</div>
            <div class="label">${esc(cat)}</div>
        </div>`;
    }
    grid.innerHTML = html;
}

// ---------- Рендер критических отзывов ----------
function renderCritical(critical) {
    const box = document.getElementById("criticalBlock");
    if (critical.length === 0) {
        box.innerHTML = "<p>Критических отзывов нет 👍</p>";
        return;
    }
    let html = `<table><thead><tr>
        <th>ID</th><th>Дата</th><th>Автор</th>
        <th>Категория</th><th>Оценка</th><th>Текст</th>
        </tr></thead><tbody>`;
    for (const r of critical) {
        html += `<tr class="critical">
            <td>${r.id}</td><td>${esc(r.date)}</td>
            <td>${esc(r.author)}</td><td>${esc(r.category)}</td>
            <td><span class="stars">${stars(r.rating)}</span> ${r.rating}</td>
            <td>${esc(r.text)}</td>
        </tr>`;
    }
    html += "</tbody></table>";
    box.innerHTML = html;
}

// ---------- Загрузка данных ----------
async function loadData() {
    try {
        const resp = await fetch("get_reviews.php");
        const data = await resp.json();
        if (!data.success) throw new Error("Ошибка сервера");

        allReviews = data.reviews.slice().reverse(); // новые сверху
        renderStats(data);
        renderCritical(data.critical);
        renderReviews();
    } catch (err) {
        document.getElementById("reviewsBlock").textContent =
            "Не удалось загрузить данные: " + err.message;
    }
}

// ---------- Обработчики ----------
document.getElementById("filterRating")
        .addEventListener("change", renderReviews);
document.getElementById("filterCategory")
        .addEventListener("change", renderReviews);
document.getElementById("resetFilters").addEventListener("click", () => {
    document.getElementById("filterRating").value = "";
    document.getElementById("filterCategory").value = "";
    renderReviews();
});

loadData();