import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main className="grid min-h-dvh place-items-center bg-stone-50 px-6 text-center">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-teal-900">Text-to-Learn</h1>
        <p className="mt-3 text-stone-600">AI-powered course generator</p>
      </div>
    </main>
  </StrictMode>,
);
