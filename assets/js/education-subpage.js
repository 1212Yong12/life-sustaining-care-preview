(() => {
  const body = document.body;
  const primary = body.dataset.primary || '';
  const navActive = (name) => primary === name ? ' is-active' : '';

  const header = `
    <a class="skip-link" href="#main-content">본문 바로가기</a>
    <header class="edu-header">
      <div class="official-bar"><div class="edu-container official-bar__inner"><img src="assets/images/common/flag.svg" width="24" height="16" alt=""><span>이 누리집은 대한민국 공식 전자정부 누리집입니다.</span></div></div>
      <div class="portal-switch"><div class="edu-container portal-switch__inner"><a href="information-portal.html">정보포털</a><a class="is-active" href="education-portal.html" aria-current="page">교육포털</a></div></div>
      <div class="brand-area"><div class="edu-container">
        <div class="utility" aria-label="유틸리티 메뉴"><a href="education-login.html">로그인</a><i aria-hidden="true"></i><a href="education-signup-agreement.html">회원가입</a><i aria-hidden="true"></i><a href="education-find-id.html">아이디/PW찾기</a><i aria-hidden="true"></i><button class="utility-select" type="button"><span>글씨크기</span><img class="krds-text-select__arrow" src="assets/images/admin/select/arrow-small.svg" width="16" height="16" alt=""></button></div>
        <div class="brand-line brand-row"><a class="edu-brand" href="education-portal.html" aria-label="교육포털 홈"><img src="assets/images/common/brand.svg" width="190" height="43" alt="국가생명윤리정책원 국립연명의료관리기관"></a>
          <div class="header-tools"><button class="all-menu all-menu-button" type="button" aria-label="전체메뉴" aria-controls="edu-primary-nav" aria-expanded="false"><img src="assets/images/common/menu.svg" width="20" height="20" alt=""><span>전체메뉴</span></button></div>
        </div>
      </div></div>
      <nav id="edu-primary-nav" class="edu-primary-nav" aria-label="주요 메뉴"><ul class="edu-container">
        <li><button class="${navActive('agency')}" type="button">관리기관 소개 <img src="assets/images/common/chevron-down.svg" alt=""></button></li>
        <li><button class="${navActive('registered')}" type="button">등록기관 교육과정 <img src="assets/images/common/chevron-down.svg" alt=""></button></li>
        <li><button class="${navActive('medical')}" type="button">의료기관 교육과정 <img src="assets/images/common/chevron-down.svg" alt=""></button></li><li><button class="${navActive('elearning')}" type="button">이러닝 <img src="assets/images/common/chevron-down.svg" alt=""></button></li><li><button class="${navActive('myclass')}" type="button">나의강의실 <img src="assets/images/common/chevron-down.svg" alt=""></button></li><li><button class="${navActive('support')}" type="button">교육지원센터 <img src="assets/images/common/chevron-down.svg" alt=""></button></li>
      </ul></nav>
    </header>`;

  body.insertAdjacentHTML('afterbegin', header);
  // Footer rendering is shared with the information portal in portal-footer.js.

  if (!window.__krdsTextDropdownInitialized && !document.querySelector('script[data-krds-text-dropdown]')) {
    const dropdownScript = document.createElement('script');
    dropdownScript.src = 'assets/js/krds-text-dropdown.js?v=20260909-select-single-line1';
    dropdownScript.dataset.krdsTextDropdown = '';
    document.head.appendChild(dropdownScript);
  }

})();
