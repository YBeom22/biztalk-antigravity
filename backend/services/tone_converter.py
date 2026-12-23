from pathlib import Path

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# 프로젝트 루트의 .env 파일 로드 (backend/ 디렉토리에서 실행 시에도 경로 보장)
_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=_ENV_PATH)


def convert_tone(text: str, target_audience: str) -> str:
    """수신 대상에 맞는 시스템 프롬프트를 적용해 Upstage Solar-Pro4로 말투를 변환한다."""
    system_prompt = PROMPTS.get(target_audience)
    if system_prompt is None:
        raise ValueError(f"지원하지 않는 수신 대상입니다: {target_audience}")

    chat = ChatUpstage(model="solar-pro4")
    response = chat.invoke(
        [
            SystemMessage(content=system_prompt),
            HumanMessage(content=text),
        ]
    )
    return str(response.content).strip()
