<?php
namespace App\Core;

defined('UITK_APP') || exit;

/** HTTP security headers sent with every PHP response. */
class SecurityHeaders
{
    /**
     * Scripts may only come from this site and two exact, version-pinned library files:
     * jQuery 3.7.1 (also checked with an integrity hash) and SweetAlert2 11.22.4.
     * style-src allows inline styles because SweetAlert2 sets them on its dialogs; scripts stay strict.
     */
    private const CSP = "default-src 'self'; "
        . "script-src 'self' https://code.jquery.com/jquery-3.7.1.min.js https://cdn.jsdelivr.net/npm/sweetalert2@11.22.4/; "
        . "style-src 'self' 'unsafe-inline'; "
        . "img-src 'self' data:; font-src 'self'; connect-src 'self'; "
        . "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

    public static function send(): void
    {
        if (headers_sent()) {
            return;
        }
        header_remove('X-Powered-By');
        header('Content-Security-Policy: ' . self::CSP);
        header('X-Frame-Options: DENY');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()');
        if (Session::isHttps()) {
            header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
        }
    }
}
