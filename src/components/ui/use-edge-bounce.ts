"use client";

import { useEffect } from "react";

const PUSH_NEEDED = 80; // how far to push past the end before anything moves
const MAX_BOUNCE = 16; // px, the furthest the content ever moves
const NEW_SWIPE_AFTER = 160; // ms without scrolling before the next swipe counts as a new one

/** The scrolling box under the pointer (a chat, a list), or null for the page itself. */
function findScrollBox(target: EventTarget | null) {
  let element = target instanceof Element ? target : null;
  for (; element && element !== document.body; element = element.parentElement) {
    // A text box that fits its text does not scroll, so the page does.
    if (element instanceof HTMLTextAreaElement && element.scrollHeight <= element.clientHeight) continue;
    if (/auto|scroll/.test(getComputedStyle(element).overflowY)) return element;
  }
  return null;
}

/**
 * Scrolling stops steadily at the end of the content (globals.css turns the browser's bounce off).
 * Only a new, firm swipe that starts at the end nudges the content a little, then it settles back.
 * Trackpads and mouse wheels only; the frame around the content never moves.
 */
export function useEdgeBounce() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let content: HTMLElement[] = []; // what moves; empty when this swipe should not bounce
    let direction = 0;
    let pushed = 0;
    let strongest = 0;
    let lastTime = -Infinity;
    let timer = 0;

    const settle = () => {
      window.clearTimeout(timer);
      for (const element of content) {
        element.style.transition = "translate 320ms cubic-bezier(0.22, 1, 0.36, 1)";
        element.style.translate = "";
      }
      content = [];
    };

    const startSwipe = (event: WheelEvent) => {
      settle();
      direction = Math.sign(event.deltaY);
      pushed = 0;
      strongest = 0;
      const box = findScrollBox(event.target);
      const scroller = box ?? document.documentElement;
      const atEnd = direction < 0
        ? scroller.scrollTop <= 0
        : scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      if (!atEnd) return;
      if (box) {
        content = [...box.children] as HTMLElement[];
      } else {
        const page = document.querySelector<HTMLElement>(".page-content");
        // An open chat stays put so its message box does not shift.
        if (page && !page.querySelector(".chat-screen")) content = [page];
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // zooming or sideways
      if (event.timeStamp - lastTime > NEW_SWIPE_AFTER) startSwipe(event);
      lastTime = event.timeStamp;
      if (content.length === 0) return;

      const strength = Math.abs(event.deltaY);
      strongest = Math.max(strongest, strength);
      // Turned around, or the fingers have let go and the swipe is fading out.
      if (Math.sign(event.deltaY) !== direction || strength < strongest / 2) return settle();

      pushed += strength;
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 80);
      if (pushed <= PUSH_NEEDED) return;
      const distance = MAX_BOUNCE * (1 - Math.exp(-(pushed - PUSH_NEEDED) / 240));
      for (const element of content) {
        element.style.transition = "none";
        element.style.translate = `0 ${(-direction * distance).toFixed(1)}px`;
      }
    };

    // If anything scrolled, this swipe was still travelling when it reached the end: no bounce.
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", settle, { capture: true, passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", settle, { capture: true });
      settle();
    };
  }, []);
}
