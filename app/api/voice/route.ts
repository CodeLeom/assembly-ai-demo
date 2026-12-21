async function voice(req: Request) {
  const key = process.env.ASSEMBLYAI_API_KEY;
  const reply = (data: object, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (req.method === "GET") return reply({ enabled: Boolean(key) });
  if (
    req.method !== "POST" ||
    req.headers.get("origin") !==
      new URL(req.url).protocol + "//" + req.headers.get("host")
  )
    return reply({ error: "Invalid request" }, 403);
  if (!key) return reply({ error: "AssemblyAI is not connected." }, 503);
  if (
    req.headers.get("content-type") !== "audio/wav" ||
    Number(req.headers.get("content-length")) > 2000000
  )
    return reply({ error: "Use a short WAV recording." }, 400);
  try {
    const audio = await req.blob();
    if (audio.size < 45 || audio.size > 2000000)
      return reply({ error: "Record a question of up to 25 seconds." }, 400);
    const data = new FormData();
    data.append("audio", audio, "question.wav");
    const response = await fetch("https://sync.assemblyai.com/v1/transcribe", {
      method: "POST",
      headers: { Authorization: key, "X-AAI-Model": "universal-3-6-pro" },
      body: data,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok)
      return reply(
        {
          error:
            response.status === 401
              ? "Check the server API key."
              : response.status === 429
                ? "Voice limit reached. Try again later."
                : "Transcription failed. Please type your question.",
        },
        502,
      );
    const { text } = (await response.json()) as { text: string };
    return text?.trim()
      ? reply({ text })
      : reply({ error: "No speech detected. Try again." }, 422);
  } catch {
    return reply(
      { error: "Voice service unavailable. Please type your question." },
      502,
    );
  }
}
export const GET = voice;
export const POST = voice;
