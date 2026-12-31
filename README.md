# 성경고사 연습 웹앱 (하나님 나라 백성의 세계관)

2026년 노회성경고사대회 및 2027년 전국성경고사대회 장년부 구역예배 교재 **『하나님 나라 백성의 세계관』** 기반 **4지 선다형 무료 성경고사 연습 웹 서비스**입니다.

- **무로그인(Zero-Auth)**: 회원가입·로그인 없이 URL 접속만으로 즉시 연습 가능 (오답노트·별표·점수·글자 크기는 브라우저 `localStorage`에 자동 저장)
- **실전 80:20 비율 강제 추출**: 예상문제 변형 40문항(80%) + 예상문제 외 신규 10문항(20%) = 총 50문항 자동 출제 및 보기 셔플
- **난이도 설정 & 킬러문제 집중**: 기본 / 표준 / 킬러 난이도 구분 및 모의고사 난이도 선택(실전 표준 · 고난도 · 킬러 집중) + 홈 화면 1탭 킬러문제 집중 연습
- **모바일·태블릿 최적화 + PWA**: 상시 글자 크기 조절(보통 / 크게 / 아주 크게), 최소 56px 큰 터치 버튼, 홈 화면 추가 지원

---

## 로컬에서 실행해 보기

```bash
cd bible-exam
npm install
npm run dev
```

---

## 무료 24시간 무중단 호스팅 배포 가이드

완전 정적 웹 앱(Static SPA)이므로 내 PC를 꺼 두어도 **24시간 무료로 무중단 접속**할 수 있습니다.

### 방법 1. GitHub Pages 자동 배포 (추천 · 완전 무료)

이미 `.github/workflows/deploy.yml`과 `vite.config.js`(`base: './'`)가 설정되어 있습니다.

1. [GitHub](https://github.com)에 로그인 후 새 저장소(예: `bible-exam`)를 **Public**으로 생성합니다.
2. `d:\vibe\bible-exam` 폴더에서 Git 초기화 후 푸시합니다:
   ```bash
   cd d:\vibe\bible-exam
   git init
   git add .
   git commit -m "성경고사 연습 웹앱 초기 배포"
   git branch -M main
   git remote add origin https://github.com/<내아이디>/bible-exam.git
   git push -u origin main
   ```
3. GitHub 저장소 상단 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Source**를 **`GitHub Actions`**로 변경합니다.
5. 약 1~2분 뒤 자동 빌드가 완료되면 아래 주소로 장년부 성도님들께 공유할 수 있습니다:
   `https://<내아이디>.github.io/bible-exam/`

### 방법 2. Cloudflare Pages 배포 (초고속 CDN · 완전 무료)

1. 위와 같이 코드를 GitHub 저장소에 올립니다.
2. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git** 선택.
3. `bible-exam` 저장소 연결 후 빌드 설정 입력:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Save and Deploy** 클릭 → `https://bible-exam.pages.dev` 주소가 즉시 발급됩니다.

---

## 성도님 스마트폰 '홈 화면에 추가' 안내

- **아이폰(Safari)**: 하단 공유 버튼(네모 위 화살표) → **홈 화면에 추가**
- **안드로이드(Chrome/삼성 인터넷)**: 우측 상단 메뉴(⋮) → **홈 화면에 추가**
