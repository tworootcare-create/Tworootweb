import css from "./pocket.module.css";

// The denim patch pocket the dial and the signup card sit in. Its mouth is the
// top edge of the drawing.

const YELLOW = "#FFF4B8";

const FRONT =
  "M26 150 H634 Q640 150 640 157 L626 752 Q625 768 612 775 L343 900 Q330 906 317 900 L48 775 Q35 768 34 752 L20 157 Q20 150 26 150Z";
/** The same outline, further in, for each row of stitching. */
const STITCH = [
  "M40 214 L51 744 Q52 757 63 762 L320 881 Q330 885 340 881 L597 762 Q608 757 609 744 L620 214",
  "M56 214 L66 737 Q67 747 76 751 L322 865 Q330 869 338 865 L584 751 Q593 747 594 737 L604 214",
];

export function PocketFront() {
  return (
    <svg
      viewBox="0 150 660 758"
      className={css.art}
      role="img"
      aria-label="A denim pocket with a Palm & Pocket label"
    >
      <defs>
        {/* Twill: the fine slanted weave denim has. */}
        <pattern
          id="twill"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <path d="M1 0V7" stroke="#fff" strokeWidth="1.6" opacity=".1" />
          <path d="M4.5 0V7" stroke="#0B2A50" strokeWidth="1.2" opacity=".13" />
        </pattern>
      </defs>
      <path d={FRONT} fill="#3B6BA8" />
      <path d={FRONT} fill="url(#twill)" />
      {/* The folded hem along the mouth. */}
      <path d="M20 150H640L638.6 210H21.4Z" fill="#4474B0" />
      <path d="M20 150H640L638.6 210H21.4Z" fill="url(#twill)" />
      <path d="M22 211H638" stroke="#24497A" strokeWidth="3" opacity=".55" />
      <path d="M24 152H636" stroke="#6C96C8" strokeWidth="3" />
      <g
        fill="none"
        stroke={YELLOW}
        strokeWidth="4.5"
        strokeDasharray="15 8"
        strokeLinecap="round"
      >
        <path d="M34 166H626" />
        <path d="M34 197H626" />
        {STITCH.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {/* Extra stitches where a real pocket takes the strain. */}
      <path
        d="M34 158v44M626 158v44"
        stroke={YELLOW}
        strokeWidth="11"
        strokeDasharray="3.4 2.2"
      />
      <g transform="translate(222 236)">
        <rect
          x="3"
          y="6"
          width="216"
          height="150"
          rx="5"
          fill="#17365E"
          opacity=".35"
        />
        <rect width="216" height="150" rx="5" fill="#F8F9FA" />
        <rect
          x="8"
          y="8"
          width="200"
          height="134"
          rx="2"
          fill="none"
          stroke="#B7D4E8"
          strokeWidth="2.5"
          strokeDasharray="8 5"
        />
        <image
          href="/images/brand/logo-denim.svg"
          x="28"
          y="25"
          width="160"
          height="100"
        />
      </g>
    </svg>
  );
}
