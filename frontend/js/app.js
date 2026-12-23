// 동일 출처(8000 포트/배포)에서는 상대 경로를 사용하고, 파일/다른 포트에서 열 때는 로컬 백엔드를 바라봅니다.
const API_BASE =
    window.location.protocol.startsWith("http") &&
    (window.location.port === "8000" ||
        (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"))
        ? ""
        : "http://localhost:8000";

const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const charCountEl = document.getElementById("charCount");
const statusMessageEl = document.getElementById("statusMessage");
const convertBtn = document.getElementById("convertBtn");
const convertBtnLabel = convertBtn.querySelector(".btn-label");
const copyBtn = document.getElementById("copyBtn");
const targetButtons = document.querySelectorAll(".target-btn");

function setStatus(message, type = "") {
    statusMessageEl.textContent = message;
    statusMessageEl.classList.remove("is-error", "is-success");
    if (type) {
        statusMessageEl.classList.add(type);
    }
}

function setLoading(isLoading) {
    convertBtn.disabled = isLoading;
    convertBtn.classList.toggle("is-loading", isLoading);
    convertBtnLabel.textContent = isLoading ? "변환 중..." : "변환하기";
}

function updateCharCount() {
    charCountEl.textContent = `${inputTextEl.value.length}자`;
}

targetButtons.forEach((button) => {
    button.addEventListener("click", () => {
        targetButtons.forEach((btn) => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
    });
});

inputTextEl.addEventListener("input", updateCharCount);

async function convertTone() {
    const text = inputTextEl.value.trim();
    const target = document.querySelector(".target-btn.active")?.dataset.target;

    if (!text) {
        setStatus("변환할 내용을 입력해주세요.", "is-error");
        inputTextEl.focus();
        return;
    }

    if (!target) {
        setStatus("수신 대상을 선택해주세요.", "is-error");
        return;
    }

    setLoading(true);
    setStatus("말투를 변환하고 있습니다...");
    copyBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/api/convert`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, target_audience: target }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || "변환 요청을 처리하지 못했습니다.");
        }

        outputTextEl.value = data.converted_text;
        copyBtn.disabled = !data.converted_text;
        setStatus("변환이 완료되었습니다.", "is-success");
    } catch (error) {
        setStatus(error.message || "변환 중 오류가 발생했습니다.", "is-error");
    } finally {
        setLoading(false);
    }
}

async function copyResult() {
    const text = outputTextEl.value;
    if (!text) {
        return;
    }

    try {
        await navigator.clipboard.writeText(text);
        setStatus("클립보드에 복사되었습니다.", "is-success");
        copyBtn.textContent = "복사됨";
        setTimeout(() => {
            copyBtn.textContent = "복사하기";
        }, 1500);
    } catch {
        setStatus("클립보드 복사에 실패했습니다. 직접 선택해 복사해주세요.", "is-error");
    }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
updateCharCount();
