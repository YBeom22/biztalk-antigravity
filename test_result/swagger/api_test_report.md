# Swagger / FastAPI API 테스트 결과 보고서

- **테스트 일시**: 2026-12-23
- **대상 서버**: `http://127.0.0.1:8000` (`uvicorn main:app --reload --port 8000`)
- **Swagger UI**: `http://localhost:8000/docs` (OAS 3.1)
- **연동 모델**: Upstage `solar-pro4` (`langchain-upstage==0.7.7`)

---

## 1. 테스트 요약

| 테스트 항목 | 메서드 / 경로 | 기대 상태 코드 | 실제 상태 코드 | 결과 |
|---|---|---|---|---|
| Health Check | `GET /health` | `200` | `200` | PASS |
| 말투 변환 (`boss`) | `POST /api/convert` | `200` | `200` | PASS |
| 말투 변환 (`colleague`) | `POST /api/convert` | `200` | `200` | PASS |
| 말투 변환 (`client`) | `POST /api/convert` | `200` | `200` | PASS |
| 말투 변환 (`team`) | `POST /api/convert` | `200` | `200` | PASS |
| 빈 텍스트 유효성 검증 | `POST /api/convert` | `422` | `422` | PASS |

---

## 2. 상세 테스트 결과

### 2-1. `GET /health`

- **요청**: `GET http://127.0.0.1:8000/health`
- **상태 코드**: `200 OK`
- **응답 본문**:
```json
{
  "status": "ok"
}
```

---

### 2-2. `POST /api/convert` — 수신 대상 4종 정상 변환 테스트

공통 원문(`text`): `"내일까지 보고서 제출 어려울 것 같음"`

#### ① `boss` (상사 / 임원)
- **상태 코드**: `200 OK`
- **응답 본문**:
```json
{
  "converted_text": "내일 보고서 제출이 다소 어려울 것으로 예상됩니다. 최대한 신속히 준비하여 제출 일정을 별도로 안내드리겠습니다.",
  "target_audience": "boss",
  "original_text": "내일까지 보고서 제출 어려울 것 같음"
}
```

#### ② `colleague` (타팀 동료)
- **상태 코드**: `200 OK`
- **응답 본문**:
```json
{
  "converted_text": "안녕하세요. 현재 진행 중인 보고서 관련하여 말씀드립니다. \n\n검토 및 마무리 작업 일정이 예상보다 다소 길어지고 있어, 아쉽게도 내일까지 제출이 어려울 것 같습니다. 최대한 빠르게 완성하여 늦지 않게 공유드릴 수 있도록 하겠습니다.\n\n업무 진행에 참고해 주시면 감사하겠습니다. 필요 시 중간에 진행 상황 먼저 공유드리겠습니다.",
  "target_audience": "colleague",
  "original_text": "내일까지 보고서 제출 어려울 것 같음"
}
```

#### ③ `client` (고객 / 외부)
- **상태 코드**: `200 OK`
- **응답 본문**:
```json
{
  "converted_text": "안녕하십니까. 요청해주신 보고서 준비 상황에 대해 안내 말씀드립니다.\n\n현재 내부 검토 및 자료 보완 작업을 진행 중이며, 보다 완성도 높은 결과물을 전달드리고자 하다 보니 내일 중으로 제출드리기가 다소 어려울 것 같습니다. 진행에 차질을 드려 죄송하며, 현재 예상 마무리 시점은 [일정/시간대] 정도로 계획하고 있습니다. 일정 조정이 필요하시거나 별도로 확인이 필요하신 부분이 있다면 언제든지 편하게 말씀해 주세요. 최대한 신속하고 정확하게 대응해 드리겠습니다.\n\n감사합니다.",
  "target_audience": "client",
  "original_text": "내일까지 보고서 제출 어려울 것 같음"
}
```

#### ④ `team` (팀 내 동료)
- **상태 코드**: `200 OK`
- **응답 본문**:
```json
{
  "converted_text": "내일까지 보고서 제출이 어려울 것 같습니다. 일정 조정이 필요할 것 같아 미리 공유드립니다.",
  "target_audience": "team",
  "original_text": "내일까지 보고서 제출 어려울 것 같음"
}
```

---

### 2-3. `POST /api/convert` — 유효성 검증 오류 테스트

- **요청 본문**:
```json
{
  "text": "",
  "target_audience": "boss"
}
```
- **상태 코드**: `422 Unprocessable Entity`
- **응답 본문**:
```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": ["body", "text"],
      "msg": "String should have at least 1 character",
      "input": "",
      "ctx": {
        "min_length": 1
      }
    }
  ]
}
```

---

## 3. Swagger UI (Playwright MCP) 검증 참고

- `http://localhost:8000/docs` 접속 시 `업무 말투 변환기 API` (`0.1.0`, `OAS 3.1`) 및 엔드포인트(`GET /health`, `POST /api/convert`, `GET /`) 정상 표시 확인
- Swagger UI 내 `Try it out` → `Execute`로 `GET /health` (`200`) 및 `POST /api/convert` (`200`, `access-control-allow-origin: *` 헤더 포함) 정상 동작 확인
