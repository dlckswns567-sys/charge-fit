
// ======================================
// CHARGE FIT - FIREBASE 실시간 채팅
// ======================================

let chatMessagesCache = [];
let chatListenerStarted = false;

// Firebase 로그인 및 실시간 채팅 시작
function startFirebaseChat() {
  if (chatListenerStarted) return;

  if (typeof firebase === "undefined") {
    console.error("Firebase 라이브러리가 연결되지 않았습니다.");
    alert("Firebase 연결을 확인해 주세요.");
    return;
  }

  chatListenerStarted = true;

  const auth = firebase.auth();
  const db = firebase.firestore();

  // 익명 Firebase 로그인
  auth.onAuthStateChanged(async function(firebaseUser) {
    try {
      if (!firebaseUser) {
        await auth.signInAnonymously();
        return;
      }

      console.log("Firebase 채팅 로그인 완료");

      // Firestore 실시간 메시지 감지
      db.collection("chatMessages")
        .orderBy("createdAt", "asc")
        .limitToLast(300)
        .onSnapshot(function(snapshot) {
          chatMessagesCache = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));

          renderChat();

        }, function(error) {
          console.error("채팅 불러오기 오류:", error);
          alert("채팅을 불러오지 못했습니다. Firebase 규칙을 확인해 주세요.");
        });

    } catch (error) {
      console.error("Firebase 로그인 오류:", error);
      alert("채팅 서버에 연결하지 못했습니다.");
    }
  });
}

// 채팅 메시지 화면 출력
function renderChat() {
  const box = document.getElementById("chatMessages");
  if (!box) return;

  const user = getData("cf_user", {}) || {};
  const messages = chatMessagesCache;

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
      (
        message.uid &&
        firebase.auth().currentUser &&
        message.uid === firebase.auth().currentUser.uid
      ) ||
      (
        message.email &&
        user.email &&
        String(message.email).toLowerCase() ===
        String(user.email).toLowerCase()
      );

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

    let date = null;

    if (message.createdAt && message.createdAt.toDate) {
      date = message.createdAt.toDate();
    } else if (message.createdAt) {
      date = new Date(message.createdAt);
    }

    if (date && !Number.isNaN(date.getTime())) {
      time.textContent = date.toLocaleString("ko-KR");
    }

    item.append(name, bubble, time);
    box.appendChild(item);
  });

  box.scrollTop = box.scrollHeight;
}

// 메시지 전송
async function sendChatMessage(event) {
  event.preventDefault();

  const input = document.getElementById("chatInput");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  const user = getData("cf_user", {}) || {};

  if (typeof firebase === "undefined") {
    alert("Firebase 연결이 되지 않았습니다.");
    return;
  }

  try {
    const auth = firebase.auth();

    // Firebase 로그인 확인
    if (!auth.currentUser) {
      await auth.signInAnonymously();
    }

    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      throw new Error("Firebase 로그인이 완료되지 않았습니다.");
    }

    // Firestore에 메시지 저장
    await firebase.firestore()
      .collection("chatMessages")
      .add({
        uid: firebaseUser.uid,
        name: String(user.name || "사용자").slice(0, 40),
        email: String(user.email || ""),
        text: text.slice(0, 500),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

    input.value = "";
    input.focus();

  } catch (error) {
    console.error("메시지 전송 오류:", error);
    alert("메시지 전송에 실패했습니다. 인터넷과 Firebase 설정을 확인해 주세요.");
  }
}

// 채팅 파일이 로드되면 Firebase 채팅 시작
startFirebaseChat();
