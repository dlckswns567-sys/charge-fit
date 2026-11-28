
function saveVehicle() {
  const brand = document.getElementById("vehicleBrand").value.trim();
  const model = document.getElementById("vehicleModel").value.trim();
  const battery = Number(document.getElementById("batteryCapacity").value);
  const maxPower = Number(document.getElementById("maxPower").value);
  const soc = Number(document.getElementById("vehicleSOC").value);
  const target = Number(document.getElementById("vehicleTarget").value);

  if (!brand || !model || battery <= 0 || maxPower <= 0) {
    alert("차량 정보를 올바르게 입력하세요.");
    return;
  }

  if (soc < 0 || soc > 100 || target < 0 || target > 100) {
    alert("SOC는 0~100 사이로 입력하세요.");
    return;
  }

  if (target < soc) {
    alert("목표 SOC는 현재 SOC 이상이어야 합니다.");
    return;
  }

  const vehicle = {
    brand,
    model,
    battery,
    maxPower,
    soc,
    target
  };

  saveData("cf_vehicle", vehicle);

  document.getElementById("vehicleMessage").textContent =
    "차량 정보가 저장되었습니다.";

  updateHome();
}

function loadVehicle() {
  const vehicle = getData("cf_vehicle");
  if (!vehicle) return;

  document.getElementById("vehicleBrand").value = vehicle.brand;
  document.getElementById("vehicleModel").value = vehicle.model;
  document.getElementById("batteryCapacity").value = vehicle.battery;
  document.getElementById("maxPower").value = vehicle.maxPower;
  document.getElementById("vehicleSOC").value = vehicle.soc;
  document.getElementById("vehicleTarget").value = vehicle.target;
}
