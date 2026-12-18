(() => {
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  qsa('[data-password-toggle]').forEach((button) => {
    const input = button.closest('.password-wrap')?.querySelector('input');
    if (!input) return;
    button.addEventListener('click', () => {
      const reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      button.setAttribute('aria-label', reveal ? '비밀번호 숨기기' : '비밀번호 표시');
      input.focus();
    });
  });

  const agreementAll = qs('[data-agreement-all]');
  const agreementItems = qsa('.agreement-card input[type="checkbox"]');
  const syncAgreementAll = () => {
    if (!agreementAll || !agreementItems.length) return;
    const checked = agreementItems.filter((input) => input.checked).length;
    agreementAll.checked = checked === agreementItems.length;
    agreementAll.indeterminate = checked > 0 && checked < agreementItems.length;
  };
  agreementAll?.addEventListener('change', () => {
    agreementItems.forEach((input) => { input.checked = agreementAll.checked; });
    syncAgreementAll();
  });
  agreementItems.forEach((input) => input.addEventListener('change', syncAgreementAll));

  const agreementForm = qs('[data-account-form="agreement"]');
  agreementForm?.addEventListener('submit', (event) => {
    const missing = qsa('[data-required-agreement]', agreementForm).filter((input) => !input.checked);
    const message = qs('[data-account-message]', agreementForm);
    if (!missing.length) return;
    event.preventDefault();
    if (message) message.textContent = '필수 약관에 동의해 주세요.';
    missing[0].focus();
  });

  let activeModal = null;
  let modalOpener = null;
  const closeModal = (modal = activeModal) => {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('has-account-modal');
    activeModal = null;
    modalOpener?.focus();
    modalOpener = null;
  };
  const openModal = (modal, opener) => {
    if (!modal) return;
    activeModal = modal;
    modalOpener = opener;
    modal.hidden = false;
    document.body.classList.add('has-account-modal');
    window.requestAnimationFrame(() => qs('input, button, select, [href]', modal)?.focus());
  };

  qsa('[data-open-modal]').forEach((button) => {
    button.addEventListener('click', () => openModal(document.getElementById(button.dataset.openModal), button));
  });
  qsa('[data-close-modal]').forEach((button) => button.addEventListener('click', () => closeModal(button.closest('.account-modal'))));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) closeModal();
  });
  if (window.location.hash) {
    const requestedModal = document.querySelector(window.location.hash);
    if (requestedModal?.classList.contains('account-modal')) openModal(requestedModal, null);
  }

  const signupId = qs('#signup-id');
  const idCheckInput = qs('[data-id-check-input]');
  const idCheckMessage = qs('[data-id-check-message]');
  let checkedId = null;
  qs('[data-open-modal="id-check-modal"]')?.addEventListener('click', () => {
    if (idCheckInput && signupId) idCheckInput.value = signupId.value;
  });
  qs('[data-id-check]')?.addEventListener('click', () => {
    const value = idCheckInput?.value.trim() || '';
    const valid = /^[a-z][a-z0-9]{4,19}$/i.test(value);
    if (idCheckMessage) idCheckMessage.textContent = valid ? '사용 가능한 아이디입니다.' : '영문으로 시작하는 5~20자의 아이디를 입력해 주세요.';
    checkedId = valid ? value : null;
  });
  idCheckInput?.addEventListener('input', () => {
    checkedId = null;
    if (idCheckMessage) idCheckMessage.textContent = '';
  });
  qs('[data-confirm-id]')?.addEventListener('click', () => {
    if (!checkedId || checkedId !== idCheckInput?.value.trim()) {
      if (idCheckMessage) idCheckMessage.textContent = '먼저 중복확인을 해 주세요.';
      return;
    }
    if (signupId && idCheckInput) signupId.value = idCheckInput.value.trim();
    closeModal(qs('#id-check-modal'));
  });
  signupId?.addEventListener('input', () => { checkedId = null; });

  const agencyInput = qs('#signup-agency');
  const agencyRows = qsa('[data-agency-name]');
  let selectedAgency = '';
  agencyRows.forEach((row) => {
    const select = () => {
      agencyRows.forEach((item) => item.removeAttribute('aria-selected'));
      row.setAttribute('aria-selected', 'true');
      selectedAgency = row.dataset.agencyName || '';
    };
    row.addEventListener('click', select);
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select();
      }
    });
  });
  qs('[data-agency-search]')?.addEventListener('input', (event) => {
    const keyword = event.target.value.trim().toLocaleLowerCase('ko-KR');
    agencyRows.forEach((row) => {
      row.hidden = keyword !== '' && !row.textContent.toLocaleLowerCase('ko-KR').includes(keyword);
    });
  });
  qs('[data-confirm-agency]')?.addEventListener('click', () => {
    if (!selectedAgency) {
      qs('[data-agency-search]')?.focus();
      return;
    }
    if (agencyInput) agencyInput.value = selectedAgency;
    closeModal(qs('#agency-search-modal'));
  });

  const emailDomainSelect = qs('[data-email-domain]');
  emailDomainSelect?.addEventListener('change', () => {
    const domainInput = qs('input[name="emailDomain"]');
    if (!domainInput) return;
    if (emailDomainSelect.value && emailDomainSelect.value !== 'direct') domainInput.value = emailDomainSelect.value;
    domainInput.readOnly = Boolean(emailDomainSelect.value && emailDomainSelect.value !== 'direct');
    if (emailDomainSelect.value === 'direct') {
      domainInput.value = '';
      domainInput.focus();
    }
  });

  const profileForm = qs('[data-account-form="profile"]');
  profileForm?.addEventListener('submit', (event) => {
    const message = qs('[data-account-message]', profileForm);
    const password = qs('[name="password"]', profileForm)?.value || '';
    const passwordConfirm = qs('[name="passwordConfirm"]', profileForm)?.value || '';
    let error = '';
    let focusTarget = null;
    if (!checkedId || checkedId !== signupId?.value.trim()) {
      error = '아이디 중복확인을 완료해 주세요.';
      focusTarget = signupId;
    } else if (password !== passwordConfirm) {
      error = '비밀번호와 비밀번호 재확인이 일치하지 않습니다.';
      focusTarget = qs('[name="passwordConfirm"]', profileForm);
    } else if (!agencyInput?.value) {
      error = '소속기관을 검색하여 선택해 주세요.';
      focusTarget = qs('[data-open-modal="agency-search-modal"]');
    }
    if (!error) return;
    event.preventDefault();
    if (message) message.textContent = error;
    focusTarget?.focus();
  });

  const loginForm = qs('[data-account-form="login"]');
  const loginId = qs('#login-id');
  const rememberId = qs('[name="rememberId"]');
  try {
    const savedId = window.localStorage.getItem('educationPortalSavedId');
    if (savedId && loginId && rememberId) {
      loginId.value = savedId;
      rememberId.checked = true;
    }
  } catch (_) {
    // 로컬 파일의 저장소 접근이 제한된 환경에서도 로그인 폼은 그대로 동작한다.
  }
  loginForm?.addEventListener('submit', () => {
    try {
      if (rememberId?.checked && loginId) window.localStorage.setItem('educationPortalSavedId', loginId.value);
      else window.localStorage.removeItem('educationPortalSavedId');
    } catch (_) {
      // 저장 기능만 생략한다.
    }
  });

  const withdrawForm = qs('[data-account-form="withdraw"]');
  withdrawForm?.addEventListener('submit', (event) => {
    if (window.confirm('정말 회원탈퇴를 진행하시겠습니까?')) return;
    event.preventDefault();
    qs('[data-account-message]', withdrawForm).textContent = '회원탈퇴가 취소되었습니다.';
  });
})();
