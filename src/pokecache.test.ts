import { Cache } from "./pokecache.js";
import { test, expect } from "vitest";

test.concurrent.each([
  {
    key: "https://example.com",
    val: "testdata",
    interval: 500, // 0.5 seconds
  },
  {
    key: "https://example.com/path",
    val: "moretestdata",
    interval: 1000, // 1 second
  },
])("Test Caching $interval ms", async ({ key, val, interval }) => {
  const cache = new Cache(interval);

  cache.add(key, val);
  const cached = cache.get(key);
  expect(cached).toBe(val);

  await new Promise((resolve) => setTimeout(resolve, interval * 2));
  const reaped = cache.get(key);
  expect(reaped).toBe(undefined);

  cache.stopReapLoop();
});


test("cache returns undefined for missing key", () => {
  const cache = new Cache(1000);

  const result = cache.get("does-not-exist");

  expect(result).toBeUndefined();
  cache.stopReapLoop();
});


test("cache overwrites values for the same key", () => {
  const cache = new Cache(1000);

  cache.add("k", "first");
  cache.add("k", "second");

  expect(cache.get("k")).toBe("second");
  cache.stopReapLoop();
});