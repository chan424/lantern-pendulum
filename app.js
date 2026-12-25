const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const lengthSlider = document.getElementById("length");
const ampSlider = document.getElementById("amplitude");
const gravitySelect = document.getElementById("gravity");
const lengthVal = document.getElementById("length-val");
const ampVal = document.getElementById("amp-val");
const theoryVal = document.getElementById("theory-val");
const statusEl = document.getElementById("status");
const timerEl = document.getElementById("timer");
const logList = document.getElementById("log-list");

let running = false;
let angle = 0;
let angularVelocity = 0;
let lastTime = 0;
let measureStart = 0;
let measuring = false;
let crossings = 0;
let lastSign = 1;

const KEY = "lantern-pendulum-log";

function loadLog() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLog(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries.slice(0, 30)));
}

function renderLog() {
  const entries = loadLog();
  logList.innerHTML = "";
  if (!entries.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No measurements yet. Start a swing and measure a period.";
    logList.appendChild(li);
    return;
  }
  entries.forEach((e) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${e.summary}</span><span>${e.when}</span>`;
    logList.appendChild(li);
  });
}

function updateLabels() {
  const L = Number(lengthSlider.value);
  const A = Number(ampSlider.value);
  const g = Number(gravitySelect.value);
  lengthVal.textContent = `${L} cm`;
  ampVal.textContent = `${A}°`;
  const T = 2 * Math.PI * Math.sqrt((L / 100) / g);
  theoryVal.textContent = `Predicted: ${T.toFixed(2)} s`;
}

function resetPendulum() {
  angle = (Number(ampSlider.value) * Math.PI) / 180;
  angularVelocity = 0;
  lastSign = Math.sign(angle) || 1;
  crossings = 0;
  measuring = false;
  measureStart = 0;
  timerEl.textContent = "0.00 s";
  statusEl.textContent = "Ready";
}

function draw(t) {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // pivot
  const px = w / 2;
  const py = 60;
  const Lpx = (Number(lengthSlider.value) / 100) * 280;

  ctx.strokeStyle = "#a8a29e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px - 40, py);
  ctx.lineTo(px + 40, py);
  ctx.stroke();

  ctx.fillStyle = "#44403c";
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();

  const bobX = px + Math.sin(angle) * Lpx;
  const bobY = py + Math.cos(angle) * Lpx;

  ctx.strokeStyle = "#57534e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  ctx.fillStyle = "#c45c26";
  ctx.beginPath();
  ctx.arc(bobX, bobY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9a451c";
  ctx.lineWidth = 2;
  ctx.stroke();

  // scale marks
  ctx.fillStyle = "#a8a29e";
  ctx.font = "12px system-ui";
  ctx.fillText(`${lengthSlider.value} cm`, px + 50, py + 16);
}

function step(now) {
  if (!running) {
    draw(now);
    requestAnimationFrame(step);
    return;
  }

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const L = Number(lengthSlider.value) / 100;
  const g = Number(gravitySelect.value);
  const omega2 = g / L;
  angularVelocity -= omega2 * Math.sin(angle) * dt;
  angle += angularVelocity * dt;

  // simple damping so it settles slowly
  angularVelocity *= 0.9995;

  if (measuring) {
    const sign = Math.sign(angle);
    if (sign !== 0 && sign !== lastSign && lastSign !== 0) {
      crossings++;
      lastSign = sign;
      if (crossings >= 2) {
        const elapsed = (performance.now() - measureStart) / 1000;
        const period = elapsed;
        timerEl.textContent = `${period.toFixed(2)} s`;
        statusEl.textContent = "Period measured";
        measuring = false;
        const entry = {
          summary: `L=${lengthSlider.value}cm, g=${g}, measured ${period.toFixed(2)}s (theory ${(2 * Math.PI * Math.sqrt(L / g)).toFixed(2)}s)`,
          when: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        const log = loadLog();
        log.unshift(entry);
        saveLog(log);
        renderLog();
      }
    } else if (sign !== 0) {
      lastSign = sign;
    }
    timerEl.textContent = `${((performance.now() - measureStart) / 1000).toFixed(2)} s`;
  }

  draw(now);
  requestAnimationFrame(step);
}

document.getElementById("start").addEventListener("click", () => {
  resetPendulum();
  running = true;
  lastTime = performance.now();
  statusEl.textContent = "Swinging";
});

document.getElementById("stop").addEventListener("click", () => {
  running = false;
  measuring = false;
  statusEl.textContent = "Stopped";
});

document.getElementById("measure").addEventListener("click", () => {
  if (!running) {
    statusEl.textContent = "Start the swing first";
    return;
  }
  measuring = true;
  measureStart = performance.now();
  crossings = 0;
  lastSign = Math.sign(angle) || 1;
  statusEl.textContent = "Measuring…";
});

document.getElementById("clear-log").addEventListener("click", () => {
  localStorage.removeItem(KEY);
  renderLog();
});

[lengthSlider, ampSlider, gravitySelect].forEach((el) => {
  el.addEventListener("input", () => {
    updateLabels();
    if (!running) resetPendulum();
  });
});

updateLabels();
renderLog();
resetPendulum();
requestAnimationFrame(step);
