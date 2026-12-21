export const examples = [
  "How do I get an API key?",
  "How do I transcribe a file?",
  "Why am I getting a 401 error?",
  "How do I identify speakers?",
];
const topics: [RegExp, string, string, string][] = [
  [
    /401|unauthori|forbidden|403|invalid key|authentication|not authori|four oh one/,
    "Check the Authorization header",
    "Send your project API key as the Authorization header value, without a Bearer prefix. Check for extra spaces or an empty environment variable. Restart your server after changing the key and retry a small request. Never paste the key into chat.",
    "account-management",
  ],
  [
    /429|limit|too many|throttl/,
    "Reduce concurrent requests",
    "Pause new requests and retry with increasing delays. For live audio, close unused sessions. Check the limits for the project and product you are using before increasing traffic.",
    "reliability-and-scale",
  ],
  [
    /cost|how much|price|pricing|bill|credit|charge|usage|refund|invoice/,
    "Check usage and billing",
    "Open your AssemblyAI dashboard and select the project that made the requests. Compare the dates, audio duration and features used with your bill. For a disputed charge, contact AssemblyAI directly. This demo cannot access your account.",
    "account-management",
  ],
  [
    /temporary|browser|token|frontend|front.end/,
    "Use a temporary token",
    "Keep your API key on your server. For browser streaming, have your server issue a short-lived AssemblyAI token. Pass that token to the client when opening the streaming connection.",
    "temporary-tokens",
  ],
  [
    /api.?key|a p i key|key|sign up|account|dashboard|getting started/,
    "Find your project key",
    "Sign in to the AssemblyAI dashboard and choose your project. Open API Keys and copy the key into a server environment variable named ASSEMBLYAI_API_KEY. Restart your server before testing.",
    "account-management",
  ],
  [
    /speaker|who said|diari|multiple people|two people/,
    "Label each speaker",
    "For a recorded conversation, set speaker_labels to true when submitting the transcription. Read the utterances array for speaker labels, words and timestamps. Labels distinguish speakers but do not tell you their names.",
    "pre-recorded-audio/label-speakers",
  ],
  [
    /websocket|stream|live|real.time|latency|delay|microphone/,
    "Stream live audio",
    "Open a streaming WebSocket and send audio chunks as the person speaks. Make sure the sample rate you declare matches the audio you send. Display partial text while they speak and save the final turn when they finish.",
    "streaming/network-requirements",
  ],
  [
    /error|fail|stuck|cannot|can.t|not work|bad request|400|url|download/,
    "Check the audio source",
    "For a file URL, confirm the link returns the audio itself without a login or an expired signature. For a local file, upload it first. If it still fails, note the request ID and error message for support.",
    "pre-recorded-audio/guides/common_errors_and_solutions",
  ],
  [
    /file|speech.to.text|record|transcri|audio|mp3|wav|upload/,
    "Transcribe a recording",
    "For a short clip, send a multipart POST to https://sync.assemblyai.com/v1/transcribe with the file in the audio field, your API key in Authorization and X-AAI-Model set to universal-3-6-pro. Read the text field in the response. For longer recordings use the asynchronous API.",
    "sync-stt/getting-started/transcribe-a-short-audio-file",
  ],
  [
    /what is|what does|features|products|models|text.to.speech|tts/,
    "Choose a speech API",
    "Use streaming transcription for live conversations, pre-recorded transcription for saved audio, and text-to-speech to read text aloud. Start with a short sample from your own use case.",
    "getting-started/models",
  ],
];
export function answer(q: string) {
  const row = topics.find(([pattern]) => pattern.test(q.toLowerCase()));
  return row
    ? (row.slice(1) as string[])
    : [
        "Let’s narrow it down",
        "I can help with API keys, audio files, speaker labels, live streaming, billing and common errors. Try one of those topics or copy your conversation for the AssemblyAI support team.",
        "",
      ];
}
