// Publishing preview only: no identity service, personal-data persistence, or withdrawal submission.
(() => {
  'use strict';
  if (!document.body.classList.contains('directive-popup-page')) return;
  const status = document.querySelector('[data-demo-status]');
  const announce = message => { if (status) status.textContent = message; };

  const identity = document.querySelector('[data-identity-demo]');
  identity?.addEventListener('submit', event => {
    event.preventDefault();
    identity.reset();
    location.href = 'information-popup-directive-card.html';
  });
  window.addEventListener('pagehide', () => identity?.reset());
  window.addEventListener('pageshow', () => identity?.reset());

  document.querySelector('[data-share-demo]')?.addEventListener('click', () => {
    announce('디자인 예시 등록증입니다. 실제 등록증 공유 기능은 본인인증 및 서비스 연동 후 제공됩니다.');
  });

  const guide = document.querySelector('[data-withdraw-guide]');
  guide?.addEventListener('submit', event => {
    event.preventDefault();
    if (!guide.reportValidity()) return;
    location.href = 'information-popup-directive-withdraw-apply.html';
  });

  const form = document.querySelector('[data-withdraw-apply]');
  if (!form) return;
  const reasons = [...form.querySelectorAll('[data-withdraw-reason]')];
  const other = document.getElementById('withdraw-other');
  const field = document.getElementById('withdraw-other-field');
  const textarea = document.getElementById('withdraw-other-text');
  const counter = form.querySelector('[data-other-count]');
  const dialog = document.getElementById('directive-certificate');
  const openButton = form.querySelector('[data-certificate-open]');
  const closeButton = dialog.querySelector('[data-certificate-close]');
  const certificateStatus = dialog.querySelector('[data-certificate-status]');
  let previousOverflow;
  let returnFocus = openButton;

  function countText() {
    counter.textContent = String(textarea.value.length);
    field.classList.toggle('has-text', textarea.value.length > 0);
    textarea.setCustomValidity('');
  }
  function syncOther() {
    field.hidden = !other.checked;
    textarea.disabled = !other.checked;
    textarea.required = other.checked;
    other.setAttribute('aria-expanded', String(other.checked));
    if (!other.checked) textarea.value = '';
    countText();
  }
  other.addEventListener('change', syncOther);
  textarea.addEventListener('input', countText);
  reasons.forEach(reason => reason.addEventListener('change', () => {
    reasons[0].setCustomValidity('');
    announce('');
  }));
  function openCertificate() {
    if (dialog.open) return;
    if (typeof dialog.showModal !== 'function') {
      announce('이 브라우저에서는 인증서 선택 레이어를 지원하지 않습니다. 최신 브라우저에서 확인해 주세요.');
      return;
    }
    returnFocus = document.activeElement === document.body || dialog.contains(document.activeElement) ? openButton : document.activeElement;
    certificateStatus.textContent = '';
    dialog.showModal();
    if (previousOverflow === undefined) previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  }
  function closeCertificate() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', () => {
    // A queued close event must not unlock or refocus a rapidly reopened dialog.
    if (dialog.open) return;
    document.body.style.overflow = previousOverflow ?? '';
    previousOverflow = undefined;
    returnFocus?.focus();
  });
  closeButton.addEventListener('click', closeCertificate);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeCertificate(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not([disabled])')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  dialog.querySelectorAll('[data-certificate-method]').forEach(button => {
    button.addEventListener('click', () => {
      certificateStatus.textContent = `${button.dataset.certificateMethod} 선택 시연입니다. 실제 인증·전자서명·철회는 처리되지 않았습니다.`;
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    reasons[0].setCustomValidity(reasons.some(reason => reason.checked) ? '' : '철회사유를 하나 이상 선택해 주세요.');
    if (other.checked && !textarea.value.trim()) textarea.setCustomValidity('기타 철회사유를 입력해 주세요.');
    if (!form.reportValidity()) return;
    openCertificate();
  });
  // Index deep links expose the two extra Figma states without duplicate forms.
  function applyPreviewHash() {
    const hash = location.hash;
    if (hash === '#other' || hash === '#certificate') {
      other.checked = true;
      syncOther();
      if (hash === '#certificate') openCertificate();
      else closeCertificate();
    } else closeCertificate();
  }
  syncOther();
  applyPreviewHash();
  window.addEventListener('hashchange', applyPreviewHash);
  window.addEventListener('pagehide', () => { textarea.value = ''; });
})();
