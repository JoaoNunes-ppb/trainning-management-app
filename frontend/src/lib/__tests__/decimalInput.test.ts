import { describe, expect, it } from "vitest";
import { parseDecimalInput } from "@/lib/decimalInput";

describe("parseDecimalInput", () => {
  it("accepts dot and comma decimals with up to two fractional digits", () => {
    expect(parseDecimalInput("14.5")).toEqual({ valid: true, value: 14.5 });
    expect(parseDecimalInput("14,50")).toEqual({ valid: true, value: 14.5 });
    expect(parseDecimalInput("0")).toEqual({ valid: true, value: 0 });
  });

  it("treats an empty optional value as valid", () => {
    expect(parseDecimalInput("")).toEqual({ valid: true, value: null });
  });

  it.each(["-1", "14,555", "14.", "14,5.0", "14 kg", "1e2"])(
    "rejects invalid input %s",
    (input) => {
      expect(parseDecimalInput(input)).toEqual({ valid: false, value: null });
    },
  );
});
