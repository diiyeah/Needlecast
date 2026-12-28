"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { NeedlecastMark } from "@/components/brand/mark";
import { ButtonLink } from "@/components/ui/button";

/** 0 when the section top reaches the viewport top, 1 when its bottom reaches the viewport bottom. */
function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel > 0) setProgress(Math.min(1, Math.max(0, -rect.top / travel)));
    };
    const onScroll = () => {
      frame ||= window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  return { ref, progress };
}

/** Counts from zero up to `value` whenever it is the active figure and on screen. */
function CountUp({ value, active }: { value: number; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.6 });
    // Watch the parent: the number itself starts hidden below its clipping box.
    observer.observe(element.closest("p") ?? element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active || !seen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start: number | undefined;
    let frame = window.requestAnimationFrame(function step(now) {
      start ??= now;
      const t = still ? 1 : Math.min(1, (now - start) / 1800);
      setShown(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = window.requestAnimationFrame(step);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [active, seen, value]);

  return (
    <span ref={ref} className="pg-count" aria-label={`${value.toFixed(2)}%`}>
      {shown.toFixed(2)}%
    </span>
  );
}

function CardFace({ tone = "violet" }: { tone?: "violet" | "green" }) {
  return (
    <div className={`pg-face pg-face-${tone}`}>
      <span className="pg-face-name">Needlecast</span>
      <span className="pg-face-wave">)))</span>
      <span className="pg-chip" />
      <NeedlecastMark className="pg-face-mark" />
      <span className="pg-face-network">2ND LOOK</span>
    </div>
  );
}

// Two halves of the headline. They meet behind the card and slide apart on scroll.
const headline = [
  ["Give every", "payment"],
  ["a second", "look"],
];

/** Letters rise in one by one. Words are grouped so narrow screens can stack them. */
function Letters({ text, offset }: { text: string; offset: number }) {
  return (
    <span className="pg-line" aria-hidden="true">
      {text.split(" ").map((word, w) => (
        <span key={w} className="pg-word">
          {Array.from(word, (letter, index) => (
            <span key={index} className="pg-letter" style={{ "--i": offset + w * 4 + index } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

function Hero() {
  const { ref, progress } = useScrollProgress<HTMLElement>();
  // 0 = halves joined behind the card, 1 = fully apart.
  const rise = Math.min(1, progress * 1.5);
  const stage = useRef<HTMLDivElement>(null);

  // The card and widgets lean towards the cursor.
  function tilt(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    stage.current?.style.setProperty("--mx", String((event.clientX - rect.left) / rect.width - 0.5));
    stage.current?.style.setProperty("--my", String((event.clientY - rect.top) / rect.height - 0.5));
  }

  return (
    <section ref={ref} className="pg-hero" onPointerMove={tilt} style={{ "--k": rise } as CSSProperties}>
      <div className="pg-sticky pg-hero-view">
      <div className="pg-intro" aria-hidden="true">
        <NeedlecastMark className="pg-intro-mark" />
      </div>
      <svg className="pg-waves" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-100 190C220 60 420 300 760 190S1260 90 1560 210" />
        <path d="M-100 230C260 300 520 90 860 200S1300 280 1560 130" />
        <path d="M-100 150C200 240 560 200 820 260S1250 130 1560 260" />
      </svg>

      <div ref={stage} className="pg-hero-stage">
        <div className="pg-split">
          <h1 className="pg-headline pg-half-left" aria-label="Give every payment a second look">
            {headline[0].map((line, index) => (
              <Letters key={line} text={line} offset={index * 6} />
            ))}
          </h1>
          <p className="pg-headline pg-accent pg-half-right">
            {headline[1].map((line, index) => (
              <Letters key={line} text={line} offset={12 + index * 6} />
            ))}
          </p>
        </div>

        <div className="pg-hero-card" aria-hidden="true">
          <CardFace />
        </div>

        <div className="pg-slot" data-arrived={rise > 0.9}>
        <ul className="pg-widgets" aria-label="Demo case scores">
          <li className="pg-glass pg-w1">
            <small>First check · XGBoost</small>
            <strong>20.5%</strong>
            <svg viewBox="0 0 120 24" aria-hidden="true">
              <path d="M2 20C20 18 26 8 44 11S70 22 86 13 108 6 118 3" />
            </svg>
          </li>
          <li className="pg-glass pg-w2">
            <NeedlecastMark className="pg-badge" />
            <span>
              <b>Second opinion</b>
              <small>Quantum model, simulated</small>
            </span>
            <em>71.6%</em>
          </li>
          <li className="pg-glass pg-w3">
            <i className="pg-badge pg-badge-amber">₹</i>
            <span>
              <b>Demo case</b>
              <small>Combined 28.1%, cutoff 27.0%</small>
            </span>
          </li>
          <li className="pg-glass pg-w4">
            <i className="pg-badge pg-badge-yellow">!</i>
            <span>
              <b>Clear → Review</b>
              <small>Sent to an analyst</small>
            </span>
          </li>
        </ul>
        </div>
      </div>

      <div className="pg-hero-foot">
        <p>Fraud screening that asks twice when it is not sure. A research prototype on the ULB card benchmark.</p>
        <div>
          <ButtonLink href="/scoring" variant="heroDark" size="lg">
            Score a transaction
          </ButtonLink>
          <ButtonLink href="/overview" variant="heroLight" size="lg">
            Open dashboard
          </ButtonLink>
        </div>
      </div>
      </div>
    </section>
  );
}

function FlipStory() {
  const { ref, progress } = useScrollProgress<HTMLElement>();
  const enter = Math.min(1, progress * 2.2);
  return (
    <section ref={ref} id="problem" className="pg-flip" aria-label="A stolen card story">
      <div className="pg-sticky pg-flip-stage">
        <p className="pg-giant pg-giant-top" style={{ opacity: 0.15 + enter * 0.85, transform: `translateX(${(enter - 1) * 14}vw)` }}>
          A stolen card.
        </p>
        <div className="pg-flip-card" style={{ transform: `rotateY(${progress * 360}deg) rotateZ(${Math.sin(progress * Math.PI) * -8}deg)` }} aria-hidden="true">
          <CardFace />
          <div className="pg-face pg-face-violet pg-face-back">
            <span className="pg-stripe" />
            <span className="pg-sign">Needlecast</span>
          </div>
        </div>
        <p className="pg-giant pg-giant-bottom" style={{ opacity: 0.15 + enter * 0.85, transform: `translateX(${(1 - enter) * 14}vw)` }}>
          A <span className="pg-accent">₹12,000</span> phone.
        </p>
        <p className="pg-flip-note" style={{ opacity: progress > 0.4 ? 1 : 0 }}>
          The payment looks almost normal. One check might let it through, so doubtful payments get a second one before a person decides.
        </p>
      </div>
    </section>
  );
}

function ScreenPanel() {
  return (
    <>
      <b>1,000 payments</b>
      <div className="pg-dots">
        {Array.from({ length: 200 }, (_, index) => (
          <i key={index} data-hit={index === 63 || index === 148} />
        ))}
      </div>
      <small>Fraud is about 2 in every 1,000.</small>
    </>
  );
}

function RoutePanel() {
  return (
    <>
      <b>A doubtful payment&apos;s route</b>
      <svg viewBox="0 0 300 130" className="pg-route">
        <path pathLength={1} d="M14 108C60 100 70 30 140 34S220 104 286 46" />
        <circle cx="14" cy="108" r="6" />
        <circle cx="140" cy="34" r="6" />
        <circle cx="286" cy="46" r="6" />
      </svg>
      <ol className="pg-steps">
        <li>First check</li>
        <li>Second opinion</li>
        <li>Analyst</li>
      </ol>
    </>
  );
}

function Rows({ title, rows, total }: { title: string; rows: [string, string][]; total: [string, string] }) {
  return (
    <>
      <b>{title}</b>
      <ul className="pg-rows">
        {rows.map(([label, value]) => (
          <li key={label}>
            <span>{label}</span>
            <em>{value}</em>
          </li>
        ))}
      </ul>
      <p className="pg-total">
        <span>{total[0]}</span>
        <strong>{total[1]}</strong>
      </p>
    </>
  );
}

const scenes: {
  tab: string;
  tone: string;
  figure: string;
  countTo?: number;
  unit: string;
  title: string;
  body: string;
  cta: [string, string];
  panel: ReactNode;
}[] = [
  {
    tab: "The trap",
    tone: "violet",
    figure: "99.83%",
    countTo: 99.83,
    unit: "accuracy",
    title: "Approve everything and you still score this",
    body: "Fraud is so rare that a system catching none of it looks almost perfect. So we count frauds caught, not accuracy.",
    cta: ["See the data", "/data"],
    panel: <ScreenPanel />,
  },
  {
    tab: "Two checks",
    tone: "periwinkle",
    figure: "2",
    unit: "looks",
    title: "Doubtful payments get a second opinion",
    body: "XGBoost screens every payment. Only the uncertain ones go to a quantum model, run on an ordinary computer as a simulation.",
    cta: ["Try the scorer", "/scoring"],
    panel: <RoutePanel />,
  },
  {
    tab: "Frauds caught",
    tone: "pink",
    figure: "56/75",
    unit: "caught",
    title: "The same count as XGBoost alone",
    body: "With the same number of reviews, the second opinion did not catch more frauds. We say so.",
    cta: ["Compare models", "/comparison"],
    panel: (
      <Rows
        title="Held-out test"
        rows={[
          ["XGBoost alone", "56 of 75"],
          ["With second opinion", "56 of 75"],
        ]}
        total={["Extra frauds caught", "0"]}
      />
    ),
  },
  {
    tab: "Ranking",
    tone: "navy",
    figure: "0.796",
    unit: "AP",
    title: "It ranks fraud slightly better",
    body: "Average precision rose from 0.7913 to 0.7959, averaged over five seeds. A small gain, measured on one dataset.",
    cta: ["Open diagnostics", "/diagnostics"],
    panel: (
      <Rows
        title="Average precision"
        rows={[
          ["XGBoost alone", "0.7913"],
          ["With second opinion", "0.7959"],
        ]}
        total={["Difference", "+0.0046"]}
      />
    ),
  },
  {
    tab: "Analyst",
    tone: "green",
    figure: "1",
    unit: "human",
    title: "A person makes the final call",
    body: "Needlecast sends a payment to review. It does not block it. The analyst reads the evidence and decides.",
    cta: ["See the roadmap", "/roadmap"],
    panel: (
      <>
        <b>Review desk · example</b>
        <p className="pg-bubble pg-bubble-me">Why was this one flagged?</p>
        <p className="pg-bubble">The second model scored it much higher than the first.</p>
        <p className="pg-bubble pg-bubble-me">I will check with the cardholder.</p>
      </>
    ),
  },
];

function Stage() {
  const { ref, progress } = useScrollProgress<HTMLElement>();
  const active = Math.min(scenes.length - 1, Math.floor(progress * scenes.length));

  function show(index: number) {
    const element = ref.current;
    if (!element) return;
    const travel = element.offsetHeight - window.innerHeight;
    window.scrollTo({ top: element.offsetTop + (travel * (index + 0.5)) / scenes.length });
  }

  return (
    <section ref={ref} id="how-it-works" className="pg-stage" aria-label="How Needlecast works">
      <div className="pg-sticky">
        <div className="pg-board" data-tone={scenes[active].tone}>
          {scenes.map((scene, index) => (
            <div key={scene.tab} className={`pg-bg pg-bg-${scene.tone}`} data-on={index === active} aria-hidden="true" />
          ))}
          <div className="pg-tabs">
            {scenes.map((scene, index) => (
              <button key={scene.tab} type="button" aria-pressed={index === active} onClick={() => show(index)}>
                {scene.tab}
              </button>
            ))}
          </div>
          <div className="pg-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <div className="pg-scenes">
            {scenes.map((scene, index) => (
              <article key={scene.tab} className="pg-scene" data-state={index === active ? "on" : index < active ? "past" : "next"}>
                <div>
                  <p className="pg-figure">
                    <span>
                      <span>
                        {scene.countTo ? <CountUp value={scene.countTo} active={index === active} /> : scene.figure}
                      </span>
                    </span>
                    <em>{scene.unit}</em>
                  </p>
                  <h2>{scene.title}</h2>
                  <p className="pg-body">{scene.body}</p>
                  <ButtonLink href={scene.cta[1]} variant="heroDark" size="md" tabIndex={index === active ? 0 : -1}>
                    {scene.cta[0]}
                  </ButtonLink>
                </div>
                <div className="pg-glass pg-panel">{scene.panel}</div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const ribbon = ["Screen every payment", "Second opinion when unsure", "56 of 75 frauds", "A person decides", "Research prototype"];

function Marquee() {
  return (
    <div className="pg-marquee" aria-hidden="true">
      {["pg-ribbon-a", "pg-ribbon-b"].map((name) => (
        <div key={name} className={`pg-ribbon ${name}`}>
          <div>
            {[...ribbon, ...ribbon].map((word, index) => (
              <span key={index}>
                {word}
                <NeedlecastMark className="pg-ribbon-mark" />
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Outcomes() {
  const [review, setReview] = useState(true);
  return (
    <section className="pg-outcomes" data-review={review}>
      <h2>
        Two outcomes, never a <span className="pg-accent">silent block</span>
      </h2>
      <div className="pg-outcome-stage">
        <p className="pg-watermark" key={String(review)} aria-hidden="true">
          {review ? "Review" : "Clear"}
        </p>
        <div className="pg-outcome-card" data-review={review} aria-hidden="true">
          <CardFace />
          <div className="pg-outcome-back">
            <CardFace tone="green" />
          </div>
        </div>
      </div>
      <div className="pg-toggle" role="group" aria-label="Choose an outcome">
        <button type="button" aria-pressed={review} onClick={() => setReview(true)}>
          <i className="pg-dot-violet" /> Review
        </button>
        <button type="button" aria-pressed={!review} onClick={() => setReview(false)}>
          <i className="pg-dot-green" /> Clear
        </button>
      </div>
      <p>{review ? "Above the cutoff: an analyst looks at it." : "Below the cutoff: the payment goes through."}</p>
    </section>
  );
}

export function MotionLanding() {
  return (
    <>
      <Hero />
      <FlipStory />
      <Stage />
      <Marquee />
      <Outcomes />
    </>
  );
}
