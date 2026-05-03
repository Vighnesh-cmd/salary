const PIN = "1154";
const RATE = 170;

const DEFAULT_LOOMS = Array.from({ length: 14 }, () => ({ name: "", sarees: 0 }));

const STORAGE_KEYS = {
  looms: "loomWorkers",
  workers: "workers",
  fixedWorkers: "fixedWorkers",
  initialAmount: "initialAmount"
};

const loomWorkers = JSON.parse(localStorage.getItem(STORAGE_KEYS.looms)) || DEFAULT_LOOMS;
const workers = JSON.parse(localStorage.getItem(STORAGE_KEYS.workers)) || [];
const fixedWorkers = JSON.parse(localStorage.getItem(STORAGE_KEYS.fixedWorkers)) || [];
let initialAmount = Number(localStorage.getItem(STORAGE_KEYS.initialAmount)) || 0;

/* ---------- SAVE ---------- */
function save() {
  localStorage.setItem(STORAGE_KEYS.looms, JSON.stringify(loomWorkers));
  localStorage.setItem(STORAGE_KEYS.workers, JSON.stringify(workers));
  localStorage.setItem(STORAGE_KEYS.fixedWorkers, JSON.stringify(fixedWorkers));
  localStorage.setItem(STORAGE_KEYS.initialAmount, initialAmount);
}

/* ---------- FORMAT ---------- */
function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value || 0);
}

/* ---------- LOGIN ---------- */
function unlock() {
  const pinInput = document.getElementById("pin");

  if (pinInput.value.trim() === PIN) {
    document.getElementById("lock").style.display = "none";
    document.getElementById("app").style.display = "grid";
    render();
    pinInput.value = "";
  } else {
    pinInput.value = "";
    pinInput.placeholder = "Wrong PIN. Try again.";
  }
}

/* ---------- NAVIGATION ---------- */
function switchTab(index) {
  document.querySelectorAll(".tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === index);
  });

  document.querySelectorAll(".screen").forEach((screen, i) => {
    screen.classList.toggle("active", i === index);
  });

  render();
}

/* ---------- MAIN RENDER ---------- */
function render() {
  renderDashboard();
  renderLooms();
  renderWorkers();
  renderFixedWorkers();
}

/* ---------- DASHBOARD ---------- */
function renderDashboard() {

  const totalSarees = loomWorkers.reduce((sum, w) => sum + w.sarees, 0);

  // ✅ Loom cost
  const loomValue = loomWorkers.reduce((sum, w) => sum + w.sarees * RATE +(w.additionalAmount || 0) - (w.deductionAmount || 0), 0);

  // Worker cost
  const workerValue = workers.reduce(
    (sum, w) => sum + (w.weeklySalary / 6) * w.days,
    0
  );

  // Fixed worker cost
  const fixedWorkerValue = fixedWorkers.reduce(
    (sum, w) => sum + (w.fixedSalary || 0) + (w.additionalAmount || 0) - (w.deductionAmount || 0) ,
    0
  );

  // ✅ TOTAL SPENT (ALL INCLUDED)
  const totalSpent = loomValue + workerValue + fixedWorkerValue;

  // ✅ Remaining
  const remainingAmount = initialAmount - totalSpent;

  document.getElementById("total-sarees").textContent = totalSarees;
  document.getElementById("total-value").textContent = formatCurrency(loomValue);

  document.getElementById("dashboard").innerHTML = `
    <div class="item-row">
      <div class="row-grid">
        <div>
          <label>Initial Amount</label>
          <input type="number" min="0" value="${initialAmount}" 
                 onchange="updateInitialAmount(this.value)">
        </div>
      </div>
    </div>

    <div class="item-row">
      <div class="row-grid">
        <div>
          <strong>Daily Output</strong>
          <p class="meta">Sarees produced by looms today</p>
        </div>
        <div>${totalSarees}</div>
        <div>${formatCurrency(loomValue)}</div>
        <div>
          <button class="outline" onclick="switchTab(1)">Edit Looms</button>
        </div>
      </div>
    </div>

    <div class="item-row">
      <div class="row-grid">
        <div>
          <strong>Total Spent</strong>
          <p class="meta">Loom + Workers + Fixed Workers</p>
        </div>
        <div>${workers.length + fixedWorkers.length}</div>
        <div>${formatCurrency(totalSpent)}</div>
        <div>
          <button class="outline" onclick="switchTab(2)">Manage Workers</button>
        </div>
      </div>
    </div>

    <div class="item-row">
      <div class="row-grid">
        <div>
          <strong>Tally</strong>
          <p class="meta">Amount summary</p>
        </div>
        <div>
          <div class="meta">Initial: ${formatCurrency(initialAmount)}</div>
          <div class="meta">Spent: ${formatCurrency(totalSpent)}</div>
          <div class="meta">Remaining: ${formatCurrency(remainingAmount)}</div>
        </div>
        <div>${formatCurrency(remainingAmount)}</div>
        <div>
          <button class="outline" onclick="switchTab(3)">Fixed Workers</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- LOOMS ---------- */
function renderLooms() {
  const view = document.getElementById("looms");

  view.innerHTML = loomWorkers.map((w, i) => `
    <div class="item-row">
      <div class="row-grid">
        <div>
          <label>Loom ${i + 1}</label>
          <input value="${w.name}" onchange="updateLoom(${i}, this.value, null)">
        </div>
        <div>
          <label>Sarees</label>
          <input type="number" value="${w.sarees}" onchange="updateLoom(${i}, null, this.value)">
        </div>
        <div>
          <label>Additional amount</label>
          <input type="number" value="${w.additionalAmount || 0}" onchange="updateadditionalAmount(${i}, this.value)">
        </div>
        <div>
          <label>Deduction amount</label>
          <input type="number" value="${w.deductionAmount || 0}" onchange="updateDeductionAmount(${i}, this.value)">
        </div>
        <div>
          <label>Value</label>
          <strong>${formatCurrency(w.sarees * RATE +(w.additionalAmount || 0) - (w.deductionAmount || 0))}</strong>
        </div>
      </div>
    </div>
  `).join("");
}

/* ---------- WORKERS ---------- */
function renderWorkers() {
  const view = document.getElementById("workers");

  view.innerHTML = workers.map((worker, index) => {

    const baseSalary = (worker.weeklySalary / 6) * worker.days;
    const additional = worker.additionalAmount || 0;
    const deduction = worker.deductionAmount || 0;

    const finalPayout = baseSalary + additional - deduction;

    return `
    <div class="item-row">
      <div class="row-grid">

        <div>
          <label>Name</label>
          <input value="${worker.name}" placeholder="Worker name"
            onchange="updateWorker(${index}, 'name', this.value)">
        </div>

        <div>
          <label>Days</label>
          <input type="number" min="0" value="${worker.days}"
            onchange="updateWorker(${index}, 'days', this.value)">
        </div>

        <div>
          <label>Weekly Salary</label>
          <input type="number" min="0" value="${worker.weeklySalary}"
            onchange="updateWorker(${index}, 'weeklySalary', this.value)">
        </div>

        <!-- ✅ FIXED -->
        <div>
          <label>Additional Amount</label>
          <input type="number" value="${additional}"
            onchange="updateAdditionalAmount(${index}, this.value)">
        </div>

        <!-- ✅ FIXED -->
        <div>
          <label>Deduction Amount</label>
          <input type="number" value="${deduction}"
            onchange="updateDeductionAmount(${index}, this.value)">
        </div>

      </div>

      <div class="row-grid" style="grid-template-columns: auto auto auto; gap: 0.75rem;">
        <div class="meta">Payout</div>
        <strong>${formatCurrency(finalPayout)}</strong>
        <button class="danger" onclick="removeWorker(${index})">Remove</button>
      </div>
    </div>
    `;
  }).join("");

  view.insertAdjacentHTML("beforeend", `<button onclick="addWorker()">➕ Add Worker</button>`);
}

/* ---------- FIXED WORKERS ---------- */
function renderFixedWorkers() {
  const view = document.getElementById("fixedWorkers");

  view.innerHTML = fixedWorkers.map((w, i) => {

    const base = w.fixedSalary || 0;
    const add = w.additionalAmount || 0;
    const ded = w.deductionAmount || 0;
    const total = base + add - ded;

    return `
    <div class="item-row">
      <div class="row-grid">
        <label>Name</label>
        <input value="${w.name}" placeholder="Name"
          onchange="updateFixedWorker(${i}, 'name', this.value)">
        <label>Fixed Salary</label>
        <input type="number" value="${w.fixedSalary}"
          onchange="updateFixedWorker(${i}, 'fixedSalary', this.value)">
        <label>Additional</label>
        <input type="number" placeholder="Additional"
          value="${add}"
          onchange="updateFixedAdditional(${i}, this.value)">
        <label>Deduction</label>
        <input type="number" placeholder="Deduction"
          value="${ded}"
          onchange="updateFixedDeduction(${i}, this.value)">
      </div>
      <div>
        <strong>${formatCurrency(total)}</strong>
        <button onclick="removeFixedWorker(${i})">Remove</button>
      </div>
    </div>
    `;
  }).join("");

  view.insertAdjacentHTML("beforeend", `<button onclick="addFixedWorker()">➕ Add Fixed Worker</button>`);
}

/* ---------- UPDATE ---------- */
function updateLoom(i, name, sarees) {
  if (name !== null) loomWorkers[i].name = name;
  if (sarees !== null) loomWorkers[i].sarees = Number(sarees || 0);
  save(); render();
}
function updateadditionalAmount(i, value) {
  loomWorkers[i].additionalAmount = Number(value || 0);
  save(); render();
}
function updateDeductionAmount(i, value) {
  loomWorkers[i].deductionAmount = Number(value || 0);
  save(); render();
}
function updateFixedAdditional(i, val) {
  fixedWorkers[i].additionalAmount = Number(val || 0);
  save(); render();
}

function updateFixedDeduction(i, val) {
  fixedWorkers[i].deductionAmount = Number(val || 0);
  save(); render();
}
function updateWorker(i, key, value) {
  workers[i][key] = key === "name" ? value : Number(value || 0);
  save(); render();
}

function updateFixedWorker(i, key, value) {
  fixedWorkers[i][key] = key === "name" ? value : Number(value || 0);
  save(); render();
}

function updateInitialAmount(value) {
  initialAmount = Number(value || 0);
  save(); render();
}

/* ---------- ADD / REMOVE ---------- */

function addWorker() {
  workers.push({
    name: "",
    days: 0,
    weeklySalary: 0,
    additionalAmount: 0,
    deductionAmount: 0
  });
  save();
  render();
}
function addFixedWorker() {
  fixedWorkers.push({ name: "", fixedSalary: 0 });
  save(); render();
}

function removeWorker(i) {
  workers.splice(i, 1);
  save(); render();
}

function removeFixedWorker(i) {
  fixedWorkers.splice(i, 1);
  save(); render();
}

/* ---------- RESET ---------- */
function resetData() {
  if (!confirm("Reset all data?")) return;
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  window.location.reload();
}

/* ---------- INIT ---------- */
render();

document.getElementById("pin").addEventListener("keydown", (e) => {
  if (e.key === "Enter") unlock();
});