import { getAdjacentTab } from "@/utils/tabs";

const TABS = [ "index", "journal", "focus", "games", "settings" ] as const;

describe("getAdjacentTab", () => {
  it("moves to the next tab on a swipe left", () => {
    expect(getAdjacentTab(TABS, "index", 1)).toBe("journal");
    expect(getAdjacentTab(TABS, "games", 1)).toBe("settings");
  });

  it("moves to the previous tab on a swipe right", () => {
    expect(getAdjacentTab(TABS, "journal", -1)).toBe("index");
  });

  it("wraps around at both ends", () => {
    expect(getAdjacentTab(TABS, "index", -1)).toBe("settings");
    expect(getAdjacentTab(TABS, "settings", 1)).toBe("index");
  });

  it("returns null for an unknown tab or a single tab", () => {
    expect(getAdjacentTab(TABS, "profile" as never, 1)).toBeNull();
    expect(getAdjacentTab([ "index" ], "index", 1)).toBeNull();
  });
});
