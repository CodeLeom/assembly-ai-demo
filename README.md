# VoiceLens

An independent AssemblyAI support demo built by Ayodele Aransiola with Next.js and TypeScript.

Try “How do I identify speakers?” or “Why am I getting a 401 error?” You can edit a spoken question before submitting it. The app selects a curated answer locally, links to the documentation and can read the answer aloud. Copy chat prepares a handoff without submitting a ticket.

## Run locally

Use Node.js 22 or 24. Run `npm ci` and `npm run dev`, then open http://localhost:3000. Run `npm run build` to check the production build.

## Voice configuration

Without credentials the demo offers browser dictation where supported and typed questions everywhere. Browser dictation may send audio to the browser provider. Read-aloud uses browser speech synthesis.

To use [AssemblyAI synchronous transcription](https://www.assemblyai.com/docs/sync-stt/getting-started/transcribe-a-short-audio-file), set `ASSEMBLYAI_API_KEY` in .env.local or in Vercel project environment variables. Restart or redeploy after changing it. Never commit a key or prefix it with NEXT_PUBLIC_.

With a key configured, the microphone records up to 25 seconds. The browser converts the recording to mono 16 kHz WAV and sends it to /api/voice. The server calls AssemblyAI and returns editable text. The demo does not persist audio or chat history. Avoid personal data in test questions.

Before enabling paid transcription on an open deployment, restrict access or configure rate limits and provider spending controls. The demo endpoint checks origin and size but does not authenticate visitors.

## Vercel

Import the repository as a Next.js project with the root directory and default build settings. The optional voice key belongs in the server environment only.
