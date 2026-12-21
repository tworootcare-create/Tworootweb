import {
  HEIGHT,
  LEFT,
  TEAR,
  TOP,
  VIEW_BOX,
  WIDTH,
  bodyShape,
  tornEdge,
  wholeShape,
} from "./sachetShape";

export const PRINT_SRC = "/images/launch/sachet-print.svg";

/**
 * The sachet, drawn from the approved pack artwork (the printed logo,
 * wording and illustration are in PRINT_SRC, traced from the print file, and
 * keep their printed colours). `whole` is the unopened sachet the server
 * sends; without it, the part below the tear.
 */
export function Sachet({ id, whole = false }: { id: string; whole?: boolean }) {
  const url = (name: string) => `url(#${id}-${name})`;
  return (
    <svg viewBox={VIEW_BOX} aria-hidden>
      <defs>
        <clipPath id={`${id}-cut`}>
          <path data-cut d={whole ? wholeShape() : bodyShape(0)} />
        </clipPath>
        <pattern
          id={`${id}-rib`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 2H9" stroke="#fff" strokeOpacity=".6" strokeWidth="2.4" />
          <path
            d="M0 6.4H9"
            stroke="#123a63"
            strokeOpacity=".13"
            strokeWidth="2.4"
          />
        </pattern>
        <pattern
          id={`${id}-ribv`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <path d="M2 0V9" stroke="#fff" strokeOpacity=".6" strokeWidth="2.4" />
          <path
            d="M6.4 0V9"
            stroke="#123a63"
            strokeOpacity=".13"
            strokeWidth="2.4"
          />
        </pattern>
        <linearGradient id={`${id}-pillow`}>
          <stop offset="0" stopColor="#0b2f55" stopOpacity=".2" />
          <stop offset=".07" stopColor="#0b2f55" stopOpacity=".03" />
          <stop offset=".2" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".36" stopColor="#fff" stopOpacity="0" />
          <stop offset=".78" stopColor="#0b2f55" stopOpacity="0" />
          <stop offset=".95" stopColor="#0b2f55" stopOpacity=".1" />
          <stop offset="1" stopColor="#0b2f55" stopOpacity=".24" />
        </linearGradient>
        <linearGradient id={`${id}-low`} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".8" stopColor="#0b2f55" stopOpacity="0" />
          <stop offset="1" stopColor="#0b2f55" stopOpacity=".18" />
        </linearGradient>
        <path id={`${id}-ring`} d="M241 243a28 28 0 1 1 .1 0" />
      </defs>
      <g clipPath={url("cut")}>
        <rect x={LEFT} y={TOP} width={WIDTH} height={HEIGHT} fill="#f9f6f1" />
        <path d="M112 856L770 603V999H112Z" fill="#9fb8d6" />
        <rect x="182" y="150" width="518" height="778" fill={url("pillow")} />
        <rect x="182" y="150" width="518" height="778" fill={url("low")} />
        <rect x="112" y="150" width="70" height="778" fill={url("rib")} />
        <rect x="700" y="150" width="70" height="778" fill={url("rib")} />
        <rect x="112" y="928" width="658" height="71" fill={url("ribv")} />
        <text
          fontFamily="var(--font-montserrat)"
          fontWeight="600"
          fontSize="13.2"
          fill="#084070"
        >
          <textPath href={`#${id}-ring`} textLength="172">
            CARE FOR OUT AND ABOUT ·
          </textPath>
        </text>
        <path d="M230 215h22" stroke="#084070" strokeWidth="3" />
        <image
          href={PRINT_SRC}
          x={LEFT}
          y={TOP}
          width={WIDTH}
          height={HEIGHT}
        />
        {whole ? (
          <>
            <rect
              x={LEFT}
              y={TOP}
              width={WIDTH}
              height={TEAR - TOP}
              fill="#f9f6f1"
            />
            <rect
              x={LEFT}
              y={TOP}
              width={WIDTH}
              height={TEAR - TOP}
              fill={url("ribv")}
            />
          </>
        ) : null}
      </g>
      {whole ? null : (
        <path
          data-fibre
          d={tornEdge(0)}
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeDasharray="0 9999"
        />
      )}
    </svg>
  );
}

/** The inside of the back wall, seen once the mouth opens. */
export function SachetBack() {
  return (
    <svg viewBox={VIEW_BOX} aria-hidden>
      <defs>
        <linearGradient id="sachet-in" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe8ef" />
          <stop offset=".09" stopColor="#8fa9c4" />
        </linearGradient>
      </defs>
      <path fill="url(#sachet-in)" d={`${tornEdge(-0.12)}L770 700L112 700Z`} />
    </svg>
  );
}
