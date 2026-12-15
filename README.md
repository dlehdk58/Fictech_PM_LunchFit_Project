# LunchFit (런치핏) — MVP

직장인의 위치·예산·취향·건강 목표·당일 컨디션을 반영해 회사 근처 점심 메뉴 TOP 3 를 추천하는 서비스.
`런치핏 PRD.md` 의 MVP 범위를 구현했다.

## 두 가지 버전

| 버전 | 위치 | 용도 |
| --- | --- | --- |
| **단일 파일 버전** | `index.html` | 배포·시연용. 서버 없이 브라우저만으로 동작. 데이터는 기기의 localStorage 에 저장 |
| 풀스택 버전 | `server/` + `client/` | 개발용. API 서버 + React. 결제·로그인 등 서버가 필요한 기능을 붙일 때 사용 |

두 버전은 같은 추천 엔진·데이터를 쓴다. `index.html` 의 엔진·데이터 부분은 `server/src/` 의 모듈을 그대로 옮긴 것이다.

### 단일 파일 버전 배포 (GitHub Pages)

1. 저장소 → **Settings → Pages**
2. Source: **Deploy from a branch**, Branch: **main / (root)** → Save
3. 1~2분 뒤 `https://dlehdk58.github.io/Fictech_PM_LunchFit_Project/` 에서 열림

로컬에서 확인하려면 `index.html` 을 브라우저로 바로 열면 된다.
Netlify·Vercel 에 올릴 때도 `index.html` 하나만 있으면 된다.

> 결제를 붙일 때는 승인 단계를 서버에서 처리해야 하므로, 풀스택 버전에 붙이거나 Vercel·Netlify 의 서버리스 함수로 `/api/payments/confirm` 만 따로 만들어야 한다.

## 풀스택 버전 실행 방법

필요한 것: **Node.js 20 이상** (터미널에서 `node -v` 로 확인. 없으면 https://nodejs.org 에서 LTS 설치)

```bash
cd lunchfit
npm install     # 처음 한 번만
npm run dev     # 서버(4000) + 화면(5173) 동시 실행
```

브라우저에서 **http://localhost:5173** 을 연다. 모바일 화면 기준으로 만들었으니 개발자 도구의 모바일 보기로 보면 좋다.

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 모드 실행 (코드 수정 시 자동 반영) |
| `npm test` | 추천 엔진·API 테스트 실행 |
| `npm run build` | 화면 빌드 (`client/dist`) |
| `SERVE_CLIENT=true npm start` | 빌드된 화면까지 서버 하나로 실행 (http://localhost:4000) |

데이터는 `server/data/db.json` 에 저장된다. 지우면 초기화된다.

## 구현 범위 (PRD 매핑)

| PRD | 구현 |
| --- | --- |
| F-01 사용자 프로필 설정 | 온보딩, 내 정보 화면 (목표·선호·비선호·알레르기·예산·지역) |
| F-02 당일 식사 조건 | 홈: 지역, 예산, 식사 가능 시간, 컨디션 |
| F-03 주변 식당 데이터 | 강남역·판교역 가상 식당 20곳, 메뉴 41개 |
| F-04 메뉴·영양정보 매칭 | 식당 제공 / DB 추정 / 미확인 구분 표시 |
| F-05 맞춤형 추천 | 필수 조건 필터 → 가중치 점수 → 식당 중복 없는 TOP 3 |
| F-06 추천 이유·영양정보 | 템플릿 기반 추천 이유, 점수 근거(항목별 막대) |
| F-07 식사 기록·피드백 | 거절 사유 → 재추천, 식사 기록, 만족도 → 선호도 반영 |

### 추천 로직 (`server/src/engine/`)

1. **필수 조건 필터** (`filters.js`): 알레르기 성분 포함, 알레르기 정보 미확인(알레르기가 있는 사용자), 예산 초과, 휴무일, 시간 초과(왕복 도보 + 식사 + 여유 5분), 비선호 음식
2. **점수** (`scoring.js`): `S = 0.35H + 0.25P + 0.20B + 0.15D + 0.05V` (각 0~100)
   - 거절 사유를 고르면 해당 항목 가중치가 그 세션에서 올라간다 (가격 → B, 거리 → D 등)
   - "든든하게 먹고 싶음"이면 건강 목표는 유지하되 H 비중을 일시적으로 낮춘다 (PRD 유즈케이스 ③)
   - 만족도 평가가 쌓이면 해당 카테고리 취향 점수가 보정된다
3. **설명** (`explain.js`): 등록된 데이터만으로 추천 이유를 만든다. LLM 을 붙일 때도 이 템플릿을 fallback 으로 둔다.

추천할 때마다 조건·가중치·점수·근거가 `recommendations` 에 저장되어 사후 분석할 수 있다.

## 폴더 구조

```
lunchfit/
├─ server/                 Node + Express API
│  ├─ src/
│  │  ├─ app.js            라우터 조립
│  │  ├─ constants.js      선택지 (목표, 카테고리, 알레르기 …)
│  │  ├─ data/             가상 식당 데이터 + 저장소 인터페이스
│  │  ├─ engine/           추천 엔진 (순수 함수)
│  │  ├─ routes/           users · recommendations · restaurants
│  │  └─ store/            JSON 파일 저장소
│  └─ test/                node:test 테스트
└─ client/                 React + Vite
   └─ src/
      ├─ pages/            온보딩 · 홈 · 식당 상세 · 식사 기록 · 내 정보
      └─ components/
```

## API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/meta` | 선택지 목록 |
| POST | `/api/users` | 사용자 생성 `{ profile }` |
| GET / PUT | `/api/users/:id` · `/api/users/:id/profile` | 조회 / 프로필 수정 |
| POST | `/api/recommendations` | 추천 `{ userId, area, budget, availableTime, condition, session? }` |
| POST | `/api/recommendations/:id/feedback` | `{ action: select·reject·more, menuId, reason }` |
| GET | `/api/restaurants/:id` | 식당 상세 |
| GET / POST | `/api/users/:id/meals` | 식사 기록 조회 / 추가 |
| PATCH | `/api/meals/:id` | 만족도 `{ satisfaction: 1~5 }` |

## 다음 단계: 테스트 결제 붙이기

결제는 마지막 승인 단계를 **반드시 서버에서 비밀 키로** 처리해야 한다. 이 구조에서는 아래 위치에 붙이면 된다.

1. `server/.env.example` 을 `server/.env` 로 복사하고 결제사 테스트 키를 넣는다 (예: 토스페이먼츠 `TOSS_CLIENT_KEY`, `TOSS_SECRET_KEY`).
   Node 20.6 이상이면 `node --env-file=.env src/index.js` 로 읽을 수 있다.
2. `server/src/routes/payments.js` 를 만들고 `app.js` 의 주석 위치에 `api.use(paymentsRouter(store))` 를 추가한다.
   - `POST /api/orders` — 주문 생성. **금액은 클라이언트가 보낸 값이 아니라 서버가 메뉴 가격으로 계산**해 `orders` 에 저장
   - `POST /api/payments/confirm` — 결제창 성공 후 받은 `paymentKey · orderId · amount` 를 저장된 주문 금액과 비교한 뒤 결제사 승인 API 호출
3. `store/jsonStore.js` 의 `EMPTY()` 에 `orders: []` 를 추가한다.
4. 화면: 식당 상세의 "여기서 먹을게요" 옆에 "미리 주문하기" 버튼 → 결제창 → 성공·실패 페이지(`/payments/success`, `/payments/fail`) 라우트를 `App.jsx` 에 추가한다.

## 알려진 한계

- 식당·메뉴·가격·영양정보는 모두 **가상 데이터**다. `server/src/data/restaurantRepository.js` 의 함수만 유지하면 실제 장소 API·DB 로 교체할 수 있다.
- 로그인이 없다. 기기별 사용자 ID 를 브라우저 localStorage 에 저장한다. 결제를 붙이기 전에 로그인을 먼저 넣는 것을 권장한다.
- JSON 파일 저장소는 서버 한 대 기준이다. 운영 시 DB(PostgreSQL 등)로 교체한다.
- 길찾기는 실제 장소 데이터 연동 후 제공한다 (현재 버튼 비활성).
