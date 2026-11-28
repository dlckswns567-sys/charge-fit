
const demand = {
  night: {
    "석동": 85,
    "팔용동": 80,
    "중앙동": 80
  },
  day: {
    "석동": 35,
    "팔용동": 40,
    "중앙동": 35
  },
  evening: {
    "석동": 80,
    "팔용동": 85,
    "중앙동": 90
  }
};

function renderAnalytics() {
  const slot = document.getElementById("analysisSlot").value;
  const data = demand[slot];
  const container = document.getElementById("analyticsContent");

  container.innerHTML = Object.entries(data).map(([area, rate]) => `
    <div class="bar-row">
      <div style="display:flex;justify-content:space-between">
        <b>${area}</b>
        <b>${rate}%</b>
      </div>
      <div class="bar">
        <div class="bar-fill" style="width:${rate}%"></div>
      </div>
    </div>
  `).join("") +
  `<p class="muted">전국 충전패턴 참고를 바탕으로 설정한 창원시 거점별 초기 시뮬레이션 가정값입니다.</p>`;
}

function runSimulation() {
  const slot = document.getElementById("analysisSlot").value;
  const data = demand[slot];

  // 혼잡한 거점에서 차량 수요를 다른 두 거점으로 분산하는
  // 초기 시나리오. 실제 충전 차량 배정 시뮬레이션은 아님.
  const entries = Object.entries(data);
  const busiest = entries.reduce((a, b) => a[1] > b[1] ? a : b);
  const others = entries.filter(item => item[0] !== busiest[0]);

  const before = { ...data };
  const after = { ...data };

  const reduction = Math.min(20, Math.max(0, busiest[1] - 60));
  after[busiest[0]] -= reduction;
  after[others[0][0]] += reduction / 2;
  after[others[1][0]] += reduction / 2;

  const container = document.getElementById("simulationContent");

  container.innerHTML = `
    <h3>분산 전후 가동률 비교</h3>
    <table>
      <thead>
        <tr><th>거점</th><th>분산 전</th><th>분산 후</th></tr>
      </thead>
      <tbody>
        ${entries.map(([area]) => `
          <tr>
            <td>${area}</td>
            <td>${before[area]}%</td>
            <td>${after[area].toFixed(1)}%</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <p class="muted">
      이 결과는 단순 수요 재배치 가정 시나리오입니다.
      실제 차량 배정 및 전력 사용량을 재계산한 결과가 아닙니다.
    </p>
  `;
}
