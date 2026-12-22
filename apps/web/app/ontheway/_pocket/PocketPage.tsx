"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { AdVersionKey } from "@palmpocket/core";
import { HoneypotInput } from "@/_components/HoneypotInput";
import { getFirstTouch } from "../../../lib/analytics/attribution";
import {
  metaTrack,
  metaTrackCustom,
  newMetaEventId,
} from "../../../lib/analytics/metaPixel";
import { track } from "../../../lib/analytics/track";
import { useFormTracking } from "../../../lib/analytics/useFormTracking";
import { HONEYPOT_FIELD } from "../../../lib/honeypot";
import { Dial } from "./Dial";
import { PocketFront } from "./Pocket";
import { PRODUCTS, ProductIcon, type ProductKey } from "./Products";
import { DAY_END, DAY_START, hourNow } from "./day";
import css from "./pocket.module.css";

const FIELDS = ["phone"] as const;

const MOMENTS = [
  { value: "COMMUTE", label: "My commute" },
  { value: "GYM", label: "The gym" },
  { value: "TRAVEL", label: "Flights and trips" },
  { value: "WORK", label: "At work" },
  { value: "OUTDOORS", label: "Outdoors" },
] as const;
type Moment = (typeof MOMENTS)[number]["value"];

const ERRORS: Record<string, string> = {
  EMPTY: "Add your mobile number first.",
  INVALID_PHONE: "That doesn’t look right. Try your 10-digit mobile number.",
  RATE_LIMITED: "Too many tries just now. Please wait a few minutes.",
  OTHER: "That didn’t go through. Check your connection and try again.",
};

type Joined = { id: string | null };

export function PocketPage({
  headline,
  adVersion,
}: {
  headline: string;
  adVersion: AdVersionKey | null;
}) {
  const front = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const hello = useRef<HTMLHeadingElement>(null);
  const intro = useRef(0);
  const started = useRef(0);
  const turned = useRef(false);
  const opening = useRef(false);
  const [hour, setHour] = useState<number>(DAY_START);
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState<Joined | null>(null);

  // On arrival the hand runs from morning to the visitor's own time (owner,
  // 2026-12-22), which also shows that it can be dragged.
  useEffect(() => {
    started.current = performance.now();
    const to = hourNow();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = started.current + 700;
    // Longer days take a little longer to run through.
    const span = 900 + (to - DAY_START) * 110;
    const step = (now: number) => {
      const t = calm ? 1 : Math.min(Math.max((now - wait) / span, 0), 1);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      setHour(DAY_START + (to - DAY_START) * eased);
      if (t < 1) intro.current = requestAnimationFrame(step);
    };
    intro.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(intro.current);
  }, []);

  function turn(to: number) {
    if (opening.current) return;
    cancelAnimationFrame(intro.current);
    if (!turned.current) {
      turned.current = true;
      track("day_turned", {});
    }
    setHour(to);
  }

  /** The end of the day brings the card up. Anywhere else, nothing happens. */
  function letGo() {
    if (hour < DAY_END - 0.6 || opening.current) return;
    setHour(DAY_END);
    void bringUp("dial");
  }

  async function bringUp(by: "dial" | "button") {
    if (opening.current) return;
    opening.current = true;
    cancelAnimationFrame(intro.current);
    track("launch_card_opened", {
      by,
      ms: Math.round(performance.now() - started.current),
    });
    metaTrackCustom("LaunchCardOpened");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Far enough for the note's foot to clear the mouth of the pocket.
    const lift =
      note.current!.getBoundingClientRect().bottom -
      front.current!.getBoundingClientRect().top +
      4;
    const rise = note.current!.animate(
      [
        { transform: "none" },
        { transform: `translateY(${-lift}px) rotate(-1.5deg)` },
      ],
      {
        duration: calm ? 0 : 620,
        delay: by === "dial" && !calm ? 500 : 0,
        easing: "cubic-bezier(.45,0,.25,1)",
        fill: "forwards",
      },
    );
    await rise.finished;
    const small = note.current!.getBoundingClientRect();
    flushSync(() => setOpen(true));

    // The note opens out into the full card, starting from where it was.
    const big = card.current!.getBoundingClientRect();
    if (!calm) {
      card.current!.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${small.left - big.left}px, ${small.top - big.top}px) scale(${small.width / big.width}, ${small.height / big.height})`,
          },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 560, easing: "cubic-bezier(.2,.8,.25,1)" },
      );
      inside.current!.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 300,
        delay: 260,
        fill: "backwards",
      });
    }
    hello.current?.focus({ preventScroll: true });
  }

  return (
    <main className={css.stage} data-open={open || undefined}>
      <div className={css.cover} inert={open}>
        <div className={css.copy}>
          <p className={css.eyebrow}>Palm &amp; Pocket · Coming soon</p>
          <h1>{headline}</h1>
          <p className={css.lede}>
            Turn the dial through your day, and see what we’re making for each
            moment.
          </p>
        </div>
        <div className={css.scene}>
          <Dial hour={hour} onTurn={turn} onLetGo={letGo} />
          <div ref={note} className={css.note} aria-hidden />
          <div ref={front} className={css.front}>
            <PocketFront />
            <button
              type="button"
              className={css.tell}
              onClick={() => void bringUp("button")}
            >
              Tell me when you launch
            </button>
          </div>
        </div>
      </div>

      <div className={css.over} inert={!open}>
        <section
          ref={card}
          className={css.card}
          aria-label="Join the launch list"
        >
          <div ref={inside}>
            {joined ? (
              <Thanks id={joined.id} />
            ) : (
              <>
                <p className={css.eyebrow}>Coming soon</p>
                <h2 ref={hello} tabIndex={-1}>
                  Skincare that comes with you.
                </h2>
                <p className={css.about}>
                  Your routine covers morning and night. We’re making the rest,
                  small enough for your palm, ready for your pocket.
                </p>
                <ul className={css.range} aria-label="What we’re making">
                  {(Object.keys(PRODUCTS) as ProductKey[]).map((key) => (
                    <li key={key}>
                      <ProductIcon name={key} size={22} />
                      {PRODUCTS[key]}
                    </li>
                  ))}
                </ul>
                <JoinForm adVersion={adVersion} onJoined={setJoined} />
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function JoinForm({
  adVersion,
  onJoined,
}: {
  adVersion: AdVersionKey | null;
  onJoined: (joined: Joined) => void;
}) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const tracking = useFormTracking("launch", FIELDS);

  function fail(reason: string) {
    tracking.submitFailed(reason);
    setError(ERRORS[reason] ?? ERRORS.OTHER!);
    setSending(false);
    if (reason === "EMPTY" || reason === "INVALID_PHONE")
      input.current?.focus();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    tracking.submitAttempt();
    if (!phone.trim()) return fail("EMPTY");
    setSending(true);
    setError(null);
    const bot = event.currentTarget.elements.namedItem(HONEYPOT_FIELD);
    const eventId = newMetaEventId();
    try {
      const response = await fetch("/api/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          adVersion,
          attribution: getFirstTouch(),
          eventId,
          [HONEYPOT_FIELD]: (bot as HTMLInputElement | null)?.value,
        }),
      });
      const data = (await response.json()) as {
        ok: boolean;
        alreadyJoined?: boolean;
        id?: string;
        reason?: string;
      };
      if (!data.ok) return fail(data.reason ?? "OTHER");
      tracking.submitSuccess();
      if (!data.alreadyJoined)
        metaTrack(
          "Lead",
          {
            content_name: adVersion
              ? `coming_soon_${adVersion}`
              : "coming_soon",
          },
          eventId,
        );
      onJoined({ id: data.id ?? null });
    } catch {
      fail("OTHER");
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} noValidate>
      <HoneypotInput />
      <label htmlFor="launch-phone">Hear first when we launch</label>
      <div className={css.phone}>
        <span aria-hidden>+91</span>
        <input
          ref={input}
          id="launch-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          placeholder="Mobile number"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError(null);
          }}
          onFocus={() => tracking.focus("phone")}
          onBlur={() => tracking.blur("phone", phone.trim().length > 0)}
          aria-invalid={Boolean(error)}
          aria-describedby="launch-error"
        />
      </div>
      <p id="launch-error" role="alert" className={css.error}>
        {error}
      </p>
      <button type="submit" className={css.join} disabled={sending}>
        {sending ? "Adding you..." : "Tell me first"}
      </button>
      {/* Changing this line? Bump CONSENT_WORDING in api/launch/route.ts. */}
      <p className={css.small}>
        By tapping, you agree to get launch news by SMS or WhatsApp.{" "}
        <Link href="/privacy" prefetch={false}>
          Privacy policy
        </Link>
      </p>
    </form>
  );
}

const SHARE_TEXT =
  "Palm & Pocket: skincare small enough for your palm, ready for your pocket. Join the launch list:";

/** Next step once they're in: pass it on. The phone's share sheet, or WhatsApp. */
function ShareButton() {
  async function share() {
    const url = `${location.origin}/`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Palm & Pocket",
          text: SHARE_TEXT,
          url,
        });
        track("launch_shared", { how: "share" });
      } catch {
        // They closed the share sheet. Nothing to do.
      }
      return;
    }
    track("launch_shared", { how: "whatsapp" });
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`,
      "_blank",
      "noopener",
    );
  }
  return (
    <button type="button" className={css.join} onClick={() => void share()}>
      Share with a friend
    </button>
  );
}

function Thanks({ id }: Joined) {
  const title = useRef<HTMLHeadingElement>(null);
  const [picked, setPicked] = useState<Moment[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }, []);

  function toggle(value: Moment) {
    setPicked((now) =>
      now.includes(value) ? now.filter((m) => m !== value) : [...now, value],
    );
  }

  // Nice to have, so a failed save is not worth an error on their screen.
  function finish() {
    setDone(true);
    title.current?.focus({ preventScroll: true });
    if (!picked.length) return;
    track("launch_moments", {
      moments: picked.join(","),
      count: picked.length,
    });
    void fetch("/api/launch/moment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, moments: picked }),
      keepalive: true,
    }).catch(() => undefined);
  }

  if (!id || done)
    return (
      <>
        <h3 ref={title} tabIndex={-1}>
          {id ? "All set." : "You’re already on the list."}
        </h3>
        <p>
          We’ll message you when we launch. Know someone always on the move?
          Send it their way.
        </p>
        <ShareButton />
      </>
    );
  return (
    <>
      <h3 ref={title} tabIndex={-1}>
        You’re on the list.
      </h3>
      <p id="moments-ask">
        Where do you need skincare most? Pick all that fit.
      </p>
      <div className={css.chips} role="group" aria-labelledby="moments-ask">
        {MOMENTS.map((m) => (
          <button
            key={m.value}
            type="button"
            aria-pressed={picked.includes(m.value)}
            onClick={() => toggle(m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <button type="button" className={css.join} onClick={finish}>
        {picked.length ? "Done" : "Skip"}
      </button>
    </>
  );
}
