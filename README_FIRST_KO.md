# 국립연명의료 최종 퍼블리싱 — 2026-09-29

현재 작업 폴더의 최신 수정사항을 포함한 정적 퍼블리싱 패키지입니다.

## 시작하기

압축 해제 후 최상위 `publishing-list.html`을 열어 전체 페이지 목록을 확인하세요.
- 정보포털: `information-portal.html`
- 교육포털: `education-portal.html`
- 관리자: `portal-main.html`
- 강의실: `classroom-home.html`, `classroom-offline-home.html`

HTML과 assets의 상대 경로를 유지하면 별도 빌드/설치 없이 열 수 있습니다.
HTTP 환경 검수는 이 폴더를 정적 서버의 웹 루트로 사용하세요.

## 구성 및 범위

HTML은 패키지 최상위, CSS/JS/이미지/폰트는 assets 하위입니다.
사용되지 않는 디자인 이미지는 reference/unused-images, 가이드는 reference/guides에 있습니다.
기존 관리자 등 레거시 화면의 스타일시트 구성은 화면 보존을 위해 유지했습니다.
동적 참조 누락 방지를 위해 파일명이 코드에 등장하는 자산은 보수적으로 사용 중으로 분류했습니다.
최신 모바일 검색/버튼/게시판/페이지 네비게이션 및 절차도 확대 버튼 삭제를 포함합니다.
인증·저장·실제 검색·페이지 이동·운영 데이터 API 연결은 개발 단계 작업입니다.

## 검증

정적 마크업 테스트 17개와 절차도 리사이즈 JavaScript 테스트 2개 통과.
ZIP 무결성, 압축 해제 후 파일 해시, 로컬 HTML/CSS/JS 리소스 경로와 JavaScript 구문 검사를 수행했습니다.
실제 브라우저 렌더링 검수는 접근 제한으로 수행하지 못했습니다.
자세한 파일별 크기·SHA-256은 PACKAGE_MANIFEST.json을 확인하세요.
