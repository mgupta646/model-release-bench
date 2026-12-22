import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <main>
    <nav>
      ▣　 RELEASE BENCH　 /　 model diagnostics <small>JSONL</small>
    </nav>
    <App />
    <footer>
      Mehul Gupta{" "}
      <a href="https://github.com/mgupta646/model-release-bench">
        Source and methods ↗
      </a>
    </footer>
  </main>,
);
