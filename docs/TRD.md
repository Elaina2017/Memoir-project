# Memoir: Technical Requirements & Database (Final v1.1)

## 1. Tech Stack
* **Frontend:** **Next.js 15 (App Router)** - Latest Stable Version.
* **Language:** TypeScript.
* **Styling:** Tailwind CSS.
* **Backend & DB:** **Supabase** (Auth, Postgres, Edge Functions, Storage, RLS).
* **Auth:** **Supabase Auth** + Kakao OAuth Provider.
* **AI Middleware:** **Dify** (API Integration).
    * Chat Model: Gemini 2.5 Pro (높은 EQ).
    * Essay Model: Gemini 3.0 Pro (긴 문맥 처리).
* **PDF Engine:** **@react-pdf/renderer** (Node.js 환경, Server-side Generation).
* **Payments:** **Toss Payments** (Widget 방식).
* **주요 npm 패키지:** `@supabase/supabase-js`, `@supabase/ssr`

## 2. System Architecture
* **Client (Next.js):** UI 렌더링, Dify API 호출(Proxy), Supabase Auth 관리.
* **Server (Supabase/Next API):**
    * 결제 검증 (Webhook).
    * PDF 생성 및 Storage 업로드.
    * 관리자(Admin) 권한 제어.
* **AI (Dify):** 프롬프트 관리, Context Window 제어, LLM 통신 담당.

## 3. Authentication & Session Management

### 3.1. Supabase Auth 아키텍처
* Supabase `auth.users` 테이블은 인증 전용 (Supabase 관리).
* `public.users` 테이블은 서비스 프로필 저장용 (커스텀).
* **연결:** `public.users.id`는 `auth.users.id`를 참조 (동일 UUID 사용).
* 회원가입 시 Postgres Trigger(`on_auth_user_created`)로 `public.users` 레코드 자동 생성.

### 3.2. Supabase Client 분리 (Next.js SSR 필수)
| 용도 | 생성 함수 | 사용 위치 |
| :-- | :-- | :-- |
| 브라우저 | `createBrowserClient()` | Client Component |
| 서버 (SSR) | `createServerClient()` + cookie 전달 | Server Component, Route Handler, Server Action |
| Middleware | `createServerClient()` + cookie 전달 | `middleware.ts` (세션 갱신용) |

* `@supabase/ssr` 패키지를 사용하여 SSR 환경에서 쿠키 기반 세션을 올바르게 관리.
* **유틸 파일 구조:**
    * `utils/supabase/client.ts` — 브라우저 클라이언트
    * `utils/supabase/server.ts` — 서버 클라이언트
    * `utils/supabase/middleware.ts` — Middleware 클라이언트

### 3.3. 인증 흐름 (Kakao OAuth)
1. 사용자가 "카카오 로그인" 버튼 클릭.
2. Supabase `signInWithOAuth({ provider: 'kakao' })` 호출 → 카카오 동의 화면 리다이렉트.
3. 카카오 인증 완료 → Supabase 콜백 URL로 `code` 전달.
4. **`/auth/callback` Route Handler:** `code`를 Supabase 세션으로 교환 (`exchangeCodeForSession`).
5. Postgres Trigger가 `public.users` 레코드 생성 (최초 가입 시).
6. 결제 페이지 또는 대시보드로 리다이렉트.

### 3.4. 로그아웃 흐름
1. 사용자가 "로그아웃" 버튼 클릭.
2. `supabase.auth.signOut()` 호출 → 서버/클라이언트 세션 제거.
3. 랜딩 페이지(`/`)로 리다이렉트.

### 3.5. Middleware (세션 갱신 & 라우트 보호)
* **파일:** `middleware.ts` (프로젝트 루트)
* **역할:**
    1. 모든 요청에서 Supabase 세션 갱신 (JWT 만료 방지).
    2. 보호된 라우트 접근 제어:
        * `/dashboard`, `/essay/*`, `/order/*` → 로그인 필수. 미인증 시 `/` 리다이렉트.
        * `/admin/*` → 로그인 + `role = 'admin'` 필수. 권한 없을 시 `/dashboard` 리다이렉트.
* **matcher 설정:** 정적 파일(`_next/static`, `favicon.ico` 등)은 제외.

### 3.6. Guest → Member 전환 로직
1. **Guest 모드:** 비로그인 상태에서 Ch.1 체험. 대화 데이터는 `localStorage`에 저장.
2. **구매 결정:** Ch.1 완료 후 에세이 미리보기 표시 → 구매 버튼 노출.
3. **로그인:** 카카오 OAuth 로그인/가입 수행.
4. **결제:** 토스페이먼츠로 59,000원 결제.
5. **결제 완료 Webhook 처리:**
    * `users.is_paid = true` 업데이트.
    * `orders` 테이블에 주문 레코드 생성.
6. **Guest 데이터 초기화:** 클라이언트에서 `localStorage` 데이터 삭제. DB에는 Guest 데이터가 저장된 적 없으므로 서버 측 초기화 불필요.
7. **정식 시작:** 대시보드 진입 → Ch.1부터 새롭게 DB 기반으로 기록 시작.
* **실패 복구:** 결제 성공 후 페이지 이탈 시, 다음 로그인에서 `is_paid` 상태 확인하여 대시보드로 자동 안내.

### 3.7. Admin 접근 제어
* `public.users` 테이블에 `role` 컬럼 추가 (`'user' | 'admin'`, Default: `'user'`).
* Admin 판별: Middleware에서 `role` 값 확인.
* Admin 계정 지정: Supabase 대시보드에서 직접 `role = 'admin'`으로 수동 변경 (초기 MVP).

## 4. Database Schema (Supabase ERD)

### 4.1. ERD

```mermaid
erDiagram
    USERS {
        uuid id PK "auth.users.id 참조"
        string email
        string nickname
        string role "user, admin (Default: user)"
        jsonb kakao_profile
        bool is_paid "결제 여부 (Default: false)"
        timestamp created_at
    }

    CHAPTERS {
        int id PK
        string title "고정 제목 (예: 엄마의 젊은 시절)"
        text description
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        int chapter_id FK
        string custom_title "유저가 정한 소제목"
        string dify_conversation_id "Dify 대화 ID"
        string status "ready, ing, done"
        timestamp updated_at
    }

    CHAT_LOGS {
        uuid id PK
        uuid session_id FK
        string role "user, assistant"
        text content
        timestamp created_at
    }

    ESSAYS {
        uuid id PK
        uuid session_id FK
        string title
        text content_md
        string pdf_url
        timestamp created_at
    }

    ORDERS {
        uuid id PK
        uuid user_id FK
        string status "paid, preparing, shipping, delivered"
        int amount
        string cover_type
        string tracking_number
        timestamp created_at
    }

    USERS ||--o{ SESSIONS : has
    CHAPTERS ||--o{ SESSIONS : defines
    SESSIONS ||--o{ CHAT_LOGS : contains
    SESSIONS ||--|| ESSAYS : generates
    USERS ||--o{ ORDERS : makes
```

### 4.2. 주요 변경 사항 (vs DatabaseDesign.md 초안)
* `USERS`: `email`, `role`, `kakao_profile` 필드 추가. `id`는 `auth.users.id` 참조.
* `SESSIONS`: `dify_conversation_id`를 CHAPTERS에서 SESSIONS로 이동 (세션 단위로 Dify 대화 관리).
* `CHAT_LOGS`: `chapter_id` 제거 (session_id를 통해 간접 참조 가능).
* `ESSAYS`: `chapter_id` 제거 (session_id를 통해 간접 참조 가능).
* `ORDERS`: `amount`, `cover_type` 필드 추가.

### 4.3. RLS (Row Level Security) 정책

| 테이블 | 정책 | 규칙 |
| :-- | :-- | :-- |
| `users` | 본인 읽기/수정 | `auth.uid() = id` |
| `sessions` | 본인 데이터만 CRUD | `auth.uid() = user_id` |
| `chat_logs` | 본인 세션의 데이터만 | `session_id`의 `user_id = auth.uid()` |
| `essays` | 본인 세션의 데이터만 | `session_id`의 `user_id = auth.uid()` |
| `orders` | 본인 주문만 읽기 | `auth.uid() = user_id` |
| `chapters` | 모든 인증 사용자 읽기 | `auth.role() = 'authenticated'` |

* Admin은 `service_role` 키를 사용하는 서버 사이드 API로 접근 (RLS 우회).

## 5. API Routes 구조

| Route | Method | 용도 |
| :-- | :-- | :-- |
| `/auth/callback` | GET | OAuth 콜백 처리 (code → session 교환) |
| `/api/chat` | POST | Dify 채팅 Proxy (Streaming) |
| `/api/essay/generate` | POST | Dify Workflow 에세이 생성 트리거 |
| `/api/payment/confirm` | POST | 토스 결제 승인 요청 |
| `/api/payment/webhook` | POST | 토스 결제 Webhook 수신 |
| `/api/admin/orders` | GET/PATCH | 주문 목록 조회 / 송장 입력 |
| `/api/admin/pdf` | GET | PDF 다운로드 |