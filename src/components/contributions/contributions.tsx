"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { getContributions } from "@/lib/contributions";

const numberFormat = new Intl.NumberFormat("en-CA");

function getEncouragement(total: number) {
  // Zero is a beginning, not a score: warm and looking ahead.
  if (total === 0) return "Every helper starts here. Your first reply could be exactly what a classmate needs.";
  if (total === 1) return "That's a great start. Your help is already making a difference.";
  if (total < 5) return "Your replies are helping more classmates move forward.";
  if (total < 10) return "Your steady help is making a real difference.";
  return "Your generosity is helping classmates keep moving.";
}

/** Counts up to the target with an ease-out, starting from the last shown value. */
function useCountUp(target: number) {
  const [value, setValue] = useState(0);
  const shown = useRef(0);
  useEffect(() => {
    const from = shown.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = reduceMotion ? 1 : Math.min(1, (now - start) / 900);
      shown.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 3));
      setValue(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export function Contributions() {
  const { state, currentUser } = useDemo();
  const total = getContributions(state, currentUser.id);
  const shownTotal = useCountUp(total);

  return (
    <div className="screen-stack">
      <Link className="back-link" href="/">
        <ArrowLeft size={16} /> Requests
      </Link>
      <section className="page-heading compact-heading">
        <h1>Contributions</h1>
      </section>

      <section className="contribution-card" aria-label="Your total contributions">
        <span className="contribution-card-label">Total</span>
        <strong
          aria-hidden="true"
          className="contribution-total"
          // Biggest at 1, a little smaller with each new help, never below a readable size.
          // Sized from the final total so the card holds still while the digits count up.
          style={{ "--size": `${Math.max(40, 72 / (1 + Math.log10(Math.max(1, total))))}px` } as CSSProperties}
        >
          {numberFormat.format(shownTotal)}
        </strong>
        <span className="sr-only">{numberFormat.format(total)}</span>
        <p className="contribution-card-encouragement">{getEncouragement(total)}</p>
      </section>
    </div>
  );
}
