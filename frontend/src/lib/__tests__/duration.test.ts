import { describe, expect, it } from "vitest";
import { durationFromSeconds, durationToSeconds, formatDuration } from "../duration";

describe("duration display", () => {
  it("formats with at most 2 decimals and no trailing zeros", () => {
    expect(formatDuration(95, "MINUTES")).toBe("1.58");
    expect(formatDuration(90, "MINUTES")).toBe("1.5");
    expect(formatDuration(120, "MINUTES")).toBe("2");
    expect(formatDuration(45, "SECONDS")).toBe("45");
  });

  it("keeps full precision for edit values so open/save does not change seconds", () => {
    expect(durationToSeconds(durationFromSeconds(95, "MINUTES").toString(), "MINUTES")).toBe(95);
  });
});

describe("duration conversion", () => {
  it("converts minutes to stored seconds and back", () => {
    expect(durationToSeconds("2", "MINUTES")).toBe(120);
    expect(durationFromSeconds(120, "MINUTES")).toBe(2);
    expect(durationToSeconds(durationFromSeconds(121, "MINUTES").toString(), "MINUTES")).toBe(121);
  });

  it("keeps seconds unchanged and rejects values that cannot be stored", () => {
    expect(durationToSeconds("120", "SECONDS")).toBe(120);
    expect(durationFromSeconds(120, "SECONDS")).toBe(120);
    expect(durationToSeconds("0.001", "MINUTES")).toBeNull();
    expect(durationToSeconds("-1", "SECONDS")).toBeNull();
    expect(durationToSeconds("2147483648", "SECONDS")).toBeNull();
  });
});
