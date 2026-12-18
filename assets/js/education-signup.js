/* Page-specific publishing preview; the shared account script keeps modal/field behavior. */
(() => {
  const form = document.querySelector('[data-signup-preview]');
  if (!form) return;
  const message = form.querySelector('[data-account-message]');
  const isAgreement = form.dataset.signupPreview === 'agreement';
  const requiredAgreements = Array.from(form.querySelectorAll('[data-required-agreement]'));
  const certifyButton = form.querySelector('[data-signup-certify]');
  const continueButton = form.querySelector('[data-signup-continue]');
  // Memory-only preview state, never a real identity-verification result.
  let certificationPreviewComplete = false;
  const missingAgreement = () => requiredAgreements.find(input => !input.checked);
  const showMessage = (text, state = 'error') => {
    if (!message) return;
    message.textContent = text;
    message.dataset.messageState = state;
  };
  const syncContinue = () => {
    if (continueButton) continueButton.disabled = !certificationPreviewComplete || !!missingAgreement();
  };
  if (isAgreement) {
    syncContinue();
    requiredAgreements.forEach(input => input.addEventListener('change', () => {
      syncContinue();
      showMessage(missingAgreement() ? '필수 약관에 동의해 주세요.' : '');
    }));
    certifyButton?.addEventListener('click', () => {
      const missing = missingAgreement();
      if (missing) {
        showMessage('필수 약관에 동의해 주세요.');
        missing.focus();
        return;
      }
      if (!window.confirm('본인인증 서비스가 연결되지 않은 퍼블리싱 시연입니다. 실제 휴대폰 인증 없이 인증 완료 상태를 확인하시겠습니까?')) return;
      certificationPreviewComplete = true;
      syncContinue();
      showMessage('본인확인 시연이 완료되었습니다. 실제 휴대폰 인증은 진행되지 않았습니다.', 'success');
      continueButton?.focus();
    });
  }
  // Registered after education-account.js so its required-agreement and duplicate-ID checks run first.
  form.addEventListener('submit', event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (isAgreement) {
      const missing = missingAgreement();
      if (missing) {
        showMessage('필수 약관에 동의해 주세요.');
        missing.focus();
        return;
      }
      if (!certificationPreviewComplete) {
        showMessage('본인확인을 먼저 완료해 주세요.');
        certifyButton?.focus();
        return;
      }
      window.location.assign('education-signup-profile.html');
      return;
    }
    const password = form.querySelector('[name="password"]');
    const value = password.value;
    const groups = Number(/[a-z]/i.test(value)) + Number(/[0-9]/.test(value)) + Number(/[^a-z0-9\s]/i.test(value));
    if (/\s/.test(value) || value.length > 15 || !((groups === 3 && value.length >= 8) || (groups === 2 && value.length >= 10))) {
      if (message) message.textContent = '비밀번호는 영문자·숫자·특수문자 중 3가지 조합 8~15자리 또는 2가지 조합 10~15자리로 입력해 주세요.';
      password.focus();
      return;
    }
    if (!window.confirm('퍼블리싱 시연입니다. 입력한 정보는 전송·저장되지 않고 실제 회원가입도 진행되지 않습니다. 예시 가입완료 화면으로 이동하시겠습니까?')) return;
    form.querySelectorAll('input').forEach(input => { input.value = ''; });
    window.location.assign('education-signup-complete.html');
  });
  window.addEventListener('pagehide', () => {
    if (isAgreement) {
      certificationPreviewComplete = false;
      syncContinue();
      showMessage('');
    }
    form.querySelectorAll('input[type="password"]').forEach(input => { input.value = ''; });
  });
})();
