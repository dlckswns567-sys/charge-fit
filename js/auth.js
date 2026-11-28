
function signup(event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById("signupConfirm").value;

  if (password !== confirmPassword) {
    document.getElementById("signupMessage").textContent =
      "비밀번호가 일치하지 않습니다.";
    return;
  }

  if (getData("cf_user")) {
    document.getElementById("signupMessage").textContent =
      "이미 가입된 데모 계정이 있습니다.";
    return;
  }

  const user = {
    name,
    email,
    password
  };

  saveData("cf_user", user);
  saveData("cf_session", { email });

  document.getElementById("signupMessage").textContent =
    "가입되었습니다.";

  showScreen("home");
}

function login(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const user = getData("cf_user");

  if (!user || user.email !== email || user.password !== password) {
    document.getElementById("loginMessage").textContent =
      "이메일 또는 비밀번호를 확인하세요.";
    return;
  }

  saveData("cf_session", { email });
  document.getElementById("loginMessage").textContent = "";
  showScreen("home");
}

function resetPassword(event) {
  event.preventDefault();

  document.getElementById("resetMessage").textContent =
    "현재 데모 버전입니다. 실제 이메일 재설정은 Supabase 연결 후 이용할 수 있습니다.";
}
