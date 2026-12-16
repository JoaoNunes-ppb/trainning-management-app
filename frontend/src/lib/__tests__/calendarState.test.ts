import { describe, expect, it } from "vitest";
import {
  parseCalendarState,
  serializeCalendarState,
  type CalendarState,
} from "../calendarState";

describe("calendarState", () => {
  const now = new Date(2026, 11, 16, 12);

  it("uses today, week, and myAthletes when values are missing", () => {
    expect(parseCalendarState(new URLSearchParams(), now)).toEqual({
      date: "2026-12-16",
      scale: "week",
      view: "myAthletes",
    });
  });

  it("parses valid December 2026 values and keeps athlete IDs for every view", () => {
    expect(
      parseCalendarState(
        new URLSearchParams(
          "date=2026-12-31&scale=month&view=all&athlete=athlete-42",
        ),
        now,
      ),
    ).toEqual({
      date: "2026-12-31",
      scale: "month",
      view: "all",
      athlete: "athlete-42",
    });
  });

  it("defaults invalid scale, view, and calendar dates independently", () => {
    expect(
      parseCalendarState(
        new URLSearchParams(
          "date=2026-02-29&scale=quarter&view=mine",
        ),
        now,
      ),
    ).toEqual({
      date: "2026-12-16",
      scale: "week",
      view: "myAthletes",
    });
  });

  it.each(["2026-2-03", "2026-04-31", "2026-00-10", "not-a-date"])(
    "rejects invalid date %s",
    (date) => {
      expect(
        parseCalendarState(new URLSearchParams({ date }), now).date,
      ).toBe("2026-12-16");
    },
  );

  it("round-trips the complete calendar state", () => {
    const state: CalendarState = {
      date: "2026-12-24",
      scale: "day",
      view: "byAthlete",
      athlete: "athlete-123",
    };

    expect(parseCalendarState(serializeCalendarState(state), now)).toEqual(
      state,
    );
  });

  it("omits an absent athlete and preserves a nonempty ID outside byAthlete view", () => {
    const params = serializeCalendarState({
      date: "2026-12-01",
      scale: "week",
      view: "myAthletes",
      athlete: "athlete-7",
    });

    expect(params.get("athlete")).toBe("athlete-7");
    expect(
      parseCalendarState(
        new URLSearchParams("date=2026-12-01&scale=week&view=all"),
        now,
      ),
    ).not.toHaveProperty("athlete");
  });

  it("omits whitespace-only athlete IDs when parsing and serializing", () => {
    expect(
      parseCalendarState(
        new URLSearchParams("date=2026-12-01&scale=week&view=all&athlete=%20%20"),
        now,
      ),
    ).not.toHaveProperty("athlete");

    const params = serializeCalendarState({
      date: "2026-12-01",
      scale: "week",
      view: "all",
      athlete: "  ",
    });

    expect(params.has("athlete")).toBe(false);
  });

  it("trims athlete IDs when parsing and serializing", () => {
    expect(
      parseCalendarState(
        new URLSearchParams(
          "date=2026-12-01&scale=week&view=all&athlete=%20athlete-7%20",
        ),
        now,
      ).athlete,
    ).toBe("athlete-7");

    const params = serializeCalendarState({
      date: "2026-12-01",
      scale: "week",
      view: "all",
      athlete: " athlete-7 ",
    });

    expect(params.get("athlete")).toBe("athlete-7");
  });
});
