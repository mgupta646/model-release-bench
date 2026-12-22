export type Run = {
  id: string;
  category: string;
  expected: string;
  a: string;
  b: string;
  msA: number;
  msB: number;
};
export const sample: Run[] = Array.from({ length: 80 }, (_, i) => {
  const expected = ["billing", "access", "privacy", "export"][i % 4];
  return {
    id: "case " + (i + 1),
    category: expected,
    expected,
    a: i % 5 ? " " + expected : "other",
    b: i % 13 ? " " + expected : "other",
    msA: 300 + ((i * 13) % 310),
    msB: 240 + ((i * 17) % 490),
  };
});
export function parse(input: string): Run[] {
  const rows = input
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  if (
    rows.length < 2 ||
    rows.length > 5000 ||
    new Set(rows.map((r) => r.id)).size !== rows.length ||
    rows.some(
      (r) =>
        !["id", "category", "expected", "a", "b"].every(
          (k) => typeof r[k] === "string" && r[k].trim(),
        ) || ![r.msA, r.msB].every((t) => Number.isFinite(t) && t >= 0),
    )
  )
    throw Error("Invalid pairs");
  return rows;
}
export function assess(rows: Run[]) {
  const match = (x: string, y: string) =>
    Number(x.trim().toLowerCase() === y.trim().toLowerCase());
  const scores = rows.map((r) => ({
    ...r,
    first: match(r.a, r.expected),
    second: match(r.b, r.expected),
  }));
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const changes = scores.map((r) => r.second - r.first);
  let seed = 457;
  const draws = Array.from({ length: 1000 }, () => {
    let sum = 0;
    for (let i = 0; i < changes.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      sum += changes[Math.floor((seed / 4294967296) * changes.length)];
    }
    return sum / changes.length;
  }).sort((a, b) => a - b);
  const p95 = (key: "msA" | "msB") =>
    rows.map((r) => r[key]).sort((a, b) => a - b)[
      Math.ceil(0.95 * rows.length) - 1
    ];
  return {
    a: mean(scores.map((r) => r.first)),
    b: mean(scores.map((r) => r.second)),
    low: draws[24],
    high: draws[974],
    p95A: p95("msA"),
    p95B: p95("msB"),
    regressions: scores.filter((r) => r.first > r.second),
    wins: scores.filter((r) => r.second > r.first),
  };
}
