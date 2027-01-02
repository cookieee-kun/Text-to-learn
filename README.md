# Text-to-Learn

An AI course generator in development. See [the implementation plan](ROADMAP.md) for milestone scope.

## Local development

Use Node 24 (.nvmrc), npm and Docker Compose v2. Start Docker Desktop and run from the project root.

```sh
npm ci
docker compose up -d --wait
npm run dev
```

Open http://localhost:5173. Vite proxies /api to Express on port 3000. Copy server/.env.example to server/.env for overrides. Restart both processes after config changes. Keep secrets out of VITE_ variables. The compiled API takes configuration from the process environment.

MongoDB listens on loopback port 27018 without authentication for local development only. Use an authenticated deployment and set MONGODB_URI in production. The API requires MongoDB at startup. GET /api/health checks process liveness. GET /api/ready pings MongoDB and returns 503 during outages. Use docker compose down to stop MongoDB while retaining the named volume.

## Verification

- `npm run typecheck` checks both workspaces.
- `npm test` runs React and isolated API tests.
- `npm run build` produces client/dist and server/dist.
- `npm start -w server` runs the compiled API.
- `npm run test:db` temporarily stops and restarts this project's local MongoDB container. Run with Compose up and port 31987 free. It checks outage handling, recovery, persistence in text_to_learn_test and graceful shutdown.

## Auth0

Local tests require no tenant. The React tests mock the Auth0 SDK and the API tests sign tokens with temporary keys. Without Auth0 configuration the local UI shows a setup message and GET /api/me returns 503. The production API requires both Auth0 values when NODE_ENV=production.

For a live login, register a Single Page Application and a custom API with RS256 in the same tenant. Use http://localhost:5173 for Allowed Callback URLs, Allowed Logout URLs and Allowed Web Origins. Use a distinct API identifier as the audience.

| Value | client/.env | server/.env |
| --- | --- | --- |
| Tenant hostname without scheme or slash | VITE_AUTH0_DOMAIN | AUTH0_DOMAIN |
| SPA client ID | VITE_AUTH0_CLIENT_ID | Leave out |
| API identifier | VITE_AUTH0_AUDIENCE | AUTH0_AUDIENCE |

Copy the example files if needed. Set only public values on the client. No client secret is needed. Restart the dev servers, sign in, check that /api/me returns 200 with your subject, then sign out. Auth0’s Express middleware checks the access token. A server-side /userinfo lookup must return the same subject before req.user is populated. Name and email are included when available. An absent or invalid token returns 401 when configured.

See [Auth0 React setup](https://auth0.com/docs/quickstart/spa/react) and [API setup](https://auth0.com/docs/quickstart/backend/nodejs).

## Courses

Send an Auth0 access token in the Authorization header using the Bearer scheme. The API derives ownership from the verified subject. Another user's course and a missing course both return 404.

| Method | Path | Result |
| --- | --- | --- |
| POST | /api/courses | 201 with the saved outline and a Location header |
| GET | /api/courses | 200 with items and nextCursor, newest IDs first |
| GET | /api/courses/:id | 200 with the ordered syllabus |
| PATCH | /api/courses/:id | 200 with the updated course. Accepts title, description or both |
| DELETE | /api/courses/:id | 204 after removing the course and its referenced modules and lessons |

Use application/json for writes. POST takes a title, description and 3–6 ordered modules. Each module has a title and 3–5 lessons. Each lesson has a title and three arrays of nonempty strings named objectives, keyTopics and suggestedReadings. See [the outline fixture](server/test/outline.fixture.mjs) for a complete request generator. MongoDB assigns stable _id values to courses, modules and lessons. Courses store creator, tags and ordered Module references. Each Module points back to its course and holds ordered Lesson references. Each Lesson stores a module reference, content blocks and isEnriched. POST also accepts tags and lesson content. The PDF endpoints POST /api/save-course and GET /api/user-courses share the course handlers. GET /api/courses/lesson/:id resolves an authorized parent syllabus.

The local standalone database uses multiple writes with cleanup on creation errors. Interrupting a write or deletion can leave orphaned children. Databases containing legacy embedded courses must be migrated before startup. The API detects those records and leaves them intact.

List responses omit modules. The default page size is 20. Pass limit=1 through 50 and use the returned nextCursor as before on the following request. A null cursor marks the final page.

Run `npm run test:courses` with the local Compose database running. The test uses temporary signing keys and users in text_to_learn_test, cleans up its own records and leaves the development database running.

## Backend structure

The API is organized by layer under server/src. The server entry point manages startup and shutdown. The app mounts the API router, which applies authentication to protected endpoints.

- routes and controllers handle HTTP dispatch and responses.
- middlewares and validators handle authentication, errors and input checks.
- services coordinate operations. The dao folder contains owner-scoped MongoDB queries using schemas from models.
- config holds environment and connection settings. Shared HTTP types and pagination helpers live in types and utils.

See [local cURL examples](server/requests/README.md). Tests live in server/test and compiled JavaScript goes to server/dist.

## Course navigation

Open / to generate a syllabus or browse sample courses. Signed-in learners can save a copy from a sample syllabus. Bookmarks under /bookmarks are local to the browser.

- /login and /signup redirect to Auth0.
- /courses lists the signed-in learner’s courses. /course/:id displays a syllabus.
- /courses/:courseId/module/:moduleIndex/lesson/:lessonIndex opens a lesson using zero-based indices. Try /courses/python/module/0/lesson/0 for all five block types.
- /lesson/:id accepts a stored lesson ID. Older /explore and /courses links still work.
- Video blocks offer signed-in learners a Load video button. YouTube search links remain available to everyone.

Run `npm test -w client` for React tests. Deployment must serve index.html for browser routes.

## Gemini generation (PDF Milestone 8)

Add GEMINI_API_KEY to server/.env and restart the API. The optional GEMINI_MODEL defaults to gemini-3.6-flash. Use the server environment only. Sign in, submit a free-form topic, then open a lesson to request its details. Topics and course, module and lesson titles are sent to the provider. Samples remain usable without a key. The profile service and API authentication must be configured for personal courses.

| Authenticated POST | JSON body | Result |
| --- | --- | --- |
| /api/generate-course | `{"topic":"Python for data analysis"}` | 201 and a saved syllabus with empty lesson bodies |
| /api/generate-lesson | `{"lessonId":"<stored lesson ID>"}` | 200 and the existing or newly generated lesson |

The server validates raw JSON before saving. A generated lesson includes objectives, key topics, suggested readings, explanatory blocks, a video search query and 4–5 final questions with explanations. Generated content can contain inaccuracies. Check the suggested sources before relying on them.

Requests to Gemini time out after 60 seconds. A MongoDB claim prevents simultaneous generation for one lesson and expires after 90 seconds if the process stops. HTTP 409 means the lesson is busy or has changed. Retry after a short wait. Each API process allows 10 generation attempts per user per minute. This local limit resets on restart and is separate from the provider's billing quotas. Reopening saved content uses no Gemini calls.

Run `npm test` and `npm run test:courses` to exercise simulated provider responses and real MongoDB storage. These tests make no billable requests.

## Lesson videos

Enable YouTube Data API v3 in Google Cloud and restrict a key to that API. Set `YOUTUBE_API_KEY` in `server/.env` and restart the API. Keep the key out of client configuration.

Open a lesson while signed in and select **Load video**. The authenticated GET request to `/api/youtube?query=...` accepts a single trimmed query of 1–500 characters and returns `{ "videoId": "..." }` or `{ "videoId": null }`. Search runs on demand to conserve quota. The browser can cache successful responses for 15 minutes.

For a live check, play the result, switch lessons and confirm the player resets. If the key is missing or search fails, use the external search link. That link also works if YouTube later disables playback for an embedded result.
