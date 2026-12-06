/*
 * "Mark as Done" buttons on learning.php.
 * The screen changes at once (optimistic), the server confirms in the background,
 * and a failed save puts everything back with an error message.
 */
class LessonProgress {
  static CHECK_ICON = '<svg class="ui-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  static PERCENT_PER_PART = 25;

  constructor() {
    this.$progress = $('#subject-progress');
    this.latestRequest = 0;   // only the newest answer may set the final figure
    $('.mark-done-btn').on('click', (event) => this.markDone($(event.currentTarget)));
  }

  shownPercent() {
    const match = /(\d+)%/.exec(this.$progress.text());
    return match ? Number(match[1]) : 0;
  }

  showPercent(percent) {
    this.$progress.text('Progress: ' + Math.max(0, Math.min(100, percent)) + '%');
  }

  markDone($button) {
    const block = $button.closest('.learning-block');
    $button.html(LessonProgress.CHECK_ICON + 'Done').prop('disabled', true);
    this.showPercent(this.shownPercent() + LessonProgress.PERCENT_PER_PART);
    const requestId = ++this.latestRequest;

    $.ajax({
      type: 'POST',
      url: 'update_progress.php',
      data: { subject_id: block.data('subject-id'), card_id: block.data('card-id') },
    })
      .done((response) => {
        let result = null;
        try { result = JSON.parse(response); } catch (err) { result = null; }
        if (result && result.status === 'success') {
          if (requestId === this.latestRequest) this.showPercent(result.progress);
        } else {
          this.undo($button, (result && result.message) || 'Your progress could not be saved.');
        }
      })
      .fail((xhr) => {
        let message = 'Could not connect to server.';
        try { message = JSON.parse(xhr.responseText).message || message; } catch (err) { /* keep the default */ }
        this.undo($button, message);
      });
  }

  undo($button, message) {
    $button.text('Mark as Done').prop('disabled', false);
    this.showPercent(this.shownPercent() - LessonProgress.PERCENT_PER_PART);
    $button.removeClass('is-shake');
    void $button[0].offsetWidth;
    $button.addClass('is-shake');
    Swal.fire('Error', message, 'error');
  }
}

$(() => new LessonProgress());
