document.addEventListener('DOMContentLoaded', function () {
  var sidebar = document.querySelector('.classroom-sidebar');
  var menuButton = document.querySelector('.mobile-menu-button');
  var nav = document.querySelector('.classroom-nav');

  if (!sidebar || !menuButton || !nav) return;

  function setMenu(open) {
    sidebar.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

  menuButton.addEventListener('click', function () {
    setMenu(!sidebar.classList.contains('is-open'));
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a') && window.matchMedia('(width < 760px)').matches) setMenu(false);
  });

  window.addEventListener('resize', function () {
    if (window.matchMedia('(min-width: 760px)').matches) setMenu(false);
  });

  if (!window.__krdsTextDropdownInitialized && !document.querySelector('script[data-krds-text-dropdown]')) {
    var dropdownScript = document.createElement('script');
    dropdownScript.src = 'assets/js/krds-text-dropdown.js?v=20260909-select-single-line1';
    dropdownScript.dataset.krdsTextDropdown = '';
    document.head.appendChild(dropdownScript);
  }
});
