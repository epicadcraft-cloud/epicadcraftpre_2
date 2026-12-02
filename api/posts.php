<?php
// Epic Adcraft — Blog Posts CRUD API (Hostinger PHP 8.5 + JSON)
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$posts = read_json_file(POSTS_FILE, []);

if ($method === 'GET') {
    $requestedStatus = $_GET['status'] ?? 'published';
    if (!is_admin_authenticated() || $requestedStatus === 'published') {
        $posts = array_values(array_filter($posts, fn($p) => ($p['status'] ?? 'draft') === 'published'));
    }
    usort($posts, fn($a, $b) => strcmp((string)($b['date'] ?? ''), (string)($a['date'] ?? '')));
    json_response($posts);
}

require_admin();

$input = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($input)) {
    json_response(['error' => 'Invalid JSON payload.'], 400);
}

$action = $_GET['action'] ?? '';
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    $deleteId = trim((string)($input['id'] ?? $_GET['id'] ?? ''));
    if ($deleteId === '') {
        json_response(['error' => 'Post ID is required.'], 400);
    }
    $posts = array_values(array_filter($posts, fn($p) => ($p['id'] ?? '') !== $deleteId));
    if (!write_json_file(POSTS_FILE, $posts)) {
        json_response(['error' => 'Could not write posts.json.'], 500);
    }
    json_response(['success' => true]);
}

if ($method === 'POST') {
    $id = trim((string)($input['id'] ?? ''));
    $title = trim((string)($input['title'] ?? ''));
    $slug = trim((string)($input['slug'] ?? ''));
    $excerpt = trim((string)($input['excerpt'] ?? ''));
    $content = (string)($input['content'] ?? '');

    if ($title === '' || $excerpt === '' || trim($content) === '') {
        json_response(['error' => 'Title, excerpt, and content are required.'], 400);
    }

    if ($slug === '') {
        $slug = strtolower(trim((string)preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-'));
    } else {
        $slug = strtolower(trim((string)preg_replace('/[^a-zA-Z0-9-]+/', '-', $slug), '-'));
    }

    $record = [
        'id' => $id !== '' ? $id : 'post-' . bin2hex(random_bytes(5)),
        'title' => $title,
        'slug' => $slug,
        'category' => trim((string)($input['category'] ?? 'News')) ?: 'News',
        'author' => trim((string)($input['author'] ?? 'Epic feed')) ?: 'Epic feed',
        'date' => trim((string)($input['date'] ?? date('Y-m-d'))) ?: date('Y-m-d'),
        'readTime' => trim((string)($input['readTime'] ?? '4 min read')) ?: '4 min read',
        'status' => ($input['status'] ?? 'published') === 'draft' ? 'draft' : 'published',
        'coverImage' => trim((string)($input['coverImage'] ?? 'assets/media/blog-healthcare-ar.jpg')),
        'excerpt' => $excerpt,
        'content' => $content,
    ];

    $found = false;
    foreach ($posts as $idx => $existing) {
        if (($existing['id'] ?? '') === $record['id']) {
            $posts[$idx] = $record;
            $found = true;
            break;
        }
    }
    if (!$found) {
        array_unshift($posts, $record);
    }

    if (!write_json_file(POSTS_FILE, $posts)) {
        json_response(['error' => 'Failed to save posts.json. Check folder permissions.'], 500);
    }

    json_response(['success' => true, 'post' => $record]);
}

json_response(['error' => 'Method not allowed.'], 405);
