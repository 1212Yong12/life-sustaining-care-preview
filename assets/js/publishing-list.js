(() => {
  const groups = [
    {
      category: "admin",
      label: "어드민",
      menu: "메인",
      pages: [["메인 화면", "portal-main.html"]]
    },
    {
      category: "admin",
      label: "어드민",
      menu: "공통",
      pages: [
        ["공지사항 관리", "notice.html"],
        ["팝업관리", "popup.html"],
        ["FAQ관리", "faq.html"],
        ["1:1 상담관리", "consult.html"],
        ["회원관리", "member.html"],
        ["연명의료교육자료실관리", "material.html"],
        ["추가교육관리", "extra.html"]
      ]
    },
    {
      category: "admin",
      label: "어드민",
      menu: "이러닝",
      pages: [
        ["교육일정조회", "elearn-schedule.html"],
        ["교육과정관리", "elearn-course.html"],
        ["시험관리", "elearn-exam.html"],
        ["만족도관리", "elearn-survey.html"],
        ["콘텐츠관리", "elearn-content.html"],
        ["교육과정기수개설", "elearn-session.html"],
        ["과정 공지사항", "elearn-notice.html"],
        ["과정 자료실", "elearn-class-material.html"],
        ["과정 Q&A", "elearn-qa.html"],
        ["수강신청관리", "elearn-enrollment.html"],
        ["교육과정운영", "elearn-operation.html"]
      ]
    },
    {
      category: "admin",
      label: "어드민",
      menu: "통계관리",
      pages: [
        ["개인별 교육이력", "stats-history.html"],
        ["등록기관 전체 교육수료 현황", "stats-completion.html"]
      ]
    },
    {
      category: "admin",
      label: "어드민",
      menu: "시스템관리",
      pages: [
        ["공통코드관리", "system-code.html"],
        ["메뉴관리", "system-menu.html"],
        ["권한등급관리", "system-authority.html"],
        ["권한별 메뉴관리", "system-role-menu.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "메인",
      pages: [
        ["교육포털 메인", "education-portal.html"],
        ["메인 · 상단 띠배너 열림", "education-portal.html?topPopup=open"],
        ["메인 · 상단 띠배너 닫힘", "education-portal.html?topPopup=closed"],
        ["메인 · 공지 팝업 (3건)", "education-portal.html?noticePopup=open"],
        ["메인 · 전체메뉴", "education-portal.html#all-menu"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "관리기관 소개",
      pages: [
        ["관리기관 소개", "education-agency.html"],
        ["찾아오시는 길", "education-directions.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "등록기관 교육과정",
      pages: [
        ["교육개요", "education-overview.html"],
        ["교육일정 목록", "education-schedule.html"],
        ["교육일정 과정소개", "education-schedule-detail.html"],
        ["교육일정 커리큘럼", "education-schedule-curriculum.html"],
        ["기본교육", "education-course-basic.html"],
        ["심화교육(상담특화)", "education-course-counseling.html"],
        ["심화교육(돌봄특화)", "education-course-care.html"],
        ["의료현장", "education-course-medical.html"],
        ["취약계층", "education-course-vulnerable.html"],
        ["개인정보 및 시스템", "education-course-privacy.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "의료기관 교육과정",
      pages: [
        ["교육개요", "education-medical-overview.html"],
        ["교육일정", "education-medical-schedule.html"],
        ["기본교육", "education-medical-course-basic.html"],
        ["심화교육(의사)", "education-medical-course-doctor.html"],
        ["심화교육(간호사)", "education-medical-course-nurse.html"],
        ["심화교육(제도실제)", "education-medical-course-practice.html"],
        ["심화교육(작성실제)", "education-medical-course-documentation.html"],
        ["심화교육(위원회)", "education-medical-course-committee.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "이러닝",
      pages: [
        ["교육개요", "education-elearning-overview.html"],
        ["등록기관 대상", "education-elearning-registered.html"],
        ["의료기관 대상", "education-elearning-medical.html"],
        ["대국민 대상", "education-elearning-public.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "나의강의실",
      pages: [
        ["수강대기과정", "education-my-courses-waiting.html"],
        ["수강중인과정", "education-my-courses-learning.html"],
        ["복습중인과정", "education-my-courses-review.html"],
        ["수강 이력 조회", "education-my-history.html"],
        ["개인정보 확인", "education-my-profile.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "교육지원센터",
      pages: [
        ["공지사항", "education-support-notice.html"],
        ["1:1상담", "education-support-consult.html"],
        ["1:1상담 글쓰기", "education-support-consult-write.html"],
        ["자료실", "education-support-material.html"],
        ["교육안내", "education-support-guide.html"],
        ["추가교육 신청", "education-support-extra.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "회원·공통",
      pages: [
        ["로그인", "education-login.html"],
        ["아이디 찾기", "education-find-id.html"],
        ["비밀번호 찾기 1단계 · 아이디 입력", "education-find-password.html"],
        ["비밀번호 찾기 2단계 · 본인확인", "education-find-password-verify.html"],
        ["비밀번호 찾기 3단계 · 비밀번호 재설정", "education-find-password-reset.html"],
        ["회원가입 1단계", "education-signup-agreement.html"],
        ["회원가입 2단계", "education-signup-profile.html"],
        ["회원가입 3단계", "education-signup-complete.html"],
        ["회원탈퇴", "education-withdraw.html"],
        ["이용약관", "education-terms.html"],
        ["사이트맵", "education-sitemap.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "온라인 강의실",
      pages: [
        ["홈", "classroom-home.html"],
        ["공지사항", "classroom-notice.html"],
        ["학습목차", "classroom-curriculum.html"],
        ["시험", "classroom-exam.html"],
        ["설문", "classroom-survey.html"],
        ["Q&A", "classroom-qa.html"],
        ["자료실", "classroom-material.html"]
      ]
    },
    {
      category: "education",
      label: "교육포털",
      menu: "오프라인 강의실",
      pages: [
        ["홈", "classroom-offline-home.html"],
        ["공지사항", "classroom-offline-notice.html"],
        ["Q&A", "classroom-offline-qa.html"],
        ["자료실", "classroom-offline-material.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "공통",
      pages: [
        ["정보포털 메인", "information-portal.html"],
        ["통합검색", "information-search.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "연명의료결정제도",
      pages: [
        ["배경 및 목적", "information-system-overview.html"],
        ["주요용어", "information-system-terms.html"],
        ["주요내용", "information-system-key-content.html"],
        ["관리체계", "information-system-governance.html"],
        ["법령정보자료실", "information-system-legal-resources.html"],
        ["기록열람신청", "information-record-access-apply.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "사전연명의료의향서",
      pages: [
        ["사전연명의료의향서란", "information-advance-directive-overview.html"],
        ["작성 가능 기관", "information-advance-directive-institutions.html"],
        ["작성 시 유의사항", "information-advance-directive-precautions.html"],
        ["조회·열람 및 활용", "information-advance-directive-access-use.html"],
        ["동영상 안내", "information-advance-directive-video.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "연명의료계획서",
      pages: [
        ["연명의료계획서란", "information-treatment-plan-overview.html"],
        ["작성 가능 기관", "information-treatment-plan-institutions.html"],
        ["작성 대상", "information-treatment-plan-institutions-02.html"],
        ["작성 시 유의사항", "information-treatment-plan-precautions.html"],
        ["조회·열람 및 활용", "information-treatment-plan-access-use.html"],
        ["동영상 안내", "information-treatment-plan-video.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "연명의료 유보/중단",
      pages: [
        ["요건", "information-withhold-withdraw-requirements.html"],
        ["환자 또는 환자가족 결정 확인방법", "information-withhold-withdraw-confirmation.html"],
        ["절차도", "information-withhold-withdraw-confirmation-02.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "소통공간",
      pages: [
        ["공지사항", "information-notice.html"],
        ["공지사항 상세", "information-notice-detail.html"],
        ["Q&A", "information-qna.html"],
        ["언론동향", "information-media-trends.html"],
        ["FAQ", "information-faq.html"],
        ["홍보콘텐츠", "information-promotion.html"],
        ["뉴스레터", "information-newsletter.html"],
        ["월별통계", "information-monthly-statistics.html"],
        ["월별통계 상세 01", "information-monthly-statistics-02.html"],
        ["월별통계 상세 02", "information-monthly-statistics-03.html"],
        ["월별통계 · 연명의료계획서 등록현황", "information-monthly-statistics-04.html"],
        ["월별통계 · 연명의료중단등결정 이행현황", "information-monthly-statistics-05.html"],
        ["영상자료실", "information-video-library.html"],
        ["자료실", "information-resources.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "이용자별 맞춤정보 · 의료인",
      pages: [
        ["연명의료중단/보류를 결정하고 이행하려면?", "information-professional-decision-process.html"],
        ["연명의료계획서 작성", "information-professional-treatment-plan.html"],
        ["임종과정 판단", "information-professional-dying-assessment.html"],
        ["환자의 의사 확인 · 사전연명의료의향서", "information-professional-patient-intent.html"],
        ["환자의 의사 확인 · 환자가족 2인의 진술", "information-professional-patient-intent-family.html"],
        ["환자의 의사 확인 · 환자가족의 결정", "information-professional-patient-intent-consensus.html"],
        ["연명의료 중단/보류", "information-professional-withhold-withdraw.html"],
        ["이행 기록 및 통보", "information-professional-record-report.html"],
        ["의료기관용 가이드라인", "information-professional-guidelines.html"],
        ["동영상으로 보는 연명의료결정제도", "information-professional-video.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "이용자별 맞춤정보 · 의료기관윤리위원회",
      pages: [
        ["구성 요건", "information-ethics-committee-requirements.html"],
        ["등록 절차", "information-ethics-committee-registration.html"],
        ["역할 및 기능", "information-ethics-committee-roles.html"],
        ["공용윤리위원회", "information-ethics-committee-public.html"],
        ["위탁운영", "information-ethics-committee-delegation.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "이용자별 맞춤정보 · 사전연명의료의향서 등록기관",
      pages: [
        ["지정 기준", "information-registrar-criteria.html"],
        ["지정 절차", "information-registrar-procedure.html"],
        ["역할 및 기능", "information-registrar-roles.html"],
        ["등록기관용 표준운영지침", "information-registrar-guidelines.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "기관소개",
      pages: [
        ["기관장 인사말", "information-agency-greeting.html"],
        ["찾아오시는 길", "information-agency-greeting-02.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "기타",
      pages: [
        ["이용약관", "information-terms.html"],
        ["사이트맵", "information-sitemap.html"]
      ]
    },
    {
      category: "information",
      label: "정보포털",
      menu: "팝업",
      pages: [
        ["나의 사전연명의료의향서 조회", "information-popup-directive-lookup.html"],
        ["실명 확인", "information-popup-identity-check.html"],
        ["등록증 확인 · 철회신청 포함", "information-popup-directive-card.html"],
        ["의향서 철회 · 안내 및 동의", "information-popup-directive-withdraw-guide.html"],
        ["의향서 철회 · 사유 선택", "information-popup-directive-withdraw-apply.html"],
        ["의향서 철회 · 기타 사유 입력", "information-popup-directive-withdraw-apply.html#other"],
        ["의향서 철회 · 인증서 선택 레이어", "information-popup-directive-withdraw-apply.html#certificate"],
        ["기록열람 신청 · 1단계 신청인", "information-popup-record-apply-01.html"],
        ["기록열람 신청 · 2단계 대상환자", "information-popup-record-apply-02.html"],
        ["기록열람 신청 · 3단계 열람기록", "information-popup-record-view-03.html"],
        ["기록열람 신청 · 4단계 파일첨부", "information-popup-attachments-04.html"],
        ["기록열람 신청 · 4단계 모바일 신분증·전자문서지갑", "information-popup-mobile-wallet-04.html"],
        ["기록열람 신청 · 접수완료", "information-popup-complete-05.html"],
        ["기록열람 신청 결과 · 본인확인", "information-popup-record-result-check.html"],
        ["기록열람 신청 결과 · 승인", "information-popup-record-result-approved.html"],
        ["기록열람 신청 결과 · 반려", "information-popup-record-result-rejected.html"],
        ["기록열람 신청 결과 · 자료보완 요청", "information-popup-record-result-supplement.html"]
      ]
    }
  ];

  groups.push(...[
    ["메인", [["English Homepage", "information-english.html"]]],
    ["Policy & Legislations", [
      ["Overview", "information-english-overview.html"], ["Terms", "information-english-terms.html"],
      ["Contents", "information-english-contents.html"], ["System", "information-english-system.html"],
      ["Relevant Laws", "information-english-laws.html"]
    ]],
    ["Advance Directives", [
      ["What is an Advance Directive", "information-english-advance-directives.html"],
      ["How to write", "information-english-advance-directives-how-to-write.html"]
    ]],
    ["Life-sustaining Treatment Plans", [
      ["What is a LST Plan", "information-english-treatment-plans.html"],
      ["How to prepare", "information-english-treatment-plans-how-to-prepare.html"]
    ]],
    ["Withholding/Withdrawing", [
      ["Requirements", "information-english-withhold-withdraw-requirements.html"],
      ["How to verify the decisions on LST", "information-english-withhold-withdraw-confirmation.html"],
      ["Procedure Diagram", "information-english-withhold-withdraw-procedure.html"]
    ]],
    ["About us", [
      ["Greeting", "information-english-about-greeting.html"],
      ["Introduction to KoNIBP", "information-english-about-introduction.html"],
      ["Location", "information-english-about-location.html"]
    ]]
  ].map(([menu, pages]) => ({category: "information", label: "정보포털 영문", menu: "영문 · " + menu, pages})));

  const pages = groups.flatMap((group) => group.pages.map(([name, file]) => ({
    category: group.category,
    label: group.label,
    menu: group.menu,
    name,
    file
  }))).map((page, index) => ({ ...page, number: index + 1 }));

  const body = document.querySelector("[data-list-body]");
  const search = document.querySelector("[data-list-search]");
  const empty = document.querySelector("[data-list-empty]");
  const resultCount = document.querySelector("[data-result-count]");
  const categoryButtons = [...document.querySelectorAll("[data-category]")];

  if (!body || !search || !empty || !resultCount) return;

  const categoryLabels = {
    admin: "어드민",
    education: "교육포털",
    information: "정보포털"
  };

  let activeCategory = "all";

  const render = () => {
    const keyword = search.value.trim().toLocaleLowerCase("ko-KR");
    const filtered = pages.filter((page) => {
      const matchesCategory = activeCategory === "all" || page.category === activeCategory;
      const searchableText = `${page.label} ${page.menu} ${page.name} ${page.file}`.toLocaleLowerCase("ko-KR");
      return matchesCategory && (!keyword || searchableText.includes(keyword));
    });

    body.innerHTML = filtered.map((page) => `
      <tr>
        <td>${String(page.number).padStart(3, "0")}</td>
        <td><span class="publishing-portal-badge publishing-portal-badge--${page.category}">${categoryLabels[page.category]}</span></td>
        <td>${page.menu}</td>
        <td>${page.name}</td>
        <td><a href="${page.file}" target="_blank" rel="noopener">${page.file}</a></td>
        <td><span class="publishing-status">완료</span></td>
      </tr>
    `).join("");

    resultCount.textContent = String(filtered.length);
    empty.hidden = filtered.length !== 0;
  };

  document.querySelectorAll("[data-summary]").forEach((element) => {
    const category = element.dataset.summary;
    element.textContent = String(category === "all"
      ? pages.length
      : pages.filter((page) => page.category === category).length);
  });

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";
      categoryButtons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      render();
    });
  });

  search.addEventListener("input", render);
  render();
})();
