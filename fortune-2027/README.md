# 2027 정미년 신년운세 · 월별 리포트 (fortune-2027)

2026-12-13 배포. 무료 요약 + $2.99 PayPal 심화 리포트(30일) 웹앱.

## 배포 위치

| 위치 | URL / 경로 | 비고 |
|---|---|---|
| 공개 앱 (GitHub Pages) | https://ceptall.github.io/coupang/fortune-2027/ | `ceptall/coupang` 저장소 **gh-pages** 브랜치의 `fortune-2027/` 폴더 → 푸시하면 자동 배포 |
| 워드프레스 | https://ceptall.co.kr/fortune-2027/ | 페이지 ID `12081`, Ceptall App Fullscreen 플러그인으로 전체화면 표시 |
| 관리자 편집 | https://ceptall.co.kr/wp-admin/post.php?post=12081&action=edit | 본문은 iframe 한 줄 + 안내 문단 |
| 소스 (로컬) | `work/fortune-2027/` | index.html · assets/{style.css, text.js, core.js, app.js, pro-config.js, pro.js, lunar.js} |

> **전용 저장소(`ceptall/fortune-2027`)는 만들지 못했다.** GitHub 연결 권한에 저장소 생성(`createRepository`)·Pages 신설 권한이 없어
> (GraphQL: Resource not accessible by integration), 이미 Pages가 켜져 있는 `ceptall/coupang`의 gh-pages 브랜치에 `fortune-2027/` 폴더로 올렸다.
> 전용 저장소가 생기면 폴더째 옮기고 `index.html`의 `ceptall.co.kr/fortune-2027/` 링크만 그대로 두면 된다.

## 기능

- **계산**: lunar-javascript(만세력) 로 양력·음력 변환, 년·월·일·시 사주 4기둥, 오행 비율, 신강·신약, 용신/희신/기신(억부), 2027 정미년 세운 십성
- **무료**: 일간·띠·신강약·용신 카드, 2027 한 줄 총운 + 키워드 3, 5대 운세 게이지, 오행 밸런스, 상·하반기 요약(가장 좋은 달/조심할 달), 1~2월 미리보기, 요약 카드 PNG 저장·공유
- **유료 ($2.99 / 30일)**: 1~12월 월별 점수·행운의 날·주의할 날·실행 조언, 재물·직장/이직·연애·건강 심화 전략, 럭키 처방전(색·숫자·방위·귀인 띠·조심할 달), 리포트 텍스트 복사
- **언어**: 한국어 기본 + EN 토글
- **저장 키**: `ceptall_fortune2027_v1` (기존 타로·사주 3종 올패스 `ceptall_pro_purchase_v1`와 별도 상품)
- URL 파라미터로 잠금을 푸는 기능은 없다.

## 확인된 것 (2026-12-13)

- `/fortune-2027/` 두 URL 모두 200, 생년월일 입력 → 무료 결과 정상 계산·표시
- PayPal 버튼(PayPal + 직불/신용카드) 실제 렌더 확인, 실결제는 하지 않음
- 워드프레스 상단 바(뒤로/전체화면/ceptall 홈) + iframe 높이 자동 동기화
- 요약 카드 PNG(1080×1350) 생성 확인 — `downloads/2027-fortune-ceptall.png`

## 함께 바꾼 것

- `Ceptall App Fullscreen` 플러그인 **1.0.2 → 1.0.3**: `fortune-2027` 슬러그·라벨 추가 (`work/ceptall-app-view/ceptall-app-view-1.0.3.zip`)

## 파일 고칠 때

1. `work/fortune-2027/` 에서 수정 → `index.html`의 `?v=` 값 올리기
2. `work/gh-fortune/`(ceptall/coupang gh-pages 클론)에 복사 → `git add -A && git commit && git push`
3. Pages 빌드(`gh api repos/ceptall/coupang/pages/builds/latest --jq .status`)가 `built` 되면 반영
