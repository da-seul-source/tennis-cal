# tenniszip 백로그

마지막 정리: 2026-12-18

## 지금 할 일 (주소 이전 마무리)
- [ ] 다들 새 주소 안내 — tenniszip.com/cal, 다시 로그인, 홈 화면 다시 추가, 구글 캘린더 다시 연결 (안내 이미지)
- [ ] 예전 `tennis-cal` 주소 살리기(선택) — 빈 저장소 `tennis-cal` 만들면 새 주소로 넘겨주는 페이지 넣기
- [ ] 매뉴얼 이미지 속 예전 주소 확인·교체
- [ ] 예전 Firebase 프로젝트 삭제 — `tennis-calendar-38db5`(다슬), `ssh-tennis-calendar`(서나), 빈 `kj-tennis-calendar`

## 옮겨 올 사람
- [ ] 경준 (`kj-tennis-calendar-a17e6`, 지금 일정 0건) — 가입하면 UID 받아서 옮기기
- [ ] 희진 (`hj-tennis-calendar`) — 가입하면 UID 받아서 옮기기 + 예전 캘린더 닫기

## 기능
- [ ] **경기 전날 알림** — 웹 푸시(FCM) + 매일 정해진 시간에 보내기(GitHub Actions 무료 / 나중에 Firebase Functions)
  - 아이폰은 홈 화면에 추가한 앱에서만 받음
  - 필요: Firebase 웹 푸시 키, 서비스 계정 키(깃허브 Secrets)
- [ ] 구글 캘린더 연동 일정에 "하루 전" 알림 붙이기 (서버 없이 바로 가능)
- [ ] **대진표 합치기 + 허브** — 허브 초안은 `hub-draft` 브랜치, 대진표는 지금 `tennis-bracket` 저장소(따로 Firebase)

## 사람이 늘면
- [ ] 구글 심사 신청 (구글 캘린더 연동 100명 제한 풀기) — 개인정보처리방침 페이지 필요
- [ ] 비용 줄이기 — 최근 일정만 불러오기 (하루 100명 넘을 때쯤)
- [ ] 광고 — 카카오 애드핏 / 쿠팡 파트너스 (애드센스는 로그인 화면 뒤라 어려움)
- [ ] 구글 캘린더 연결 1시간 넘게 유지 — 서버(Functions) 필요

## 기술 메모
- 구조: `cal/index.html` 한 파일(HTML·CSS·JS) + Firebase(로그인·Firestore) + GitHub Pages + tenniszip.com
- 첫 화면(`/`)은 지금 `/cal`로 바로 이동. 기능이 늘면 허브로 교체
- 파일이 너무 커지면 나누기
