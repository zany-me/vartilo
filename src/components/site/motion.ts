import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { chapters, chapterStart, flatShots } from "@/content/site";

export type MotionApi = {
  goToShot: (index: number) => void;
  goTo: (hash: string) => void;
  /** Freeze scrolling and return a function that restores the exact position. */
  freeze: () => () => void;
  destroy: () => void;
};

const FILM_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";
const N = flatShots.length;

export function startMotion(onShot: (index: number) => void): MotionApi {
  gsap.registerPlugin(ScrollTrigger);
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const preloader = document.querySelector<HTMLElement>(".preloader");
  let lenis: Lenis | null = null;
  let tour: ScrollTrigger | undefined;
  let alive = true;
  const cleanups: (() => void)[] = [];

  if (!reduced) {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true, wheelMultiplier: 0.9, autoRaf: false });
    const instance = lenis;
    const tick = (time: number) => instance.raf(time * 1000);
    instance.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(tick);
      instance.destroy();
    });
  }

  const media = gsap.matchMedia();

  // Desktop film: hero hand-off, pinned tour and receding role cards.
  media.add(FILM_QUERY, () => {
    root.classList.add("film");

    const hero = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "+=95%",
        pin: ".hero-pin",
        scrub: 1,
        anticipatePin: 1,
      },
    });
    hero
      .to(".hero-copy", { yPercent: -22, autoAlpha: 0, duration: 0.45 }, 0)
      .fromTo(
        ".hero-stage",
        { clipPath: "inset(12% 2% 5% 50% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.8 },
        0,
      )
      .fromTo(
        ".hero-world",
        { rotateX: 9, rotateY: -25, rotateZ: 2.5, x: 0, z: 0 },
        { rotateX: 0, rotateY: 0, rotateZ: 0, x: "-25vw", z: 60, duration: 1 },
        0,
      )
      .to(".hero-layer", { z: 170, stagger: 0.04, duration: 0.6 }, 0.1);

    const shots = gsap.utils.toArray<HTMLElement>(".shot");
    const copies = gsap.utils.toArray<HTMLElement>(".ch-copy");
    const shapes = gsap.utils.toArray<HTMLElement>(".ch-shape");
    const setRail = gsap.quickSetter(".rail-fill", "scaleY");
    let current = -1;

    gsap.set(shots.slice(1), { autoAlpha: 0 });
    gsap.set(copies.slice(1), { autoAlpha: 0 });
    gsap.set(shapes.slice(1), { autoAlpha: 0 });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".tour",
        start: "top top",
        end: () => `+=${N * window.innerHeight * 0.8}`,
        pin: ".tour-pin",
        scrub: 1.1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onToggle: (self) => root.classList.toggle("in-tour", self.isActive),
        onUpdate: (self) => {
          setRail(self.progress);
          const index = Math.min(N - 1, Math.floor(self.progress * N + 0.12));
          if (index !== current) {
            current = index;
            onShot(index);
          }
        },
      },
    });
    tour = tl.scrollTrigger;

    // One camera path: each screen rises from depth, turns towards us, then passes by.
    shots.forEach((shot, i) => {
      const lifts = shot.querySelectorAll(".lift");
      const low = flatShots[i].chapter % 2 === 1;
      if (i > 0) {
        tl.fromTo(
          shot,
          { z: -1500, xPercent: low ? 0 : 22, yPercent: low ? 46 : 8, rotateX: low ? 34 : 6, rotateY: low ? -6 : -46, autoAlpha: 0 },
          { z: 0, xPercent: 0, yPercent: 0, rotateX: 5, rotateY: -15, autoAlpha: 1, duration: 0.4, immediateRender: false },
          i - 0.3,
        );
      } else {
        tl.set(shot, { rotateX: 5, rotateY: -15 }, 0);
      }
      tl.to(shot, { rotateX: 2, rotateY: -7, z: 50, duration: i === N - 1 ? 0.9 : 0.6 }, i + 0.1);
      if (lifts.length) {
        tl.fromTo(lifts, { z: 0 }, { z: (k: number) => 70 + k * 45, duration: 0.22, stagger: 0.03 }, i + 0.1);
        tl.to(lifts, { z: 0, duration: 0.12 }, i + 0.57);
      }
      if (i < N - 1) {
        tl.to(
          shot,
          { z: 260, xPercent: low ? 34 : 78, yPercent: low ? -92 : -10, rotateX: low ? -18 : 0, rotateY: low ? -12 : -48, autoAlpha: 0, duration: 0.34 },
          i + 0.7,
        );
      }
    });

    chapters.forEach((_, c) => {
      const from = chapterStart[c];
      const to = c === chapters.length - 1 ? N : chapterStart[c + 1];
      if (c > 0) {
        tl.fromTo(copies[c], { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.2, immediateRender: false }, from - 0.1);
        tl.fromTo(
          shapes[c],
          { scale: 0.4, rotate: -50, autoAlpha: 0 },
          { scale: 1, rotate: -12, autoAlpha: 1, duration: 0.4, immediateRender: false },
          from - 0.3,
        );
      }
      tl.to(shapes[c], { rotate: 14, duration: to - from - 0.4 }, from + 0.1);
      if (c < chapters.length - 1) {
        tl.to(copies[c], { y: -70, autoAlpha: 0, duration: 0.2 }, to - 0.32);
        tl.to(shapes[c], { scale: 1.12, autoAlpha: 0, duration: 0.26 }, to - 0.32);
      }
    });
    tl.to(".tour-dark", { opacity: 1, duration: 0.3 }, chapterStart[5] - 0.3);
    tl.set({}, {}, N);

    const cards = gsap.utils.toArray<HTMLElement>(".role");
    cards.slice(0, -1).forEach((card, i) => {
      gsap.to(card.querySelector(".role-card"), {
        scale: 0.92,
        ease: "none",
        scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 15%", scrub: 1 },
      });
    });

    return () => {
      root.classList.remove("film", "in-tour");
      tour = undefined;
      onShot(0);
    };
  });

  // Everything that also runs on small screens.
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const filmFrame = document.querySelector<HTMLElement>(".film-frame");
    const filmScreen = document.querySelector<HTMLElement>(".film-screen");
    if (filmFrame && filmScreen) {
      const filmTl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: "section.film",
          start: "top 95%",
          end: "bottom 10%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      filmTl
        .addLabel("enter", 0)
        .fromTo(
          filmFrame,
          { scale: 0.72, y: 56 },
          { scale: 1, y: 0, duration: 0.45 },
          "enter",
        )
        .fromTo(
          filmScreen,
          { scale: 1.12 },
          { scale: 1, duration: 0.45 },
          "enter",
        )
        .addLabel("hold", 0.45)
        .to(filmFrame, { scale: 1, y: 0, duration: 0.27 }, "hold")
        .addLabel("exit", 0.72)
        .to(filmFrame, { scale: 0.78, y: -36, duration: 0.28 }, "exit")
        .to(filmScreen, { scale: 1.08, duration: 0.28 }, "exit");
    }

    gsap.utils.toArray<HTMLElement>("[data-kinetic]:not(.hero *)").forEach((el) => {
      gsap.from(el.querySelectorAll(".k-word"), {
        yPercent: 110,
        filter: "blur(8px)",
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.05,
        clearProps: "filter",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Multi-layer parallax & counter-rotating solid pattern for Finale
    const finale = document.querySelector<HTMLElement>(".finale");
    if (finale) {
      const finalePattern = finale.querySelector<SVGElement>(".finale-pattern");
      const ringOuter = finale.querySelector<SVGGElement>(".finale-ring-outer");
      const ringMid = finale.querySelector<SVGGElement>(".finale-ring-mid");
      const ringCore = finale.querySelector<SVGGElement>(".finale-ring-core");
      const finaleLines = gsap.utils.toArray<HTMLElement>(".finale h2 .k-line");
      const finaleActions = finale.querySelector<HTMLElement>(".finale-actions");
      const finaleTl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: finale,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      });
      if (finalePattern) {
        finaleTl.fromTo(finalePattern, { yPercent: -18, scale: 0.92 }, { yPercent: 18, scale: 1.06 }, 0);
      }
      if (ringOuter) {
        finaleTl.fromTo(ringOuter, { rotation: -24 }, { rotation: 36 }, 0);
      }
      if (ringMid) {
        finaleTl.fromTo(ringMid, { rotation: 36, scale: 0.9 }, { rotation: -44, scale: 1.08 }, 0);
      }
      if (ringCore) {
        finaleTl.fromTo(ringCore, { rotation: -45, scale: 0.86 }, { rotation: 65, scale: 1.12 }, 0);
      }
      const lineOffsets: [number, number, number, number][] = [
        [-3.5, 2.5, 28, -18],
        [4.5, -3.5, 44, -26],
        [-2.5, 3.5, 60, -34],
      ];
      finaleLines.forEach((line, i) => {
        const [fromX, toX, fromY, toY] = lineOffsets[i % lineOffsets.length];
        finaleTl.fromTo(line, { xPercent: fromX, y: fromY }, { xPercent: toX, y: toY }, 0);
      });
      if (finaleActions) {
        finaleTl.fromTo(finaleActions, { y: 48 }, { y: -20 }, 0);
      }
    }

    gsap.from(".footer-inner", {
      yPercent: -12,
      ease: "none",
      scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: 1 },
    });
  });

  // Pointer depth, magnetic buttons and the labelled cursor: mouse only.
  media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    const off = new AbortController();
    const { signal } = off;
    const tilts = gsap.utils.toArray<HTMLElement>(".tilt").map((el) => ({
      rx: gsap.quickTo(el, "rotationX", { duration: 0.9, ease: "power3.out" }),
      ry: gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3.out" }),
    }));
    const cursor = document.querySelector<HTMLElement>(".cursor");
    const label = cursor?.querySelector("span");
    const cx = cursor && gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3.out" });
    const cy = cursor && gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3.out" });

    window.addEventListener(
      "pointermove",
      (e) => {
        const px = e.clientX / innerWidth - 0.5;
        const py = e.clientY / innerHeight - 0.5;
        tilts.forEach((t) => {
          t.ry(px * 5);
          t.rx(py * -4);
        });
        cx?.(e.clientX);
        cy?.(e.clientY);
        const target = (e.target as Element | null)?.closest?.<HTMLElement>("[data-cursor]");
        if (cursor && label) {
          if (target) label.textContent = target.dataset.cursor ?? "";
          cursor.classList.toggle("on", Boolean(target));
        }
      },
      { signal, passive: true },
    );
    gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener(
        "pointermove",
        (e) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.16);
          y((e.clientY - r.top - r.height / 2) * 0.22);
        },
        { signal },
      );
      el.addEventListener("pointerleave", () => { x(0); y(0); }, { signal });
    });
    return () => off.abort();
  });

  // Opening titles.
  if (preloader) {
    if (reduced) {
      preloader.remove();
    } else {
      window.scrollTo(0, window.scrollY);
      lenis?.stop();
      const words = document.querySelectorAll(".hero .k-word");
      const bar = preloader.querySelector(".preloader-bar i");
      gsap.set(words, { yPercent: 110, filter: "blur(8px)" });
      gsap.set(".hero-rise", { y: 34, autoAlpha: 0 });
      gsap.to(bar, { scaleX: 0.72, duration: 0.9, ease: "power3.out" });

      const img = document.querySelector<HTMLImageElement>(".hero-screen");
      const ready = Promise.all([document.fonts.ready, img?.decode().catch(() => undefined)]);
      const cap = new Promise((resolve) => setTimeout(resolve, 3000));
      const floor = new Promise((resolve) => setTimeout(resolve, 800));
      void Promise.all([Promise.race([ready, cap]), floor]).then(() => {
        if (!alive) return;
        gsap
          .timeline({
            onComplete: () => {
              preloader.style.display = "none";
              ScrollTrigger.refresh();
            },
          })
          .to(bar, { scaleX: 1, duration: 0.35, ease: "power3.out", overwrite: true })
          .to(preloader, { yPercent: -100, duration: 1, ease: "expo.out" })
          .add(() => lenis?.start(), "<0.2")
          .to(words, { yPercent: 0, filter: "blur(0px)", duration: 1, ease: "power4.out", stagger: 0.05, clearProps: "filter" }, "<")
          .to(".hero-rise", { y: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: 0.07 }, "<0.25");
      });
    }
  }

  const refresh = () => alive && ScrollTrigger.refresh();
  void document.fonts.ready.then(refresh);
  window.addEventListener("load", refresh, { once: true });
  cleanups.push(() => window.removeEventListener("load", refresh));

  const scrollTo = (target: number | HTMLElement) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, force: true });
    else if (typeof target === "number") window.scrollTo(0, target);
    else target.scrollIntoView();
  };

  const goToShot = (index: number) => {
    if (tour) {
      const at = (index === 0 ? 0.02 : index + 0.3) / N;
      scrollTo(tour.start + (tour.end - tour.start) * at);
      return;
    }
    const el = document.querySelector<HTMLElement>(`[data-shot="${index}"]`);
    if (el) scrollTo(el);
  };

  return {
    goToShot,
    goTo: (hash) => {
      const shot = flatShots.findIndex((s) => `#${s.id}` === hash);
      if (shot >= 0) return goToShot(shot);
      if (hash === "#tour" && tour) return goToShot(0);
      const chapter = /^#ch-(\d)$/.exec(hash);
      if (chapter && tour) return goToShot(chapterStart[Number(chapter[1]) - 1]);
      const el = document.querySelector<HTMLElement>(hash);
      if (el) scrollTo(el);
    },
    freeze: () => {
      const bookmark = window.scrollY;
      lenis?.stop();
      return () => {
        if (lenis) {
          lenis.start();
          lenis.scrollTo(bookmark, { immediate: true, force: true });
        } else {
          window.scrollTo(0, bookmark);
        }
      };
    },
    destroy: () => {
      alive = false;
      media.revert();
      cleanups.forEach((fn) => fn());
    },
  };
}
