// Runs before the first paint, so the page never flashes in the wrong theme.
// The reader's own choice comes first, then the system setting.
document.documentElement.dataset.theme =
  localStorage.getItem('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
