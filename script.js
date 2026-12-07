"use strict";

const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;
const TIME_UNITS = ["days", "hours", "minutes", "seconds"];

function calculateCountdown(now, start, target) {
  if (![now, start, target].every(Number.isFinite) || start >= target) {
    throw new RangeError("Invalid countdown interval");
  }

  const remaining = Math.max(0, target - now);
  const totalSeconds = Math.ceil(remaining / MILLISECONDS_PER_SECOND);
  const elapsed = Math.min(target - start, Math.max(0, now - start));

  return {
    days: Math.floor(totalSeconds / SECONDS_PER_DAY),
    hours: Math.floor(totalSeconds / SECONDS_PER_HOUR) % 24,
    minutes: Math.floor(totalSeconds / SECONDS_PER_MINUTE) % SECONDS_PER_MINUTE,
    seconds: totalSeconds % SECONDS_PER_MINUTE,
    progress: (elapsed / (target - start)) * 100,
    finished: remaining === 0
  };
}

function formatProgress(progress, finished) {
  // Do not display 100% before the target is reached.
  const percent = finished ? 100 : Math.min(99.99, Math.floor(progress * 100) / 100);
  return percent.toFixed(2) + "%";
}

function formatExamDate(timestamp, timeZone, showWeekday) {
  const formatter = new Intl.DateTimeFormat("ja-JP", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23"
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(timestamp).map(({ type, value }) => [type, value])
  );
  const weekday = showWeekday ? "（" + parts.weekday + "）" : " ";

  return parts.year + "年" + parts.month + "月" + parts.day + "日" +
    weekday + Number(parts.hour) + "時" + parts.minute + "分";
}

function setDate(element, date, timeZone, showWeekday) {
  element.dateTime = date;
  element.textContent = formatExamDate(Date.parse(date), timeZone, showWeekday);
}

function renderCountdown(document, state, completionMessage) {
  for (const unit of TIME_UNITS) {
    document.getElementById(unit).textContent = String(state[unit]).padStart(2, "0");
  }

  document.getElementById("progress").value = state.progress;
  document.getElementById("percent").textContent = formatProgress(state.progress, state.finished);

  const message = document.getElementById("message");
  const nextMessage = state.finished ? completionMessage : "";
  if (message.textContent !== nextMessage) {
    message.textContent = nextMessage;
  }
}

function startCountdown(document, window, config, clock = Date.now) {
  const start = Date.parse(config.start);
  const target = Date.parse(config.target);
  calculateCountdown(clock(), start, target);

  setDate(document.getElementById("target-date"), config.target, config.timeZone, true);
  setDate(document.getElementById("start-date"), config.start, config.timeZone, false);

  let timerId;

  function refresh() {
    window.clearTimeout(timerId);

    // Read the clock instead of decrementing a counter: hidden tabs may delay timers.
    const now = clock();
    const state = calculateCountdown(now, start, target);
    renderCountdown(document, state, config.message);

    const fraction = ((now % MILLISECONDS_PER_SECOND) + MILLISECONDS_PER_SECOND) %
      MILLISECONDS_PER_SECOND;
    timerId = window.setTimeout(refresh, MILLISECONDS_PER_SECOND - fraction);
  }

  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
  refresh();

  return function stopCountdown() {
    window.clearTimeout(timerId);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
    window.removeEventListener("focus", refresh);
  };
}

function setupFullscreen(document) {
  const button = document.getElementById("fullscreen");
  const notice = document.getElementById("notice");
  const root = document.documentElement;

  function syncButton() {
    const isFullscreen = Boolean(document.fullscreenElement);
    button.textContent = isFullscreen ? "全画面表示を終了" : "全画面表示";
    button.setAttribute("aria-pressed", String(isFullscreen));
  }

  syncButton();

  if (!document.fullscreenEnabled ||
      typeof root.requestFullscreen !== "function" ||
      typeof document.exitFullscreen !== "function") {
    button.disabled = true;
    notice.textContent = "このブラウザは全画面表示に対応していません。";
    return;
  }

  button.addEventListener("click", async function toggleFullscreen() {
    button.disabled = true;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await root.requestFullscreen();
      }
      notice.textContent = "";
    } catch (error) {
      notice.textContent = "全画面表示を切り替えられませんでした。";
    } finally {
      syncButton();
      button.disabled = false;
    }
  });

  document.addEventListener("fullscreenchange", syncButton);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateCountdown, formatProgress, formatExamDate, startCountdown, setupFullscreen };
} else {
  startCountdown(document, window, COUNTDOWN_CONFIG);
  setupFullscreen(document);
}
