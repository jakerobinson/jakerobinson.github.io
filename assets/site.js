const themeButton = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

function isDark() {
  return root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
}

function reflectTheme() {
  themeButton.setAttribute('aria-pressed', String(isDark()));
}

themeButton.hidden = false;
reflectTheme();
systemTheme.addEventListener('change', reflectTheme);

themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try {
    localStorage.setItem('gaf-theme', root.dataset.theme);
  } catch {}
  reflectTheme();
});

const posts = document.querySelector('.post-menu');
document.addEventListener('click', (event) => {
  if (posts.open && !posts.contains(event.target)) posts.open = false;
});
posts.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && posts.open) {
    posts.open = false;
    posts.querySelector('summary').focus();
  }
});
