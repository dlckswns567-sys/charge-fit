
function calculateChargingTime(vehicle, station, currentSOC, targetSOC) {
  const energy = vehicle.battery * (targetSOC - currentSOC) / 100;

  const basePower = Math.min(
    vehicle.maxPower,
    station.power
  );

  const segments = [
    { start: 0, end: 50, factor: 1.0 },
    { start: 50, end: 80, factor: 0.85 },
    { start: 80, end: 100, factor: 0.55 }
  ];

  let totalMinutes = 0;

  segments.forEach(segment => {
    const from = Math.max(currentSOC, segment.start);
    const to = Math.min(targetSOC, segment.end);

    if (to > from) {
      const segmentEnergy =
        vehicle.battery * (to - from) / 100;

      const actualPower = basePower * segment.factor;

      totalMinutes += segmentEnergy / actualPower * 60;
    }
  });

  return {
    energy,
    minutes: totalMinutes
  };
}

function recommendStations() {
  const vehicle = getData("cf_vehicle");

  if (!vehicle) {
    alert("먼저 차량 정보를 등록하세요.");
    showScreen("vehicle");
    return;
  }

  const area = document.getElementById("homeArea").value;
  const currentSOC = Number(document.getElementById("currentSOC").value);
  const targetSOC = Number(document.getElementById("targetSOC").value);
  const stay = Number(document.getElementById("stayTime").value);
  const slot = document.getElementById("timeSlot").value;

  if (
    !Number.isFinite(currentSOC) ||
    !Number.isFinite(targetSOC) ||
    currentSOC < 0 ||
    currentSOC > 100 ||
    targetSOC < 0 ||
    targetSOC > 100
  ) {
    alert("SOC를 0~100 사이로 입력하세요.");
    return;
  }

  if (currentSOC >= targetSOC) {
    alert("현재 SOC가 목표 SOC 이상이므로 충전이 필요하지 않습니다.");
    return;
  }

  const candidates = stations
    .filter(s => s.area === area && s.available)
    .map(station => {
      const charging = calculateChargingTime(
        vehicle,
        station,
        currentSOC,
        targetSOC
      );

      // 시뮬레이션용 대기시간 근사
      const waiting = station.waiting /
        Math.max(1, station.chargers * (1 - station.utilization / 100) + 0.1) *
        20;

      const moving = station.moving;
      const total = moving + waiting + charging.minutes;

      return {
        ...station,
        energy: charging.energy,
        charging: charging.minutes,
        waiting,
        moving,
        total,
        possible: total <= stay
      };
    })
    .sort((a, b) => {
      if (a.possible !== b.possible) {
        return a.possible ? -1 : 1;
      }

      const aPriority =
        (a.utilization < 60 ? 0 : 10) +
        (a.moving <= 5 ? 0 : 10);

      const bPriority =
        (b.utilization < 60 ? 0 : 10) +
        (b.moving <= 5 ? 0 : 10);

      return (aPriority + a.total / 100) -
             (bPriority + b.total / 100);
    });

  if (!candidates.length) {
    alert("선택한 지역에 이용 가능한 테스트 충전소가 없습니다.");
    return;
  }

  const results = document.getElementById("recommendationList");

  results.innerHTML = `
    <div class="panel">
      <h3>충전 계산 결과</h3>
      <p>필요 충전 에너지: <b>${vehicle.battery * (targetSOC-currentSOC)/100} kWh</b></p>
      <p>현재 SOC: ${currentSOC}% → 목표 SOC: ${targetSOC}%</p>
      <p class="muted">시뮬레이션 가정값을 이용한 예상 결과입니다.</p>
    </div>
  `;

  candidates.forEach((s, index) => {
    results.innerHTML += `
      <div class="result-card ${index === 0 ? "best" : ""}">
        ${index === 0 ? '<span class="best-label">추천 충전소</span>' : ""}
        <h3>${s.name}</h3>
        <p>${s.area} · ${s.type} · ${s.power}kW</p>
        <div class="metric-grid">
          <div class="metric">
            <small>추가 이동</small>
            <strong>${s.moving.toFixed(0)}분</strong>
          </div>
          <div class="metric">
            <small>예상 대기</small>
            <strong>${s.waiting.toFixed(0)}분</strong>
          </div>
          <div class="metric">
            <small>예상 충전</small>
            <strong>${s.charging.toFixed(0)}분</strong>
          </div>
          <div class="metric">
            <small>총 소요 시간</small>
            <strong>${s.total.toFixed(0)}분</strong>
          </div>
        </div>
        <p>예상 가동률: ${s.utilization}%</p>
        <p>필요 에너지: ${s.energy.toFixed(1)}kWh</p>
        <p class="${s.possible ? "status" : "muted"}">
          ${s.possible ? "체류 시간 내 충전 가능" : "체류 시간 내 목표 SOC 달성 어려움"}
        </p>
        <p class="muted">이동 및 대기 시간은 테스트 시뮬레이션입니다.</p>
        <button class="secondary full" onclick="saveRecommendation(${s.id}, ${s.total.toFixed(2)})">
          추천 기록 저장
        </button>
      </div>
    `;
  });

  const history = getData("cf_history", []);

  saveData("cf_last_results", candidates.map(s => ({
    id: s.id,
    name: s.name,
    total: s.total,
    possible: s.possible
  })));

  showScreen("results");
}

function saveRecommendation(id, total) {
  const station = stations.find(s => s.id === id);
  const history = getData("cf_history", []);

  history.unshift({
    name: station.name,
    total,
    date: new Date().toLocaleString("ko-KR")
  });

  saveData("cf_history", history);
  alert("추천 기록을 저장했습니다.");
}

function renderHistory() {
  const history = getData("cf_history", []);
  const container = document.getElementById("historyList");

  container.innerHTML = history.length
    ? history.map(item => `
      <div class="station-card">
        <h3>${item.name}</h3>
        <p>예상 총 소요 시간: ${Number(item.total).toFixed(0)}분</p>
        <p>${item.date}</p>
      </div>
    `).join("")
    : "<div class='panel'>아직 저장된 추천 기록이 없습니다.</div>";
}
