"use client";

import { useRef } from "react";
import {
  angleOf,
  clampHour,
  clockText,
  DAY_END,
  DAY_START,
  hourAt,
  STOPS,
  stopAt,
} from "./day";
import { PRODUCTS, ProductIcon } from "./Products";
import css from "./pocket.module.css";

const RING = 164;
const LIT = "#FFF4B8";
const MIST = "#B7D4E8";

const round = (n: number) => Math.round(n * 100) / 100;

function spot(hour: number, radius: number) {
  const a = (angleOf(hour) * Math.PI) / 180;
  return [
    round(200 + Math.sin(a) * radius),
    round(200 - Math.cos(a) * radius),
  ] as const;
}

function arc(from: number, to: number, radius = RING) {
  const [x1, y1] = spot(from, radius);
  const [x2, y2] = spot(to, radius);
  return `M${x1} ${y1}A${radius} ${radius} 0 ${to - from > 12 ? 1 : 0} 1 ${x2} ${y2}`;
}

/** The 24-hour dial: AM and PM lit, the hours between them blank. */
export function Dial({
  hour,
  onTurn,
  onLetGo,
}: {
  hour: number;
  onTurn: (hour: number) => void;
  /** The finger lifted, or a key was pressed. */
  onLetGo: () => void;
}) {
  const held = useRef(false);
  const stop = stopAt(hour);
  const [x, y] = spot(hour, RING);

  function turn(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    // Right by the centre, a tiny move would spin the hand.
    if (Math.hypot(dx, dy) > box.width * 0.12) onTurn(hourAt(dx, dy));
  }

  function key(event: React.KeyboardEvent) {
    const i = STOPS.indexOf(stop);
    const to =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? STOPS[i + 1]?.at
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
          ? STOPS[i - 1]?.at
          : event.key === "Home"
            ? DAY_START
            : event.key === "End"
              ? DAY_END
              : undefined;
    if (to === undefined) return;
    event.preventDefault();
    onTurn(clampHour(to));
    onLetGo();
  }

  return (
    <div
      className={css.dial}
      role="slider"
      tabIndex={0}
      aria-label="Your day, from morning to night"
      aria-valuemin={DAY_START}
      aria-valuemax={DAY_END}
      aria-valuenow={round(hour)}
      aria-valuetext={`${clockText(hour)}. ${stop.line}${stop.product ? ` We’re making ${PRODUCTS[stop.product].toLowerCase()} for this.` : ""}`}
      onKeyDown={key}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        held.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        turn(event);
      }}
      onPointerMove={(event) => held.current && turn(event)}
      onPointerUp={() => {
        if (held.current) onLetGo();
        held.current = false;
      }}
      onPointerCancel={() => (held.current = false)}
    >
      <svg viewBox="0 0 400 400" aria-hidden>
        <circle cx="200" cy="200" r="198" fill="#1F4374" />
        <circle
          cx="200"
          cy="200"
          r="196"
          fill="none"
          stroke={MIST}
          strokeWidth="3"
          opacity=".5"
        />
        <circle cx="200" cy="200" r="134" fill="#2F5D98" />
        {Array.from({ length: 24 }, (_, h) => {
          const [x1, y1] = spot(h, 150);
          const [x2, y2] = spot(h, 178);
          return (
            <path
              key={h}
              d={`M${x1} ${y1}L${x2} ${y2}`}
              stroke={MIST}
              strokeWidth="2"
              opacity=".4"
            />
          );
        })}
        <g fill="none" strokeWidth="40">
          <path
            d={arc(DAY_START, Math.max(hour, DAY_START + 0.01))}
            stroke={MIST}
          />
          <path d={arc(5.6, 7.9)} stroke={LIT} />
          <path d={arc(21.1, 23.4)} stroke={LIT} />
        </g>
        {/* The range, one product at each moment on the ring. */}
        {STOPS.map((s) => {
          if (!s.product) return null;
          const [cx, cy] = spot(s.at, RING);
          const here = s === stop;
          return (
            <g key={s.at} transform={`translate(${cx} ${cy})`}>
              <circle
                r={here ? 22 : 19}
                fill={here ? LIT : "#F8F9FA"}
                stroke="#1F4374"
                strokeWidth="2"
              />
              <ProductIcon
                name={s.product}
                size={here ? 28 : 24}
                x={here ? -14 : -12}
                y={here ? -14 : -12}
                color="#2F5D98"
                strokeWidth={1.9}
              />
            </g>
          );
        })}
        <g
          fill="#2F5D98"
          fontSize="16"
          fontWeight="500"
          letterSpacing="1"
          textAnchor="middle"
          dominantBaseline="central"
        >
          <text x={spot(DAY_START, RING)[0]} y={spot(DAY_START, RING)[1]}>
            AM
          </text>
          <text x={spot(DAY_END, RING)[0]} y={spot(DAY_END, RING)[1]}>
            PM
          </text>
        </g>
        <g transform={`translate(${x} ${y})`}>
          <circle r="27" cy="3" fill="#0B2A50" opacity=".35" />
          <circle r="26" fill="#F8F9FA" />
          <path
            transform={`rotate(${round(angleOf(hour))})`}
            d="M-8 -7l-4 7 4 7M8 -7l4 7-4 7"
            fill="none"
            stroke="#2F5D98"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      <div className={css.now} aria-hidden>
        <strong>{clockText(hour)}</strong>
        {stop.product ? (
          <>
            <i>
              <ProductIcon name={stop.product} strokeWidth={1.4} />
            </i>
            <b>{PRODUCTS[stop.product]}</b>
            <span>{stop.line}</span>
          </>
        ) : (
          <span className={css.home}>{stop.line}</span>
        )}
      </div>
    </div>
  );
}
