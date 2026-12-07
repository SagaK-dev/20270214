"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const config = require("../config.js");
const {
  calculateCountdown,
  formatProgress,
  formatExamDate,
  startCountdown,
  setupFullscreen
} = require("../script.js");

const start = Date.parse(config.start);
const target = Date.parse(config.target);
const DAY = 86400000;
const at = (now) => calculateCountdown(now, start, target);

test("exam dates have explicit UTC offsets and span 371 days", () => {
  assert.equal(start, Date.parse("2026-02-08T00:30:00Z"));
  assert.equal(target, Date.parse("2027-02-14T00:30:00Z"));
  assert.equal(target - start, 371 * DAY);
  assert.deepEqual(at(start), {
    days: 371, hours: 0, minutes: 0, seconds: 0, progress: 0, finished: false
  });
});

test("progress is clamped and proportional to elapsed time", () => {
  assert.equal(at(start - 1).progress, 0);
  assert.equal(at(start + (target - start) / 2).progress, 50);
  assert.ok(Math.abs(at(start + DAY).progress - 100 / 371) < 1e-9);
  assert.equal(at(target + 1).progress, 100);
});

test("day, hour and minute boundaries", () => {
  assert.equal(at(target - DAY).days, 1);
  assert.equal(at(target - DAY - 1).seconds, 1);
  assert.equal(at(target - 3600000).hours, 1);
  assert.equal(at(target - 3600000).minutes, 0);
  assert.equal(at(target - 60000).minutes, 1);
  assert.equal(at(target - 60000).seconds, 0);
});

test("fractional seconds are rounded up", () => {
  assert.equal(at(target - 12345).seconds, 13);
  assert.equal(at(target - 1).seconds, 1);
  assert.equal(at(target - 1).finished, false);
});

test("target and later times display zero", () => {
  const expected = {
    days: 0, hours: 0, minutes: 0, seconds: 0, progress: 100, finished: true
  };
  assert.deepEqual(at(target), expected);
  assert.deepEqual(at(target + DAY), expected);
});

test("invalid timestamp or interval is rejected", () => {
  assert.throws(() => calculateCountdown(NaN, start, target), RangeError);
  assert.throws(() => calculateCountdown(start, target, start), RangeError);
  assert.throws(() => calculateCountdown(start, start, start), RangeError);
});

test("progress formatting never reaches 100% early", () => {
  assert.equal(formatProgress(0, false), "0.00%");
  assert.equal(formatProgress(12.345, false), "12.34%");
  assert.equal(formatProgress(99.99999, false), "99.99%");
  assert.equal(formatProgress(100, true), "100.00%");
});

test("date labels are generated in JST", () => {
  assert.equal(formatExamDate(target, config.timeZone, true), "2027年2月14日（日）9時30分");
  assert.equal(formatExamDate(start, config.timeZone, false), "2026年2月8日 9時30分");
});

function eventTarget() {
  const listeners = new Map();
  return {
    addEventListener(name, listener) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(listener);
    },
    removeEventListener(name, listener) {
      listeners.get(name)?.delete(listener);
    },
    emit(name) {
      return Promise.all(Array.from(listeners.get(name) || [], listener => listener()));
    }
  };
}

function createFixture() {
  const nodes = new Map();
  for (const id of [
    "days", "hours", "minutes", "seconds", "progress", "percent",
    "message", "fullscreen", "notice", "target-date", "start-date"
  ]) {
    nodes.set(id, {
      ...eventTarget(),
      textContent: "",
      value: 0,
      disabled: false,
      attributes: {},
      setAttribute(name, value) { this.attributes[name] = value; }
    });
  }

  const timers = new Map();
  let nextTimerId = 0;
  const document = {
    ...eventTarget(),
    getElementById: (id) => nodes.get(id),
    documentElement: {},
    fullscreenEnabled: false,
    fullscreenElement: null
  };
  const window = {
    ...eventTarget(),
    setTimeout(callback, delay) {
      const id = ++nextTimerId;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); }
  };

  function tick() {
    const [id, timer] = timers.entries().next().value;
    timers.delete(id);
    timer.callback();
  }

  return { document, window, nodes, timers, tick };
}

test("initial render, delayed tick and visibility recovery use the clock", async () => {
  const f = createFixture();
  let now = target - 10000;
  const stop = startCountdown(f.document, f.window, config, () => now);

  assert.equal(f.nodes.get("seconds").textContent, "10");
  assert.equal(f.nodes.get("target-date").dateTime, config.target);
  assert.equal(f.nodes.get("start-date").dateTime, config.start);
  now = target - 7000;
  f.tick();
  assert.equal(f.nodes.get("seconds").textContent, "07");

  now = target - 1000;
  await f.document.emit("visibilitychange");
  assert.equal(f.nodes.get("seconds").textContent, "01");
  assert.equal(f.nodes.get("percent").textContent, "99.99%");
  stop();
});

test("focus and pageshow do not register duplicate timers", async () => {
  const f = createFixture();
  const stop = startCountdown(f.document, f.window, config, () => target - 12345);
  assert.equal(f.timers.size, 1);
  assert.equal([...f.timers.values()][0].delay, 345);
  await f.window.emit("focus");
  await f.window.emit("pageshow");
  assert.equal(f.timers.size, 1);
  stop();
  assert.equal(f.timers.size, 0);
  await f.window.emit("focus");
  await f.document.emit("visibilitychange");
  assert.equal(f.timers.size, 0);
});

test("completion and clock correction update the message", async () => {
  const f = createFixture();
  let now = target - 1;
  const stop = startCountdown(f.document, f.window, config, () => now);
  now = target;
  await f.window.emit("pageshow");
  assert.equal(f.nodes.get("seconds").textContent, "00");
  assert.equal(f.nodes.get("message").textContent, config.message);
  assert.equal(f.nodes.get("percent").textContent, "100.00%");
  now = target - 2000;
  await f.window.emit("focus");
  assert.equal(f.nodes.get("message").textContent, "");
  assert.equal(f.nodes.get("seconds").textContent, "02");
  stop();
});

test("fresh mount calculates the remaining time", () => {
  const f = createFixture();
  const stop = startCountdown(f.document, f.window, config, () => target - 12345);
  assert.equal(f.nodes.get("seconds").textContent, "13");
  stop();
});

test("fullscreen is disabled on unsupported browsers", () => {
  const f = createFixture();
  setupFullscreen(f.document);
  assert.equal(f.nodes.get("fullscreen").disabled, true);
  assert.ok(f.nodes.get("notice").textContent);
});

test("fullscreen entry, exit and external exit synchronize the button", async () => {
  const f = createFixture();
  const doc = f.document;
  doc.fullscreenEnabled = true;
  doc.documentElement.requestFullscreen = async () => {
    doc.fullscreenElement = doc.documentElement;
  };
  doc.exitFullscreen = async () => { doc.fullscreenElement = null; };
  setupFullscreen(doc);
  const button = f.nodes.get("fullscreen");
  await button.emit("click");
  assert.equal(button.attributes["aria-pressed"], "true");
  await button.emit("click");
  assert.equal(button.attributes["aria-pressed"], "false");
  await button.emit("click");
  doc.fullscreenElement = null;
  await doc.emit("fullscreenchange");
  assert.equal(button.attributes["aria-pressed"], "false");
});

test("fullscreen rejection restores the control", async () => {
  const f = createFixture();
  f.document.fullscreenEnabled = true;
  f.document.documentElement.requestFullscreen = async () => { throw new Error("Denied"); };
  f.document.exitFullscreen = async () => {};
  setupFullscreen(f.document);
  const button = f.nodes.get("fullscreen");
  await button.emit("click");
  assert.equal(button.disabled, false);
  assert.equal(button.attributes["aria-pressed"], "false");
  assert.ok(f.nodes.get("notice").textContent);
});

test("mixed time units preserve their individual values", () => {
  const remaining = (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
  const state = at(target - remaining);
  assert.deepEqual([state.days, state.hours, state.minutes, state.seconds], [2, 3, 4, 5]);
});

test("rendered progress matches the midpoint and pre-start boundary", async () => {
  const f = createFixture();
  let now = start + (target - start) / 2;
  const stop = startCountdown(f.document, f.window, config, () => now);
  assert.equal(f.nodes.get("progress").value, 50);
  assert.equal(f.nodes.get("percent").textContent, "50.00%");
  now = start - 1000;
  await f.window.emit("focus");
  assert.equal(f.nodes.get("progress").value, 0);
  assert.equal(f.nodes.get("percent").textContent, "0.00%");
  stop();
});
