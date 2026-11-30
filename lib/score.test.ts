import assert from "node:assert/strict";
import { test } from "node:test";
import { hardModeError, letterMarks, score } from "./score.ts";

test("exact and present letters", () => {
  assert.deepEqual(score("crane", "cargo"), ["gold", "gem", "gem", "rock", "rock"]);
});
test("repeated guess letter only counts as many times as in the answer", () => {
  assert.deepEqual(score("speed", "abide"), ["rock", "rock", "gem", "rock", "gem"]);
  assert.deepEqual(score("eerie", "there"), ["gem", "rock", "gem", "rock", "gold"]);
});
test("gold letters use up their count before gems", () => {
  assert.deepEqual(score("lolly", "hello"), ["rock", "gem", "gold", "gold", "rock"]);
});
test("win is all gold", () => {
  assert.ok(score("drill", "drill").every((m) => m === "gold"));
});
test("keyboard keeps the best mark", () => {
  assert.equal(letterMarks(["toast", "start"], "trust").t, "gold");
});
test("hard mode keeps gold in place and reuses gems", () => {
  assert.equal(hardModeError("plumb", ["crane"], "cargo")?.startsWith("Letter 1"), true);
  assert.equal(hardModeError("chart", ["crane"], "cargo"), null);
  assert.match(hardModeError("cloud", ["crane"], "cargo") ?? "", /contain/);
});
