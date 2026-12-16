import { describe, expect, it } from "vitest";
import { durationFromSeconds, durationToSeconds } from "../duration";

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
