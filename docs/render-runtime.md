# Render runtime checks

Run the built app with `npm start -- --hostname 0.0.0.0 --port "$PORT"`. For the existing BanglaTrack staging service the observed port is 10000. Set the Render HTTP health check path to `/api/health` after deploying a revision that serves it. This endpoint checks the Next.js process without opening a database connection or reading cookies.

Probe `/api/ready` separately to check the application's PostgreSQL pool. A failed check returns 503 and a five-second retry hint. Concurrent requests share the probe. A stalled checkout or query has a 3.5-second deadline. Logs contain status transitions, latency and process RSS. An idle socket error logs pool counts without connection strings or request data.

If even the liveness URL returns Render's 502 HTML with `x-render-routing: no-deploy`, record the UTC timestamp, service URL, request ID and active deployment ID. Compare Render events, application startup logs and router responses. The public response was generated before an application route could handle the request. If a verified healthy staging deploy continues to show that header, provide those identifiers to Render support. If liveness returns 200 and readiness returns 503, investigate the app's DATABASE_URL, Neon availability and connection limits. Keep migrations and seeds out of request handlers and health checks.
