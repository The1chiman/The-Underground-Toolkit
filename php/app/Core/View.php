<?php
namespace App\Core;

defined('UITK_APP') || exit;

/**
 * Renders a template from app/Views. Variables in $data become local variables in the template.
 * The page template is rendered first, then wrapped in a layout that receives it as $content.
 */
class View
{
    private const ROOT = __DIR__ . '/../Views/';

    public static function render(string $template, array $data = [], ?string $layout = 'layouts/main'): string
    {
        $content = self::capture($template, $data);
        if ($layout === null) {
            return $content;
        }
        return self::capture($layout, $data + ['content' => $content]);
    }

    public static function partial(string $template, array $data = []): string
    {
        return self::capture($template, $data);
    }

    /** Front-end files are shared with the static site in /assets, one folder up from /php. */
    private const ASSETS = '../assets/';

    /** Path to a file in /assets, for example View::asset('css/home.css'). Full URLs pass through unchanged. */
    public static function asset(string $path): string
    {
        return preg_match('#^https?://#', $path) ? $path : self::ASSETS . $path;
    }

    /** Subresource Integrity hashes for third-party scripts: the browser refuses the file if it was altered. */
    private const INTEGRITY = [
        'https://code.jquery.com/jquery-3.7.1.min.js' => 'sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=',
    ];

    public static function integrity(string $src): string
    {
        return isset(self::INTEGRITY[$src]) ? ' integrity="' . self::INTEGRITY[$src] . '" crossorigin="anonymous"' : '';
    }

    /** Escape text for HTML output. */
    public static function e(?string $text): string
    {
        return htmlspecialchars((string) $text, ENT_QUOTES, 'UTF-8');
    }

    private static function capture(string $template, array $data): string
    {
        extract($data, EXTR_SKIP);
        ob_start();
        require self::ROOT . $template . '.php';
        return ob_get_clean();
    }
}
