import test from "node:test";
import assert from "node:assert/strict";
import { parse, sample, assess } from "./engine";
test("duplicate cases rejected", () =>
  assert.throws(() =>
    parse([1, 2].map(() => JSON.stringify(sample[0])).join("\n")),
  ));
test("ties have zero paired change", () => {
  const r = assess(sample.map((x) => ({ ...x, b: x.a })));
  assert.equal(r.high, 0);
  assert.equal(r.low, 0);
});
test("positive mean does not imply zero regressions", () => {
  const r = assess(sample);
  assert.ok(r.a < r.b);
  assert.equal(r.regressions.length, 5);
});
