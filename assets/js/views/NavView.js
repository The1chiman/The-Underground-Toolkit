/** Turns the "Login" links into "Log out" while someone is signed in. */
export class NavView {
  constructor(doc = document) {
    this.links = [...doc.querySelectorAll('a[href="login.html"]')]
      .filter((link) => !link.closest('form') && !link.classList.contains('signup-link'));
  }

  showSignedIn(onLogOut) {
    this.links.forEach((link) => {
      link.textContent = 'Log out';
      link.removeAttribute('aria-current');
      link.addEventListener('click', (event) => {
        event.preventDefault();
        onLogOut();
      });
    });
  }
}
