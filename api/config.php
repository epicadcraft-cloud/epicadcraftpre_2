<?php
// Epic Adcraft — Hostinger PHP 8.5 Configuration
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

define('DATA_DIR', __DIR__ . '/../data');
define('POSTS_FILE', DATA_DIR . '/posts.json');
define('AUTH_FILE', DATA_DIR . '/auth.json');
define('UPLOAD_DIR', __DIR__ . '/../assets/uploads');
define('UPLOAD_URL_PREFIX', 'assets/uploads/');
define('MAX_UPLOAD_BYTES', 5 * 1024 * 1024); // 5 MB
define('ADMIN_FROM_EMAIL', 'noreply@epicadcraft.com');

function json_response(mixed $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_file(string $path, array $default = []): array {
    if (!file_exists($path)) {
        return $default;
    }
    $raw = file_get_contents($path);
    $decoded = json_decode($raw ?: '', true);
    return is_array($decoded) ? $decoded : $default;
}

function write_json_file(string $path, array $data): bool {
    if (!is_dir(dirname($path))) {
        mkdir(dirname($path), 0755, true);
    }
    $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return file_put_contents($path, $encoded . "\n", LOCK_EX) !== false;
}

function is_admin_authenticated(): bool {
    return !empty($_SESSION['epic_admin_auth']) && $_SESSION['epic_admin_auth'] === true;
}

function require_admin(): void {
    if (!is_admin_authenticated()) {
        json_response(['error' => 'Unauthorized. Please sign in.'], 401);
    }
}
