import { useState, type CSSProperties } from "react";

import {
  chapters,
  chapterStart,
  flatShots,
  governance,
  mobileFacts,
  SCREEN_H,
  SCREEN_W,
  themes,
  type Box,
  type Shot,
} from "@/content/site";
import { Icon, Shape } from "./marks";
import { useUi } from "./ui";

/** A piece of the real screen, cut out by position so it can float above the rest. */
function Lift({ screen, box: [x, y, w, h] }: { screen: string; box: Box }) {
  const style: CSSProperties = {
    left: `${(x / SCREEN_W) * 100}%`,
    top: `${(y / SCREEN_H) * 100}%`,
    width: `${(w / SCREEN_W) * 100}%`,
    height: `${(h / SCREEN_H) * 100}%`,
    backgroundImage: `url(/screens/${screen}.webp)`,
    backgroundSize: `${(SCREEN_W / w) * 100}% ${(SCREEN_H / h) * 100}%`,
    backgroundPosition: `${(x / (SCREEN_W - w)) * 100}% ${(y / (SCREEN_H - h)) * 100}%`,
  };
  return <span className="lift" style={style} aria-hidden="true" />;
}

function GovernancePlane() {
  return (
    <div className="plane plane-gov">
      {governance.map((g, i) => (
        <div key={g.name} className={`gov gov-${i + 1}`}>
          <h4>{g.name}</h4>
          <p>{g.text}</p>
        </div>
      ))}
    </div>
  );
}

function ThemePlane() {
  const [active, setActive] = useState(0);
  const t = themes[active];
  const vars = { "--t-bg": t.bg, "--t-side": t.side, "--t-a": t.a, "--t-b": t.b } as CSSProperties;
  return (
    <div className="plane plane-theme">
      <div className="mini" style={vars} role="img" aria-label={`Workspace card in the ${t.name} theme`}>
        <div className="mini-side"><i /><i /><i /><i /></div>
        <div className="mini-main">
          <p className="mini-name">{t.name}</p>
          <div className="mini-tiles">
            <div><span>Calls placed</span><strong>142</strong></div>
            <div><span>Connected rate</span><strong>38.2%</strong></div>
          </div>
          <div className="mini-cta">Start Shift Queue</div>
        </div>
      </div>
      <div className="swatches" role="group" aria-label="Preview a workspace theme">
        {themes.map((theme, i) => (
          <button key={theme.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            <span className="dots" aria-hidden="true">
              {[theme.side, theme.a, theme.b].map((c) => <i key={c} style={{ background: c }} />)}
            </span>
            {theme.name}
          </button>
        ))}
        <p>10 more inside the workspace. Colours here are a guide.</p>
      </div>
    </div>
  );
}

function MobilePlane() {
  return (
    <div className="plane plane-mobile">
      {mobileFacts.map((f, i) => (
        <div key={f.name} className={`mob mob-${i + 1}`}>
          <Shape name={(["heart", "blob", "triangle", "crescent"] as const)[i]} />
          <h4>{f.name}</h4>
          <p>{f.text}</p>
        </div>
      ))}
    </div>
  );
}

function ShotView({ shot, index }: { shot: Shot; index: number }) {
  const { openInspect } = useUi();
  const { screen } = shot;
  return (
    <figure className="shot" data-shot={index} id={shot.id}>
      {screen ? (
        <>
          <button
            type="button"
            className="shot-face"
            data-cursor="Inspect"
            aria-label={`Inspect the ${shot.tab} screen`}
            onClick={(e) => openInspect(screen, e.currentTarget)}
          >
            <img
              src={`/screens/${screen}.webp`}
              srcSet={`/screens/${screen}-800.webp 800w, /screens/${screen}.webp 1600w`}
              sizes="(min-width: 1024px) 60vw, 88vw"
              width="1600"
              height="1000"
              alt={shot.alt}
              loading="lazy"
              decoding="async"
            />
          </button>
          {shot.lifts?.map((box) => <Lift key={box.join()} screen={screen} box={box} />)}
        </>
      ) : shot.plane === "governance" ? (
        <GovernancePlane />
      ) : shot.plane === "themes" ? (
        <ThemePlane />
      ) : (
        <MobilePlane />
      )}
      <figcaption>
        <h3>{shot.title}</h3>
        <p>{shot.text}</p>
        {screen && (
          <button type="button" className="inspect-link" onClick={() => openInspect(screen)}>
            <Icon name="zoom" /> Inspect Screen
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export function Tour() {
  const { shot: active, motion, openInspect } = useUi();
  const [mobileChapter, setMobileChapter] = useState(0);

  return (
    <section className="tour" id="tour" aria-label="Product tour in six chapters">
      <nav className="tour-jump" aria-label="Product tour chapters">
        {chapters.map((c, ci) => (
          <button
            key={c.n}
            type="button"
            aria-pressed={mobileChapter === ci}
            style={{ "--acc": c.accent } as CSSProperties}
            onClick={() => setMobileChapter(ci)}
          >
            <b>{c.n}</b>
            <span>{c.short}</span>
          </button>
        ))}
      </nav>
      <div className="tour-pin">
        <div className="tour-dark" aria-hidden="true" />
        {chapters.map((c, ci) => (
          <article
            key={c.n}
            className={mobileChapter === ci ? "ch ch-active" : "ch"}
            id={`ch-${ci + 1}`}
            style={{ "--acc": c.accent } as CSSProperties}
          >
            <Shape name={c.shape} className="ch-shape" />
            <div className="ch-world">
              <div className="tilt">
                {c.shots.map((s, si) => <ShotView key={s.id} shot={s} index={chapterStart[ci] + si} />)}
              </div>
            </div>
            <div className="ch-copy">
              <p className="ch-num"><b>{c.n}</b> {c.short}</p>
              <h2>{c.title}</h2>
              <p className="ch-story">{c.story}</p>
              <div className="ch-live">
                <div className="ch-tabs" role="group" aria-label={`Screens in ${c.short}`}>
                  {c.shots.map((s, si) => {
                    const index = chapterStart[ci] + si;
                    return (
                      <button key={s.id} type="button" aria-pressed={index === active} onClick={() => motion()?.goToShot(index)}>
                        {s.tab}
                      </button>
                    );
                  })}
                </div>
                <div className="ch-caps">
                  {c.shots.map((s, si) => {
                    const on = chapterStart[ci] + si === active;
                    return (
                      <div key={s.id} className={on ? "cap on" : "cap"} aria-hidden={!on}>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                        {s.screen && (
                          <button
                            type="button"
                            className="inspect-link"
                            tabIndex={on ? 0 : -1}
                            onClick={() => {
                              const face = document.querySelector(`#${s.id} .shot-face`);
                              openInspect(s.screen!, face);
                            }}
                          >
                            <Icon name="zoom" /> Inspect Screen
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="ch-pager">
              <button
                type="button"
                disabled={ci === 0}
                onClick={() => setMobileChapter(Math.max(0, ci - 1))}
              >
                <Icon name="back" /> Previous
              </button>
              <span>{c.n} / 0{chapters.length}</span>
              <button
                type="button"
                disabled={ci === chapters.length - 1}
                onClick={() => setMobileChapter(Math.min(chapters.length - 1, ci + 1))}
              >
                Next <Icon name="right" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Rail() {
  const { shot, motion } = useUi();
  const current = flatShots[shot]?.chapter ?? 0;
  return (
    <nav className="rail" aria-label="Tour chapters">
      <span className="rail-line" aria-hidden="true"><i className="rail-fill" /></span>
      {chapters.map((c, i) => (
        <a
          key={c.n}
          href={`#ch-${i + 1}`}
          aria-current={i === current ? "step" : undefined}
          aria-label={`Chapter ${i + 1}: ${c.short}`}
          style={{ "--acc": c.accent } as CSSProperties}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            motion()?.goToShot(chapterStart[i]);
          }}
        >
          <b>{c.n}</b>
          <span>{c.short}</span>
        </a>
      ))}
    </nav>
  );
}
