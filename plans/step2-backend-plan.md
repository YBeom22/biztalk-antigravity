# STEP 2. 백엔드 구현 계획 (Plan)

> **기준 문서**: `PRD_업무말투변환기.md` (섹션 2, 4, 5, 6, 7, 8) 및 `AGENTS.md`  
> **목표**: FastAPI + LangChain + Upstage Solar-Pro4 기반의 업무 말투 변환 백엔드 API 구축 및 로컬 검증

---

## 1. 사전 조사 결과 (원칙 2: 조사 먼저, 구현 나중)

`context7` MCP를 통해 최신 라이브러리 및 Upstage 공식 문서를 확인한 결과는 다음과 같습니다.

1. **Upstage 모델명 확인**:
   - Upstage 공식 API 문서(`console.upstage.ai`) 기준 모델 ID는 소문자 **`"solar-pro4"`** 입니다.
   - 기존 `PRD_업무말투변환기.md` 및 `AGENTS.md`에는 `"solar-Pro4"`로 표기되어 있으므로, 구현 시 실제 API 규격인 `"solar-pro4"`를 적용하고 문서 동기화 시 반영할 예정입니다.
2. **`langchain-upstage` (`0.7.7`)**:
   - `from langchain_upstage import ChatUpstage` 사용
   - `SystemMessage`, `HumanMessage` (`langchain_core.messages`)를 리스트로 구성해 `chat.invoke([system_message, human_message])` 호출 후 `response.content` 추출
   - `UPSTAGE_API_KEY` 환경 변수를 자동으로 참조 (`python-dotenv`의 `load_dotenv()`로 `.env` 로드)
3. **FastAPI (`0.168.4`)**:
   - `CORSMiddleware` 설정 (로컬 개발 및 프론트엔드 연동을 위해 `allow_origins=["*"]`, `allow_methods=["*"]`, `allow_headers=["*"]`)
   - `APIRouter`를 통한 `/api/convert` 라우터 분리
   - 정적 페이지(`frontend/index.html`) 라우팅: `STEP 3`에서 프론트엔드 파일이 생성되기 전에도 서버가 오류 없이 기동되도록 파일 존재 여부를 확인해 안전하게 마운트/서빙

---

## 2. 구현 범위 및 파일별 계획

`PRD_업무말투변환기.md`의 구현 순서(1~6)에 따라 아래 파일을 생성합니다. (제외 기능: 로그인/인증, DB 저장, 복잡한 재시도 로직 등은 구현하지 않음)

| 순서 | 파일 경로 | 구현 내용 |
|---|---|---|
| 1 | `backend/models/schemas.py` | `ConvertRequest` (`text`: 1자 이상 공백 제외 검증, `target_audience`: `Literal["boss", "colleague", "client", "team"]`), `ConvertResponse` (`converted_text`, `target_audience`, `original_text`) 정의 |
| 2 | `backend/prompts/templates.py` | 수신 대상 4종(`boss`, `colleague`, `client`, `team`)별 시스템 프롬프트 템플릿 딕셔너리(`PROMPTS`) 작성 |
| 3 | `backend/services/tone_converter.py` | `.env` 로드, `ChatUpstage(model="solar-pro4")` 초기화 및 수신 대상별 프롬프트로 말투를 변환하는 `convert_tone(text, target_audience)` 함수 구현 |
| 4 | `backend/routers/convert.py` | `POST /api/convert` 엔드포인트 구현. 유효성 검증 실패(`422`) 및 LLM 호출 오류(`500`: `{"detail": "LLM API 호출 중 오류가 발생했습니다."}`) 처리 |
| 5 | `backend/main.py` | FastAPI 앱 생성, `CORSMiddleware` 등록, `GET /health` (`{"status": "ok"}`), `/api` 라우터 연결, `frontend/index.html` 정적 페이지 라우팅 설정 |
| 6 | 문서 동기화 | 구현 및 검증 완료 후 `PRD_업무말투변환기.md`의 백엔드 완료 체크리스트 및 `STEP 2` 체크박스 `[x]` 갱신 |

---

## 3. 검증 계획 (목표 기반 검증)

구현 완료 후 `.venv` 가상환경을 사용하여 아래 항목을 순서대로 검증합니다.

1. **로컬 서버 실행**:
   - `backend/` 디렉토리에서 `..\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000` 실행
2. **Health Check 확인**:
   - `GET http://localhost:8000/health` → `200 OK`, `{"status": "ok"}` 확인
3. **Swagger UI 확인**:
   - `http://localhost:8000/docs` 접속/응답(`200 OK`) 확인
4. **변환 API 테스트**:
   - `POST http://localhost:8000/api/convert` 정상 요청(예: `target_audience: "boss"`) → `200 OK` 및 변환 결과 확인
   - 잘못된 요청(빈 `text` 또는 미지원 `target_audience`) → `422 Unprocessable Entity` 확인

---

## 4. 확인 요청 사항

위 계획대로 **STEP 2. 백엔드 구현**을 진행해도 될까요?  
승인해 주시면 `schemas.py`부터 순서대로 구현 및 검증을 진행하겠습니다.
