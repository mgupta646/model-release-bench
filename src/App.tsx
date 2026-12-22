import { useMemo, useState } from "react";
import { assess, parse, sample } from "./engine";
import { Bar, Stats, Range, pct, Export } from "./ui";
export default function App() {
  const [rows, save] = useState(sample),
    [input, set] = useState(""),
    [error, warn] = useState(""),
    [budget, limit] = useState(750),
    [loss, max] = useState(0);
  const r = useMemo(() => assess(rows), [rows]);
  const reasons = [
    r.low <= 0 ? "Quality gain is uncertain." : "",
    r.p95B > budget ? "Latency exceeds budget." : "",
    r.regressions.length > loss
      ? "Too many previously correct cases failed."
      : "",
  ].filter(Boolean);
  return (
    <>
      <Stats
        items={{
          Release: reasons.length ? "Hold" : "Pass",
          "Baseline accuracy": pct(r.a),
          "Candidate accuracy": pct(r.b),
          "Candidate p95": r.p95B + " ms",
        }}
      />
      <div className="grid">
        <section>
          <h2>Release criteria</h2>
          <Range
            label="Latency ceiling"
            min={100}
            max={5000}
            step={50}
            unit=" ms"
            value={budget}
            set={limit}
          />
          <Range
            label="Allowed regressions"
            min={0}
            max={rows.length}
            value={loss}
            set={max}
          />
          <p>{reasons.join(" ") || "The candidate clears all three checks."}</p>
          <details>
            <summary>Import paired runs</summary>
            <p>Paste 2 to 5,000 unique JSON lines in this format.</p>
            <pre>{JSON.stringify(sample[0], null, 2)}</pre>
            <textarea
              aria-label="JSON lines"
              rows={5}
              value={input}
              onChange={(e) => set(e.target.value)}
            />
            <button
              onClick={() => {
                try {
                  save(parse(input));
                  warn("");
                  max(0);
                } catch {
                  warn("Check IDs, text fields and nonnegative latencies.");
                }
              }}
            >
              Evaluate
            </button>
            <p>{error}</p>
          </details>
          <Export name="evaluation" data={{ budget, loss, reasons, ...r }} />
        </section>
        <section>
          <small>
            {rows.length} paired cases ·{" "}
            {rows === sample ? "Simulated runs" : "Imported runs"}
          </small>
          <h2>What changed?</h2>
          <Bar
            label={"Baseline · " + r.p95A + " ms at p95"}
            value={r.p95A}
            max={Math.max(r.p95A, r.p95B, 1)}
          />
          <Bar
            label={"Candidate · " + r.p95B + " ms at p95"}
            value={r.p95B}
            max={Math.max(r.p95A, r.p95B, 1)}
          />
          <p>
            Accuracy change · {((r.b - r.a) * 100).toFixed(1)} percentage
            points. Paired bootstrap 95% interval from{" "}
            {(r.low * 100).toFixed(1)} to {(r.high * 100).toFixed(1)} points.
          </p>
          <h3>
            {r.wins.length} fixes / {r.regressions.length} regressions
          </h3>
          {r.regressions.slice(0, 20).map((x) => (
            <article key={x.id}>
              <strong>
                {x.id} · {x.category}
              </strong>
              <br />
              {x.a} → {x.b}
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
