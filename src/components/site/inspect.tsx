"use client";

import gsap from "gsap";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";

import { flatShots, SCREEN_H, SCREEN_W, type Box } from "@/content/site";
import { Icon } from "./marks";
import { useUi } from "./ui";

export type InspectTarget = { screen: string; rect: DOMRect | null };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const pad = (n: number) => String(n).padStart(2, "0");
const MIN_ZOOM = 1;
const MAX_ZOOM = 3.2;

export function Inspect({ target, onClose }: { target: InspectTarget; onClose: () => void }) {
  const { motion } = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const closing = useRef(false);

  // Live camera transform state kept in a ref for 60fps pan/zoom without re-render jank.
  const cam = useRef({ x: 0, y: 0, scale: 1 });
  const drag = useRef<{ active: boolean; moved: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [zoomPct, setZoomPct] = useState(100);
  const [dragging, setDragging] = useState(false);

  const shot = flatShots.find((s) => s.screen === target.screen);
  const spots = shot?.hotspots ?? [];

  const clampCam = useCallback((x: number, y: number, scale: number) => {
    const stage = view.current;
    const s = gsap.utils.clamp(MIN_ZOOM, MAX_ZOOM, scale);
    if (!stage) return { x: 0, y: 0, scale: s };
    const { offsetWidth: w, offsetHeight: h } = stage;
    return {
      scale: s,
      x: gsap.utils.clamp(w - w * s, 0, x),
      y: gsap.utils.clamp(h - h * s, 0, y),
    };
  }, []);

  const moveCamera = useCallback(
    (next: { x: number; y: number; scale: number }, duration?: number) => {
      const el = image.current;
      const clamped = clampCam(next.x, next.y, next.scale);
      cam.current = clamped;
      setZoomPct(Math.round(clamped.scale * 100));
      if (!el) return;
      const d = duration ?? (calm() ? 0 : 0.8);
      if (d === 0) {
        gsap.set(el, clamped);
      } else {
        gsap.to(el, { ...clamped, duration: d, ease: "power4.out", overwrite: true });
      }
    },
    [clampCam],
  );

  // Entrance choreography + modal lifecycle.
  useIsoLayoutEffect(() => {
    const el = dialog.current;
    const stage = view.current;
    if (!el || !stage) return;
    const restore = motion()?.freeze();
    el.showModal();
    if (!calm()) {
      const to = stage.getBoundingClientRect();
      const from = target.rect;
      gsap.fromTo(
        stage,
        from
          ? {
              x: from.left + from.width / 2 - (to.left + to.width / 2),
              y: from.top + from.height / 2 - (to.top + to.height / 2),
              scale: from.width / to.width,
              rotateY: -12,
              rotateX: 4,
              transformPerspective: 1600,
            }
          : { scale: 0.88, rotateX: 10, opacity: 0, transformPerspective: 1600 },
        { x: 0, y: 0, scale: 1, rotateY: 0, rotateX: 0, opacity: 1, duration: 0.85, ease: "expo.out", clearProps: "transform,opacity" },
      );
    }
    return () => {
      gsap.killTweensOf(stage);
      if (el.open) el.close();
      restore?.();
    };
  }, [motion, target]);

  // Subtle 3D spatial tilt when inspecting the full overview on desktop.
  useEffect(() => {
    const stage = view.current;
    if (!stage || calm() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rx = gsap.quickTo(stage, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(stage, "rotationY", { duration: 0.6, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      if (cam.current.scale > 1.02 || drag.current.active) {
        rx(0);
        ry(0);
        return;
      }
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 3.2);
      rx(py * -2.6);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      gsap.set(stage, { clearProps: "rotationX,rotationY" });
    };
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setAutoPlay(false);
    if (calm() || !dialog.current) return onClose();
    gsap.to(dialog.current, { opacity: 0, duration: 0.25, ease: "power3.out", onComplete: onClose });
  }, [onClose]);

  // Move the camera to one control, or back to the full screen.
  const focus = useCallback(
    (index: number | null) => {
      setActive(index);
      const stage = view.current;
      if (!stage) return;
      if (index === null || !spots[index]) {
        moveCamera({ x: 0, y: 0, scale: 1 });
        return;
      }
      const { offsetWidth: w, offsetHeight: h } = stage;
      const [x, y, bw, bh]: Box = spots[index].box;
      const scale = Math.max(1, Math.min(w < 700 ? 3 : 2.35, (SCREEN_W * 0.72) / bw, (SCREEN_H * 0.72) / bh));
      const cx = ((x + bw / 2) / SCREEN_W) * w * scale;
      const cy = ((y + bh / 2) / SCREEN_H) * h * scale;
      moveCamera({ x: w / 2 - cx, y: h / 2 - cy, scale });
    },
    [moveCamera, spots],
  );

  // Keep the active sidebar item scrolled smoothly into view.
  useEffect(() => {
    if (active === null || !listRef.current) return;
    const item = listRef.current.children[active] as HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [active]);

  const select = useCallback(
    (index: number | null) => {
      setAutoPlay(false);
      focus(index);
    },
    [focus],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!spots.length) return;
      setAutoPlay(false);
      if (active === null) focus(dir === 1 ? 0 : spots.length - 1);
      else focus((active + dir + spots.length) % spots.length);
    },
    [active, focus, spots.length],
  );

  const togglePlay = useCallback(() => {
    if (!spots.length) return;
    setAutoPlay((prev) => {
      const next = !prev;
      if (next && active === null) focus(0);
      return next;
    });
  }, [active, focus, spots.length]);

  const zoomBy = useCallback(
    (factor: number, originX?: number, originY?: number) => {
      const stage = view.current;
      if (!stage) return;
      setAutoPlay(false);
      const { offsetWidth: w, offsetHeight: h } = stage;
      const ox = originX ?? w / 2;
      const oy = originY ?? h / 2;
      const { x, y, scale } = cam.current;
      const nextScale = gsap.utils.clamp(MIN_ZOOM, MAX_ZOOM, scale * factor);
      if (nextScale <= 1.01) {
        setActive(null);
        moveCamera({ x: 0, y: 0, scale: 1 }, calm() ? 0 : 0.35);
        return;
      }
      const ratio = nextScale / scale;
      const nx = ox - (ox - x) * ratio;
      const ny = oy - (oy - y) * ratio;
      moveCamera({ x: nx, y: ny, scale: nextScale }, calm() ? 0 : 0.22);
    },
    [moveCamera],
  );

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const stage = view.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    zoomBy(factor, e.clientX - r.left, e.clientY - r.top);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || cam.current.scale <= 1.02) return;
    if ((e.target as Element).closest("button")) return;
    setAutoPlay(false);
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: cam.current.x,
      origY: cam.current.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    const dy = e.clientY - drag.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.current.moved = true;
    moveCamera({ x: drag.current.origX + dx, y: drag.current.origY + dy, scale: cam.current.scale }, 0);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button")) return;
    const stage = view.current;
    if (!stage) return;
    if (cam.current.scale > 1.1) {
      select(null);
    } else {
      const r = stage.getBoundingClientRect();
      zoomBy(2.2, e.clientX - r.left, e.clientY - r.top);
    }
  };

  // Auto-play guided tour with 0.5s pause after each zoom.
  useEffect(() => {
    if (!autoPlay || !spots.length) return;
    const timer = window.setTimeout(() => {
      if (active === null) {
        focus(0);
      } else if (active < spots.length - 1) {
        focus(active + 1);
      } else {
        focus(null);
        setAutoPlay(false);
      }
    }, calm() ? 500 : 1350);
    return () => window.clearTimeout(timer);
  }, [active, autoPlay, focus, spots.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomBy(1.25);
      } else if (e.key === "-") {
        e.preventDefault();
        zoomBy(1 / 1.25);
      } else if (e.key === "0") {
        e.preventDefault();
        select(null);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < spots.length) {
          e.preventDefault();
          select(active === idx ? null : idx);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, select, spots.length, step, togglePlay, zoomBy]);

  if (!shot) return null;
  const progress = active === null ? 0 : ((active + 1) / spots.length) * 100;
  const activeSpot = active !== null ? spots[active] : null;
  const isZoomed = zoomPct > 102;
  const maskId = `inspect-mask-${target.screen}`;

  return (
    <dialog
      ref={dialog}
      className="inspect"
      aria-label={`Inspect: ${shot.tab}`}
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header className="inspect-bar">
        <div className="inspect-title">
          <span className={autoPlay ? "inspect-badge live" : "inspect-badge"}>
            {autoPlay ? "Live Tour" : "Inspect"}
          </span>
          <b>{shot.tab}</b>
          <span className="inspect-sub">
            {active !== null ? `${pad(active + 1)} / ${pad(spots.length)}` : `${spots.length} callouts`}
          </span>
        </div>
        <div className="inspect-actions">
          {spots.length > 0 && (
            <button
              type="button"
              className={autoPlay ? "inspect-play on" : "inspect-play"}
              aria-pressed={autoPlay}
              onClick={togglePlay}
            >
              <Icon name={autoPlay ? "pause" : "play"} />
              <span>{autoPlay ? "Pause" : "Play"}</span>
            </button>
          )}
          {spots.length > 1 && (
            <div className="inspect-stepper" role="group" aria-label="Step through callouts">
              <button type="button" onClick={() => step(-1)} aria-label="Previous callout">
                <Icon name="back" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next callout">
                <Icon name="right" />
              </button>
            </div>
          )}
          {isZoomed && (
            <button type="button" className="inspect-fit" onClick={() => select(null)}>
              Reset view
            </button>
          )}
          <button type="button" className="inspect-back" onClick={close}>
            <Icon name="back" /> Return to Tour <kbd>Esc</kbd>
          </button>
        </div>
      </header>
      <div className="inspect-body">
        <div className="inspect-stage">
          <div
            className={[
              "inspect-view",
              active !== null ? "focused" : "",
              isZoomed ? "pannable" : "",
              dragging ? "dragging" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            ref={view}
            onWheel={onWheel}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDoubleClick}
          >
            <div className="inspect-image" ref={image}>
              <img src={`/screens/${target.screen}.webp`} width="1600" height="1000" alt={shot.alt} draggable={false} />
              {activeSpot && (
                <svg
                  className="inspect-spotlight"
                  viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <mask id={maskId}>
                      <rect width={SCREEN_W} height={SCREEN_H} fill="white" />
                      <rect
                        x={activeSpot.box[0]}
                        y={activeSpot.box[1]}
                        width={activeSpot.box[2]}
                        height={activeSpot.box[3]}
                        rx="14"
                        fill="black"
                      />
                    </mask>
                  </defs>
                  <rect width={SCREEN_W} height={SCREEN_H} fill="rgba(10, 10, 9, 0.54)" mask={`url(#${maskId})`} />
                </svg>
              )}
              {spots.map((s, i) => {
                const [x, y, w, h] = s.box;
                const style: CSSProperties = {
                  left: `${(x / SCREEN_W) * 100}%`,
                  top: `${(y / SCREEN_H) * 100}%`,
                  width: `${(w / SCREEN_W) * 100}%`,
                  height: `${(h / SCREEN_H) * 100}%`,
                };
                return (
                  <button
                    key={s.title}
                    type="button"
                    className={hovered === i && active !== i ? "spot peek" : "spot"}
                    style={style}
                    aria-pressed={active === i}
                    aria-label={s.title}
                    onPointerEnter={() => setHovered(i)}
                    onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                    onClick={() => select(active === i ? null : i)}
                  >
                    <span>{i + 1}</span>
                    {active === i && (
                      <>
                        <i className="reticle tl" aria-hidden="true" />
                        <i className="reticle tr" aria-hidden="true" />
                        <i className="reticle bl" aria-hidden="true" />
                        <i className="reticle br" aria-hidden="true" />
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="inspect-hud" aria-label="Zoom controls">
              <button type="button" onClick={() => zoomBy(1 / 1.25)} disabled={zoomPct <= 100} aria-label="Zoom out">
                −
              </button>
              <button type="button" className="inspect-zoom-pct" onClick={() => select(null)} title="Reset zoom (0)">
                {zoomPct}%
              </button>
              <button type="button" onClick={() => zoomBy(1.25)} disabled={zoomPct >= 320} aria-label="Zoom in">
                +
              </button>
            </div>

            {activeSpot && (
              <div className="inspect-pill" key={`${target.screen}-${active}`}>
                <b>{pad((active ?? 0) + 1)}</b>
                <span>{activeSpot.title}</span>
              </div>
            )}
          </div>
        </div>
        <aside className="inspect-side" aria-label="Screen callouts">
          <div className="inspect-side-head">
            <div className="inspect-side-meta">
              <p>Feature breakdown</p>
              <span>{isZoomed ? "Drag to pan · Scroll to zoom" : "Scroll or double-click to zoom"}</span>
            </div>
            <div className="inspect-progress" aria-hidden="true">
              <i style={{ width: `${progress}%` }} />
            </div>
          </div>
          <ol className="inspect-list" ref={listRef}>
            {spots.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  className={hovered === i && active !== i ? "peek" : undefined}
                  aria-pressed={active === i}
                  onPointerEnter={() => setHovered(i)}
                  onPointerLeave={() => setHovered((h) => (h === i ? null : h))}
                  onClick={() => select(active === i ? null : i)}
                >
                  <b>{pad(i + 1)}</b>
                  <span>
                    <strong>{s.title}</strong>
                    {s.text}
                  </span>
                  {autoPlay && active === i && <i className="inspect-timer" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ol>
          <footer className="inspect-keys" aria-hidden="true">
            <span><kbd>Space</kbd> Play</span>
            <span><kbd>←</kbd><kbd>→</kbd> Step</span>
            <span><kbd>+</kbd><kbd>−</kbd> Zoom</span>
            <span><kbd>0</kbd> Fit</span>
          </footer>
        </aside>
      </div>
    </dialog>
  );
}
