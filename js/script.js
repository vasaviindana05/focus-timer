const STORAGE_KEY = 'focusloop.sessions';
const RING_CIRCUMFERENCE = 565.48;

const modeButtons = document.querySelectorAll('.mode-btn');
const timerDisplay = document.getElementById('timer-display');
const ringProgress = document.getElementById('ring-progress');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const sessionCount = document.getElementById('session-count');
const chime = document.getElementById('chime');

let currentMode = 'focus';
let totalSeconds = 25 * 60;
let secondsLeft = totalSeconds;
let timerId = null;
let isRunning = false;

const modeColors = {
  focus: getComputedStyle(document.documentElement).getPropertyValue('--focus').trim(),
  short: getComputedStyle(document.documentElement).getPropertyValue('--short').trim(),
  long: getComputedStyle(document.documentElement).getPropertyValue('--long').trim()
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadSessionCount() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return raw[todayKey()] || 0;
  } catch {
    return 0;
  }
}

function incrementSessionCount() {
  let raw = {};
  try {
    raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    raw = {};
  }
  const key = todayKey();
  raw[key] = (raw[key] || 0) + 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
  renderSessionCount();
}

function renderSessionCount() {
  const count = loadSessionCount();
  sessionCount.textContent = `${count} session${count === 1 ? '' : 's'} completed today`;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateRing() {
  const fraction = secondsLeft / totalSeconds;
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - fraction);
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(secondsLeft);
  updateRing();
}

function tick() {
  secondsLeft--;
  if (secondsLeft < 0) {
    completeSession();
    return;
  }
  updateDisplay();
}

function completeSession() {
  clearInterval(timerId);
  isRunning = false;
  startBtn.textContent = 'Start';
  startBtn.classList.remove('running');
  chime.play().catch(() => {});
  if (currentMode === 'focus') incrementSessionCount();
  secondsLeft = totalSeconds;
  updateDisplay();
}

function startTimer() {
  isRunning = true;
  startBtn.textContent = 'Pause';
  startBtn.classList.add('running');
  timerId = setInterval(tick, 1000);
}

function pauseTimer() {
  isRunning = false;
  clearInterval(timerId);
  startBtn.textContent = 'Start';
  startBtn.classList.remove('running');
}

function resetTimer() {
  pauseTimer();
  secondsLeft = totalSeconds;
  updateDisplay();
}

function switchMode(mode, minutes) {
  currentMode = mode;
  totalSeconds = minutes * 60;
  secondsLeft = totalSeconds;
  pauseTimer();
  ringProgress.style.stroke = modeColors[mode];
  updateDisplay();
}

startBtn.addEventListener('click', () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener('click', resetTimer);

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    modeButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    switchMode(btn.dataset.mode, parseInt(btn.dataset.minutes, 10));
  });
});

ringProgress.style.stroke = modeColors.focus;
updateDisplay();
renderSessionCount();
