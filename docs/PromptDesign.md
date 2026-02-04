//p# Prompt Design (for AI Developer)

**목표:** AI 코딩 파트너(Cursor, Replit 등)와 협업하여 단계별로 개발을 완료하기 위한 실행 스크립트입니다.

## 마일스톤 0: 프로젝트 설정
* **컨텍스트:** Next.js 15, Supabase, Tailwind CSS 기반의 초기 환경 구축.
* **기술 명세:**
    * `create-next-app` 실행 (App Router, TS, Tailwind).
    * `Ridi Batang` 및 `Pretendard` 폰트 설정 (`layout.tsx`).
    * Supabase 클라이언트 설정 (`utils/supabase/client.ts`).
* **인수 조건:** 로컬 서버 실행 시, 지정된 폰트와 배경색(#FAF9F6)이 적용된 랜딩 페이지가 보여야 함.

## 마일스톤 1: 백엔드 스캐폴딩
* **사용자 스토리:** 개발자로서 데이터를 저장할 DB 스키마를 구축하고 싶다.
* **기술 명세:**
    * `4_Database_Design.md`의 ERD를 바탕으로 Supabase SQL Editor에서 테이블 생성.
    * `chapters` 테이블에 초기 데이터(9개 챕터 정보) 시딩(Seeding).
    * Typescript용 Database Definition 파일 생성 및 적용.
* **인수 조건:** Supabase 대시보드에서 테이블이 생성되고, 더미 데이터 조회가 가능해야 함.

## 마일스톤 2: 사용자 인증 및 Guest 로직
* **사용자 스토리:** 사용자는 로그인 없이 체험하다가, 결제 시점에 가입하고 싶다.
* **기술 명세:**
    * `GuestContext` 구현: LocalStorage를 이용해 대화 내용 임시 저장.
    * Supabase Auth(Kakao) 연동.
    * 로그인 후 `Reset` 로직 구현: 결제 완료(`is_paid=true`) 시 Guest 데이터 무시하고 새 세션 시작.
* **인수 조건:** 비로그인 상태에서 채팅 가능 -> 카카오 로그인 성공 -> `users` 테이블에 정보 저장 확인.

## 마일스톤 3: 핵심 기능 MVP (Dify 연동)
* **컨텍스트:** 챗봇과 에세이 생성기 연결.
* **기술 명세:**
    * Dify API용 Proxy Route 생성 (`app/api/chat/route.ts`).
    * 채팅 UI 구현 (Streaming Response 처리).
    * 세션 종료 시 Dify Workflow(에세이 생성) 트리거 및 결과 DB 저장.
* **인수 조건:** 채팅창에서 AI와 대화가 가능하고, 대화 종료 후 '에세이 보기' 페이지에서 텍스트가 렌더링되어야 함.

## 마일스톤 4: 배포 및 결제
* **기술 명세:**
    * Toss Payments 위젯 연동 및 Webhook 처리.
    * `@react-pdf/renderer`로 PDF 생성 API 구현.
    * Vercel 배포.
* **자가 수정 지침:** 결제 승인 후 DB의 `is_paid` 상태가 즉시 업데이트되지 않는다면 Webhook 로직을 점검하라.