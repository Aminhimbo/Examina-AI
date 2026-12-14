# Examina

A Persian, right-to-left quiz builder with a separate review moderation dashboard.

[راهنمای فارسی](README.fa.md)

![Examina illustration](public/study.svg)

Students can turn a PDF, image or pasted lesson into Persian multiple-choice or short-answer questions. The browser saves generated quizzes locally. Multiple-choice quizzes are scored automatically. Short answers include a reference response for self-review.

## Screenshots

### Quiz builder

![Quiz builder](docs/images/quiz-builder.png)

### User reviews

![User reviews](docs/images/user-reviews.png)

### Quiz API settings

![Quiz API settings](docs/images/quiz-api-settings.png)

### Admin sign-in

![Admin sign-in](docs/images/admin-login.png)

### Review moderation dashboard

![Review moderation dashboard](docs/images/review-moderation.png)

### Sentiment analysis settings

![Sentiment analysis settings](docs/images/sentiment-settings.png)

## Quick start

Install Node.js 24.12+ (24.x recommended). In the folder containing package.json run:

```sh
npm ci
npm run setup
npm run dev
```

The setup script creates a local `.env` only if missing. The value after `ADMIN_SECRET=` is the generated admin password. Keep it private. The dev command builds and starts the server. After edits restart it to rebuild. Stop with Ctrl+C.

- [Quiz builder](http://127.0.0.1:3000/)
- [Admin dashboard](http://127.0.0.1:3000/admin)

## AI and moderation

- Quiz generation requires a user's AvalAI key and a chat model. Choose a vision-capable model for photos or scanned pages. The key is held in browser session storage and sent through the local backend. The selected content is sent to AvalAI. API requests may incur charges.
- In the dashboard, configure a separate AvalAI key and `jev-latest` for review classification. Jev uses System One. The admin key is encrypted in SQLite using a key derived from the server secret. Changing the secret requires reconfiguring the key and invalidating existing sessions.
- Positive text reviews publish immediately. Negative, mixed, uncertain and unclassified submissions go to the queue. Without text, 4–5 stars publish immediately and 1–3 need approval. No AI key is required for star-only ratings.
- The admin dashboard supports search, filtering, approval, rejection and returning items to the queue. Automated classifications can be wrong. Review published items periodically.

## Project layout

| Path | Responsibility |
| --- | --- |
| app/page.tsx, app/media.ts | Quiz UI and PDF/image preparation |
| app/admin | Admin login, filters and settings |
| app/api | Public and protected request handlers |
| server | Node HTTP service, SQLite adapter and schema |
| tests | HTTP integration tests using a temporary DB and mock model |

## Verification

```sh
npm run build
npm test
```

The workflow repeats these checks on pushes and pull requests. Tests use no paid API. This portable edition uses React, TypeScript, Vite and Node's built-in SQLite in place of the hosted Worker/D1 runtime. It contains no live database, credentials or existing user sessions.

## Hosting

Run `npm ci && npm run build` and then `npm start` on a Node 24 host with a persistent writable directory. Set a fresh random ADMIN_SECRET (at least 24 characters), DATA_DIR for persistent SQLite storage, HOST if needed and PUBLIC_ORIGIN to the exact HTTPS origin without a trailing slash. Use a single backend instance, HTTPS and rate limiting at your trusted reverse proxy. The server uses the socket IP for quotas, so users sharing a proxy also share its quota. Never expose the repository or data directory as static files. GitHub Pages alone cannot run the backend.

No redistribution license is selected. Choose one before granting reuse rights. Dependencies retain their respective licenses.
