"use client";

import { useCallback, useRef, useState } from "react";
import { SmilePlus } from "lucide-react";
import { useDismiss } from "@/components/ui/use-dismiss";

/** The chat set. Request replies pass a shorter set: love, thanks and a handshake. */
const reactionEmojis = ["👍", "❤️", "😂", "😮", "🙏", "🎉"];

/**
 * A smiley button that opens a row of emojis (the chat set unless `emojis` is given). It closes after a pick, a tap outside or Escape,
 * and opens below the button when there is no room above it.
 */
export function ReactionPicker({
  align = "start",
  emojis = reactionEmojis,
  mine,
  onPick,
}: {
  align?: "start" | "end";
  emojis?: string[];
  mine?: string;
  onPick: (emoji: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [below, setBelow] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, anchorRef);

  return (
    <span className="reaction-anchor" ref={anchorRef}>
      <button
        aria-expanded={open}
        aria-label="React"
        className="react-button"
        onClick={(event) => {
          const area = event.currentTarget.closest(".conversation-messages");
          const top = event.currentTarget.getBoundingClientRect().top - (area?.getBoundingClientRect().top ?? 0);
          setBelow(top < 56);
          setOpen(!open);
        }}
        type="button"
      >
        <SmilePlus size={16} />
      </button>
      {open ? (
        <span aria-label="Choose a reaction" className={`reaction-picker is-${align}${below ? " is-below" : ""}`} role="group">
          {emojis.map((emoji) => (
            <button
              aria-pressed={mine === emoji}
              className={mine === emoji ? "is-mine" : undefined}
              key={emoji}
              onClick={() => {
                onPick(emoji);
                setOpen(false);
              }}
              type="button"
            >
              {emoji}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}

/** Chips with each emoji and its count; tapping your own chip removes your reaction. */
export function ReactionChips({
  className,
  currentUserId,
  onToggle,
  reactions,
}: {
  className: string;
  currentUserId: string;
  onToggle: (emoji: string) => void;
  reactions?: Record<string, string>;
}) {
  const counts = new Map<string, number>();
  Object.values(reactions ?? {}).forEach((emoji) => counts.set(emoji, (counts.get(emoji) ?? 0) + 1));
  if (!counts.size) return null;
  const mine = reactions?.[currentUserId];
  // Most-used first; the pill shows each emoji once with the total count, like WhatsApp.
  const ranked = [...counts].sort((left, right) => right[1] - left[1]);
  const total = ranked.reduce((sum, [, count]) => sum + count, 0);
  const breakdown = ranked.map(([emoji, count]) => `${emoji} ${count}`).join(" · ");
  return (
    <span className={className}>
      <button
        aria-label={`Reactions: ${breakdown}. ${mine ? "Tap to remove yours" : `Tap to react ${ranked[0][0]}`}`}
        aria-pressed={Boolean(mine)}
        className={`reaction-chip${mine ? " is-mine" : ""}`}
        // Tapping removes your reaction, or adds the most-used one if you have none.
        onClick={() => onToggle(mine ?? ranked[0][0])}
        title={breakdown}
        type="button"
      >
        <span className="reaction-emojis">{ranked.map(([emoji]) => emoji).join("")}</span>
        {/* The key restarts the pop each time the count changes. */}
        <span className="reaction-count" key={total}>{total}</span>
      </button>
    </span>
  );
}
