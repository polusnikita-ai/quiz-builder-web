import { describe, expect, it } from "vitest";
import {
  SERVER_URL_KEY,
  clearServerUrl,
  getSavedServerUrl,
  normalizeServerUrl,
  saveServerUrl,
} from "../src/utils/storage.js";

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, val) => data.set(key, String(val)),
    removeItem: (key) => data.delete(key),
  };
}

describe("normalizeServerUrl", () => {
  it("adds http:// when protocol is omitted and trims trailing slashes", () => {
    expect(normalizeServerUrl("localhost:8000/")).toBe("http://localhost:8000");
    expect(normalizeServerUrl("  127.0.0.1:8000/// ")).toBe("http://127.0.0.1:8000");
  });

  it("preserves explicit http/https protocol", () => {
    expect(normalizeServerUrl("https://quiz.example.com/")).toBe(
      "https://quiz.example.com"
    );
  });

  it("returns empty string for blank input", () => {
    expect(normalizeServerUrl("   ")).toBe("");
  });
});

describe("localStorage server URL persistence", () => {
  it("saves, reads, and clears the server URL", () => {
    const store = createMemoryStorage();
    expect(getSavedServerUrl(store)).toBe("");

    const saved = saveServerUrl("localhost:8000", store);
    expect(saved).toBe("http://localhost:8000");
    expect(store.getItem(SERVER_URL_KEY)).toBe("http://localhost:8000");
    expect(getSavedServerUrl(store)).toBe("http://localhost:8000");

    clearServerUrl(store);
    expect(getSavedServerUrl(store)).toBe("");
  });

  it("throws when saving an empty URL", () => {
    const store = createMemoryStorage();
    expect(() => saveServerUrl("", store)).toThrow();
  });
});
