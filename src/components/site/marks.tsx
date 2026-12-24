import type { ShapeName } from "@/content/site";

const paths: Record<ShapeName, string> = {
  cross: "M33 4h34v29h29v34H67v29H33V67H4V33h29z",
  heart: "M50 94 11 52C-4 34 6 8 28 8c10 0 18 5 22 14C54 13 62 8 72 8c22 0 32 26 17 44z",
  triangle: "M50 6 97 92H3z",
  star: "M50 2l10 23 23-10-9 23 24 12-24 11 9 23-23-10-10 24-10-24-23 10 9-23L2 50l24-12-9-23 23 10z",
  blob: "M50 5c14 0 20 9 24 21 12 4 21 10 21 24s-9 20-21 24c-4 12-10 21-24 21s-20-9-24-21C14 70 5 64 5 50s9-20 21-24C30 14 36 5 50 5z",
  crescent: "M66 4a48 48 0 1 0 30 62A40 40 0 1 1 66 4z",
};

export function Shape({ name, className }: { name: ShapeName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={paths[name]} fill="currentColor" />
    </svg>
  );
}

// Voice bars that form a V, after the mark used in the product films.
const bars: [number, number][] = [
  [9, 17], [5, 27], [5, 34], [8, 38], [13, 40], [8, 38], [5, 34], [5, 27], [9, 17],
];

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 52 44" aria-hidden="true" focusable="false">
      {bars.map(([y, end], i) => (
        <rect key={i} x={1 + i * 5.7} y={y} width="3.8" height={end - y} rx="1.9" fill="currentColor" />
      ))}
    </svg>
  );
}

const icons = {
  out: "M6 18 18 6M8 6h10v10",
  right: "M4 12h16M13 5l7 7-7 7",
  down: "M12 4v16M5 13l7 7 7-7",
  play: "M8 5v14l11-7z",
  pause: "M8 5v14M16 5v14",
  sound: "M4 9v6h4l5 4V5L8 9zM17 8.5a5 5 0 0 1 0 7",
  mute: "M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5",
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  zoom: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6M11 8v6",
  close: "M5 5l14 14M19 5 5 19",
  back: "M20 12H4M11 5l-7 7 7 7",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  sun: "M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={icons[name]}
        fill={name === "play" ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Headline split into masked words. The unsplit text stays available to assistive tech. */
export function Kinetic({
  as: Tag = "h2",
  lines,
  className,
  id,
}: {
  as?: "h1" | "h2" | "h3";
  lines: string[];
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={className} aria-label={lines.join(" ")} data-kinetic="">
      {lines.map((line) => (
        <span className="k-line" aria-hidden="true" key={line}>
          {line.split(" ").map((word, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className="k-mask">
                <span className="k-word">{word}</span>
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
