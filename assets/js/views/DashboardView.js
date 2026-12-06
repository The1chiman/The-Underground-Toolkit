import { View } from '../core/View.js';
import { ProgressModel } from '../models/ProgressModel.js';

/** The dashboard: greeting, summary, continue button, one row per topic, and the account box. */
export class DashboardView extends View {
  constructor() {
    super(document.getElementById('dashboard-progress'));
    this.greeting = document.getElementById('dashboard-greeting');
    this.summary = document.getElementById('dashboard-summary');
    this.continueBox = document.getElementById('dashboard-continue');
    this.account = document.getElementById('dashboard-account');
    this.clearButton = document.getElementById('clear-data');
  }

  showRows(items) {
    this.render(items.map(({ subject, stats }) =>
      '<a class="progress-card" href="' + ProgressModel.link(subject, stats) + '">' +
        '<div class="course-name">' + View.esc(subject.title) + '</div>' +
        View.progressBar(stats.percent, subject.title + ' progress') +
        '<div class="progress-percent">' + stats.done + ' of ' + stats.total + ' parts</div>' +
      '</a>').join(''));
  }

  showSummary(user, doneTotal, partsTotal, topicCount, latest) {
    this.greeting.textContent = user ? 'Welcome, ' + user.name : 'Your progress';
    let text = doneTotal + ' of ' + partsTotal + ' lesson parts done across ' + topicCount + ' topics.';
    if (latest) text += ' Last studied: ' + latest.subject.title + ' on ' + View.formatDate(latest.stats.last) + '.';
    this.summary.textContent = text;
  }

  showContinue(target, hasStarted) {
    this.continueBox.innerHTML = target
      ? '<a class="btn" href="learning.html?subject=' + target.subject.id + '#part-' + target.stats.next + '">' +
        (hasStarted ? 'Continue: ' : 'Start: ') + View.esc(target.subject.title) + ', part ' + target.stats.next + '</a>'
      : '<p>You have finished every part. Well done.</p>';
  }

  showAccount(user) {
    this.account.innerHTML = user
      ? '<p>Signed in as ' + View.esc(user.email) + '. Your account and progress are saved in this browser only.</p>'
      : '<p>You are not signed in. Progress is still saved in this browser. <a href="login.html">Sign in</a> or <a href="signup.html">create an account</a> to keep separate progress for each person who uses this device.</p>';
    this.clearButton.textContent = user ? 'Delete my account and progress' : 'Reset my progress';
  }

  onClear(handler) {
    this.clearButton.onclick = handler;
  }
}
