"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
import { Sachet, SachetBack } from "./Sachet";
import { startTear } from "./tearEngine";
import css from "./tear.module.css";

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

export function TearPage({
  headline,
  adVersion,
}: {
  headline: string;
  adVersion: string | null;
}) {
  const stage = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const wipe = useRef<HTMLElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hello = useRef<HTMLHeadingElement>(null);
  const engine = useRef<ReturnType<typeof startTear> | null>(null);

  const [pulling, setPulling] = useState(false);
  const [risen, setRisen] = useState(false);
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState<Joined | null>(null);

  useEffect(() => {
    const started = performance.now();
    engine.current = startTear(
      {
        stage: stage.current!,
        slot: slot.current!,
        shade: shade.current!,
        back: back.current!,
        front: front.current!,
        wipe: wipe.current!,
        flap: flap.current!,
        canvas: canvas.current!,
      },
      {
        onPull: setPulling,
        onTorn: (by) => {
          track("sachet_torn", {
            by,
            ms: Math.round(performance.now() - started),
          });
          metaTrackCustom("SachetOpened");
        },
        onRise: () => setRisen(true),
        onOpen: () => {
          setOpen(true);
          hello.current?.focus({ preventScroll: true });
        },
      },
    );
    // The styles wait for this before showing the torn pieces. Set straight on
    // the page, so nothing has to draw twice.
    stage.current!.toggleAttribute("data-ready", true);
    return () => engine.current?.stop();
  }, []);

  return (
    <main
      ref={stage}
      className={css.stage}
      data-pulling={pulling || risen || undefined}
      data-risen={risen || undefined}
      data-joined={joined ? true : undefined}
    >
      <div className={css.slope} />
      <div className={css.cover}>
        <div className={css.copy}>
          <h1>{headline}</h1>
          <p>{open ? "Coming soon." : "Coming soon. Tear to open."}</p>
        </div>
        <div ref={slot} className={css.slot}>
          <Sachet id="sachet-first" whole />
        </div>
        <button
          type="button"
          className={css.openForMe}
          onClick={() => engine.current?.open()}
        >
          Open it for me
        </button>
      </div>

      <div ref={shade} className={css.shade} />
      <div ref={back} className={css.back}>
        <SachetBack />
      </div>
      <section
        ref={wipe}
        className={css.wipe}
        inert={!open}
        aria-label="Join the launch list"
      >
        <div ref={flap} className={css.flap}>
          <div className={css.cloth}>
            <h2 ref={hello} tabIndex={-1}>
              Made for the hours in between.
            </h2>
            <p>
              A cool spearmint face wipe, one to a sachet. For after the
              commute, the workout or the flight.
            </p>
          </div>
          <i className={css.cloth} />
        </div>
        <div className={`${css.main} ${css.cloth}`}>
          {joined ? (
            <Thanks id={joined.id} />
          ) : (
            <JoinForm adVersion={adVersion} onJoined={setJoined} />
          )}
        </div>
      </section>
      <div
        ref={front}
        className={css.front}
        role="img"
        aria-label="Palm & Pocket refreshing face wipes with spearmint"
      >
        <Sachet id="sachet-front" />
      </div>
      <canvas ref={canvas} className={css.canvas} aria-hidden />
    </main>
  );
}

function JoinForm({
  adVersion,
  onJoined,
}: {
  adVersion: string | null;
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
      <label htmlFor="launch-phone">Hear first when it’s out</label>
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

function Thanks({ id }: Joined) {
  const title = useRef<HTMLHeadingElement>(null);
  const [moment, setMoment] = useState<Moment | null>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  }, []);

  // Nice to have, so a failed save is not worth an error on their screen.
  function pick(value: Moment) {
    setMoment(value);
    track("launch_moment", { moment: value });
    void fetch("/api/launch/moment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, moment: value }),
      keepalive: true,
    }).catch(() => undefined);
  }

  if (!id)
    return (
      <>
        <h3 ref={title} tabIndex={-1}>
          You’re already on the list.
        </h3>
        <p>We’ll message you when it’s out.</p>
      </>
    );
  return (
    <>
      <h3 ref={title} tabIndex={-1}>
        You’re on the list.
      </h3>
      <p aria-live="polite">
        {moment
          ? "Good to know. We’ll message you when it’s out."
          : "Where would you reach for it most?"}
      </p>
      <div className={css.chips}>
        {MOMENTS.map((m) => (
          <button
            key={m.value}
            type="button"
            aria-pressed={moment === m.value}
            onClick={() => pick(m.value)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </>
  );
}
