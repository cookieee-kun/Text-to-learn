# Text-to-Learn · Hackathon Roadmap

Follow the original 13 milestones in Hackathon Roadmap.pdf. Use TypeScript and TSX in place of JavaScript and JSX. Keep the PDF's explicit choices, examples and optional extensions distinct. At each milestone, verify the deliverables, report any remaining gaps, suggest a commit and wait for approval. Push only on explicit request.

## 1. Project conception and prototype thinking

**Plan defined.** A learner enters a topic, saves a syllabus and reopens individual lessons for text, code, videos, quizzes, Hinglish explanations and PDF downloads. Each course has a title, description and 3–6 modules of 3–5 lessons each. Each lesson includes objectives, key topics and suggested readings or external resources.

Plan the home page at / for course creation and listing, /login and /signup for Auth0 redirects, /course/:id for the overview and /lesson/:id for a lesson with downloads. Include PromptForm, SidebarNavigation, LessonRenderer and DownloadButton. Implement these in their respective milestones below.

## 2. Backend setup

**Implemented and tested locally.** Verify the Express entry point server.ts and the documented routes, controllers, middlewares, models, services, utils and config folders. Routes define endpoints, controllers handle route logic, middleware handles authentication, validation and errors, and services handle external integrations. The current server/src tree also contains dao, types and validators. Validation runs in middleware and the DAO handles persistence. Test startup, environment configuration, database connectivity and HTTP error handling.

## 3. Frontend setup

**Implemented.** Keep React, Vite, React Router DOM and Tailwind CSS, which the PDF lists as a UI framework option. Align client/src with components, pages, hooks, context, utils, App.tsx, main.tsx and index.css. Check provider placement, reusable components and a production build. Use React Router v6 as specified in step 7. The installed version is v6.

## 4. Authentication (Auth0 integration)

**Implemented with local tests.** Keep Auth0Provider, useAuth0, loginWithRedirect, logout and bearer tokens. Check silent renewal, route protection and redirect handling. Use Auth0 JWT validation middleware, fetch /userinfo and populate req.user with email, name and sub. Live profile retrieval still needs a signed-in session. Test invalid tokens, profile retrieval, login, logout and user isolation. The PDF gives /api/save-course and /api/user-courses as examples for authenticated routes.

## 5. Database schema design

**Implemented and tested against local MongoDB.** Replace the embedded outline design with the PDF's three referenced Mongoose models. The inspected local database had no courses. Startup refuses legacy embedded records until migrated.

- Course has title, description, creator from Auth0 sub, ordered Module ObjectId references, trimmed tags and timestamps.
- Module has title, required course reference, ordered Lesson ObjectId references and timestamps.
- Lesson has title, required content array of Schema.Types.Mixed blocks, isEnriched defaulting to false and a parent module reference.

Verify ordered retrieval, ownership, both directions of references and deletion cleanup. Users are identified through Auth0.

## 6. Lesson rendering (frontend components)

**Implemented with fixture content.** Render JSON content through components/LessonRenderer.tsx and components/blocks/{HeadingBlock,ParagraphBlock,CodeBlock,VideoBlock,MCQBlock}.tsx. Verify each type with fixtures, including code formatting and quiz interaction. Video searches link out until step 9.

## 7. React Router and sidebar layout

**Implemented.** Use React Router v6. App.tsx contains the persistent sidebar, topbar and Outlet. Define nested routes in main.tsx or a dedicated routing file. Include the home index and /courses/:courseId/module/:moduleIndex/lesson/:lessonIndex. Support the step 1 entry paths and use Auth0 redirects for authentication. Add LoadingSpinner and ErrorMessage for loading, invalid input and API failures. Verify direct URLs, reloads, mobile navigation and keyboard use.

## 8. AI prompt design (course and lesson generation)

**Implemented. Live outline and lesson generation verified separately using Gemini 3.1 Flash Lite.** PromptForm submits a free-form topic to the authenticated API. MongoDB integration tests use simulated provider responses. generateCoursePrompt(topic) returns raw JSON containing title, description, tags and progressive modules with lesson titles. Persist the outline before generating details. generateLessonPrompt(course, module, lesson) uses the three titles on demand and returns title, objectives and content. Include key topics, suggested resources, a video query, relevant code only and 4–5 concluding MCQs with correct-answer explanations. Verify JSON structure, counts, failure handling and retrieval of stored lessons.

## 9. Video generation (YouTube API integration)

**Implemented and tested with mocked YouTube responses. Live playback still needs a configured server key.** Use the query field specified in steps 8–9 for video blocks. VideoBlock calls /api/youtube?query=... on the backend. Search YouTube Data API v3 with q, type=video, videoEmbeddable=true and 1–3 results. Return a video ID or embed URL for an iframe. Verify playback and empty results. Keep the key server-side as required by step 9.

## 10. Multilingual lesson explanation (Hinglish)

**Pending.** On request, translate English lesson text to contextual Hinglish with Gemini. Generate speech with Gemini TTS and return WAV audio for playback or download. Test both paths and translation failures.

## 11. Download lesson as PDF

**Pending.** Implement LessonPDFExporter.tsx with a download button, a hidden styled lesson rendered through a React ref, html2canvas and jsPDF. Verify typography, dark theme styling, bold text, newlines, code blocks, MCQs and page breaks.

## 12. Hosting and deployment

**Pending.** Use feature branches and pull requests, GitHub Actions for build, test and deployment, Render for server and Vercel for client. Compile TypeScript before starting Node. Configure PORT, MONGO_URI, AUTH0_ISSUER, AUTH0_AUDIENCE, GEMINI_API_KEY and YOUTUBE_API_KEY on Render. Configure public Auth0 settings and VITE_API_URL on Vercel. Reconcile local environment names before deployment. Step 12 also lists a VITE YouTube key, which conflicts with step 9's secure backend lookup. Keep the key out of the browser. Verify deployed authentication, API calls and direct routes.

## 13. Project showcase and documentation

**Pending.** Deliver the live public URL, GitHub repository with meaningful history, setup and architecture README, and a five-minute video showing prompt input, course generation and code architecture. Prepare showcase and résumé material using verified features only.
