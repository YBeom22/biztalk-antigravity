# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 **업무 말투 변환기(`biztalk_antigravity`)** 프로젝트를 개발할 때 Antigravity 에이전트가 반드시 준수해야 할 프로젝트 개요, 구조, 개발 원칙 및 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **서비스명**: 업무 말투 변환기
- **목적**: 사용자가 전달하고자 하는 내용을 편하게 입력하면, 수신 대상에 맞는 적절한 비즈니스 어조로 자동 변환해 주는 웹 서비스 (One Day 실습 프로젝트).
- **현재 상태**: 기획 문서(`PRD_업무말투변환기.md`, `개요서_업무말투변환기.md`) 및 에이전트 설정(`.agents/`)이 구성된 초기 단계입니다.
- **수신 대상 4종 (`target_audience`)**:
  - `boss` (상사 / 임원): 격식 있는 경어체, 공손하고 간결한 어조
  - `colleague` (타팀 동료): 정중하되 협조적인 업무 어조
  - `client` (고객 / 외부): 친절하고 신뢰감을 주는 서비스 어조
  - `team` (팀 내 동료): 간결하고 실무적인 어조

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|---|---|---|
| **Frontend** | HTML5 / CSS3 / JavaScript (ES6+) | 프레임워크 없음 (Vanilla JS) |
| **Backend** | Python 3.11+ / FastAPI / Uvicorn / Pydantic | Swagger UI(`/docs`) 제공 |
| **AI / LLM** | `langchain`, `langchain-upstage` | Upstage Solar-Pro4 (`model="solar-pro4"`) |
| **환경 변수** | `python-dotenv` | `.env` 파일의 `UPSTAGE_API_KEY` 사용 |
| **배포** | GitHub / Vercel | 프론트엔드 및 백엔드 배포 |

---

## 3. 프로젝트 구조 (현재 및 목표)

### 현재 파일
```text
biztalk_antigravity/
├── .agents/
│   ├── mcp_config.json                 # MCP 설정 (github, context7, playwright)
│   └── skills/
│       ├── frontend-design/SKILL.md    # UI/디자인 가이드 스킬
│       └── karpathy-guidelines/SKILL.md# LLM 코딩 원칙 스킬
├── .env                                # API 키 등 민감 정보 (조회/수정/커밋 금지)
├── .gitignore                          # Git 제외 목록
├── PRD_업무말투변환기.md               # 상세 요구사항 및 구현 명세
└── 개요서_업무말투변환기.md            # 서비스 개요 문서
```

### 목표 구현 구조 (`PRD_업무말투변환기.md` 기준)
```text
biztalk_antigravity/
├── .venv/                              # Python 가상환경
├── backend/
│   ├── main.py                         # FastAPI 앱, CORS, 정적 파일(index.html) 라우팅
│   ├── routers/convert.py              # POST /api/convert 라우터
│   ├── services/tone_converter.py      # LangChain + Solar-Pro4 연동 로직
│   ├── prompts/templates.py            # 수신 대상별 프롬프트 템플릿
│   ├── models/schemas.py               # Pydantic 요청/응답 스키마
│   └── requirements.txt                # 백엔드 의존성 목록
└── frontend/
    ├── index.html                      # 메인 UI
    ├── css/style.css                   # 스타일시트
    └── js/app.js                       # API 호출 및 UI 인터랙션
```

---

## 4. API 명세 요약

- **`GET /health`**: 서버 상태 확인 → `{ "status": "ok" }`
- **`POST /api/convert`**:
  - **요청**: `{ "text": string (1자 이상), "target_audience": "boss" | "colleague" | "client" | "team" }`
  - **성공 (200)**: `{ "converted_text": string, "target_audience": string, "original_text": string }`
  - **오류**: `422` (유효성 검증 실패), `500` (LLM API 호출 오류)
- **문서화**: `GET /docs` (FastAPI 기본 Swagger UI)

---

## 5. Antigravity 필수 준수 규칙

### 5-1. 바이브 코딩 3원칙 (`PRD_업무말투변환기.md` 기반)
1. **완료 기준 준수 (Scope Lock)**:
   - PRD의 체크리스트와 필수 기능(F-01~F-06: 텍스트 입력, 수신 대상 선택, 말투 변환, 결과 출력, 로딩 표시, 결과 복사) 구현에 집중합니다.
   - **제외 기능 금지**: 로그인/회원, 변환 이력 DB 저장, 과도한 디자인 고도화, 복잡한 재시도 로직 등 요청되지 않은 기능을 임의로 추가하지 않습니다.
2. **조사 먼저, 구현 나중**:
   - Upstage Solar-Pro4, `langchain-upstage`, FastAPI 등 외부 패키지/API 연동 코드를 작성하기 전에 최신 버전과 사용법을 먼저 확인합니다. (`.agents/mcp_config.json`의 `context7` MCP 적극 활용)
3. **버그는 분석 먼저, 수정 나중**:
   - 에러 발생 시 임의로 코드를 덮어쓰지 않고, 원인을 먼저 분석·설명을 제시한 뒤 수정을 진행합니다.

### 5-2. 코딩 및 변경 원칙 (`.agents/skills/karpathy-guidelines` 기반)
- **추측 금지**: 불확실한 요구사항이나 API 스펙이 있으면 임의로 가정하지 말고 사용자에게 확인합니다.
- **단순성 우선**: 단일 용도의 과도한 추상화, 요청되지 않은 설정 옵션, 불필요한 방어 코드를 작성하지 않습니다.
- **외과적 변경**: 요청된 작업과 직접 관련된 파일·라인만 수정하며, 기존 문서나 관련 없는 코드를 임의로 리팩토링하지 않습니다.
- **목표 기반 검증**: 코드 작성 후 반드시 로컬 서버 실행(`uvicorn main:app --reload --port 8000`), `/health` 및 `/api/convert` 호출, 프론트엔드 동작 확인 등 검증 가능한 기준으로 결과를 확인합니다.

### 5-3. 프론트엔드 원칙 (`.agents/skills/frontend-design` 기반)
- 프레임워크 없이 순수 HTML/CSS/JS로 구현하며, PRD의 핵심 UI(수신 대상 선택 버튼 토글, 입력창, 변환 버튼 및 로딩 상태, 결과 출력, 복사 버튼)를 깔끔하게 구현합니다.
- 반응형 레이아웃, 명확한 키보드 포커스, 읽기 쉬운 타이포그래피 등 기본 웹 품질을 유지하되 과도한 장식을 피합니다.

### 5-4. 보안 및 환경 관리
- **`.env` 절대 보호**: `.env` 파일의 내용을 읽거나, 터미널/응답에 출력하거나, Git에 커밋하지 않습니다.
- **`.gitignore` 유지**: `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 등이 Git 추적에서 제외되도록 유지합니다.
- **가상환경 사용**: Python 패키지는 반드시 `.venv` 가상환경을 사용하여 설치·실행하며, 의존성은 `backend/requirements.txt`에 명시합니다.

### 5-5. MCP 도구 활용
- `.agents/mcp_config.json`에 구성된 MCP 서버를 목적에 맞게 활용합니다.
  - `context7`: `langchain`, `langchain-upstage`, `fastapi` 등 최신 라이브러리 문서 및 버전 확인
  - `playwright`: 프론트엔드 UI 및 변환 흐름 브라우저 검증
  - `github`: 원격 저장소 연동 작업 (단, 사용자 확인 없는 자동 커밋/푸시 금지)

### 5-6. 소통 규칙
- 모든 응답과 문서는 **한국어**로 간결하고 명확하게 작성합니다.
- 다중 파일 변경이나 패키지 설치, 파괴적 작업 전에는 반드시 계획을 공유하고 사용자 승인을 받습니다.

---

## 6. `PRD_업무말투변환기.md` 및 `AGENTS.md` 문서 항상 최신화하기

- **변경사항 발생 시 문서 동기화 의무**: 기능·요구사항 변경, 화면명세 변경, 소스 코드(Source Code) 변경, 라이브러리 버전 변경 등 모든 변경사항이 발생하면 관련된 Markdown 문서(`PRD_업무말투변환기.md`, `AGENTS.md`, `개요서_업무말투변환기.md` 등)도 반드시 함께 업데이트합니다.
- **완료 체크리스트 갱신**: 구현이 완료된 사항은 `PRD_업무말투변환기.md`의 **`2. 완료 체크리스트`** 항목에 모두 체크표시(`[x]`)를 하여 완료되었음을 반드시 표시합니다.
- **단계별 구현 순서 갱신**: `PRD_업무말투변환기.md`의 **`8. 단계별 구현 순서`** 에서도 단계별(`STEP 1`~`STEP 4`) 구현이 완료될 때마다 체크표시(`[x]`)를 하여 완료되었음을 반드시 표시합니다.
- **최소 변경 원칙**: 문서를 업데이트할 때는 실제 변경된 사항과 관련된 항목만 정확하게 수정합니다.


### 7. Plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 문서를 @plans/ 폴더 아래에 작성하세요
* plan을 작성하고 확인을 받으세요.