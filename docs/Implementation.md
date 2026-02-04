# Memoir 프로젝트 구현 계획

## 현재 상태
- ✅ **마일스톤 0 완료** (2026-02-02)
- ✅ **마일스톤 1 완료** (2026-02-02)
- ✅ **마일스톤 2 완료** (2026-02-02)
- ✅ **마일스톤 3 완료** (2026-02-02, UI/UX 개선 2026-02-04)
- 다음 단계: **마일스톤 4 (배포 및 결제)**

## 마일스톤 진행 현황

| 마일스톤 | 상태 | 완료일 |
|---------|------|--------|
| 0. 프로젝트 설정 | ✅ 완료 | 2026-02-02 |
| 1. 백엔드 스캐폴딩 | ✅ 완료 | 2026-02-02 |
| 2. 사용자 인증 및 Guest 로직 | ✅ 완료 | 2026-02-02 |
| 3. 핵심 기능 MVP (Dify 연동) | ✅ 완료 | 2026-02-02 (UI/UX 개선 2026-02-04) |
| 4. 배포 및 결제 | ⬜ 대기 | - |

---

## 마일스톤 0 구현 범위
PromptDesign.md의 **마일스톤 0 (프로젝트 설정)**을 완료합니다.

---

## Phase 0: 구현 계획 문서화 ✅

### 파일 생성: `docs/Implementation.md`

이 계획 파일을 프로젝트 docs 폴더에 복사하여:
- 구현 진행 상황 tracking
- 팀원 또는 미래의 자신이 참고할 수 있도록 문서화
- 각 Phase별 체크리스트로 관리

---

## Phase 1: 필수 패키지 설치 ✅

### 설치할 패키지
```bash
npm install @supabase/supabase-js @supabase/ssr @react-pdf/renderer @toss/payment-widget-sdk
```

### 설치 이유
- `@supabase/supabase-js`: Supabase 클라이언트 라이브러리
- `@supabase/ssr`: Next.js SSR 환경에서 Supabase 세션 관리
- `@react-pdf/renderer`: 에세이 PDF 생성 (마일스톤 5에서 사용)
- `@toss/payment-widget-sdk`: 토스페이먼츠 결제 위젯 (마일스톤 4에서 사용)

---

## Phase 2: 환경변수 설정 ✅

### 파일 생성: `.env.local`

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Dify AI (마일스톤 3에서 사용)
DIFY_API_KEY=
DIFY_CHAT_API_ENDPOINT=https://api.dify.ai/v1/chat-messages
DIFY_WORKFLOW_API_ENDPOINT=https://api.dify.ai/v1/workflows/run

# Toss Payments (마일스톤 4에서 사용)
NEXT_PUBLIC_TOSS_CLIENT_KEY=test_ck_xxxxx
TOSS_SECRET_KEY=test_sk_xxxxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 환경변수 획득 방법

**Supabase Keys**:
1. Supabase Dashboard → Project Settings → API
2. `Project URL`, `anon public key`, `service_role key` 복사

**Dify API Key** (나중에 발급):
1. https://dify.ai 가입
2. Chatbot 앱 생성 (Gemini 2.5 Pro)
3. 왼쪽 사이드바 "API Access" → "Create Secret Key"
4. API Key 복사

**Toss Payments** (테스트 키 사용):
1. https://developers.tosspayments.com
2. 테스트 API 키 사용 (나중에 설정)

---

## Phase 3: 폰트 설정 ✅

### 수정할 파일: `app/layout.tsx`

**변경 사항**:
1. Geist 폰트 제거
2. Ridi Batang, Pretendard 웹폰트 CDN 임포트
3. metadata 업데이트 (title, description)
4. 언어 설정: `lang="ko"`

**구현 내용**:
```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memoir",
  description: "세상에 단 하나뿐인 기록, 엄마의 향기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/ridibatang@1.0.0/web-fonts/RIDIBatang.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

## Phase 4: 디자인 시스템 적용 ✅

### 수정할 파일: `app/globals.css`

**DesignSystem.md 기반 색상 및 폰트 설정**:
```css
@import "tailwindcss";

:root {
  --background: #FAF9F6;      /* Warm Ivory */
  --foreground: #222222;      /* Ink Black */
  --accent: #C5A065;          /* Muted Gold */
  --error: #E53E3E;
  --gray-light: #F3F4F6;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-accent: var(--accent);
  --color-error: var(--error);
  --color-gray-light: var(--gray-light);

  --font-ridi: 'RIDIBatang', serif;
  --font-pretendard: 'Pretendard Variable', sans-serif;

  --font-size-h1: 24px;
  --font-size-h2: 20px;
  --font-size-body: 16px;
  --font-size-caption: 14px;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-pretendard);
}
```

**주요 변경점**:
- dark mode 제거 (Memoir은 light 테마만 사용)
- 배경색 #FAF9F6 적용
- Ridi Batang, Pretendard 폰트 변수 정의

---

## Phase 5: Supabase 클라이언트 설정 ✅

### 5.1. 디렉토리 생성
```
utils/
  supabase/
    client.ts
    server.ts
    middleware.ts
```

### 5.2. `utils/supabase/client.ts` (브라우저용)
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### 5.3. `utils/supabase/server.ts` (서버용)
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component에서 호출될 경우 무시
          }
        },
      },
    }
  )
}
```

### 5.4. `utils/supabase/middleware.ts` (Middleware용)
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 세션 갱신
  await supabase.auth.getUser()

  return supabaseResponse
}
```

### 5.5. `middleware.ts` (프로젝트 루트)
```typescript
import { type NextRequest } from 'next/server'
import { updateSession } from './utils/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## Phase 6: 랜딩 페이지 구현 ✅

### 수정할 파일: `app/page.tsx`

**디자인 컨셉**: Warm & Minimal Editorial (DesignSystem.md 기반)

```tsx
export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <section className="max-w-2xl text-center space-y-8">
        {/* Hero Title */}
        <h1
          className="text-[40px] leading-tight"
          style={{ fontFamily: 'var(--font-ridi)' }}
        >
          당신의 기억으로<br />엄마의 책을 만들어드립니다
        </h1>

        {/* Subtitle */}
        <p className="text-lg text-foreground/70">
          AI 작가 '문'과의 채팅으로 시작하는<br />
          세상에 단 하나뿐인 기록
        </p>

        {/* CTA Button */}
        <button
          className="bg-accent text-white px-8 py-4 rounded-md hover:opacity-90 transition-opacity"
          onClick={() => window.location.href = '/trial'}
        >
          무료로 시작하기
        </button>
      </section>
    </main>
  )
}
```

**주요 특징**:
- 배경색: #FAF9F6 (Warm Ivory)
- 제목: Ridi Batang 폰트
- 본문: Pretendard 폰트
- CTA 버튼: Accent 색상 (#C5A065)

---

## Phase 7: Supabase MCP 연결 ✅

### MCP 연결 절차

**1. Supabase Dashboard에서 MCP URL 확인**:
- Project Settings → General → Reference ID 복사
- MCP URL: `https://mcp.supabase.com/mcp?project_ref=<your-ref>`

**2. Claude Code에서 MCP 추가**:
- Settings → MCP Servers
- "Add Server" 클릭
- URL 입력 및 OAuth 인증

**3. 연결 테스트**: ✅ 완료

---

## 검증 방법

### 마일스톤 0 완료 체크리스트

**1. 패키지 설치 확인**:
```bash
npm list @supabase/supabase-js @supabase/ssr
```

**2. 로컬 서버 실행**:
```bash
npm run dev
```
- http://localhost:3000 접속
- 배경색 #FAF9F6 확인
- 폰트 적용 확인 (브라우저 개발자 도구 → Computed → font-family)

**3. 랜딩 페이지 확인**:
- "당신의 기억으로 엄마의 책을 만들어드립니다" 제목 렌더링
- "무료로 시작하기" 버튼 표시
- 버튼 hover 시 opacity 변경 확인

**4. Supabase 클라이언트 테스트** (브라우저 콘솔):
```javascript
// 개발자 도구 → Console
const { createClient } = await import('./utils/supabase/client')
const supabase = createClient()
console.log(supabase) // SupabaseClient 객체 출력 확인
```

**5. 환경변수 확인**:
```bash
# .env.local 파일이 존재하고 Supabase URL이 설정되어 있는지 확인
cat .env.local | grep SUPABASE_URL
```

**6. TypeScript 에러 없음**:
```bash
npm run build
# 빌드 성공 확인
```

---

## 마일스톤 1 완료 내역 (백엔드 스캐폴딩)

### 1. 데이터베이스 스키마 생성 ✅ (Supabase MCP 사용)

**마이그레이션**: `create_initial_schema`

**생성된 테이블 (6개, 모두 RLS 활성화)**:

| 테이블 | 설명 | RLS 정책 |
|--------|------|----------|
| `users` | 유저 프로필 (`auth.users` 연동) | 본인 읽기/수정 (`auth.uid() = id`) |
| `chapters` | 10개 고정 챕터 | 인증 사용자 읽기 (`auth.role() = 'authenticated'`) |
| `sessions` | 채팅 세션 | 본인 CRUD (`auth.uid() = user_id`) |
| `chat_logs` | 채팅 기록 | 본인 세션만 (session → user_id 조인) |
| `essays` | 생성된 에세이 (session과 1:1) | 본인 세션만 (session → user_id 조인) |
| `orders` | 주문/결제 | 본인 읽기 (`auth.uid() = user_id`) |

**인덱스 (5개)**: `sessions.user_id`, `sessions.chapter_id`, `chat_logs.session_id`, `essays.session_id`, `orders.user_id`

**트리거**: `on_auth_user_created` — 회원가입 시 `public.users` 자동 생성 (search_path 고정 완료)

### 2. 챕터 초기 데이터 시딩 ✅

10개 챕터 삽입 (에필로그 포함):

| ID | 제목 | 비고 |
|----|------|------|
| 1 | 부엌의 온도 | 감각/기억 |
| 2 | 거울 앞의 여자 | 스타일/여성성 |
| 3 | 엄마의 사생활 | 취미/개인시간 |
| 4 | 그녀의 노동 | 희생/직업 |
| 5 | 나에게 남긴 것들 | 유산/가르침 |
| 6 | 그날의 등짝 스매싱 | 갈등/화해 |
| 7 | 가장 행복한 한때 | 기쁨/환기 |
| 8 | 작아진 당신의 등 | 노화/현재 |
| 9 | 당신에게 쓰는 편지 | 엔딩/고백 |
| 10 | 엄마를 닮은 꽃 | **[Epilogue]** 채팅 없이 수정 세션만 |

### 3. TypeScript 타입 정의 ✅

- `types/database.types.ts` 생성 (Supabase MCP `generate_typescript_types`로 자동 생성)
- 헬퍼 타입: `Tables<"users">`, `TablesInsert<"sessions">`, `TablesUpdate<"essays">` 등 사용 가능

---

## 마일스톤 2 완료 내역 (사용자 인증 및 Guest 로직)

### 1. Kakao OAuth 설정 ✅

**Supabase Dashboard 설정** (사용자가 수동으로 완료):
- Authentication → Providers → Kakao 활성화
- REST API Key, Client Secret 입력
- Redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
- Kakao Developers 콘솔에서 Redirect URI 등록 완료

**카카오 개발자 콘솔 동의항목 설정**:
```
✓ 닉네임 — 필수 동의
✓ 카카오계정(이메일) — 필수 동의
```

**Scope 최적화**:
- 코드에서 `queryParams: { scope: 'account_email,profile_nickname' }` 명시
- `profile_image` scope 제거하여 불필요한 프로필 사진 수집 방지
- `users` 테이블에서 `kakao_profile` 컬럼 삭제 완료

### 2. 인증 컴포넌트 및 훅 ✅

**생성된 파일** (3개):
- `components/LoginButton.tsx` — 카카오 로그인 버튼 (노란색 #FEE500, 카카오 아이콘 포함)
- `components/LogoutButton.tsx` — 로그아웃 버튼 (세션 해제 + `/` 리다이렉트)
- `hooks/useUser.ts` — 클라이언트 인증 상태 훅 (`{ user, loading }` 반환)

**LoginButton 주요 기능**:
```typescript
// OAuth scope 명시적 제어
await supabase.auth.signInWithOAuth({
  provider: 'kakao',
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
    queryParams: {
      scope: 'account_email,profile_nickname',
    },
  },
})
```

### 3. OAuth Callback Route ✅

**파일**: `app/auth/callback/route.ts`

**플로우**:
1. 카카오에서 받은 `code`로 세션 교환 (`exchangeCodeForSession`)
2. `public.users` 테이블에서 `is_paid` 조회
3. 리다이렉트:
   - `is_paid = true` → `/dashboard`
   - `is_paid = false` → `/order`

### 4. Middleware 라우트 보호 ✅

**수정된 파일** (2개):
- `utils/supabase/middleware.ts` — `updateSession()`이 `{ response, user, role }` 반환
- `middleware.ts` — 라우트별 접근 제어

**라우트 보호 규칙**:

| 경로 | 접근 조건 | 실패 시 리다이렉트 |
|------|-----------|-------------------|
| `/`, `/trial`, `/auth/*` | 공개 (누구나) | - |
| `/dashboard`, `/essay/*`, `/order/*` | 인증 필요 | `/` |
| `/admin/*` | 인증 + `role=admin` | `/dashboard` |

**구현**:
```typescript
// 공개 경로
const publicPaths = ['/', '/trial', '/auth']

// 보호 경로 (인증 필요)
const protectedPaths = ['/dashboard', '/essay', '/order']

// 관리자 전용
const isAdmin = pathname.startsWith('/admin/')
```

### 5. 페이지 셸 생성 ✅

**생성된 파일** (3개):
- `app/trial/page.tsx` — Guest 체험 페이지 (Dify 연동은 M3에서 구현)
- `app/dashboard/page.tsx` — 대시보드 (Server Component, 챕터 목록 자리)
- `app/order/page.tsx` — 결제 페이지 (59,000원 표시, Toss 연동은 M4에서 구현)

**공통 특징**:
- Server Component로 구현
- `createClient()` + `getUser()`로 인증 확인
- 미인증 시 `/`로 리다이렉트

### 6. Guest Storage 유틸리티 ✅

**파일**: `utils/guestStorage.ts`

**제공 함수**:
```typescript
saveGuestData(data: GuestData): void
loadGuestData(): GuestData
clearGuestData(): void
hasGuestData(): boolean
```

**데이터 구조**:
```typescript
interface GuestData {
  chapter1: {
    messages: { role: 'user' | 'assistant'; content: string }[]
  }
}
```

### 7. 랜딩 페이지 업데이트 ✅

**수정된 파일**: `app/page.tsx`

**추가 내용**:
```tsx
<div className="pt-4 space-y-3">
  <p className="text-sm text-foreground/50">이미 가입하셨나요?</p>
  <LoginButton />
</div>
```

### 8. 데이터베이스 마이그레이션 ✅

**마이그레이션**: `remove_kakao_profile_column`
```sql
ALTER TABLE public.users DROP COLUMN IF EXISTS kakao_profile;
```

**최종 `users` 테이블 구조**:
- `id` (uuid, PK)
- `email` (text, nullable)
- `nickname` (text, nullable)
- `role` (text, default: 'user', check: user|admin)
- `is_paid` (boolean, default: false)
- `created_at` (timestamptz)

### 검증 완료 ✅

**테스트 결과**:
- ✅ `/trial` 접속 — 비로그인 상태에서 페이지 표시 확인
- ✅ 랜딩 페이지 "카카오 로그인" 클릭 — OAuth 흐름 진행
- ✅ 로그인 후 `/auth/callback` — `is_paid` 기반 리다이렉트 확인
- ✅ 비로그인 상태에서 `/dashboard` 접속 — `/`로 리다이렉트
- ✅ 로그인 상태에서 `/dashboard` 접속 — 정상 표시
- ✅ 로그아웃 — 세션 해제 + `/` 리다이렉트
- ✅ `npm run build` — 빌드 성공

---

## 마일스톤 3 완료 내역 (핵심 기능 MVP — Dify 연동)

### 아키텍처 결정
- **Dify 앱 분리**: 인터뷰 전용 Chatbot + 에세이 전용 Workflow (별도 앱)
- **환경변수**: `DIFY_CHAT_API_KEY`, `DIFY_ESSAY_API_KEY` 분리 (각각 발급 필요)
- **SSE 스트리밍**: Client → `/api/chat` → `utils/dify.ts` → Dify API, TransformStream으로 DB 저장 병행
- **턴 카운팅**: assistant 응답 완료 횟수 6회 = 채팅 완료
- **에세이 재생성**: 최대 3회, React state로 추적 (DB 미저장)
- **Markdown 렌더링**: `\n\n` 기준 `<p>` 분할 (react-markdown 미사용)

### 생성된 파일 (12개)

| 파일 | 역할 |
|------|------|
| `types/dify.ts` | Dify API 요청/응답 타입 정의 |
| `utils/dify.ts` | Dify API 클라이언트 (`sendChatMessage`, `generateEssay`) |
| `app/api/chat/route.ts` | Dify 채팅 프록시 (SSE 스트리밍 + DB 저장) |
| `app/api/essay/generate/route.ts` | Dify Workflow 에세이 생성 + essays 테이블 upsert |
| `hooks/useChat.ts` | 채팅 상태 관리 훅 (메시지, 턴, 스트리밍, 자동 트리거) |
| `components/chat/ChatBubble.tsx` | 채팅 말풍선 (assistant: 좌/RIDIBatang, user: 우/Pretendard) |
| `components/chat/ChatInput.tsx` | 텍스트 입력 + 전송 버튼 (Enter=전송, Shift+Enter=줄바꿈) |
| `components/chat/ChatWindow.tsx` | 채팅 컨테이너 (useChat + Bubble + Input + 집필시작 버튼) |
| `components/essay/EssayPending.tsx` | 에세이 생성 로딩 UI (펄스 + 스켈레톤) |
| `components/essay/EssayResult.tsx` | 에세이 결과 뷰어/편집기 (재생성 3회, 제목 편집, 저장) |
| `app/essay/[sessionId]/page.tsx` | 인증 사용자 채팅+에세이 페이지 (상태머신: chat→generating→essay) |
| `app/dashboard/DashboardChapterList.tsx` | 챕터 클릭 → 세션 생성/이동 Client Component |

### 수정된 파일 (4개)

| 파일 | 변경 |
|------|------|
| `utils/guestStorage.ts` | GuestData에 `conversationId`, `essay`, `userName` 추가 |
| `app/dashboard/page.tsx` | DB에서 chapters+sessions 조회, 상태 표시 |
| `app/trial/page.tsx` | Guest 전체 플로우: 이름 입력 → 채팅 → 에세이 → 로그인 CTA |
| `.env.local` | `DIFY_CHAT_API_KEY`, `DIFY_ESSAY_API_KEY` 추가 (기존 `DIFY_API_KEY` 대체) |

### Dify 설정 가이드

**1. Chatbot 앱 (인터뷰용)**
- Dify에서 Chatbot 앱 생성
- `Memoir-chatbot-prompt-v1.3.md` 프롬프트 적용
- 입력 변수: `user_name` (String), `chapter_selection` (String)
- API Access → API Key 발급 → `.env.local`의 `DIFY_CHAT_API_KEY`에 입력

**2. Workflow 앱 (에세이용)**
- Dify에서 Workflow 앱 생성
- `Memoir-essay-prompt-v1.0.md` 프롬프트 적용
- 입력 변수: `chat_history` (String) — 아래 형식으로 전달됨:
  ```
  사용자: (사용자 답변)

  AI: (AI 질문/응답)

  사용자: (사용자 답변)

  ...
  ```
- API Access → API Key 발급 → `.env.local`의 `DIFY_ESSAY_API_KEY`에 입력

### 검증 완료 ✅
- ✅ `npm run build` — 빌드 성공
- ✅ 라우트 생성 확인: `/api/chat`, `/api/essay/generate`, `/essay/[sessionId]`, `/trial`, `/dashboard`

### 버그 수정 및 개선사항 (2026-02-03)

**1. Dify Workflow `chat_history` 길이 제한 문제 해결**
- **문제**: 에세이 생성 시 `chat_history in input form must be less than 2000 characters` 에러 발생
- **원인**: Dify Workflow input의 `chat_history` 최대 길이가 2000자로 설정되어 있어, 인터뷰가 길어지면 에러 발생
- **해결**: Dify Workflow 설정에서 `chat_history` input의 최대 길이를 **10,000자**로 증가
- **영향**: 일반적인 인터뷰(질문 10-15개)를 커버 가능

**2. Dify Workflow 응답 구조 파싱 수정**
- **문제**: 에세이 생성 후 `title`과 `contentMd`를 파싱할 때 에러 발생
- **원인**: Dify Workflow 응답이 `data.outputs.structured_output.{title, contentMd}` 구조로 변경됨
- **해결**: 타입 정의 및 파싱 로직 수정
  - `types/dify.ts:34-41` - `DifyWorkflowResponse` 타입에 `structured_output` 중첩 추가
  - `utils/dify.ts:61-65` - `json.data.outputs.structured_output.title/contentMd`로 접근하도록 수정
- **영향**: 에세이 생성 결과가 정상적으로 파싱되어 화면에 표시됨

**수정된 파일**:
- `types/dify.ts` - `DifyWorkflowResponse` 인터페이스 수정
- `utils/dify.ts` - `generateEssay()` 응답 파싱 로직 수정

**3. 챕터1 제목 변경**
- **변경**: '부엌의 온도' → '엄마의 부엌'
- **마이그레이션**: `update_chapter1_title`
- **SQL**: `UPDATE public.chapters SET title = '엄마의 부엌' WHERE id = 1;`

### UI/UX 개선사항 (2026-02-04)

**1. 채팅 로딩 인디케이터 개선**
- **기능**: AI 응답 대기 중 캐럿 깜빡임 + "생각 중입니다." 텍스트 표시
- **캐럿 속도**: 워드/편집기 스타일 (1.06초 주기, step-end)
- **수정 파일**:
  - `components/chat/ChatBubble.tsx` - 캐럿 + 텍스트 표시 (content 없을 때)
  - `app/globals.css` - `caret-blink` 애니메이션 (편집기 스타일)

**2. 집필시작하기 버튼 타이밍**
- **조건**: AI가 6번째 응답을 완료하면(`isChatComplete`) 입력창이 버튼으로 변경
- **수정 파일**: `components/chat/ChatWindow.tsx`

**3. 텍스트 입력창 수동 리사이즈 기능**
- **기능**: 마우스로 드래그하여 입력창 세로 크기 조절 가능
- **수정 파일**: `components/chat/ChatInput.tsx`
  - `resize-none` → `resize-y` 변경
  - `minHeight: 44px`, `maxHeight: 200px` 설정

---

## 다음 단계 (마일스톤 4)

마일스톤 3 완료 후 진행할 작업:

1. **Toss Payments 결제 연동**
2. **PDF 생성** (`@react-pdf/renderer`)
3. **배포** (Vercel)

---

## 중요 파일 목록

### 마일스톤 0에서 생성/수정한 파일
- `.env.local` - 환경변수
- `utils/supabase/client.ts` - 브라우저 Supabase 클라이언트
- `utils/supabase/server.ts` - 서버 Supabase 클라이언트
- `utils/supabase/middleware.ts` - Middleware용 Supabase 클라이언트
- `middleware.ts` - Next.js Middleware (세션 갱신)
- `app/layout.tsx` - 폰트 및 메타데이터 설정
- `app/globals.css` - 디자인 시스템 적용
- `app/page.tsx` - 랜딩 페이지 구현

### 마일스톤 1에서 생성한 파일
- `types/database.types.ts` - Supabase DB 타입 정의 (자동 생성)

### 마일스톤 2에서 생성/수정한 파일
**새로 생성** (8개):
- `app/auth/callback/route.ts` - OAuth 콜백 핸들러
- `components/LoginButton.tsx` - 카카오 로그인 버튼
- `components/LogoutButton.tsx` - 로그아웃 버튼
- `hooks/useUser.ts` - 클라이언트 인증 상태 훅
- `utils/guestStorage.ts` - Guest localStorage 유틸리티
- `app/trial/page.tsx` - Guest 체험 페이지 셸
- `app/dashboard/page.tsx` - 대시보드 페이지 셸
- `app/order/page.tsx` - 결제 페이지 셸

**수정** (3개):
- `utils/supabase/middleware.ts` - `{ response, user, role }` 반환하도록 확장
- `middleware.ts` - 라우트 보호 로직 추가
- `app/page.tsx` - 로그인 링크 추가

### 마일스톤 3에서 생성/수정한 파일
**새로 생성** (12개): 위 테이블 참조

**수정** (4개): 위 테이블 참조
