# User Flow

## 1. 메인 플로우 (Guest → Member → Order)

```mermaid
graph TD
    A[랜딩 페이지] -->|체험하기| B[Guest 모드 진입]
    B --> C[Ch.1 인터뷰 체험 - localStorage]
    C --> D[에세이 미리보기]

    D --> E{구매 결정}
    E -- No --> A
    E -- Yes --> F[카카오 로그인/가입]

    F --> G[Supabase OAuth → 카카오 동의]
    G --> H[/auth/callback 콜백 처리]
    H --> I[결제 페이지 - 토스 59,000원]

    I -- 성공 --> J[Webhook: is_paid=true, 주문 생성]
    J --> K[localStorage 초기화]
    K --> L[회원 대시보드 진입]

    L --> M[Ch.1~9 인터뷰 & 에세이 생성]
    M --> N[최종 편집 및 표지 선택]
    N --> O[배송 신청 및 조회]

    I -- 실패 --> P[결제 실패 안내 → 재시도]
```

## 2. 인증 플로우 (로그인 / 로그아웃)

```mermaid
graph TD
    LA[로그인 버튼 클릭] --> LB[signInWithOAuth - kakao]
    LB --> LC[카카오 동의 화면]
    LC --> LD[/auth/callback]
    LD --> LE{신규 유저?}
    LE -- Yes --> LF[Trigger: public.users 레코드 생성]
    LF --> LG[대시보드 또는 결제 페이지로 리다이렉트]
    LE -- No --> LG

    LOA[로그아웃 버튼 클릭] --> LOB[supabase.auth.signOut]
    LOB --> LOC[세션 쿠키 삭제]
    LOC --> LOD[랜딩 페이지로 리다이렉트]
```

## 3. Middleware 라우트 보호

```mermaid
graph TD
    R[모든 요청] --> S[middleware.ts: 세션 갱신]
    S --> T{보호된 경로?}
    T -- No --> U[통과]
    T -- Yes --> V{인증됨?}
    V -- No --> W[/ 로 리다이렉트]
    V -- Yes --> X{/admin 경로?}
    X -- No --> Y[통과]
    X -- Yes --> Z{role = admin?}
    Z -- Yes --> AA[통과]
    Z -- No --> AB[/dashboard 로 리다이렉트]
```