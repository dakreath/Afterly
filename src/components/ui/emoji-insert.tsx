"use client";

import { useCallback, useRef, useState } from "react";
import { Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDismiss } from "@/components/ui/use-dismiss";

/** Friendly study-help emojis to drop into a message. */
const emojis = [
  "😀", "😊", "🙂", "😂", "😅", "🤔", "😮", "😢",
  "🙏", "👍", "👏", "🙌", "💪", "👀", "❤️", "🎉",
  "✨", "🔥", "✅", "💡", "📚", "✍️", "🧠", "⏰",
];

/**
 * A smiley button beside a writing box. It opens a grid of emojis; each pick goes into the
 * box's text where the cursor is. It stays open for more picks and closes on a tap outside or Escape.
 */
export function EmojiInsert({
  value,
  onChange,
  className,
  variant = "quiet",
  compact = true,
  iconSize = 18,
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
  variant?: "quiet" | "text";
  compact?: boolean;
  iconSize?: number;
}) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, anchorRef);

  function insert(emoji: string) {
    // The writing box this button belongs to: the textarea in the same form.
    const box = anchorRef.current?.closest("form")?.querySelector("textarea");
    const start = box?.selectionStart ?? value.length;
    const end = box?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + emoji + value.slice(end);
    if (box && box.maxLength > 0 && next.length > box.maxLength) return;
    onChange(next);
    requestAnimationFrame(() => {
      if (!box) return;
      const caret = start + emoji.length;
      box.focus();
      box.setSelectionRange(caret, caret);
    });
  }

  return (
    <span className="emoji-insert" ref={anchorRef}>
      <Button
        aria-expanded={open}
        aria-label="Add an emoji"
        className={className}
        compact={compact}
        onClick={() => setOpen(!open)}
        title="Add an emoji"
        type="button"
        variant={variant}
      >
        <Smile size={iconSize} />
      </Button>
      {open ? (
        <span aria-label="Choose an emoji" className="emoji-panel" role="group">
          {emojis.map((emoji) => (
            <button key={emoji} onClick={() => insert(emoji)} type="button">
              {emoji}
            </button>
          ))}
        </span>
      ) : null}
    </span>
  );
}
