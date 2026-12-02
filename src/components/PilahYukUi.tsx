import { useEffect, useRef, useState } from "react";

export const buttonClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-extrabold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B7A3A] focus-visible:ring-offset-4 disabled:cursor-not-allowed disabled:opacity-60";

export function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const paths: Record<string, React.ReactNode> = {
    leaf: (
      <>
        <path d="M20 3C10 2 3 6 4 13c1 8 15 9 16-10Z" />
        <path d="m5 20 10-11M10 14l-1-5" />
      </>
    ),
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5" />
      </>
    ),
    camera: (
      <>
        <path d="M3 7h5l2-3h4l2 3h5v13H3Z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    sparkle: <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />,
    bin: <path d="M5 7h14l-1 15H6ZM3 4h18M9 4V1h6v3m-5 7v6m4-6v6" />,
    bottle: <path d="M9 2h6v5l3 5v9H6v-9l3-5ZM9 5h6M6 14h12" />,
    battery: (
      <>
        <path d="M9 3V1h6v2m-8 0h10v19H7Z" />
        <path d="m13 7-3 5h4l-3 5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    plus: <path d="M5 12h14M12 5v14" />,
    heart: <path d="M12 21 3 12C-3 3 8-1 12 6c4-7 15-3 9 6Z" />,
  };
  return (
    <svg
      className={`h-6 w-6 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.leaf}
    </svg>
  );
}

export type Pose =
  "senang" | "berpikir" | "menjelaskan" | "berhasil" | "semangat" | "bingung";

const poseDescriptions: Record<Pose, string> = {
  senang: "tersenyum dan melambai menyambutmu",
  berpikir: "berpikir sambil memegang dagu, sedang menganalisis foto",
  menjelaskan: "menunjuk ke samping untuk menjelaskan cara memilah",
  berhasil: "melompat dan bersorak merayakan poin",
  semangat: "mengacungkan jempol memberi semangat",
  bingung: "memiringkan kepala karena belum yakin",
};

export function PIPI({
  small = false,
  pose = "senang",
  className = "",
}: {
  small?: boolean;
  pose?: Pose;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [pose]);
  const sizing = `${small ? "w-40 max-w-full" : "w-full max-w-[430px]"} aspect-square object-contain ${className}`;
  const description = `PIPI, Si Teman Pilah Sampah, ${poseDescriptions[pose]}`;
  if (failed)
    return (
      <svg
        viewBox="0 0 180 180"
        className={sizing}
        role="img"
        aria-label={`${description}. Gambar pose tidak dapat dimuat.`}
      >
        <path d="M87 29Q51 8 63 5q37-5 34 28" fill="#8bd450" />
        <path
          d="M47 69q7-40 43-39t43 39l8 53q4 34-51 34t-51-34Z"
          fill="#5dbb63"
        />
        <rect x="56" y="49" width="68" height="55" rx="25" fill="#cdefa8" />
        <ellipse cx="76" cy="72" rx="5" ry="8" fill="#354023" />
        <ellipse cx="105" cy="72" rx="5" ry="8" fill="#354023" />
        <path
          d="M80 86q10 12 20 0"
          fill="none"
          stroke="#354023"
          strokeWidth="3"
        />
        <ellipse cx="64" cy="84" rx="7" ry="4" fill="#efb5b8" />
        <ellipse cx="116" cy="84" rx="7" ry="4" fill="#efb5b8" />
        <ellipse cx="90" cy="125" rx="22" ry="17" fill="#cdefa8" />
        <path
          d="M42 87 30 116m107-29 13 29"
          stroke="#4fa856"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <circle cx="30" cy="119" r="9" fill="#ffd54f" />
        <circle cx="150" cy="119" r="9" fill="#ffd54f" />
        <path
          d="M64 151v14H51m60-14v14h15"
          fill="none"
          stroke="#4fb3f6"
          strokeWidth="15"
          strokeLinecap="round"
        />
      </svg>
    );
  return (
    <img
      src={`/mascot/pipi-${pose}.png`}
      width={1024}
      height={1024}
      alt={description}
      className={`${sizing} mix-blend-multiply`}
      onError={() => setFailed(true)}
    />
  );
}

export function Count({
  value,
  decimals = 0,
}: {
  value: number;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [number, setNumber] = useState(value);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1400, 1);
        setNumber(value * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);
  return (
    <span ref={ref}>
      {number.toLocaleString("id-ID", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="text-center">
      {eyebrow === "KEBIASAAN KECIL, MANFAAT PANJANG" && (
        <div className="mx-auto mb-3 w-24">
          <PIPI small pose="menjelaskan" />
        </div>
      )}
      <p className="text-xs font-extrabold tracking-[.16em] text-[#69764b]">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-[#626651]">{subtitle}</p>
    </div>
  );
}
