import { useState, type CSSProperties } from "react";

import { facts, faqs, moduleGroups, modules, PHONE_DISPLAY, roles, type ShapeName } from "@/content/site";
import { useTheme } from "@/lib/theme";
import { Icon, Kinetic, Shape } from "./marks";
import { useUi } from "./ui";

const links = [
  ["Tour", "#tour"],
  ["Modules", "#modules"],
  ["Roles", "#roles"],
  ["Mobile", "#mobile"],
  ["FAQ", "#faq"],
];

export function Nav() {
  const { openDemo } = useUi();
  const { theme, mounted, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const isDark = mounted && theme === "dark";
  return (
    <header className={open ? "nav open" : "nav"}>
      <a href="#top" className="brand" aria-label="Vartilo, back to top">
        <img
          src={isDark ? "/vartilo-icon-pink.svg" : "/vartilo-icon.svg"}
          alt=""
          width="28"
          height="24"
        />{" "}
        Vartilo
      </a>
      <nav id="site-menu" aria-label="Main" onClick={() => setOpen(false)}>
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <button
        type="button"
        className="nav-theme"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        <Icon name={isDark ? "sun" : "moon"} />
      </button>
      <button type="button" className="nav-cta" onClick={openDemo} data-magnetic="" data-cursor="Book Demo">
        Book Demo
      </button>
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}

export function Hero() {
  const { openDemo } = useUi();
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero-pin">
        <div className="hero-stage" aria-hidden="true">
          <Shape name="star" />
          <Shape name="heart" />
        </div>
        <div className="hero-copy">
          <Kinetic as="h1" lines={["Same Number.", "Every Rep.", "Zero SIM Swaps."]} />
          <p className="hero-sub hero-rise">
            Keep your SIMs safely inside your office GSM gateway. Empower your team to call, message, coach, meet, and
            close deals from anywhere, on Web &amp; Mobile.
          </p>
          <div className="hero-actions">
            <div className="hero-rise">
              <button type="button" className="hero-launch" onClick={openDemo} data-magnetic="" data-cursor="Book Demo">
                Book Live Demo <i><Icon name="right" /></i>
              </button>
            </div>
            <div className="hero-rise">
              <a className="hero-film" href="#film">Watch 2-Min Film <Icon name="down" /></a>
            </div>
          </div>
        </div>
        <div className="hero-view">
          <div className="hero-world">
            <div className="tilt">
              <img
                className="hero-screen"
                src="/screens/overview.webp"
                srcSet="/screens/overview-800.webp 800w, /screens/overview.webp 1600w"
                sizes="(min-width: 1024px) 62vw, 92vw"
                width="1600"
                height="1000"
                fetchPriority="high"
                alt="Vartilo caller workspace showing calls placed, connected rate, the lead queue and today's timeline"
              />
              <img className="hero-layer hero-call" src="/crops/call.webp" width="902" height="533" alt="Live call with Ananya Deshmukh through SIM-01" />
              <img className="hero-layer hero-sim" src="/crops/sim.webp" width="617" height="98" alt="Airtel Business SIM, active, 64 of 120 calls today" />
              <img className="hero-layer hero-dock" src="/crops/dock.webp" width="384" height="38" alt="Softphone ready" />
              <span className="hero-layer hero-wave" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const shapeOrder: ShapeName[] = ["cross", "heart", "triangle", "star", "blob", "crescent"];

export function Marquee() {
  return (
    <section className="marquee" aria-label="Platform facts">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {facts.map((f, i) => (
              <li key={f}>{f}<Shape name={shapeOrder[i % 6]} /></li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export function Modules() {
  const { openInspect } = useUi();
  const [group, setGroup] = useState<string>("All");
  const [expanded, setExpanded] = useState(false);
  const shown = modules.filter((m) => group === "All" || m.group === group);
  const hasMore = group === "All" && shown.length > 6;
  return (
    <section className="modules" id="modules" aria-labelledby="modules-title">
      <Kinetic id="modules-title" lines={["Everything in the box."]} />
      <div className="chips" role="group" aria-label="Filter modules">
        {["All", ...moduleGroups].map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={g === group}
            onClick={() => {
              setGroup(g);
              setExpanded(false);
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <ul className={expanded || !hasMore ? "module-list expanded" : "module-list"}>
        {shown.map((m) => (
          <li key={m.name} data-group={m.group}>
            <h3>{m.name}</h3>
            <p>{m.text}</p>
            {m.screen && (
              <button type="button" onClick={() => openInspect(m.screen!)} aria-label={`Inspect the ${m.name} screen`}>
                <Icon name="zoom" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {hasMore && (
        <button type="button" className="module-more" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Show fewer modules" : `Show all ${shown.length} modules`}
        </button>
      )}
    </section>
  );
}

export function Roles() {
  return (
    <section className="roles" id="roles" aria-labelledby="roles-title">
      <Kinetic id="roles-title" lines={["Built for every role."]} />
      <div className="role-stack">
        {roles.map((r, i) => (
          <article key={r.name} className="role" style={{ "--c": r.color, "--i": i } as CSSProperties}>
            <div className={r.screen ? "role-card" : "role-card plain"}>
              <div className="role-copy">
                <h3>{r.name}</h3>
                <p>{r.line}</p>
                <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
              {r.screen ? (
                <img src={`/screens/${r.screen}.webp`} width="1600" height="1000" loading="lazy" alt={`${r.name} workspace in Vartilo`} />
              ) : (
                <Shape name={r.shape} />
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <Kinetic id="faq-title" lines={["Straight answers."]} />
      <div className="faq-list">
        {faqs.map(([q, a], i) => (
          <details key={q} open={i === 0}>
            <summary><h3>{q}</h3><i aria-hidden="true" /></summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Finale() {
  const { openDemo } = useUi();
  return (
    <>
      <section className="finale" aria-labelledby="finale-title">
        <svg className="finale-pattern" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
          <g className="finale-ring-outer">
            <path
              fill="#22201d"
              d="M200 18 C220 18 232 42 250 48 C268 54 291 38 307 50 C323 62 318 89 330 105 C342 121 369 121 375 140 C381 159 361 178 361 200 C361 222 381 241 375 260 C369 279 342 279 330 295 C318 311 323 338 307 350 C291 362 268 346 250 352 C232 358 220 382 200 382 C180 382 168 358 150 352 C132 346 109 362 93 350 C77 338 82 311 70 295 C58 279 31 279 25 260 C19 241 39 222 39 200 C39 178 19 159 25 140 C31 121 58 121 70 105 C82 89 77 62 93 50 C109 38 132 54 150 48 C168 42 180 18 200 18 Z"
            />
          </g>
          <g className="finale-ring-mid">
            <path
              fill="#191816"
              d="M200 72 L226 138 L292 108 L262 174 L328 200 L262 226 L292 292 L226 262 L200 328 L174 262 L108 292 L138 226 L72 200 L138 174 L108 108 L174 138 Z"
            />
          </g>
          <g className="finale-ring-core">
            <path
              fill="#272420"
              d="M200 132 C214 166 234 186 268 200 C234 214 214 234 200 268 C186 234 166 214 132 200 C166 186 186 166 200 132 Z"
            />
            <circle cx="200" cy="200" r="18" fill="#171614" />
          </g>
        </svg>
        <Kinetic id="finale-title" lines={["More Features.", "One Platform.", "Zero SIM Swaps."]} />
        <div className="finale-actions">
          <button type="button" className="finale-primary" onClick={openDemo} data-magnetic="" data-cursor="Book Demo">
            Book a Live Walkthrough
          </button>
        </div>
      </section>
      <footer className="footer">
        <div className="footer-talk-wrap">
          <button
            type="button"
            className="footer-talk"
            onClick={openDemo}
            data-cursor="Book Demo"
          >
            <span>Let&apos;s Talk</span>
            <img
              className="footer-ghost"
              src="/ghost-talk.svg"
              alt=""
              width="120"
              height="129"
              loading="lazy"
            />
          </button>
        </div>
        <div className="footer-inner">
          <p className="footer-brand"><img src="/vartilo-icon-pink.svg" alt="" width="48" height="41" /> Vartilo</p>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <dl>
            <div>
              <dt>Phone</dt>
              <dd>{PHONE_DISPLAY}</dd>
            </div>
            <div><dt>vartilo.tech</dt><dd>The public site you are reading</dd></div>
          </dl>
        </div>
        <div className="footer-marks" aria-hidden="true">
          <img src="/vartilo-icon-pink.svg" alt="" width="22" height="19" loading="lazy" />
          <img src="/vartilo-icon-olive.svg" alt="" width="22" height="19" loading="lazy" />
          <img src="/vartilo-icon-yellow.svg" alt="" width="22" height="19" loading="lazy" />
          <img src="/vartilo-icon-sky-blue.svg" alt="" width="22" height="19" loading="lazy" />
        </div>
      </footer>
    </>
  );
}
