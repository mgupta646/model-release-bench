"""Generate real paired JSONL from two installed local Ollama models."""
import argparse
import json
import time
import urllib.request

def classify(model, text):
    payload = dict(model=model, stream=False, options=dict(temperature=0),
                   prompt="Return one label only: billing, privacy, access or export. Ticket: " + text)
    request = urllib.request.Request("http://localhost:11434/api/generate",
                                     json.dumps(payload).encode(), {"Content-Type": "application/json"})
    start = time.monotonic()
    with urllib.request.urlopen(request, timeout=180) as response:
        answer = json.load(response)["response"].strip()
    return answer or "[empty]", round((time.monotonic() - start) * 1000)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for name in ("baseline", "candidate", "tickets"):
        parser.add_argument(name)
    args = parser.parse_args()
    with open(args.tickets, encoding="utf8") as source:
        for i, line in enumerate(source):
            case = json.loads(line)
            text = case.pop("text")
            # Alternate order to distribute cold starts across runs.
            models = [("a", args.baseline), ("b", args.candidate)]
            for key, model in models[::(-1 if i % 2 else 1)]:
                case[key], case["ms" + key.upper()] = classify(model, text)
            print(json.dumps(case), flush=True)
