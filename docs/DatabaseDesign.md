# Database Design

> **Note:** 이 문서는 TRD.md Section 4와 동기화됩니다. 스키마 변경 시 양쪽을 함께 업데이트하세요.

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

    USERS ||--o{ SESSIONS : "1:N"
    CHAPTERS ||--o{ SESSIONS : "1:N"
    SESSIONS ||--o{ CHAT_LOGS : "1:N"
    SESSIONS ||--|| ESSAYS : "1:1"
    USERS ||--o{ ORDERS : "1:N"
```

## Supabase Auth 연동
* `USERS.id`는 Supabase `auth.users.id`와 동일한 UUID를 사용합니다.
* 회원가입 시 Postgres Trigger(`on_auth_user_created`)가 자동으로 `public.users` 레코드를 생성합니다.
* RLS 정책은 TRD.md Section 4.3을 참조하세요.