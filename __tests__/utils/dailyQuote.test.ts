import { parseZenQuote } from "@/utils/dailyQuote";

describe("parseZenQuote", () => {
  it("reads the first quote of a ZenQuotes response", () => {
    const response = [{ q: " Be here now. ", a: " Ram Dass ", h: "<blockquote>…</blockquote>" }];
    expect(parseZenQuote(response)).toEqual({
      quoteText: "Be here now.",
      quoteAuthor: "Ram Dass",
      source: "zenquotes",
    });
  });

  it("throws on a response without a quote", () => {
    expect(() => parseZenQuote([])).toThrow();
    expect(() => parseZenQuote({})).toThrow();
    expect(() => parseZenQuote(null)).toThrow();
    expect(() => parseZenQuote([{ q: "", a: "Someone" }])).toThrow();
    expect(() => parseZenQuote([{ q: "Text", a: 3 }])).toThrow();
  });

  it("throws on the rate-limit message ZenQuotes sends in place of a quote", () => {
    const response = [{ q: "Too many requests. Obtain an auth key for unlimited access.", a: "zenquotes.io" }];
    expect(() => parseZenQuote(response)).toThrow();
  });
});
