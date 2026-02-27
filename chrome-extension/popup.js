const DEFAULT_STATE = {
  isRunning: false,
  delayMs: 1800,
  maxApplies: 25,
  appliedCount: 0,
  status: "Idle"
};

const delayInput = document.getElementById("delayMs");
const maxInput = document.getElementById("maxApplies");
const appliedCountEl = document.getElementById("appliedCount");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const resetBtn = document.getElementById("resetBtn");

function readState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(DEFAULT_STATE, (stored) => resolve(stored));
  });
}

function writeState(nextState) {
  return new Promise((resolve) => {
    chrome.storage.local.set(nextState, () => resolve());
  });
}

function render(state) {
  delayInput.value = state.delayMs;
  maxInput.value = state.maxApplies;
  appliedCountEl.textContent = String(state.appliedCount);
  statusEl.textContent = state.status;
  startBtn.disabled = state.isRunning;
  stopBtn.disabled = !state.isRunning;
}

function parseNumber(value, fallback, min) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.floor(parsed));
}

async function initialize() {
  const state = await readState();
  render(state);
}

startBtn.addEventListener("click", async () => {
  const state = await readState();
  const delayMs = parseNumber(delayInput.value, state.delayMs, 500);
  const maxApplies = parseNumber(maxInput.value, state.maxApplies, 1);
  const appliedCount = state.appliedCount >= maxApplies ? 0 : state.appliedCount;

  await writeState({
    delayMs,
    maxApplies,
    appliedCount,
    isRunning: true,
    status: "Running"
  });
});

stopBtn.addEventListener("click", async () => {
  await writeState({
    isRunning: false,
    status: "Stopped by user"
  });
});

resetBtn.addEventListener("click", async () => {
  const state = await readState();
  await writeState({
    delayMs: parseNumber(delayInput.value, state.delayMs, 500),
    maxApplies: parseNumber(maxInput.value, state.maxApplies, 1),
    appliedCount: 0,
    status: state.isRunning ? "Running" : "Idle"
  });
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") {
    return;
  }

  readState().then(render);
});

initialize();
