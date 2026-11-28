
// CHARGE FIT CHAT - 수정 버전
const CHAT_KEY = "cf_chat_messages";

// 메시지 불러오기
function getChatMessages() {
  const data = getData(CHAT_KEY, []);
  return Array.isArray(data) ? data : [];
}

// 채팅 화면 출력
function renderChat() {
  const box = document.getElementById("chatMessages");
  if (!box) return;

  const user = getData("cf_user", {}) || {};
  const messages = getChatMessages();

  box.replaceChildren();

  if (messages.length === 0) {
    const empty = document.createElement("div");
    empty.className = "chat-empty";
    empty.textContent = "첫 메시지를 남겨보세요! 👋";
    box.appendChild(empty);
    return;
  }

  messages.forEach(message => {
    const mine =
      String(message.email || "").toLowerCase() ===
      String(user.email || "").toLowerCase();

    const item = document.createElement("div");
    item.className = mine
      ? "chat-message mine"
      : "chat-message";

    const name = document.createElement("div");
    name.className = "chat-sender";
    name.textContent = message.name || "사용자";

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = message.text || "";

    const time = document.createElement("div");
    time.className = "chat-time";

    const date = new Date(message.createdAt);
    if (!Number.isNaN(date.getTime())) {
      time.textContent = date.toLocaleString("ko-KR");
    }

    item.append(name, bubble, time);
    box.appendChild(item);
  });

  box.scrollTop = box.scrollHeight;
}

// 메시지 전송
function sendChatMessage(event) {
  event.preventDefault();

  const input = document.getElementById("chatInput");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  const user = getData("cf_user", {}) || {};

  const message = {
    id: Date.now(),
    name: user.name || "사용자",
    email: user.email || "",
    text: text.slice(0, 500),
    createdAt: new Date().toISOString()
  };

  try {
    const messages = getChatMessages();
    messages.push(message);

    saveData(CHAT_KEY, messages.slice(-300));

    input.value = "";
    renderChat();
    input.focus();

  } catch (error) {
    alert("메시지 저장에 실패했습니다.");
    console.error(error);
  }
}

// 다른 탭의 메시지 변경 감지
window.addEventListener("storage", function(event) {
  if (event.key === CHAT_KEY) {
    const chat = document.getElementById("chat");

    if (chat && !chat.classList.contains("hidden")) {
      renderChat();
    }
  }
});
