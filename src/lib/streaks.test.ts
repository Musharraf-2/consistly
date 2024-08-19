import { describe, it, expect } from "vitest";
import { computeStreaks } from "./streaks";

describe("computeStreaks — DAILY", () => {
  it("returns zero for no completions", () => {
    expect(computeStreaks([], { frequency: "DAILY", today: "2026-06-24" })).toEqual({
      current: 0,
      longest: 0,
    });
  });

  it("counts a consecutive run ending today", () => {
    const days = ["2026-06-22", "2026-06-23", "2026-06-24"];
    expect(computeStreaks(days, { frequency: "DAILY", today: "2026-06-24" })).toEqual({
      current: 3,
      longest: 3,
    });
  });

  it("keeps the streak alive when today isn't done yet (grace day)", () => {
    const days = ["2026-06-22", "2026-06-23"];
    expect(computeStreaks(days, { frequency: "DAILY", today: "2026-06-24" })).toEqual({
      current: 2,
      longest: 2,
    });
  });

  it("breaks the current streak after a missed day", () => {
    const days = ["2026-06-20", "2026-06-21"]; // gap before today
    expect(computeStreaks(days, { frequency: "DAILY", today: "2026-06-24" })).toEqual({
      current: 0,
      longest: 2,
    });
  });

  it("tracks the longest run separate from the current run", () => {
    const days = [
      "2026-06-01",
      "2026-06-02",
      "2026-06-03",
      "2026-06-04", // longest = 4
      "2026-06-23",
      "2026-06-24", // current = 2
    ];
    expect(computeStreaks(days, { frequency: "DAILY", today: "2026-06-24" })).toEqual({
      current: 2,
      longest: 4,
    });
  });
});

describe("computeStreaks — WEEKLY", () => {
  it("counts consecutive successful weeks", () => {
    // target 2/week. Three consecutive ISO weeks each with 2 completions.
    const days = [
      "2026-06-08", "2026-06-09", // week A
      "2026-06-15", "2026-06-16", // week B
      "2026-06-22", "2026-06-23", // week C (current week of 2026-06-24)
    ];
    expect(
      computeStreaks(days, { frequency: "WEEKLY", targetPerPeriod: 2, today: "2026-06-24" })
    ).toEqual({ current: 3, longest: 3 });
  });

  it("does not count a week that misses the target", () => {
    const days = [
      "2026-06-08", "2026-06-09", // week A ok (2)
      "2026-06-15", // week B only 1 -> fails target 2
      "2026-06-22", "2026-06-23", // current week ok
    ];
    expect(
      computeStreaks(days, { frequency: "WEEKLY", targetPerPeriod: 2, today: "2026-06-24" })
    ).toEqual({ current: 1, longest: 1 });
  });

  it("applies grace to the in-progress current week", () => {
    // Current week (of 2026-06-24) not yet at target, last week was successful.
    const days = [
      "2026-06-15", "2026-06-16", // last week ok
      "2026-06-22", // current week only 1 so far
    ];
    expect(
      computeStreaks(days, { frequency: "WEEKLY", targetPerPeriod: 2, today: "2026-06-24" })
    ).toEqual({ current: 1, longest: 1 });
  });
});
