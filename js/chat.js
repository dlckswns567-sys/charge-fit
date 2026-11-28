
// CHARGE FIT 충전톡
const CHAT_STORAGE_KEY = "cf_chat_messages";

// 메시지 불러오기
function readChatMessages() {
  const messages = getData(CHAT_STORAGE_KEY, []);
  return Array.isArray(messages) ? messages : [];
}

// 채팅 화면 출력
function renderChat() {
  const container = document.getElementById("chatMessages");
  if (!container) return;

  const messages = readChatMessages();
  const user = getData("cf_user", {}) || {};
  const currentEmail = String(user.email || "").toLowerCase();

  if (!messages.length) {
    container.innerHTML =
      '<div class="chat-empty">아직 대화가 없습니다.<br>첫 메시지를 남겨보세요! 👋</div>';
    return;
  }

  container.replaceChildren();

  messages.forEach(message => {
    if (!message || typeof message.text !== "string") return;

    const mine =
      String(message.email || "").toLowerCase() === currentEmail;

    const item = document.createElement("div");
    item.className = `chat-message${mine ? " mine" : ""}`;

    if (!mine) {
      const sender = document.createElement("div");
      sender.className = "chat-sender";
      sender.textContent = message.name || "사용자";
      item.appendChild(sender);
    }

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = message.text;

    const time = document.createElement("div");
    time.className = "chat-time";

    const date = new Date(message.createdAt);

    time.textContent = Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleString("ko-KR", {
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        });

    item.append(bubble, time);
    container.appendChild(item);
  });

  container.scrollTop = container.scrollHeight;
}

// 메시지 보내기
function sendChatMessage(event) {
  event.preventDefault();

  const input = document.getElementById("chatInput");
  const text = input.value.trim();

  if (!text) return;

  const user = getData("cf_user", {}) || {};
  const messages = readChatMessages();

  messages.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: user.name || "사용자",
    email: user.email || "",
    text: text.slice(0, 500),
    createdAt: new Date().toISOString()
  });

  try {
    saveData(CHAT_STORAGE_KEY, messages.slice(-300));

    input.value = "";
    renderChat();
    input.focus();
  } catch (error) {
    alert("메시지를 저장하지 못했습니다.");
  }
}

// 다른 브라우저 탭과 동기화
window.addEventListener("storage", event => {
  if (
    event.key === CHAT_STORAGE_KEY &&
    !document.getElementById("chat")
      ?.classList.contains("hidden")
  ) {
    renderChat();
  }
});
