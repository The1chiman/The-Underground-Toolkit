<?php
namespace App\Core;

defined('UITK_APP') || exit;

/**
 * Base class for every controller. A controller reads the request, asks models for data,
 * and hands that data to a view (or answers with text or JSON for the AJAX endpoints).
 */
abstract class Controller
{
    /** Render a page inside the shared layout and send it. */
    protected function render(string $view, array $data = [], ?string $layout = 'layouts/main'): void
    {
        echo View::render($view, $data + ['csrfToken' => Csrf::token()], $layout);
    }

    /** Send a plain-text answer (the login and sign-up scripts read these exact strings). */
    protected function text(string $message, int $status = 200): void
    {
        http_response_code($status);
        echo $message;
    }

    protected function json(array $data, int $status = 200): void
    {
        http_response_code($status);
        echo json_encode($data);
    }

    protected function redirect(string $url): void
    {
        header('Location: ' . $url);
        exit;
    }

    protected function isPost(): bool
    {
        return ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
    }

    protected function input(string $key): string
    {
        $value = $_POST[$key] ?? '';
        return is_string($value) ? trim($value) : '';
    }

    /** Send visitors who are not signed in to the login page. */
    protected function requireLogin(): void
    {
        if (!Session::isLoggedIn()) {
            $this->redirect('login.php');
        }
    }

    /**
     * Stop any POST that does not carry this session's CSRF token or comes from another site.
     * Returns false (and has already answered 403) when the request must not go on.
     */
    protected function checkCsrf(bool $asJson = false): bool
    {
        if (Csrf::isValid()) {
            return true;
        }
        SecurityLog::event('csrf_rejected');
        $message = 'This request was blocked for your safety. Reload the page and try again.';
        $asJson ? $this->json(['status' => 'error', 'message' => $message], 403) : $this->text($message, 403);
        return false;
    }
}
