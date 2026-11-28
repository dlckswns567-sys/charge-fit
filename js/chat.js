<CodeBlock language="javascript" editable>
// ==================================
// CHARGE FIT 충전톡
// ==================================

const CHAT_KEY = "cf_chat_messages";

// 저장된 채팅 불러오기
function getChatMessages() {
  const messages = getData(CHAT_KEY, []);
  return Array.isArray(messages) ? messages : [];
}

// 채팅 화면 출력
function renderChat() {
  const box = document.getElementById("chatMessages");

  if (!box) return;

  const user = getData("cf_user", {}) || {};
  const messages = getChatMessages();

  box.replaceChildren();

  if (messages.length === 0) {
    const empty = document.createElement("p");
    empty.className = "chat-empty";
    empty.textContent = "아직 메시지가 없습니다. 첫 인사를 남겨보세요! 👋";
    box.appendChild(empty);
    return;
  }

  messages.forEach(message => {
    const isMine =
      String(message.email || "") === String(user.email || "");

    const item = document.createElement("div");
    item.className = isMine
      ? "chat-message mine"
      : "chat-message";

    const name = document.createElement("div");
    name.className = "chat-sender";
    name.textContent = message.name || "사용자";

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

    item.appendChild(name);
    item.appendChild(bubble);
    item.appendChild(time);

    box.appendChild(item);
  });

  box.scrollTop = box.scrollHeight;
}

// 메시지 전송
function sendChatMessage(event) {
  event.preventDefault();

  const input = document.getElementById("chatInput");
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

  const messages = getChatMessages();

  messages.push(message);

  try {
    saveData(CHAT_KEY, messages.slice(-300));
    input.value = "";
    renderChat();
    input.focus();
  } catch (error) {
    alert("메시지 저장에 실패했습니다.");
  }
}

// 다른 브라우저 탭에서 메시지가 변경되면 갱신
window.addEventListener("storage", function(event) {
  if (event.key === CHAT_KEY) {
    renderChat();
  }
});
