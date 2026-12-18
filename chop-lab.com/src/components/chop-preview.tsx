import { useId, useState } from "react";
import { layerPitchFor } from "@/lib/chop";
import { cn } from "@/lib/utils";

// The label names the Windows typeface the studio quotes against. Each stack
// prefers that face when the device has it, then falls back to a
// metric-compatible open webfont loaded in __root.tsx. Without the webfont
// fallback the examples collapse into the same system face on macOS, Linux,
// iOS and Android, so the picker looks like one font instead of ten.
export const CHOP_FONTS = [
  {
    id: "segoe",
    label: "Segoe UI",
    short: "Segoe",
    stack:
      "'Segoe UI', 'Segoe UI Variable', 'Instrument Sans', system-ui, sans-serif",
  },
  {
    id: "calibri",
    label: "Calibri",
    short: "Calibri",
    stack: "Calibri, Carlito, 'Segoe UI', sans-serif",
  },
  {
    id: "cambria",
    label: "Cambria",
    short: "Cambria",
    stack: "Cambria, Caladea, Georgia, serif",
  },
  {
    id: "georgia",
    label: "Georgia",
    short: "Georgia",
    stack: "Georgia, Gelasio, Cambria, serif",
  },
  {
    id: "times",
    label: "Times New Roman",
    short: "Times",
    stack: "'Times New Roman', Tinos, Times, serif",
  },
  {
    id: "garamond",
    label: "Garamond",
    short: "Garamond",
    stack: "Garamond, 'EB Garamond', Georgia, serif",
  },
  {
    id: "trebuchet",
    label: "Trebuchet MS",
    short: "Trebuchet",
    stack: "'Trebuchet MS', 'Fira Sans', sans-serif",
  },
  {
    id: "consolas",
    label: "Consolas",
    short: "Consolas",
    stack: "Consolas, Inconsolata, 'Courier New', monospace",
  },
  {
    id: "impact",
    label: "Impact",
    short: "Impact",
    stack: "Impact, Anton, 'Arial Black', sans-serif",
  },
  {
    id: "comic",
    label: "Comic Sans MS",
    short: "Comic Sans",
    stack: "'Comic Sans MS', 'Comic Sans', 'Comic Neue', cursive",
  },
] as const;

export type ChopFontId = (typeof CHOP_FONTS)[number]["id"];

type ChopPreviewProps = {
  text: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Font id from CHOP_FONTS. Defaults to Segoe UI. */
  font?: ChopFontId;
  /** Stamp face diameter in mm — affects how much detail/layer texture reads at this scale. */
  diameterMm?: number;
  /** Show the typeface picker beneath the preview. */
  interactive?: boolean;
  onFontChange?: (font: ChopFontId) => void;
};

/** Longest mark the picker and the configurator accept. */
export const MAX_MARK_LENGTH = 8;

const DIM = { sm: "w-28 h-28", md: "w-44 h-44", lg: "w-64 h-64" } as const;

/** Usable width of the stamp face in the 200-unit viewBox. */
const FACE_WIDTH = 128;

/** Rough advance width of an uppercase glyph, in em. */
function glyphWeight(ch: string) {
  if (ch === " ") return 0.3;
  if (ch === "W") return 1.1;
  if (ch === "M") return 0.95;
  if ("@%&".includes(ch)) return 1;
  if ("IJLT1!|'".includes(ch)) return 0.45;
  return 0.68;
}

export function ChopPreview({
  text,
  className,
  size = "md",
  font = "segoe",
  diameterMm = 40,
  interactive = false,
  onFontChange,
}: ChopPreviewProps) {
  const [localFont, setLocalFont] = useState<ChopFontId>(font);
  const controlled = interactive && typeof onFontChange === "function";
  const activeFont = interactive ? (controlled ? font : localFont) : font;
  const uid = useId().replace(/:/g, "");

  const letters = (text.trim() || "TL").slice(0, MAX_MARK_LENGTH).toUpperCase();
  const fontStack =
    CHOP_FONTS.find((f) => f.id === activeFont)?.stack ?? CHOP_FONTS[0].stack;

  // Font size fits the mark inside the stamp face. The glyph weights keep an
  // eight-letter mark of wide letters (WWWWWWWW) inside the face without
  // clipping, while a short mark stays large.
  const glyphs = [...letters];
  const widthUnits =
    glyphs.reduce((sum, ch) => sum + glyphWeight(ch), 0) + glyphs.length * 0.05;
  const fontSize = Math.round(Math.min(52, FACE_WIDTH / widthUnits));

  // Layer lines: an FDM print builds up in horizontal bands. A larger face
  // shows finer layers at this same on-screen size, so the pitch comes from
  // the diameter rather than the mark.
  const layerPitch = layerPitchFor(diameterMm);

  return (
    <div className={cn("inline-flex flex-col items-center gap-3", className)}>
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-full shadow-lift",
          DIM[size],
        )}
        aria-hidden
      >
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs>
            <radialGradient id={`clayFill-${uid}`} cx="42%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#c9a07a" />
              <stop offset="55%" stopColor="#a67c52" />
              <stop offset="100%" stopColor="#7d5a3a" />
            </radialGradient>
            {/* Horizontal FDM layer-line texture, clipped to the stamp face. */}
            <pattern
              id={`layerLines-${uid}`}
              width={layerPitch}
              height={layerPitch}
              patternUnits="userSpaceOnUse"
            >
              <rect width={layerPitch} height={layerPitch} fill="transparent" />
              <line
                x1="0"
                y1={layerPitch * 0.5}
                x2={layerPitch}
                y2={layerPitch * 0.5}
                stroke="#000000"
                strokeOpacity="0.06"
                strokeWidth={Math.max(0.4, layerPitch * 0.18)}
              />
            </pattern>
            <clipPath id={`faceClip-${uid}`}>
              <circle cx="100" cy="100" r="74" />
            </clipPath>
          </defs>

          <circle cx="100" cy="100" r="100" fill={`url(#clayFill-${uid})`} />
          <circle
            cx="100"
            cy="100"
            r="82"
            fill="none"
            stroke="#f4ecdf"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <circle
            cx="100"
            cy="100"
            r="74"
            fill="#8f6844"
            stroke="#6e4e32"
            strokeWidth="1"
          />

          <g clipPath={`url(#faceClip-${uid})`}>
            <text
              x="100"
              y="100"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#fbf6ec"
              fontFamily={fontStack}
              fontSize={fontSize}
              fontWeight="600"
              letterSpacing="0.05em"
            >
              {letters}
            </text>
            {/* Layer lines sit over the whole face, including the raised text,
                the way real print layers read regardless of what's underneath. */}
            <rect
              x="26"
              y="26"
              width="148"
              height="148"
              fill={`url(#layerLines-${uid})`}
            />
          </g>
        </svg>
      </div>

      {interactive ? (
        <div className="w-full max-w-48">
          <p id={`chop-font-label-${uid}`} className="sr-only">
            Stamp typeface
          </p>
          <div
            role="group"
            aria-labelledby={`chop-font-label-${uid}`}
            className="grid grid-cols-2 gap-1.5"
          >
            {CHOP_FONTS.map((f) => {
              const selected = f.id === activeFont;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={f.label}
                  onClick={() => {
                    setLocalFont(f.id);
                    onFontChange?.(f.id);
                  }}
                  className={cn(
                    "truncate rounded-md border px-2 py-1.5 text-left text-[11px] font-semibold uppercase leading-none tracking-wide transition-colors",
                    selected
                      ? "border-primary bg-primary/10 text-fg ring-2 ring-primary"
                      : "border-border bg-surface text-muted hover:text-fg",
                  )}
                  style={{ fontFamily: f.stack }}
                >
                  {f.short}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
