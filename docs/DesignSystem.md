# Memoir: UI/UX Design System & Admin Spec

## 1. Design System
### 1.1. Look & Feel
* **Concept:** **Warm & Minimal Editorial** (Kinfolk, Cereal Magazine 스타일)
* **Keywords:** 여백, 질감, 타이포그래피, 고요함.

### 1.2. Color Palette
* **Background:** `#FAF9F6` (Warm Ivory) - 종이 질감 배경.
* **Text:** `#222222` (Ink Black) - 본문용.
* **Accent:** `#C5A065` (Muted Gold) - 버튼 및 강조.
* **Error:** `#E53E3E`

### 1.3. Typography
* **Body/Title:** **리디바탕 (Ridi Batang)** - 필수 적용 (Webfont).
* **UI/Functional:** **Pretendard** - 버튼, 내비게이션, 알림 등.
* **Scale:** H1(24px), H2(20px), Body(16px), Caption(14px)

### 1.4. UI Components
* **Button:**
    * `Default`: Accent 배경, White 텍스트, Rounded-md.
    * `Hover`: Opacity 90%.
    * `Disabled`: Gray-300 배경.
* **Chat Bubble:**
    * `Assistant`: 투명 배경, 좌측 정렬, 리디바탕체 (책 속의 대화 느낌).
    * `User`: 연한 회색 배경(#F3F4F6), 우측 정렬, Pretendard체.
* **Input:**
    * `Focus`: Accent 컬러 테두리 강조.

### 1.5. Tone & Manner
* **Contents (Chat/Essay):** "작가 문"의 문학적이고 공감적인 어조.
* **System (UI/Alert):** 정중하고 명확한 "비서" 어조 (드라이함).


## 2. Admin Page Specs (`/admin`)
* **Access:** 대표 계정(특정 ID)만 접근 가능 (Middleware 처리).
* **Feature 1: Dashboard**
    * 일별 가입자, 결제 매출, Ch.1 완주율 그래프.
* **Feature 2: Order Management**
    * 테이블 컬럼: [주문일 | 유저명 | 표지타입 | 상태 | 송장번호]
    * **[PDF 다운로드] 버튼:** 해당 유저의 완성된 책(표지+내지)을 고해상도 PDF로 병합하여 다운로드.
    * **[송장 입력] 모달:** 택배사/번호 입력 -> 저장 시 유저에게 '배송 시작' 알림톡 자동 전송(Solapi 등 연동).
* **Feature 3: Content Support**
    * 특정 세션 에러 시 '강제 리셋' 기능.