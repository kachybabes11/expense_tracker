# Deployment

The production server serves both the built React app and GraphQL from one
origin. The app uses `/graphql`, so do not set `VITE_GRAPHQL_URL` for this
deployment.

## Hosting configuration

Configure the host to use the repository root and:

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Node.js: 22.12 or newer

Set these environment variables in the hosting dashboard:

- `MONGO_URI`: MongoDB connection string.
- `SESSION_SECRET`: a unique, long random secret; do not use the example value.
- `NODE_ENV`: `production`.
- `PORT`: usually provided by the host; the server defaults to `4000`.

Leave `FRONTEND_URL` unset for this single-origin setup. It is only needed when
the frontend and API are hosted on separate origins.

## Local development

Copy `.env.example` to `.env` and set `MONGO_URI` and `SESSION_SECRET`. Install
backend dependencies with `npm ci`, then run the backend and frontend in separate
terminals using `npm run dev` and `npm run dev:frontend`. Vite proxies `/graphql`
to the backend on port `4000`.

For a local production-style run, use `npm run build` followed by `npm start`.
