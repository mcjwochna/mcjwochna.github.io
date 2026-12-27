// Runs before the first paint, so the page never flashes in the wrong theme. Light until the reader chooses.
document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'light';
