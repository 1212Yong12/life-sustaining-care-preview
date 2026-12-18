(() => {
  const tabs = document.querySelector('.community-statistics-page .stat-tabs');
  if (!tabs) return;

  // Keep the current/focused tab fully visible without scrolling the page.
  const reveal = (link) => {
    if (!link) return;
    const item = link.getBoundingClientRect();
    const viewport = tabs.getBoundingClientRect();
    if (item.left < viewport.left) tabs.scrollLeft += item.left - viewport.left;
    else if (item.right > viewport.right) tabs.scrollLeft += item.right - viewport.right;
  };

  reveal(tabs.querySelector('[aria-current="page"]'));
  tabs.addEventListener('focusin', (event) => {
    if (event.target.matches('a')) reveal(event.target);
  });
})();
