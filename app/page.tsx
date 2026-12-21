"use client";
import { useState, useRef, useEffect } from "react";
import {
  AudioLines,
  BookOpen,
  Mic,
  Square,
  Send,
  KeyRound,
  FileAudio,
  Users,
  ShieldAlert,
  Copy,
  RotateCcw,
  Volume2,
  Check,
} from "lucide-react";
import { answer, examples } from "./answers";
async function wav(blob: Blob) {
  const ctx = new AudioContext();
  try {
    const src = await ctx.decodeAudioData(await blob.arrayBuffer());
    const offline = new OfflineAudioContext(
      1,
      Math.ceil(src.duration * 16000),
      16000,
    );
    const node = offline.createBufferSource();
    node.buffer = src;
    node.connect(offline.destination);
    node.start();
    const input = (await offline.startRendering()).getChannelData(0);
    const b = new ArrayBuffer(44 + 2 * input.length),
      v = new DataView(b);
    function word(i: number, s: string) {
      [...s].forEach((c, j) => v.setUint8(i + j, c.charCodeAt(0)));
    }
    word(0, "RIFF");
    v.setUint32(4, b.byteLength - 8, true);
    word(8, "WAVEfmt ");
    v.setUint32(16, 16, true);
    [1, 1].forEach((n, i) => v.setUint16(20 + 2 * i, n, true));
    v.setUint32(24, 16000, true);
    v.setUint32(28, 32000, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    word(36, "data");
    v.setUint32(40, b.byteLength - 44, true);
    input.forEach((n, i) =>
      v.setInt16(44 + 2 * i, Math.max(-1, Math.min(n, 1)) * 32767, true),
    );
    return new Blob([b], { type: "audio/wav" });
  } finally {
    await ctx.close();
  }
}
export default function Page() {
  const [history, set] = useState<string[][]>([]),
    [q, type] = useState(""),
    [info, note] = useState(""),
    [state, mode] = useState(""),
    [service, connect] = useState("Checking voice…"),
    [copied, copy] = useState(false);
  const stop = useRef(() => {}),
    input = useRef<HTMLInputElement>(null),
    latest = useRef<HTMLDivElement>(null);
  const live = service === "AssemblyAI",
    listening = state === "Listening",
    busy = !!state;
  function recognition() {
    return (
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition
    );
  }
  useEffect(() => {
    fetch("/api/voice")
      .then((r) => r.json() as Promise<{ enabled: boolean }>)
      .then((d) =>
        connect(
          d.enabled
            ? "AssemblyAI"
            : recognition()
              ? "Browser dictation"
              : "Text only",
        ),
      )
      .catch(() => connect("Text only"));
  }, []);
  useEffect(() => {
    latest.current?.scrollIntoView({ block: "nearest" });
  }, [history.length]);
  function ask(s: string) {
    if (!s.trim() || busy) return;
    if (/\b[a-z0-9_-]{28,}\b/i.test(s)) {
      note("Remove any API keys or long identifiers first.");
      return;
    }
    set([...history, [s.trim(), ...answer(s)]]);
    type("");
    note("");
    copy(false);
  }
  async function mic() {
    if (listening) {
      stop.current();
      return;
    }
    note("");
    window.speechSynthesis?.cancel();
    if (service === "Text only") {
      note(
        "Voice is unavailable here. Try Chrome with microphone access or type below.",
      );
      return;
    }
    try {
      if (!live) {
        const r = new (recognition())();
        r.lang = "en-GB";
        r.onresult = (e: any) => {
          type(e.results[0][0].transcript);
          input.current?.focus();
        };
        r.onerror = () =>
          note(
            "Could not hear you. Check microphone permissions or type your question.",
          );
        r.onend = () => mode("");
        stop.current = () => r.stop();
        r.start();
        mode("Listening");
        return;
      }
      mode("Opening microphone…");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const close = () => stream.getTracks().forEach((t) => t.stop());
      try {
        const r = new MediaRecorder(stream),
          chunks: Blob[] = [];
        r.ondataavailable = (e) => chunks.push(e.data);
        stop.current = () => {
          if (r.state === "recording") r.stop();
        };
        const timer = setTimeout(stop.current, 25000);
        r.onstop = async () => {
          clearTimeout(timer);
          close();
          mode("Transcribing…");
          try {
            const res = await fetch("/api/voice", {
              method: "POST",
              body: await wav(new Blob(chunks, { type: r.mimeType })),
            });
            const d = (await res.json()) as { error: string; text: string };
            if (!res.ok) note(d.error);
            else {
              type(d.text);
              input.current?.focus();
            }
          } catch {
            note(
              "Could not transcribe. Try a different browser or type below.",
            );
          } finally {
            mode("");
          }
        };
        r.start();
        mode("Listening");
      } catch (e) {
        close();
        throw e;
      }
    } catch {
      mode("");
      note("Allow microphone access or type your question instead.");
    }
  }
  async function duplicate() {
    try {
      await navigator.clipboard.writeText(
        history
          .map(
            ([s, t, a, l]) =>
              s +
              "\n" +
              t +
              "\n" +
              a +
              "\nhttps://www.assemblyai.com/docs/" +
              l,
          )
          .join("\n\n"),
      );
      copy(true);
    } catch {
      note("Clipboard unavailable. Select the conversation to copy it.");
    }
  }
  return (
    <>
      <header>
        <strong>
          <i>
            <AudioLines />
          </i>
          VoiceLens
        </strong>
        <span>Independent demo</span>
        <a
          href="https://www.assemblyai.com/docs"
          target="_blank"
          rel="noreferrer"
        >
          <BookOpen size={18} />
          AssemblyAI docs
        </a>
      </header>
      <main className={history.length ? "active" : ""}>
        {!history.length ? (
          <>
            <small>ASSEMBLYAI SUPPORT</small>
            <h1>How can I help?</h1>
            <p>
              Ask about an API, troubleshoot an error or get started with
              transcription.
            </p>
          </>
        ) : (
          <section>
            <nav>
              <b>Support conversation</b>
              <button onClick={duplicate}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy chat"}
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  set([]);
                  note("");
                  type("");
                  window.speechSynthesis?.cancel();
                }}
              >
                <RotateCcw />
                Reset
              </button>
            </nav>
            <article aria-live="polite">
              {history.map(([s, t, a, l], i) => (
                <div key={i} ref={i === history.length - 1 ? latest : null}>
                  <aside>{s}</aside>
                  <h2>{t}</h2>
                  <p>{a}</p>
                  <nav>
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={"https://www.assemblyai.com/docs/" + l}
                    >
                      <BookOpen />
                      {l ? "Read the guide" : "Browse docs"}
                    </a>
                    <button
                      onClick={() => {
                        if (!window.speechSynthesis)
                          return note(
                            "Read aloud is unavailable in this browser.",
                          );
                        if (speechSynthesis.speaking) {
                          speechSynthesis.cancel();
                          return;
                        }
                        speechSynthesis.speak(new SpeechSynthesisUtterance(a));
                      }}
                    >
                      <Volume2 />
                      Read aloud
                    </button>
                  </nav>
                </div>
              ))}
            </article>
          </section>
        )}
        <div className={"sound " + (listening ? "on" : "")}>
          <div aria-hidden="true">
            {Array.from({ length: 101 }, (_, i) => (
              <em
                key={i}
                style={{
                  height:
                    4 +
                    Math.pow(Math.sin(i * 0.031416), 1.5) *
                      (20 + 70 * Math.pow(Math.sin(i * 0.163), 2)) *
                      (0.3 + 0.7 * Math.abs(Math.cos(i * 1.42))) +
                    "%",
                  animationDelay: -i * 0.13 + "s",
                }}
              />
            ))}
          </div>
          <button
            disabled={(busy && !listening) || service.startsWith("Checking")}
            onClick={mic}
            aria-label={listening ? "Stop recording" : "Ask by voice"}
          >
            {listening ? <Square /> : <Mic />}
          </button>
        </div>
        <div role="status">
          {info ||
            state ||
            (service === "Text only"
              ? "Voice unavailable in this browser"
              : service === "Checking voice…"
                ? service
                : "Tap to speak · " + service)}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <input
            ref={input}
            aria-label="Support question"
            placeholder="Type your question here…"
            maxLength={600}
            value={q}
            onChange={(e) => type(e.target.value)}
          />
          <button disabled={!q.trim() || busy} aria-label="Send question">
            <Send />
          </button>
        </form>
        <footer>
          {live
            ? "Up to 25 seconds of audio sent to AssemblyAI."
            : service === "Browser dictation"
              ? "Your browser may process audio online."
              : ""}{" "}
          Keep API keys and private data out of chat.
        </footer>
        {!history.length && (
          <div className="topics">
            {examples.map((s, i) => {
              const Icon = [KeyRound, FileAudio, ShieldAlert, Users][i];
              return (
                <button key={i} disabled={busy} onClick={() => ask(s)}>
                  <Icon />
                  {s}
                </button>
              );
            })}
          </div>
        )}
      </main>
      <div className="credit">
        Built with 🤍 by Ayodele Aransiola · Independent prototype
      </div>
    </>
  );
}
