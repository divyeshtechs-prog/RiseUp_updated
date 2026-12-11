# RiseUp API

## Local setup

1. From this directory run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set a newly rotated Gemini API key in `GEMINI_API_KEY`.
4. Set `FIREBASE_SERVICE_ACCOUNT_JSON` to the JSON contents of a Firebase service-account credential. Never commit this value or the credential file.
5. Set `FRONTEND_ORIGIN=http://localhost:5173`.
6. Run `npm run dev`.

The API verifies Firebase ID tokens using Firebase Admin, validates questionnaire input with Zod, checks each answer against the configured questionnaire, validates the generated plan structure, applies a request rate limit, and retries plan generation once for retryable failures.

Frontend environment:
- `VITE_API_BASE_URL=http://localhost:3001`
- Remove `VITE_GEMINI_API_KEY`; Gemini must only be called by this server.

Deploy the API separately from the Vite frontend and configure the same environment variables in the hosting provider. Configure Firestore with the supplied `firestore.rules`.
