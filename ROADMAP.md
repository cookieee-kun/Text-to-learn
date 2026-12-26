# Text-to-Learn implementation plan

The Hackathon Roadmap combines a core syllabus generator with enhancements and showcase ideas. Use the requested TypeScript stack, Tailwind and shadcn/ui in place of the PDF's UI examples. Build the usable syllabus before media features. Each row is a separate approval gate. Run existing checks plus the listed verification, report results and suggest a commit before continuing.

| Step | Deliverable | Verification |
| --- | --- | --- |
| 1 | Initialize npm workspaces, React/Vite shell, Tailwind, shadcn configuration, Express liveness endpoint and strict TypeScript | Clean install, typecheck, HTTP test, production builds and local smoke checks |
| 2 | Docker Compose MongoDB, persistent volume, Mongoose connection, Zod environment checks, readiness and graceful shutdown | Restart with saved data and simulate database outage |
| 3 | Auth0 SPA login, logout and API access token verification | Reject missing, expired and wrong-audience tokens |
| 4 | Course storage and owner-scoped create, list, read and delete endpoints using fixture outlines | Round-trip ordered syllabus, reject invalid sizes and cross-user access, verify deletion cleanup |
| 5 | Responsive shadcn/ui course library, routed syllabus and sidebar with fixture data | Test deep links, keyboard navigation, mobile layout, empty and error states |
| 6 | Topic form and server-side Gemini outline generation with automatic saving | Test valid and malformed responses, retries, quotas and reload without regeneration |
| 7 | Generate a lesson on first open, persist validated blocks, render headings, prose, code, resources and interactive MCQs, track completion | Test simultaneous opens, failed generation recovery, repeat visits and quiz feedback |
| 8 | Resolve video queries server-side via YouTube Data API and embed playable results | Test cache hits, no results and quota failure without losing lesson text |
| 9 | On-demand Hinglish explanations and Gemini TTS playback | Test transcript fallback, replay and invalidation after edits |
| 10 | Export individual lessons as printable PDFs | Inspect multi-page code, multilingual text, readings and quizzes |
| 11 | GitHub Actions checks and gated delivery to Vercel and Render with hosted MongoDB | Verify production origins, Auth0 callbacks, secrets, monitoring, rollback and end-to-end flow |
| 12 | Final README, live links, architecture walkthrough and five-minute demo | Reproduce setup from a clean checkout and rehearse prompt through saved lesson |

## Design decisions

- Keep one Express application. Route handlers deal with HTTP, feature services coordinate generation and persistence, and provider modules isolate Gemini and YouTube calls. Introduce shared Zod contracts when both apps consume course data.
- Embed the bounded outline in one course document with stable module and lesson IDs. This avoids synchronizing the PDF's two-way references. Store detailed lessons separately so library reads stay small. Derive ownership from verified Auth0 identity and enforce it before accessing any child resource.
- Require a title, description, 3–6 ordered modules and 3–5 lessons per module with objectives, key topics and suggested readings. Prefer reading titles over unverified URLs. Validate model output with Zod before saving. Use a schema per block type in place of unrestricted Mixed content. Render data as text and components, never executable markup.
- Opening a lesson requests generation explicitly via POST. Use a unique course, lesson and revision key with an atomic claim and expiry. Concurrent callers see pending status and reuse the result. Bound provider timeouts, retries and per-user spend. Cache media by content revision and language. Introduce a worker only if request duration warrants it.
- Keep provider keys in server environment variables. Only expose public configuration to Vite. Test with provider fixtures by default and run controlled live checks when credentials are available.
