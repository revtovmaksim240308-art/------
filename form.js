"use strict";

const form = document.getElementById("reviewForm");
const successMsg = document.getElementById("successMsg");

// Показать/скрыть сообщение об ошибке
function setError(fieldId, message) {
    const box = document.getElementById("err-" + fieldId);
    if (message) {
        box.textContent = message;
        box.classList.add("visible");
        return false;
    }
    box.textContent = "";
    box.classList.remove("visible");
    return true;
}

// Валидация даты: не пустая, не в будущем
function validateDate(value) {
    if (!value) return "Укажите дату.";
    const selected = new Date(value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selected > today) return "Дата не может быть в будущем.";
    return "";
}

// Полная валидация формы
function validateForm() {
    let ok = true;

    const author = document.getElementById("author").value.trim();
    if (author.length < 2)
        ok = setError("author", "Введите имя (минимум 2 символа).") && ok;
    else
        setError("author", "");

    const dateVal = document.getElementById("date").value;
    ok = setError("date", validateDate(dateVal)) && ok;

    const category = document.getElementById("category").value;
    if (!category)
        ok = setError("category", "Выберите категорию.") && ok;
    else
        setError("category", "");

    // Обработка случая "буквы вместо цифр"
    const ratingRaw = document.getElementById("rating").value.trim();
    const rating = Number(ratingRaw);
    if (ratingRaw === "" || isNaN(rating) || !Number.isInteger(rating) ||
        rating < 1 || rating > 5) {
        ok = setError("rating", "Оценка должна быть целым числом от 1 до 5.") && ok;
    } else {
        setError("rating", "");
    }

    const text = document.getElementById("text").value.trim();
    if (text.length < 5)
        ok = setError("text", "Отзыв должен содержать минимум 5 символов.") && ok;
    else
        setError("text", "");

    return ok;
}

// Отправка данных на PHP
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    successMsg.classList.remove("visible");

    if (!validateForm()) return;

    const payload = {
        author:   document.getElementById("author").value.trim(),
        date:     document.getElementById("date").value,
        category: document.getElementById("category").value,
        rating:   parseInt(document.getElementById("rating").value, 10),
        text:     document.getElementById("text").value.trim()
    };

    try {
        const resp = await fetch("save_review.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await resp.json();

        if (result.success) {
            successMsg.textContent = "Спасибо! Отзыв #" + result.id + " сохранён.";
            successMsg.classList.add("visible");
            form.reset();
        } else {
            alert("Ошибка сервера: " + (result.error || "неизвестно"));
        }
    } catch (err) {
        alert("Не удалось связаться с сервером: " + err.message);
    }
});