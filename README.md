# Release Bench

[Open live demo](https://mgupta646.github.io/model-release-bench/) · [Build and tests](https://github.com/mgupta646/model-release-bench/actions) · [Core logic](src/engine.ts)

**A release check for support classification models.** Paste paired JSON lines or inspect 80 simulated examples. Find cases the candidate broke even as aggregate accuracy improved.

## Working with your data

Load a JSONL file from the Python runner. Select any of the first 500 cases to compare outputs and latency, including unchanged failures. The summary and export cover the full input.

## Method

A pair shares a unique case ID and target label. The scorer trims and lowercases both outputs, checks exact matches, computes nearest rank p95 latency and resamples paired accuracy differences 1,000 times with a fixed seed. Release requires a positive lower percentile bound, latency within budget and regressions within tolerance. Export retains failures and threshold choices.

## Compare local models

With Ollama running and two models already installed, replace the model names in this example. Python uses localhost only.

```sh
python3 scripts/compare.py baseline_name candidate_name tickets.jsonl > runs.jsonl
```

Paste runs.jsonl into Import paired runs. The bundled fictional tickets demonstrate the format. The browser also accepts independent runs with id, category, expected, a, b, msA and msB fields.

Latency includes model loading. Alternating order reduces one source of bias. Use warmed models and repeated runs for performance claims. The bootstrap assumes independent cases and can be unstable on small datasets. These examples demonstrate mechanics only. No hosted model results are claimed.

## Run locally

Use Node.js 24. The application uses TypeScript, React and Vite. No API key is required.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` for a static bundle. GitHub Actions checks tests and builds before publishing the main branch to Pages.

## More projects by Mehul Gupta

[Kepler Transit Lab](https://github.com/mgupta646/kepler-transit-lab) · [Relay](https://github.com/mgupta646/relay-support-graph) · [Echo Discovery](https://github.com/mgupta646/echo-discovery) · [Lift Lab](https://github.com/mgupta646/lift-experiment-lab)
