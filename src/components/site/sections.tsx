import { useState, type CSSProperties } from "react";

import { CRM_URL, facts, faqs, moduleGroups, modules, roles, type ShapeName } from "@/content/site";
import { Icon, Kinetic, LogoMark, Shape } from "./marks";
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
  const [open, setOpen] = useState(false);
  return (
    <header className={open ? "nav open" : "nav"}>
      <a href="#top" className="brand" aria-label="Vertilo, back to top">
        <LogoMark /> Vertilo
      </a>
      <nav id="site-menu" aria-label="Main" onClick={() => setOpen(false)}>
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        <button type="button" onClick={openDemo}>Book Demo</button>
      </nav>
      <a className="nav-cta" href={CRM_URL} data-magnetic="" data-cursor="Open CRM">
        Launch CRM <Icon name="out" />
      </a>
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
              <a className="hero-launch" href={CRM_URL} data-magnetic="" data-cursor="Open CRM">
                Launch Vertilo CRM <i><Icon name="right" /></i>
              </a>
            </div>
            <div className="hero-rise">
              <a className="hero-film" href="#film">Watch 2-Min Film <Icon name="down" /></a>
            </div>
            <button type="button" className="hero-demo hero-rise" onClick={openDemo}>Book Live Demo</button>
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
                alt="Vertilo caller workspace showing calls placed, connected rate, the lead queue and today's timeline"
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
  const shown = modules.filter((m) => group === "All" || m.group === group);
  return (
    <section className="modules" id="modules" aria-labelledby="modules-title">
      <Kinetic id="modules-title" lines={["Everything in the box."]} />
      <div className="chips" role="group" aria-label="Filter modules">
        {["All", ...moduleGroups].map((g) => (
          <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>
        ))}
      </div>
      <ul className="module-list">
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
                <img src={`/screens/${r.screen}.webp`} width="1600" height="1000" loading="lazy" alt={`${r.name} workspace in Vertilo`} />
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
        <Shape name="blob" />
        <Kinetic id="finale-title" lines={["More Features.", "One Platform.", "Zero SIM Swaps."]} />
        <div className="finale-actions">
          <a href={CRM_URL} data-magnetic="" data-cursor="Open CRM">Open CRM <span>app.vertilo.tech</span></a>
          <button type="button" onClick={openDemo}>Book a Live Walkthrough</button>
        </div>
      </section>
      <footer className="footer">
        <div className="footer-inner">
          <p className="footer-brand"><LogoMark /> Vertilo</p>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <div>
            <h2>Your workspace</h2>
            <a href={CRM_URL}>Sign In</a>
            <a href={CRM_URL}>Support Desk (sign in)</a>
            <a href={CRM_URL}>Line status (sign in)</a>
          </div>
          <dl>
            <div><dt>vertilo.tech</dt><dd>The public site you are reading</dd></div>
            <div><dt>app.vertilo.tech</dt><dd>The CRM your team signs in to</dd></div>
          </dl>
        </div>
      </footer>
    </>
  );
}
