"use strict";

const COUNTDOWN_CONFIG = Object.freeze({
  start: "2026-02-08T09:30:00+09:00",
  target: "2027-02-14T09:30:00+09:00",
  timeZone: "Asia/Tokyo",
  message: "時はすでに過ぎました。"
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = COUNTDOWN_CONFIG;
}
