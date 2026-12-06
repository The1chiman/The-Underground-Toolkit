/*
 * Sends this session's CSRF token with every jQuery AJAX request (PHP pages only).
 * The server refuses form posts without it, which stops other websites from submitting forms as the visitor.
 */
(function () {
  const meta = document.querySelector('meta[name="csrf-token"]');
  if (meta && window.jQuery) {
    jQuery.ajaxSetup({ headers: { 'X-CSRF-Token': meta.getAttribute('content') } });
  }
})();
