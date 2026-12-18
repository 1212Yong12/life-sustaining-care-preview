/* Static publishing only. No authentication, account lookup, storage or API calls. */
(() => {
  const main = document.querySelector('.recovery-main');
  if (!main) return;
  const form = main.querySelector('[data-recovery-form]');
  const message = main.querySelector('.recovery-message');
  const field = id => main.querySelector('#' + id);
  const clearError = () => {
    if (message) message.textContent = '';
    main.querySelectorAll('input').forEach(input => input.removeAttribute('aria-invalid'));
  };
  const error = (input, text) => {
    if (message) message.textContent = text;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };
  const advance = action => {
    clearError();
    if (action === 'find-id') {
      window.alert('본인인증 서비스 연동이 필요한 퍼블리싱 화면입니다. 현재는 실제 아이디 조회 또는 휴대폰 인증이 진행되지 않습니다.');
    } else if (action === 'next') {
      const input = field('recovery-id');
      if (!input.value.trim()) return error(input, '비밀번호를 찾고자 하는 아이디를 입력해 주세요.');
      if (window.confirm('퍼블리싱 시연입니다. 입력한 아이디는 조회·전송·저장되지 않으며, 다음 화면은 예시 계정(Admin1234)으로 진행합니다. 계속하시겠습니까?')) {
        input.value = '';
        window.location.assign('education-find-password-verify.html');
      }
    } else if (action === 'verify') {
      if (window.confirm('실제 본인인증 서비스는 연결되지 않았습니다. 인증 없이 예시 계정(Admin1234)의 비밀번호 재설정 디자인을 확인하시겠습니까?')) {
        window.location.assign('education-find-password-reset.html');
      }
    } else if (action === 'reset') {
      const password = field('recovery-password');
      const confirmation = field('recovery-password-confirm');
      const valid = password.value.length >= 9 && password.value.length <= 24 && /[a-z]/i.test(password.value) && /[0-9]/.test(password.value) && /[^a-z0-9\s]/i.test(password.value) && !/\s/.test(password.value);
      if (!valid) return error(password, '비밀번호는 공백 없이 9~24자의 영문자, 숫자, 특수문자 조합으로 입력해 주세요.');
      if (password.value !== confirmation.value) return error(confirmation, '비밀번호 재설정 확인이 일치하지 않습니다.');
      password.value = '';
      confirmation.value = '';
      window.alert('시연용 입력 검사가 완료되었습니다. 실제 비밀번호는 변경되지 않았습니다. 로그인 화면으로 이동합니다.');
      window.location.assign('education-login.html');
    }
  };
  main.querySelectorAll('[data-recovery-action]').forEach(button => {
    button.addEventListener('click', () => advance(button.dataset.recoveryAction));
  });
  // Handles Enter without submitting any data. Inputs deliberately have no name attribute.
  form?.addEventListener('submit', event => {
    event.preventDefault();
    advance(form.dataset.recoveryForm === 'id' ? 'next' : 'reset');
  });
  form?.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.target.tagName !== 'INPUT') return;
    event.preventDefault();
    advance(form.dataset.recoveryForm === 'id' ? 'next' : 'reset');
  });
  main.querySelectorAll('input').forEach(input => input.addEventListener('input', clearError));
  window.addEventListener('pagehide', () => main.querySelectorAll('input').forEach(input => { input.value = ''; }));
})();
