
let stationMap = null;
let stationMarkers = [];

function renderStations() {
  const area = document.getElementById("stationArea").value;
  const type = document.getElementById("chargerFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filtered = stations.filter(s =>
    (area === "전체" || s.area === area) &&
    (type === "전체" || s.type === type) &&
    (status === "전체" || s.available)
  );

  const list = document.getElementById("stationList");

  list.innerHTML = filtered.map(s => `
    <div class="station-card">
      <h3>${s.name}</h3>
      <p>${s.area} · ${s.type} · ${s.power}kW</p>
      <p>예상 가동률: ${s.utilization}%</p>
      <p>충전기 대수: ${s.chargers}대</p>
      <p class="status">${s.available ? "이용 가능(테스트 데이터)" : "이용 불가"}</p>
      <button class="secondary full" onclick="saveFavorite(${s.id})">
        ☆ 즐겨찾기
      </button>
    </div>
  `).join("") || "<p>검색 결과가 없습니다.</p>";

  if (typeof L === "undefined") return;

  if (!stationMap) {
    stationMap = L.map("map").setView([35.227, 128.681], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(stationMap);
  }

  stationMarkers.forEach(marker => marker.remove());
  stationMarkers = [];

  filtered.forEach(s => {
    const marker = L.marker([s.lat, s.lng]).addTo(stationMap);
    marker.bindPopup(
      `<b>${s.name}</b><br>${s.type} ${s.power}kW<br>테스트 데이터`
    );
    stationMarkers.push(marker);
  });

  setTimeout(() => stationMap.invalidateSize(), 100);
}

function getMyLocation() {
  if (!navigator.geolocation) {
    alert("이 브라우저는 위치 기능을 지원하지 않습니다.");
    return;
  }

  navigator.geolocation.getCurrentPosition(position => {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;

    if (stationMap) {
      stationMap.setView([lat, lng], 15);
      L.marker([lat, lng]).addTo(stationMap)
        .bindPopup("내 현재 위치").openPopup();
    }

    alert(`현재 위치를 확인했습니다.\n위도: ${lat.toFixed(5)}\n경도: ${lng.toFixed(5)}`);
  }, error => {
    alert("위치 정보를 가져오지 못했습니다. 위치 권한과 HTTPS 연결을 확인하세요.");
  });
}

function saveFavorite(id) {
  const favorites = getData("cf_favorites", []);

  if (favorites.includes(id)) {
    alert("이미 즐겨찾기에 등록되어 있습니다.");
    return;
  }

  favorites.push(id);
  saveData("cf_favorites", favorites);
  alert("즐겨찾기에 등록했습니다.");
}
