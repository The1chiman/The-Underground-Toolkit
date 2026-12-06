import { View } from '../core/View.js';

/** The lesson page: topic header, contents, the parts with their content, and the done buttons. */
export class LessonView extends View {
  static CHECK_ICON = '<svg class="ui-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  showNotFound() {
    this.render('<section class="content"><h2>Topic not found</h2><p class="main-description">That topic does not exist. <a class="lesson-inline-link" href="resources.html">See all topics</a>.</p></section>');
  }

  showSubject(subject, minutes, nextSubject) {
    document.title = subject.title + ' | The Underground IT Toolkit';
    const esc = View.esc;
    let html = '<div class="upper lesson-head">' +
      '<p class="lesson-crumb"><a href="resources.html">All topics</a></p>' +
      '<h2 class="title-upper">' + esc(subject.title) + '</h2>' +
      '<p class="p-upper">' + esc(subject.level) + ' · ' + subject.parts.length + ' parts · about ' + minutes + ' minutes</p>' +
      '<div class="lesson-progress">' + View.progressBar(0, subject.title + ' progress') +
      '<p id="subject-progress" role="status"></p></div>' +
      '</div>';

    html += '<section class="content lesson-content">';
    html += '<div class="lesson-toc" role="navigation" aria-label="Parts in this topic"><ol>' +
      subject.parts.map((part, i) => '<li><a href="#part-' + (i + 1) + '" data-toc="' + (i + 1) + '">' + esc(part.title) + '</a></li>').join('') +
      '</ol></div>';
    html += subject.parts.map((part, i) => this.partHtml(part, i + 1, subject.parts.length)).join('');
    html += '<div class="lesson-next" role="navigation" aria-label="Next topic"><a class="btn" href="learning.html?subject=' + nextSubject.id + '">Next topic: ' + esc(nextSubject.title) + '</a></div>';
    html += '</section>';
    this.render(html);
  }

  partHtml(part, n, total) {
    const esc = View.esc;
    return '<article class="card lesson" id="part-' + n + '" data-part="' + n + '">' +
      '<p class="lesson-meta">Part ' + n + ' of ' + total + ' · ' + part.minutes + ' min read</p>' +
      '<h3>' + esc(part.title) + '</h3>' +
      part.blocks.map(LessonView.blockHtml).join('') +
      '<div class="lesson-try"><strong>Try it:</strong> ' + esc(part.tryIt) + '</div>' +
      '<div class="lesson-sources"><h4>Sources and further reading</h4><ul>' +
        part.sources.map((src) => '<li><a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.title) + '</a></li>').join('') +
      '</ul></div>' +
      '<div class="lesson-actions"><button type="button" class="mark-done-btn" data-part="' + n + '" aria-pressed="false">Mark as done</button>' +
      '<span class="lesson-undo-hint" hidden>Saved. Select again to undo.</span></div>' +
      '</article>';
  }

  /** One content block from data/lessons.js. Text blocks may contain trusted inline HTML; code is escaped. */
  static blockHtml(block) {
    if (block.p) return '<p>' + block.p + '</p>';
    if (block.h) return '<h4>' + block.h + '</h4>';
    if (block.ul) return '<ul>' + block.ul.map((item) => '<li>' + item + '</li>').join('') + '</ul>';
    if (block.ol) return '<ol>' + block.ol.map((item) => '<li>' + item + '</li>').join('') + '</ol>';
    if (block.code) return '<pre class="lesson-code" tabindex="0"><code>' + View.esc(block.code) + '</code></pre>';
    if (block.note) return '<p class="lesson-note">' + block.note + '</p>';
    return '';
  }

  /** Update the progress bar, status text, buttons and contents list from the saved state. */
  showProgress(stats, partsDone) {
    this.root.querySelector('.lesson-head .progress-fill').style.width = stats.percent + '%';
    this.root.querySelector('.lesson-head .progress-bar').setAttribute('aria-valuenow', stats.percent);
    document.getElementById('subject-progress').textContent = stats.done === stats.total
      ? 'All ' + stats.total + ' parts done.'
      : stats.done + ' of ' + stats.total + ' parts done (' + stats.percent + '%)';

    this.root.querySelectorAll('.mark-done-btn').forEach((button) => {
      const n = button.getAttribute('data-part');
      const done = Boolean(partsDone[n]);
      button.setAttribute('aria-pressed', String(done));
      button.classList.toggle('is-done', done);
      button.innerHTML = done ? LessonView.CHECK_ICON + 'Done' : 'Mark as done';
      button.parentNode.querySelector('.lesson-undo-hint').hidden = !done;
      const toc = this.root.querySelector('[data-toc="' + n + '"]');
      toc.classList.toggle('is-done', done);
      toc.setAttribute('aria-label', toc.textContent + (done ? ', done' : ''));
    });
  }

  /** Call handler(partNumber, newDoneState) when a done button is pressed. */
  onToggle(handler) {
    this.root.addEventListener('click', (event) => {
      const button = event.target.closest('.mark-done-btn');
      if (!button) return;
      handler(button.getAttribute('data-part'), button.getAttribute('aria-pressed') !== 'true');
    });
  }

  scrollToHash() {
    if (!window.location.hash) return;
    const target = document.querySelector(window.location.hash);
    if (target) target.scrollIntoView();
  }
}
