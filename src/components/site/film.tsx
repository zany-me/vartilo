"use client";

import { useEffect, useRef, useState } from "react";

import { cues } from "@/content/cues";
import { filmChapters } from "@/content/site";
import { Icon } from "./marks";

type Lang = "en" | "hi";
const LANGS: { id: Lang; label: string; code: string }[] = [
  { id: "en", label: "English", code: "en" },
  { id: "hi", label: "Hinglish", code: "hi-Latn" },
];
// Streamed from a CDN because seeking needs byte ranges.
// The copies in /film are the backup if a stream fails.
const CDN = "https://d2ol7oe51mr4n9.cloudfront.net/user_3K0MoSTosyp2HV4vhm7LBWVmMX9";
const STREAM: Record<Lang, string> = {
  en: `${CDN}/da3a062e-5ae9-4538-9c1f-4569bc581d6f.mp4`,
  hi: `${CDN}/359340f0-a291-47e1-81ab-fe8cac2117d4.mp4`,
};
const MOBILE_STREAM: Record<Lang, string> = {
  en: "/film/en-mobile.mp4",
  hi: "/film/hi-mobile.mp4",
};
const MOBILE_QUERY = "(max-width: 767px)";
const DURATION = 120;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Film() {
  const [lang, setLang] = useState<Lang>("en");
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [cue, setCue] = useState(0);
  const [failed, setFailed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const stamp = useRef<HTMLSpanElement>(null);
  const videos = useRef<Record<Lang, HTMLVideoElement | null>>({ en: null, hi: null });
  const langRef = useRef<Lang>("en");
  const isMobileRef = useRef(false);
  const startedRef = useRef(false);
  const position = useRef(0);
  const backup = useRef<Partial<Record<Lang, string>>>({});

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => {
      isMobileRef.current = mq.matches;
      setIsMobile(mq.matches);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const held = backup.current;
    return () => Object.values(held).forEach((url) => url && URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;

    const WHEEL_THRESHOLD = 260;
    const TOUCH_THRESHOLD = 110;
    const RESET_MS = 450;

    let wheelEffort = 0;
    let lastWheelTime = 0;
    let touchStartY: number | null = null;
    let exiting = false;

    const releaseFullscreen = (direction: number) => {
      if (exiting || document.fullscreenElement !== el) return;
      exiting = true;
      wheelEffort = 0;
      touchStartY = null;
      void document
        .exitFullscreen()
        .then(() => {
          requestAnimationFrame(() => {
            window.scrollBy({ top: direction * 180, behavior: "smooth" });
          });
        })
        .catch(() => undefined)
        .finally(() => {
          exiting = false;
        });
    };

    const onWheel = (e: WheelEvent) => {
      if (document.fullscreenElement !== el) return;
      const now = performance.now();
      if (now - lastWheelTime > RESET_MS) wheelEffort = 0;
      lastWheelTime = now;
      wheelEffort += Math.abs(e.deltaY);
      if (wheelEffort >= WHEEL_THRESHOLD) {
        releaseFullscreen(Math.sign(e.deltaY) || 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (document.fullscreenElement !== el) return;
      touchStartY = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (document.fullscreenElement !== el || touchStartY === null) return;
      const currentY = e.touches[0]?.clientY;
      if (currentY === undefined) return;
      const delta = touchStartY - currentY;
      if (Math.abs(delta) >= TOUCH_THRESHOLD) {
        releaseFullscreen(Math.sign(delta) || 1);
      }
    };

    const onTouchEnd = () => {
      touchStartY = null;
    };

    const onFullscreenChange = () => {
      if (document.fullscreenElement !== el) {
        wheelEffort = 0;
        touchStartY = null;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && document.fullscreenElement !== el) {
          const video = videos.current[langRef.current];
          if (video && !video.paused) video.pause();
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const setTime = (el: HTMLVideoElement, t: number) => {
    if (el.readyState >= 1) el.currentTime = t;
    else {
      el.addEventListener("loadedmetadata", () => (el.currentTime = t), { once: true });
      el.preload = "auto";
    }
  };

  const loadBackup = async (id: Lang) => {
    if (isMobileRef.current) {
      if (langRef.current === id) setFailed(true);
      return;
    }
    const known = backup.current[id];
    if (known !== undefined) {
      // An empty value means the backup is still loading.
      if (known && langRef.current === id) setFailed(true);
      return;
    }
    backup.current[id] = "";
    try {
      const res = await fetch(`/film/${id}.mp4`);
      if (!res.ok) throw new Error(String(res.status));
      const url = URL.createObjectURL(await res.blob());
      backup.current[id] = url;
      const el = videos.current[id];
      if (!el) return;
      el.src = url;
      if (langRef.current !== id) return;
      setTime(el, position.current);
      if (startedRef.current) await el.play();
    } catch {
      delete backup.current[id];
      if (langRef.current === id) setFailed(true);
    }
  };

  const enterFullscreen = () => {
    const el = frame.current;
    const video = videos.current[lang] as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) return;
    if (el?.requestFullscreen) void el.requestFullscreen().catch(() => undefined);
    else video?.webkitEnterFullscreen?.();
  };

  const play = (autoFullscreen = true) => {
    const el = videos.current[lang];
    if (!el) return;
    setStarted(true);
    startedRef.current = true;
    setFailed(false);
    el.muted = muted;
    if (autoFullscreen) enterFullscreen();
    el.play().catch((error: Error) => {
      // A failed stream is handled by onError, which switches to the backup file.
      if (error.name === "NotAllowedError") setPlaying(false);
      else if (el.error) void loadBackup(langRef.current);
    });
    // Warm up the other language so the switch is immediate.
    const other = videos.current[lang === "en" ? "hi" : "en"];
    if (other) other.preload = "auto";
  };

  const toggle = () => {
    const el = videos.current[lang];
    if (!el) return;
    if (el.paused) play();
    else el.pause();
  };

  const paint = (t: number) => {
    position.current = t;
    if (seek.current) {
      seek.current.value = String(t);
      seek.current.style.setProperty("--p", `${(t / DURATION) * 100}%`);
      seek.current.setAttribute("aria-valuetext", `${clock(t)} of ${clock(DURATION)}`);
    }
    if (stamp.current) stamp.current.textContent = clock(t);
    const list = cues[langRef.current];
    let index = 0;
    while (index < list.length - 1 && list[index + 1][0] <= t) index++;
    setCue(index);
  };

  const jump = (t: number, andPlay = false) => {
    const el = videos.current[lang];
    if (!el) return;
    setTime(el, t);
    paint(t);
    if (andPlay) play();
  };

  const switchTo = (next: Lang) => {
    if (next === lang) return;
    const a = videos.current[lang];
    const b = videos.current[next];
    if (!a || !b) return;
    const t = position.current;
    const resume = !a.paused;
    a.pause();
    b.muted = muted;
    langRef.current = next;
    setLang(next);
    setTime(b, t);
    if (resume) b.play().catch(() => (b.error ? void loadBackup(next) : setPlaying(false)));
    paint(t);
  };

  // Fetch the matching moment as soon as the pointer or focus reaches the other language.
  const prime = (next: Lang) => {
    const el = videos.current[next];
    if (el && next !== lang && startedRef.current) setTime(el, position.current);
  };

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else enterFullscreen();
  };

  const list = cues[lang];
  const code = LANGS.find((l) => l.id === lang)?.code;
  const caption = list[cue]?.[2];

  return (
    <section className="film" id="film" aria-label="Product walkthrough film">
      <div className={playing ? "film-frame playing" : "film-frame"} ref={frame}>
        <button
          type="button"
          className="film-screen"
          onClick={toggle}
          data-cursor={playing ? "Pause" : "Play"}
          aria-label={playing ? "Pause the film" : "Play the film"}
        >
          {LANGS.map((l) => (
            <video
              key={l.id}
              ref={(el) => {
                videos.current[l.id] = el;
              }}
              src={isMobile ? MOBILE_STREAM[l.id] : STREAM[l.id]}
              className={lang === l.id ? "front" : ""}
              preload={l.id === "en" ? "metadata" : "none"}
              playsInline
              onPlay={() => langRef.current === l.id && setPlaying(true)}
              onPause={() => langRef.current === l.id && setPlaying(false)}
              onTimeUpdate={(e) => langRef.current === l.id && paint(e.currentTarget.currentTime)}
              onError={() => void loadBackup(l.id)}
            >
              <track kind="captions" src={`/film/${l.id}.vtt`} srcLang={l.id} label={l.label} />
            </video>
          ))}
          <img
            className={playing ? "film-poster gone" : "film-poster"}
            src="/film/poster.webp"
            alt=""
            width="1600"
            height="1000"
            loading="lazy"
          />
          <span className={playing ? "film-play gone" : "film-play"} aria-hidden="true">
            <Icon name="play" />
          </span>
        </button>

        <div className="film-hud-top">
          <div className="film-lang" role="group" aria-label="Film language">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={lang === l.id}
                onPointerEnter={() => prime(l.id)}
                onFocus={() => prime(l.id)}
                onClick={() => switchTo(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="film-hud-bottom">
          {failed && (
            <p className="film-error" role="alert">
              The film did not load. Check your connection and press Play again.
            </p>
          )}
          {captionsOn && started && caption && (
            <p className="film-ribbon" lang={code}>
              <span key={`${lang}-${cue}`}>{caption}</span>
            </p>
          )}
          <div className="film-controls">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <Icon name={playing ? "pause" : "play"} />
            </button>
            <span className="film-clock"><span ref={stamp}>0:00</span> / 2:00</span>
            <div className="film-seek">
              <div className="film-ticks" aria-hidden="true">
                {filmChapters.slice(1).map(([t, , name]) => (
                  <i key={name} style={{ left: `${(t / DURATION) * 100}%` }} />
                ))}
              </div>
              <input
                ref={seek}
                type="range"
                min="0"
                max={DURATION}
                step="0.1"
                defaultValue="0"
                aria-label="Film position"
                onChange={(e) => jump(Number(e.target.value))}
              />
            </div>
            <button
              type="button"
              className="film-cc"
              aria-pressed={captionsOn}
              aria-label={captionsOn ? "Turn captions off" : "Turn captions on"}
              title={captionsOn ? "Turn captions off" : "Turn captions on"}
              onClick={() => setCaptionsOn((v) => !v)}
            >
              CC
            </button>
            <button
              type="button"
              aria-label={muted ? "Turn sound on" : "Mute"}
              onClick={() => {
                const el = videos.current[lang];
                if (el) el.muted = !muted;
                setMuted(!muted);
              }}
            >
              <Icon name={muted ? "mute" : "sound"} />
            </button>
            <button type="button" onClick={fullscreen} aria-label="Full screen">
              <Icon name="full" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
