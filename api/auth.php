<?php
// Epic Adcraft — Admin Authentication, Change Password & Forgot Password Reset
declare(strict_types=1);
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$auth = read_json_file(AUTH_FILE, []);

if ($method === 'GET' && $action === 'session') {
    json_response([
        'mode' => 'live',
        'authenticated' => is_admin_authenticated(),
        'username' => is_admin_authenticated() ? ($auth['username'] ?? 'admin') : null,
        'email' => is_admin_authenticated() ? ($auth['email'] ?? 'hr@epicadcraft.com') : null,
    ]);
}

$input = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($input)) {
    $input = [];
}

if ($method === 'POST' && $action === 'login') {
    $identifier = trim((string)($input['username'] ?? ''));
    $password = (string)($input['password'] ?? '');

    $validUser = strcasecmp($identifier, (string)($auth['username'] ?? 'admin')) === 0
        || strcasecmp($identifier, (string)($auth['email'] ?? 'hr@epicadcraft.com')) === 0;

    if ($validUser && !empty($auth['passwordHash']) && password_verify($password, $auth['passwordHash'])) {
        session_regenerate_id(true);
        $_SESSION['epic_admin_auth'] = true;
        json_response([
            'success' => true,
            'username' => $auth['username'],
            'email' => $auth['email'],
        ]);
    }

    json_response(['error' => 'Invalid username/email or password.'], 401);
}

if ($method === 'POST' && $action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_response(['success' => true]);
}

if ($method === 'POST' && $action === 'change_password') {
    require_admin();
    $currentPw = (string)($input['currentPassword'] ?? '');
    $newPw = (string)($input['newPassword'] ?? '');

    if (strlen($newPw) < 8) {
        json_response(['error' => 'New password must be at least 8 characters.'], 400);
    }
    if (empty($auth['passwordHash']) || !password_verify($currentPw, $auth['passwordHash'])) {
        json_response(['error' => 'Current password is incorrect.'], 403);
    }

    $auth['passwordHash'] = password_hash($newPw, PASSWORD_DEFAULT);
    $auth['resetTokenHash'] = null;
    $auth['resetExpiresAt'] = null;
    if (!write_json_file(AUTH_FILE, $auth)) {
        json_response(['error' => 'Failed to save new password.'], 500);
    }

    json_response(['success' => true, 'message' => 'Password updated successfully.']);
}

if ($method === 'POST' && $action === 'forgot_password') {
    $email = trim((string)($input['email'] ?? ''));
    $registeredEmail = (string)($auth['email'] ?? 'hr@epicadcraft.com');

    if (strcasecmp($email, $registeredEmail) !== 0) {
        json_response(['error' => 'No admin account matches that email address.'], 404);
    }

    $rawToken = bin2hex(random_bytes(24));
    $auth['resetTokenHash'] = password_hash($rawToken, PASSWORD_DEFAULT);
    $auth['resetExpiresAt'] = time() + 900; // 15 minutes
    write_json_file(AUTH_FILE, $auth);

    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'epicadcraft.com';
    $dir = rtrim(dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/admin.html')), '/');
    $resetUrl = "{$scheme}://{$host}{$dir}/admin.html?reset_token={$rawToken}";

    $subject = 'Epic Adcraft Admin — Password Reset Request';
    $body = "Hello,\n\nA password reset was requested for your Epic Adcraft Blog Admin account.\n\n"
        . "Click the link below within 15 minutes to set a new password:\n{$resetUrl}\n\n"
        . "If you did not request this, you can safely ignore this email.\n";
    $headers = 'From: ' . ADMIN_FROM_EMAIL . "\r\n" . 'Content-Type: text/plain; charset=UTF-8';

    $sent = @mail($registeredEmail, $subject, $body, $headers);
    if (!$sent) {
        json_response([
            'error' => 'Server mail() could not send email. Ensure PHP mail is enabled in Hostinger hPanel.',
        ], 500);
    }

    json_response(['success' => true, 'message' => "Reset link sent to {$registeredEmail}."]);
}

if ($method === 'POST' && $action === 'reset_password') {
    $token = trim((string)($input['token'] ?? ''));
    $newPw = (string)($input['newPassword'] ?? '');

    if (strlen($newPw) < 8) {
        json_response(['error' => 'Password must be at least 8 characters.'], 400);
    }

    $expires = (int)($auth['resetExpiresAt'] ?? 0);
    $tokenHash = (string)($auth['resetTokenHash'] ?? '');

    if (!$token || !$tokenHash || time() > $expires || !password_verify($token, $tokenHash)) {
        json_response(['error' => 'Reset link is invalid or has expired.'], 400);
    }

    $auth['passwordHash'] = password_hash($newPw, PASSWORD_DEFAULT);
    $auth['resetTokenHash'] = null;
    $auth['resetExpiresAt'] = null;
    write_json_file(AUTH_FILE, $auth);

    json_response(['success' => true, 'message' => 'Password reset complete. You can now sign in.']);
}

json_response(['error' => 'Unsupported action.'], 400);
