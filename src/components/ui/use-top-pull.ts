import { useEffect, type RefObject } from "react";

/** The biggest gap a pull can open above the page, in pixels. Only a hard swipe gets close to it. */
const MAX_GAP = 32;
/** How fast a swipe must get before the page moves at all, in pixels per scroll event. Gentle swipes stay below it. */
const HARD_SPEED = 60;
/** How far to swipe to open most of the gap: higher feels heavier. */
const RESISTANCE = 130;
/** How quickly the page follows a pull, and how quickly it glides back: lower is softer. */
const OPEN_SPRING = 70;
const CLOSE_SPRING = 40;
/** Silence that ends a swipe, in milliseconds. */
const SWIPE_END = 90;
/** These scroll by themselves, so swiping over them never moves the page (same list in globals.css). */
const SCROLL_BOXES = "textarea, .course-picker-options, .conversation-messages, .chats-list, .feedback-message";

/**
 * A hard swipe down while the page's scrolling pane is at the very top opens a gap that closes on release. Nothing moves on
 * a gentle swipe, at the bottom, or when a scroll merely arrives at the top. Browsers don't let a site set the size of
 * their own bounce, so trackpads get this one (globals.css turns theirs off); phones keep the
 * browser's, limited to the top.
 */
export function useTopPull(paneRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const trackpad = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let swipeEnd: number | undefined;
    let swiping = false;
    let restingAtTop = false;
    let pulling = false;
    let pulled = 0;
    let peak = 0;
    let lowest = 0;

    let target = 0;
    let gap = 0;
    let velocity = 0;
    let frame = 0;
    let lastTime = 0;

    /** Moves the menu and the page, but not the phone bottom bar, which is fixed to the screen. */
    function show(value: number) {
      document.querySelectorAll<HTMLElement>(".app-frame > .sidebar, .app-frame > .app-main").forEach((part) => {
        part.style.translate = value ? `0 ${value.toFixed(2)}px` : "";
        part.style.willChange = value ? "translate" : "";
      });
    }

    /** One step of a spring that never overshoots, so opening and closing have no sudden jumps. */
    function step(now: number) {
      const seconds = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;
      const spring = target ? OPEN_SPRING : CLOSE_SPRING;
      const offset = gap - target;
      const push = (velocity + spring * offset) * seconds;
      const fade = Math.exp(-spring * seconds);
      gap = target + (offset + push) * fade;
      velocity = (velocity - spring * push) * fade;
      if (target === 0 && gap < 0.1) {
        gap = 0;
        velocity = 0;
        frame = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
      show(gap);
    }

    function moveTo(value: number) {
      target = value;
      if (frame || (value === 0 && gap === 0)) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(step);
    }

    function release() {
      pulling = false;
      moveTo(0);
    }

    function startSwipe(event: WheelEvent) {
      swiping = true;
      pulled = 0;
      peak = 0;
      lowest = -event.deltaY;
      pulling = restingAtTop && !(event.target as Element).closest(SCROLL_BOXES);
    }

    function onWheel(event: WheelEvent) {
      if (!trackpad.matches || event.ctrlKey) return;
      window.clearTimeout(swipeEnd);
      swipeEnd = window.setTimeout(() => {
        swiping = false;
        release();
      }, SWIPE_END);

      const speed = -event.deltaY;
      // A clear speed-up while the last swipe still glides is a new swipe.
      // Its first event never moves the page, so one notch of a mouse wheel doesn't either.
      if (!swiping || (!pulling && speed > lowest * 2 + 10)) return startSwipe(event);
      lowest = pulling ? speed : Math.max(Math.min(lowest, speed), 0);
      if (!pulling) return;

      peak = Math.max(peak, speed);
      // Slowing right down means the fingers let go and the trackpad is gliding. Waiting for a
      // third of the top speed keeps the gap open long enough to see after a hard swipe.
      if (speed <= 0 || speed < peak / 3) return release();
      if (peak < HARD_SPEED) return;
      pulled += speed;
      moveTo(MAX_GAP * (1 - Math.exp(-pulled / RESISTANCE)));
    }

    let settled: number | undefined;
    function onScroll() {
      window.clearTimeout(settled);
      restingAtTop = false;
      if (pulling) release();
      if (pane && pane.scrollTop > 0) {
        pane.style.overscrollBehaviorY = "none";
        return;
      }
      settled = window.setTimeout(() => {
        restingAtTop = true;
        pane?.style.removeProperty("overscroll-behavior-y");
      }, 150);
    }

    onScroll();
    window.addEventListener("wheel", onWheel, { passive: true });
    pane.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(swipeEnd);
      window.clearTimeout(settled);
      window.removeEventListener("wheel", onWheel);
      pane.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      show(0);
      pane.style.removeProperty("overscroll-behavior-y");
    };
  }, [paneRef]);
}
