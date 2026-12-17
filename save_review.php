<?php
// Приём отзыва от клиента и запись в reviews.json

header('Content-Type: application/json; charset=utf-8');

$DATA_DIR = __DIR__ . '/../data';
$DATA_FILE = $DATA_DIR . '/reviews.json';

// Читаем JSON из тела запроса
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Некорректный JSON']);
    exit;
}

// ---------- СЕРВЕРНАЯ ВАЛИДАЦИЯ (защита от обхода клиентской формы) ----------
$author   = trim($input['author']   ?? '');
$date     = trim($input['date']     ?? '');
$category = trim($input['category'] ?? '');
$rating   = $input['rating']        ?? null;
$text     = trim($input['text']     ?? '');

$errors = [];

if (mb_strlen($author) < 2)         $errors[] = 'Имя слишком короткое';
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date))
                                    $errors[] = 'Неверный формат даты';
if (!in_array($category, ['Сервис','Качество','Скорость','ИТ-поддержка'], true))
                                    $errors[] = 'Неизвестная категория';
if (!is_int($rating) || $rating < 1 || $rating > 5)
                                    $errors[] = 'Оценка должна быть 1..5';
if (mb_strlen($text) < 5)           $errors[] = 'Текст отзыва слишком короткий';

if ($errors) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => implode('; ', $errors)]);
    exit;
}

// ---------- СОЗДАНИЕ ПАПКИ И ФАЙЛА ----------
if (!is_dir($DATA_DIR)) mkdir($DATA_DIR, 0775, true);
if (!file_exists($DATA_FILE)) file_put_contents($DATA_FILE, "[]");

// ---------- ЧТЕНИЕ СУЩЕСТВУЮЩИХ ОТЗЫВОВ (с блокировкой от гонок) ----------
$fp = fopen($DATA_FILE, 'c+');
if (!$fp) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Не удалось открыть файл']);
    exit;
}
flock($fp, LOCK_EX);
$contents = stream_get_contents($fp);
$reviews = json_decode($contents ?: '[]', true);
if (!is_array($reviews)) $reviews = [];

// ---------- НОВАЯ ЗАПИСЬ ----------
$newId = 1;
foreach ($reviews as $r) {
    if (isset($r['id']) && $r['id'] >= $newId) $newId = $r['id'] + 1;
}

$review = [
    'id'       => $newId,
    'author'   => htmlspecialchars($author, ENT_QUOTES, 'UTF-8'),
    'date'     => $date,
    'category' => $category,
    'rating'   => (int)$rating,
    'text'     => htmlspecialchars($text, ENT_QUOTES, 'UTF-8'),
    'created'  => date('Y-m-d H:i:s')
];
$reviews[] = $review;

ftruncate($fp, 0);
rewind($fp);
fwrite($fp, json_encode($reviews, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
fflush($fp);
flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(['success' => true, 'id' => $newId]);