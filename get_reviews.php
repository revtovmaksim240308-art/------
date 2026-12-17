<?php
// Возвращает все отзывы и агрегированную статистику

header('Content-Type: application/json; charset=utf-8');

$DATA_FILE = __DIR__ . '/../data/reviews.json';

$reviews = [];
if (file_exists($DATA_FILE)) {
    $reviews = json_decode(file_get_contents($DATA_FILE), true) ?: [];
}

// ---------- ОТДЕЛЬНЫЕ ФУНКЦИИ АНАЛИТИКИ (рефакторинг ПК 1.5) ----------

function averageRating(array $reviews): float {
    if (count($reviews) === 0) return 0.0;
    $sum = 0;
    foreach ($reviews as $r) $sum += (int)$r['rating'];
    return round($sum / count($reviews), 2);
}

function averageByCategory(array $reviews, string $category): float {
    $sum = 0; $cnt = 0;
    foreach ($reviews as $r) {
        if ($r['category'] === $category) {
            $sum += (int)$r['rating'];
            $cnt++;
        }
    }
    return $cnt ? round($sum / $cnt, 2) : 0.0;
}

function criticalReviews(array $reviews): array {
    return array_values(array_filter($reviews,
        fn($r) => (int)$r['rating'] <= 2));
}

// ---------- ФОРМИРОВАНИЕ ОТВЕТА ----------
$categories = ['Сервис', 'Качество', 'Скорость', 'ИТ-поддержка'];
$byCategory = [];
foreach ($categories as $c) {
    $byCategory[$c] = averageByCategory($reviews, $c);
}

echo json_encode([
    'success'    => true,
    'total'      => count($reviews),
    'average'    => averageRating($reviews),
    'byCategory' => $byCategory,
    'critical'   => criticalReviews($reviews),
    'reviews'    => $reviews
], JSON_UNESCAPED_UNICODE);