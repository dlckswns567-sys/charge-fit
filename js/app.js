
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.add("hidden");
  });

  document.getElementById(screenId).classList.remove("hidden");

  const nav = document.getElementById("bottomNav");
  nav.classList.toggle("hidden",
    ["welcome", "login", "signup", "reset"].includes(screenId)
  );

  if (screenId === "home") updateHome();
  if (screenId === "vehicle") loadVehicle();
  if (screenId === "stations") renderStations();
  if (screenId === "analytics") renderAnalytics();
  if (screenId === "history") renderHistory();
  if (screenId === "mypage") updateMyPage();
  if (screenId === "chat") renderChat();
  
  window.scrollTo(0, 0);
}

function getData(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function updateHome() {
  const user = getData("cf_user");
  const vehicle = getData("cf_vehicle");

  if (user) {
    document.getElementById("homeName").textContent = user.name;
  }

  if (vehicle) {
    document.getElementById("homeSoc").textContent =
      vehicle.soc + "%";
    document.getElementById("homeTarget").textContent =
      vehicle.target + "%";
    document.getElementById("homeBattery").textContent =
      vehicle.battery + " kWh";
    document.getElementById("homeVehicle").textContent =
      vehicle.model || "미등록";

    document.getElementById("currentSOC").value = vehicle.soc;
    document.getElementById("targetSOC").value = vehicle.target;
  }
}

function updateMyPage() {
  const user = getData("cf_user");
  if (!user) return;

  document.getElementById("myName").textContent = user.name;
  document.getElementById("myEmail").textContent = user.email;
}

function logout() {
  localStorage.removeItem("cf_session");
  showScreen("welcome");
  alert("로그아웃되었습니다.");
}

function deleteAccount() {
  if (!confirm("계정을 삭제하시겠습니까?")) return;

  localStorage.removeItem("cf_user");
  localStorage.removeItem("cf_session");
  localStorage.removeItem("cf_vehicle");
  localStorage.removeItem("cf_history");

  showScreen("welcome");
  alert("현재 기기에서 저장한 데모 계정 정보가 삭제되었습니다.");
}

window.addEventListener("DOMContentLoaded", () => {
  if (getData("cf_session")) {
    showScreen("home");
  } else {
    showScreen("welcome");
  }
});
