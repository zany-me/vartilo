"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { DemoModal } from "@/components/site/demo";
import { Film } from "@/components/site/film";
import { Inspect, type InspectTarget } from "@/components/site/inspect";
import { LogoMark } from "@/components/site/marks";
import { startMotion, type MotionApi } from "@/components/site/motion";
import { Faq, Finale, Hero, Marquee, Modules, Nav, Roles } from "@/components/site/sections";
import { Rail, Tour } from "@/components/site/tour";
import { UiContext, type Ui } from "@/components/site/ui";

export function HomeClient() {
  const api = useRef<MotionApi | null>(null);
  const [shot, setShot] = useState(0);
  const [inspect, setInspect] = useState<InspectTarget | null>(null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    const instance = startMotion(setShot);
    api.current = instance;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#") return;
      e.preventDefault();
      history.replaceState(history.state, "", hash === "#top" ? location.pathname : hash);
      instance.goTo(hash);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      instance.destroy();
      api.current = null;
    };
  }, []);

  const motion = useCallback(() => api.current, []);
  const ui = useMemo<Ui>(
    () => ({
      motion,
      shot,
      openDemo: () => setDemo(true),
      openInspect: (screen, from) => setInspect({ screen, rect: from?.getBoundingClientRect() ?? null }),
    }),
    [motion, shot],
  );
  const closeInspect = useCallback(() => setInspect(null), []);

  return (
    <UiContext.Provider value={ui}>
      <noscript>
        <style>{".preloader{display:none!important}"}</style>
      </noscript>
      <div className="preloader" aria-hidden="true">
        <p><LogoMark /> Vartilo</p>
        <span className="preloader-bar"><i /></span>
      </div>
      <a className="skip" href="#film">Skip to the film</a>
      <Nav />
      <main>
        <Hero />
        <Film />
        <Marquee />
        <Tour />
        <Modules />
        <Roles />
        <Faq />
      </main>
      <Finale />
      <Rail />
      <div className="cursor" aria-hidden="true"><span /></div>
      {inspect && <Inspect key={inspect.screen} target={inspect} onClose={closeInspect} />}
      {demo && <DemoModal onClose={() => setDemo(false)} />}
    </UiContext.Provider>
  );
}

