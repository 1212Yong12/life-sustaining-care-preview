/** Publishing-only modal presentation. No permission data is saved or deleted. */
(() => {
  const modal = document.getElementById('authority-modal');
  if (!modal) return;

  const dialog = modal.querySelector('.nlmp-modal__dialog');
  const codeInput = modal.querySelector('#authority-code');
  const nameInput = modal.querySelector('#authority-name');
  const purposeInput = modal.querySelector('#authority-purpose');
  const submitButton = modal.querySelector('[data-authority-submit]');
  const deleteButton = modal.querySelector('[data-authority-delete]');
  let opener = null;
  let background = [];

  const restoreBackground = () => {
    background.forEach(([element, wasInert]) => { element.inert = wasInert; });
    background = [];
    const target = opener;
    opener = null;
    target?.focus({ preventScroll: true });
  };

  // ui.js handles the shared open/close state before these page-specific hooks.
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-modal-open="authority-modal"]');
    if (trigger) {
      opener = trigger;
      const row = trigger.closest('tr');
      const cells = row?.cells;
      codeInput.value = cells ? cells[1].textContent.trim() : '';
      nameInput.value = cells ? (trigger.dataset.authorityName || trigger.textContent.trim()) : '';
      purposeInput.value = cells ? cells[3].textContent.trim() : '';
      submitButton.textContent = row ? '수정' : '등록';
      deleteButton.hidden = !row;
      modal.dataset.mode = row ? 'edit' : 'create';
      background = Array.from(document.querySelectorAll('.skip-link, .site-header, .common-layout'))
        .map((element) => [element, element.inert]);
      background.forEach(([element]) => { element.inert = true; });
      dialog.focus({ preventScroll: true });
      return;
    }

    if (opener && event.target.closest('#authority-modal [data-modal-close]')) {
      restoreBackground();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!opener) return;
    if (event.key === 'Escape') {
      restoreBackground();
      return;
    }
    if (event.key !== 'Tab' || modal.hidden) return;

    const focusable = Array.from(modal.querySelectorAll('button, input'))
      .filter((element) => !element.hidden && !element.disabled);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || active === dialog)) {
      event.preventDefault();
      first.focus();
    }
  });
})();
